use diesel::r2d2::{ConnectionManager, Pool};
use diesel::sql_query;
use diesel::sqlite::SqliteConnection;
use diesel::RunQueryDsl;
use std::path::PathBuf;

pub type DbPool = Pool<ConnectionManager<SqliteConnection>>;

pub fn create_pool(db_path: PathBuf) -> DbPool {
    if let Some(parent) = db_path.parent() {
        std::fs::create_dir_all(parent).unwrap();
    }

    let manager = ConnectionManager::<SqliteConnection>::new(db_path.to_string_lossy().to_string());

    Pool::builder()
        .max_size(8)
        .build(manager)
        .expect("Failed to create database pool")
}

pub fn init_db(pool: &DbPool) {
    let mut conn = pool.get().unwrap();

    sql_query(
        r#"
        CREATE TABLE IF NOT EXISTS file_info (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            file_name TEXT NOT NULL,
            size BIGINT NOT NULL,
            file_type TEXT NOT NULL,
            mime TEXT NOT NULL,
            codec TEXT,
            full_path TEXT NOT NULL UNIQUE
        )
        "#,
    )
    .execute(&mut conn)
    .unwrap();
}
