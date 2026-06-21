/* @refresh reload */
import { render } from "solid-js/web";
import App from "./App";

import "@fontsource/roboto/300.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";

import { ThemeProvider, createTheme } from "@suid/material/styles";

const darkTheme = createTheme({
  palette: {
    mode: "dark",
  },
});

render(
  () => (
    <ThemeProvider theme={darkTheme}>
      <App />
    </ThemeProvider>
  ),
  document.getElementById("root") as HTMLElement,
);

/*

async function streamToVideoTag(
  filePath: string,
  videoElement: HTMLVideoElement,
) {
  const mediaSource = new MediaSource();
  videoElement.src = URL.createObjectURL(mediaSource);

  const isMp4 = filePath.toLowerCase().endsWith('.mp4');
  const mimeCodec = isMp4 
    ? 'video/mp4; codecs="avc1.42E01E, mp4a.40.2"'
    : 'video/webm; codecs="vp8, vorbis"';

  mediaSource.addEventListener("sourceopen", async () => {
    try {
      const sourceBuffer = mediaSource.addSourceBuffer(mimeCodec);
      const file = await open(filePath, { read: true });
      const buffer = new Uint8Array(1024 * 1024);

      const readNextChunk = async () => {
        try {
          const bytesRead = await file.read(buffer);
          if (bytesRead === null || bytesRead === 0) {
            mediaSource.endOfStream();
            await file.close();
            return;
          }
          sourceBuffer.appendBuffer(buffer.slice(0, bytesRead));
        } catch (e) {
          console.error("Failed to read chunk", e);
        }
      };

      sourceBuffer.addEventListener("updateend", readNextChunk);
      readNextChunk();
    } catch (e) {
      console.error("MSE Error", e);
    }
  });
}
*/
