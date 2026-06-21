export const ACCEPT_EXTENSIONS = [
  // Audio
  ".mp3",
  ".aac",
  ".m4a",
  ".flac",
  ".wav",
  ".ogg",
  ".opus",
  ".wma",
  ".aiff",
  ".alac",

  // Video
  ".mp4",
  ".mkv",
  ".webm",
  ".avi",
  ".mov",
  ".wmv",
  ".m4v",
  ".flv",
  ".mpeg",
  ".mpg",
  ".ts",
  ".mts",
  ".3gp",

  // Images
  ".jpg",
  ".jpeg",
  ".png",
  ".gif",
  ".bmp",
  ".webp",
  ".svg",
  ".tiff",
  ".tif",
  ".avif",
  ".heic",
];

export const IGNORE_EXTENSIONS = [
  // Documents
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".ppt",
  ".pptx",
  ".txt",
  ".rtf",
  ".md",

  // Archives
  ".zip",
  ".rar",
  ".7z",
  ".tar",
  ".gz",
  ".bz2",

  // Programs
  ".exe",
  ".msi",
  ".dll",
  ".so",
  ".dylib",
  ".app",
  ".deb",
  ".rpm",

  // Source code
  ".js",
  ".ts",
  ".tsx",
  ".jsx",
  ".py",
  ".java",
  ".cpp",
  ".c",
  ".h",
  ".rs",
  ".go",

  // Databases
  ".db",
  ".sqlite",
  ".sqlite3",

  // Misc
  ".torrent",
  ".iso",
  ".log",
  ".tmp",
  ".bak",
];

export const IGNORE_FOLDERS = [
  // Linux
  ".git",
  ".cache",
  ".config",
  ".local",
  ".npm",
  ".cargo",
  ".rustup",
  "node_modules",

  // Windows
  "$RECYCLE.BIN",
  "System Volume Information",
  "Windows",
  "Program Files",
  "Program Files (x86)",
  "AppData",

  // macOS
  ".Trash",
  ".Spotlight-V100",
  ".fseventsd",

  // Development
  "target",
  "dist",
  "build",
  ".next",
  ".vscode",

  // Python
  "__pycache__",
  ".venv",
  "venv",

  // Android
  ".gradle",

  // General
  "tmp",
  "temp",
];
