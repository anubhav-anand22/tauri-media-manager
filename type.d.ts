type FileType = "Image" | "Audio" | "Video" | "Other";

interface FileInfo {
  file_name: string;
  size: number;
  file_type: FileType;
  mime: string;
  codec: string | null;
  full_path: string;
}

interface TauriCommands {
  greet: {
    args: {
      name: string;
    };
    result: string;
  };

  get_files: {
    args: {
      root: string;
      acceptExts: string[];
      rejectExts: string[];
      ignoreFolders: string[];
      latest: boolean;
    };
    result: FileInfo[];
  };

  scan_folder: {
    args: {
      root: string;
      acceptExts: string[];
      rejectExts: string[];
      ignoreFolders: string[];
    };
    result: FileInfo[];
  };

  insert_file: {
    args: {
      file: FileInfo;
    };
    result: void;
  };

  delete_file: {
    args: {
      path: string;
    };
    result: void;
  };

  update_file: {
    args: {
      oldPath: string;
      file: FileInfo;
    };
    result: void;
  };

  delete_all_files: {
    args: {};
    result: number;
  };
}
