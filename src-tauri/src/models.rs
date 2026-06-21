use diesel::prelude::*;

use crate::{FileInfo, FileType};

#[derive(Queryable, Selectable)]
#[diesel(table_name = crate::schema::file_info)]
pub struct DbFileInfo {
    pub id: i32,
    pub file_name: String,
    pub size: i64,
    pub file_type: String,
    pub mime: String,
    pub codec: Option<String>,
    pub full_path: String,
}

#[derive(Insertable)]
#[diesel(table_name = crate::schema::file_info)]
pub struct NewFileInfo<'a> {
    pub file_name: &'a str,
    pub size: i64,
    pub file_type: &'a str,
    pub mime: &'a str,
    pub codec: Option<&'a str>,
    pub full_path: &'a str,
}

impl From<DbFileInfo> for FileInfo {
    fn from(db: DbFileInfo) -> Self {
        Self {
            file_name: db.file_name,
            size: db.size as u64,
            file_type: match db.file_type.as_str() {
                "Image" => FileType::Image,
                "Audio" => FileType::Audio,
                "Video" => FileType::Video,
                _ => FileType::Other,
            },
            mime: db.mime,
            codec: db.codec,
            full_path: db.full_path,
        }
    }
}
