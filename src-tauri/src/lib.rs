mod db;
mod models;
mod schema;

use crate::models::NewFileInfo;
use crate::schema::file_info;
use db::{create_pool, init_db, DbPool};
use diesel::prelude::*;
use mime_guess::MimeGuess;
use models::DbFileInfo;
use serde::{Deserialize, Serialize};
use std::path::Path;
use std::process::Command;
use tauri::Manager;
use tauri::State;
use tauri::{Emitter, Window};
use walkdir::{DirEntry, WalkDir};

pub struct AppState {
    pub db: DbPool,
}

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let app_dir = app.path().app_data_dir().unwrap();

            std::fs::create_dir_all(&app_dir).unwrap();

            let db_path = app_dir.join("media.db");

            println!("Database path: {}", db_path.display());

            let pool = create_pool(db_path);

            init_db(&pool);

            app.manage(AppState { db: pool });

            tauri::async_runtime::spawn(async move {
                let serve_dir = tower_http::services::ServeDir::new("/");
                let router = axum::Router::new()
                    .nest_service("/fs", serve_dir)
                    .layer(tower_http::cors::CorsLayer::permissive());

                let listener = tokio::net::TcpListener::bind("127.0.0.1:8765")
                    .await
                    .unwrap();
                println!("Starting local video server on http://127.0.0.1:8765");
                axum::serve(listener, router).await.unwrap();
            });

            Ok(())
        })
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_persisted_scope::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            greet,
            get_files,
            scan_folder,
            insert_file,
            delete_file,
            update_file,
            delete_all_files,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub enum FileType {
    Image,
    Audio,
    Video,
    Other,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FileInfo {
    pub file_name: String,
    pub size: u64,
    pub file_type: FileType,
    pub mime: String,
    pub codec: Option<String>,
    pub full_path: String,
}

#[derive(Clone, Serialize)]
struct ProgressPayload {
    path: String,
    count: usize,
}
#[tauri::command]
async fn scan_folder(
    window: Window,
    root: String,
    accept_exts: Vec<String>,
    reject_exts: Vec<String>,
    ignore_folders: Vec<String>,
) -> Result<Vec<FileInfo>, String> {
    scan_folder_internal(&window, root, accept_exts, reject_exts, ignore_folders).await
}

fn should_visit(entry: &DirEntry, ignore_folders: &[String]) -> bool {
    print!("Checking should visit or not");
    if !entry.file_type().is_dir() {
        return true;
    }

    let name = entry.file_name().to_string_lossy().to_lowercase();

    !ignore_folders.contains(&name)
}

fn build_file_info(
    entry: DirEntry,
    accept_exts: &[String],
    reject_exts: &[String],
) -> Option<FileInfo> {
    print!("Building file info");
    let path = entry.path();

    let ext = path
        .extension()
        .and_then(|e| e.to_str())
        .unwrap_or("")
        .to_lowercase();

    if !accept_exts.is_empty() && !accept_exts.contains(&ext) {
        return None;
    }

    if reject_exts.contains(&ext) {
        return None;
    }

    let metadata = std::fs::metadata(path).ok()?;

    let mime = MimeGuess::from_path(path)
        .first_or_octet_stream()
        .essence_str()
        .to_string();

    let file_type = classify_type(&mime);

    Some(FileInfo {
        file_name: entry.file_name().to_string_lossy().into_owned(),
        size: metadata.len(),
        file_type,
        mime: mime.clone(),
        codec: detect_codec(path, &mime),
        full_path: path.to_string_lossy().into_owned(),
    })
}

fn classify_type(mime: &str) -> FileType {
    print!("Classifying type");
    if mime.starts_with("image/") {
        FileType::Image
    } else if mime.starts_with("audio/") {
        FileType::Audio
    } else if mime.starts_with("video/") {
        FileType::Video
    } else {
        FileType::Other
    }
}

fn detect_codec(path: &Path, mime: &str) -> Option<String> {
    print!("Detecting codec");
    // Only probe audio/video files
    if !mime.starts_with("video/") && !mime.starts_with("audio/") && !mime.starts_with("image/") {
        return None;
    }

    let output = Command::new("ffprobe")
        .args([
            "-v",
            "error",
            "-show_entries",
            "stream=codec_name",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
        ])
        .arg(path)
        .output()
        .ok()?;

    if !output.status.success() {
        return None;
    }

    let codec = String::from_utf8_lossy(&output.stdout)
        .lines()
        .next()
        .map(str::trim)
        .filter(|s| !s.is_empty())?
        .to_string();

    Some(codec)
}

async fn scan_folder_internal(
    window: &Window,
    root: String,
    accept_exts: Vec<String>,
    reject_exts: Vec<String>,
    ignore_folders: Vec<String>,
) -> Result<Vec<FileInfo>, String> {
    println!("Scan start: {}", root);

    let accept_exts: Vec<String> = accept_exts.iter().map(|e| e.to_lowercase()).collect();

    let reject_exts: Vec<String> = reject_exts.iter().map(|e| e.to_lowercase()).collect();

    let ignore_folders: Vec<String> = ignore_folders.iter().map(|e| e.to_lowercase()).collect();

    let walker = WalkDir::new(&root).follow_links(true).into_iter();

    let mut results = Vec::new();
    let mut count = 0;

    for entry in walker.filter_entry(|e| should_visit(e, &ignore_folders)) {
        if let Ok(entry) = entry {
            if entry.file_type().is_file() {
                let path_str = entry.path().to_string_lossy().into_owned();

                if let Some(info) = build_file_info(entry, &accept_exts, &reject_exts) {
                    results.push(info);
                    count += 1;

                    if count % 20 == 0 {
                        let _ = window.emit(
                            "scan-progress",
                            ProgressPayload {
                                path: path_str,
                                count,
                            },
                        );
                    }
                }
            }
        }
    }

    let _ = window.emit(
        "scan-progress",
        ProgressPayload {
            path: "Complete".into(),
            count,
        },
    );

    Ok(results)
}

#[tauri::command]
async fn get_files(
    state: State<'_, AppState>,
    window: Window,
    root: String,
    accept_exts: Vec<String>,
    reject_exts: Vec<String>,
    ignore_folders: Vec<String>,
    latest: bool,
) -> Result<Vec<FileInfo>, String> {
    // Force rescan
    if latest {
        let files =
            scan_folder_internal(&window, root, accept_exts, reject_exts, ignore_folders).await?;

        delete_all_files_db(state.inner())?;
        insert_files_to_db(&state, &files)?;

        return Ok(files);
    }

    // Try DB first
    let db_files = get_files_from_db(&state)?;

    if !db_files.is_empty() {
        return Ok(db_files);
    }

    // DB empty -> scan
    let files =
        scan_folder_internal(&window, root, accept_exts, reject_exts, ignore_folders).await?;

    insert_files_to_db(&state, &files)?;

    Ok(files)
}

// db start

#[tauri::command]
fn insert_file(state: State<AppState>, file: FileInfo) -> Result<(), String> {
    let mut conn = state.db.get().map_err(|e| e.to_string())?;

    let record = NewFileInfo {
        file_name: &file.file_name,
        size: file.size as i64,
        file_type: &format!("{:?}", file.file_type),
        mime: &file.mime,
        codec: file.codec.as_deref(),
        full_path: &file.full_path,
    };

    diesel::insert_into(file_info::table)
        .values(record)
        .on_conflict_do_nothing()
        .execute(&mut conn)
        .map_err(|e| e.to_string())?;

    Ok(())
}

fn insert_files_to_db(state: &State<AppState>, files: &[FileInfo]) -> Result<(), String> {
    let mut conn = state.db.get().map_err(|e| e.to_string())?;

    let rows: Vec<_> = files
        .iter()
        .map(|f| NewFileInfo {
            file_name: &f.file_name,
            size: f.size as i64,
            file_type: match f.file_type {
                FileType::Image => "Image",
                FileType::Audio => "Audio",
                FileType::Video => "Video",
                FileType::Other => "Other",
            },
            mime: &f.mime,
            codec: f.codec.as_deref(),
            full_path: &f.full_path,
        })
        .collect();

    diesel::insert_or_ignore_into(file_info::table)
        .values(&rows)
        .execute(&mut conn)
        .map_err(|e| e.to_string())?;

    Ok(())
}

fn get_files_from_db(state: &State<AppState>) -> Result<Vec<FileInfo>, String> {
    use crate::schema::file_info::dsl::*;

    let mut conn = state.db.get().map_err(|e| e.to_string())?;

    let rows = file_info
        .load::<DbFileInfo>(&mut conn)
        .map_err(|e| e.to_string())?;

    Ok(rows.into_iter().map(Into::into).collect())
}

#[tauri::command]
fn delete_file(state: State<AppState>, path: String) -> Result<(), String> {
    use crate::schema::file_info::dsl::*;

    let mut conn = state.db.get().map_err(|e| e.to_string())?;

    diesel::delete(file_info.filter(full_path.eq(path)))
        .execute(&mut conn)
        .map_err(|e| e.to_string())?;

    Ok(())
}

#[tauri::command]
fn delete_all_files(state: State<AppState>) -> Result<usize, String> {
    delete_all_files_db(state.inner())
}

fn delete_all_files_db(app_state: &AppState) -> Result<usize, String> {
    use crate::schema::file_info::dsl::*;

    let mut conn = app_state.db.get().map_err(|e| e.to_string())?;

    let deleted_count = diesel::delete(file_info)
        .execute(&mut conn)
        .map_err(|e| e.to_string())?;

    Ok(deleted_count)
}

#[tauri::command]
fn update_file(state: State<AppState>, old_path: String, file: FileInfo) -> Result<(), String> {
    use crate::schema::file_info::dsl::*;

    let mut conn = state.db.get().map_err(|e| e.to_string())?;

    diesel::update(file_info.filter(full_path.eq(old_path)))
        .set((
            file_name.eq(file.file_name),
            size.eq(file.size as i64),
            file_type.eq(match file.file_type {
                FileType::Image => "Image",
                FileType::Audio => "Audio",
                FileType::Video => "Video",
                FileType::Other => "Other",
            }),
            mime.eq(file.mime),
            codec.eq(file.codec),
            full_path.eq(file.full_path),
        ))
        .execute(&mut conn)
        .map_err(|e| e.to_string())?;

    Ok(())
}

// db end
