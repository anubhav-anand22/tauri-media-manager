import { open } from "@tauri-apps/plugin-fs";

export async function streamToVideoTag(
  filePath: string,
  videoElement: HTMLVideoElement,
  mime: string,
  codec: string,
) {
  console.trace(filePath, mime, codec);

  const mediaSource = new MediaSource();
  videoElement.src = URL.createObjectURL(mediaSource);

  //   const isMp4 = filePath.toLowerCase().endsWith(".mp4");
  //   const mimeCodec = isMp4
  //     ? 'video/mp4; codecs="avc1.42E01E, mp4a.40.2"'
  //     : 'video/webm; codecs="vp8, vorbis"';

  const mimeCodec = `${mime}; codecs="${codec}"`;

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
