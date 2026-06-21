import { createSignal } from "solid-js";
import { TagsInput } from "./Components/TagsInput";
import "./App.css";
import ScanFilesModel from "./Components/ScanFilesModel";

const App = () => {
  const [extensions, setExtensions] = createSignal([".mp4", ".mkv"]);

  return (
    <div class="space-y-4 p-6 w-[400px]">
      <ScanFilesModel />
    </div>
  );
};

export default App;
