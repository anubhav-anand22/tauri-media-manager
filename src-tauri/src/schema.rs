diesel::table! {
    file_info (id) {
        id -> Integer,
        file_name -> Text,
        size -> BigInt,
        file_type -> Text,
        mime -> Text,
        codec -> Nullable<Text>,
        full_path -> Text,
    }
}
