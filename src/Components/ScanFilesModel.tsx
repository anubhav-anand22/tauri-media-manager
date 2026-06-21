import {
  Box,
  FormControlLabel,
  TextField,
  Switch,
  Button,
} from "@suid/material";
import { TagsInput } from "./TagsInput";
import { createSignal, onMount } from "solid-js";
import { videoDir, pictureDir, audioDir } from "@tauri-apps/api/path";
import {
  ACCEPT_EXTENSIONS,
  IGNORE_EXTENSIONS,
  IGNORE_FOLDERS,
} from "../lib/const";

const ScanFilesModel = () => {
  let defaultDevicePaths: string[] = [];
  const [pathsToScan, setPathsToScan] =
    createSignal<string[]>(defaultDevicePaths);
  const [incExt, setIncExt] = createSignal<string[]>(ACCEPT_EXTENSIONS);
  const [excExt, setExcExt] = createSignal<string[]>(IGNORE_EXTENSIONS);
  const [excDirName, setExcDirName] = createSignal<string[]>(IGNORE_FOLDERS);
  const [isLatestScan, setIsLatestScan] = createSignal(true);

  let incExtRef: HTMLInputElement | undefined;
  let excExtRef: HTMLInputElement | undefined;
  let excDirNameRef: HTMLInputElement | undefined;

  onMount(() => {
    (async () => {
      const vidPath = await videoDir();
      const picPath = await pictureDir();
      const audioPath = await audioDir();
      defaultDevicePaths = [vidPath, picPath, audioPath];
      setPathsToScan(defaultDevicePaths);
    })();
  });

  const reset = () => {
    setPathsToScan(defaultDevicePaths);
    setIncExt(ACCEPT_EXTENSIONS);
    setExcExt(IGNORE_EXTENSIONS);
    setExcDirName(IGNORE_FOLDERS);
    setIsLatestScan(true);
  };

  return (
    <div
      style={{
        width: "100dvw",
        height: "100dvh",
        display: "flex",
        "align-items": "center",
        "justify-content": "center",
      }}
    >
      <Box
        component="form"
        sx={{
          textAlign: "center",
          justifyContent: "center",
          backdropFilter: "blur(2px)",
          border: 1, // 1px solid
          borderColor: "divider",
          p: 3,
          borderRadius: 1,
          display: "flex",
          flexDirection: "column",
          gap: "0.7rem",
          minWidth: "min(90vw, 500px)",
        }}
        noValidate
        autocomplete="off"
        onSubmit={(e) => e.preventDefault()}
      >
        <TagsInput
          chips={pathsToScan}
          setChips={setPathsToScan}
          textFieldProps={{
            label: "Paths to scan (,)",
            required: true,
          }}
          onEnter={() => incExtRef?.focus()}
        />
        <TagsInput
          chips={incExt}
          setChips={setIncExt}
          textFieldProps={{
            label: "File extentions to include (,)",
            required: true,
            inputRef(e) {
              incExtRef = e;
            },
          }}
          onEnter={() => excExtRef?.focus()}
        />
        <TagsInput
          chips={excExt}
          setChips={setExcExt}
          textFieldProps={{
            label: "File extentions to include (,)",
            inputRef(e) {
              excExtRef = e;
            },
          }}
          onEnter={() => excDirNameRef?.focus()}
        />
        <TagsInput
          chips={excDirName}
          setChips={setExcDirName}
          textFieldProps={{
            label: "File extentions to include (,)",
            inputRef(e) {
              excDirNameRef = e;
            },
          }}
        />
        <FormControlLabel
          control={
            <Switch
              checked={isLatestScan()}
              onChange={(_, value) => {
                setIsLatestScan(value);
              }}
              inputProps={{ "aria-label": "controlled" }}
            />
          }
          label="Dump old data and scan again"
          labelPlacement="start"
          sx={{
            color: "text.secondary",
          }}
        />
        <Button variant="contained">Scan</Button>
        <Button variant="outlined" color="error" type="button" onClick={reset}>
          Reset
        </Button>
      </Box>
    </div>
  );
};

export default ScanFilesModel;
