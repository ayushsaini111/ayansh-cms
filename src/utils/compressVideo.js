// utils/compressVideo.js

const TEN_MB = 10 * 1024 * 1024;

/**
 * Pick the best supported codec for MediaRecorder
 */
function getSupportedMimeType() {
  const types = [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm;codecs=h264,opus",
    "video/webm",
  ];
  for (const type of types) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return "video/webm"; // fallback
}

/**
 * Compress video using HTMLVideoElement + Canvas + MediaRecorder
 * Pure browser — no ffmpeg, no WASM, no CDN
 */
export async function compressVideo(file, onProgress) {
  if (file.size <= TEN_MB) return file;

  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    const url = URL.createObjectURL(file);

    video.src = url;
    video.muted = true;
    video.playsInline = true;
    video.crossOrigin = "anonymous";

    video.onloadedmetadata = async () => {
      try {
        // ── Scale down to max 720p ──
        const maxW = 1280;
        const maxH = 720;
        let { videoWidth: w, videoHeight: h } = video;

        if (w > maxW || h > maxH) {
          const ratio = Math.min(maxW / w, maxH / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }

        // ── Canvas ──
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");

        // ── Capture stream from canvas ──
        const canvasStream = canvas.captureStream(25); // 25 fps

        // ── Add audio track from video ──
        let mediaStream = canvasStream;
        try {
          // Try to capture audio too
          const audioCtx = new AudioContext();
          const src = audioCtx.createMediaElementSource(video);
          const dst = audioCtx.createMediaStreamDestination();
          src.connect(dst);
          src.connect(audioCtx.destination);
          const audioTrack = dst.stream.getAudioTracks()[0];
          if (audioTrack) {
            mediaStream = new MediaStream([
              ...canvasStream.getVideoTracks(),
              audioTrack,
            ]);
          }
        } catch (_) {
          // audio capture failed — video only, that's fine
        }

        const mimeType = getSupportedMimeType();
        const chunks = [];

        const recorder = new MediaRecorder(mediaStream, {
          mimeType,
          videoBitsPerSecond: 1_500_000, // 1.5 Mbps — good quality/size balance
        });

        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        };

        recorder.onstop = () => {
          URL.revokeObjectURL(url);

          const blob = new Blob(chunks, { type: mimeType });
          console.log(
            `✅ Compressed: ${(file.size / 1024 / 1024).toFixed(1)} MB → ${(blob.size / 1024 / 1024).toFixed(1)} MB`
          );

          if (blob.size === 0) {
            reject(new Error("Compression produced empty output"));
            return;
          }

          const ext = mimeType.includes("mp4") ? "mp4" : "webm";
          const outName = file.name.replace(/\.[^.]+$/, `_compressed.${ext}`);
          resolve(new File([blob], outName, { type: mimeType }));
        };

        recorder.onerror = (e) => {
          URL.revokeObjectURL(url);
          reject(new Error("MediaRecorder error: " + e.error?.message));
        };

        // ── Start recording + playing ──
        recorder.start(100); // collect chunks every 100ms
        video.play();

        const duration = video.duration * 1000; // ms

        // Draw each frame to canvas
        const drawFrame = () => {
          if (video.paused || video.ended) return;
          ctx.drawImage(video, 0, 0, w, h);

          // Progress based on currentTime
          const pct = Math.min(99, Math.round((video.currentTime / video.duration) * 100));
          onProgress?.({ stage: "compressing", pct });

          requestAnimationFrame(drawFrame);
        };

        video.onplay = () => requestAnimationFrame(drawFrame);

        video.onended = () => {
          recorder.stop();
          onProgress?.({ stage: "done", pct: 100 });
        };

        // Safety timeout (2x video duration + 10s)
        setTimeout(() => {
          if (recorder.state !== "inactive") {
            recorder.stop();
          }
        }, duration * 2 + 10000);

      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };

    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not load video for compression"));
    };

    video.load();
  });
}