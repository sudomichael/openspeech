// Speaks one short line on the visitor's own computer. The text never leaves the browser and no paid provider is called.
import { KokoroTTS } from "./kokoro-1.2.1.js";

const MODEL = "onnx-community/Kokoro-82M-v1.0-ONNX";
let model;
const load = () => (model ??= KokoroTTS.from_pretrained(MODEL, {
  dtype: "q8",
  device: "wasm",
  progress_callback: (p) => {
    if (p.status === "progress" && p.file?.endsWith(".onnx")) self.postMessage({ type: "progress", percent: Math.round(p.progress) });
  },
}).catch((error) => { model = undefined; throw error; }));

self.onmessage = async ({ data: { id, text, voice } }) => {
  try {
    const tts = await load();
    self.postMessage({ type: "speaking" });
    const audio = await tts.generate(text, { voice });
    self.postMessage({ type: "done", id, blob: audio.toBlob() });
  } catch (error) {
    self.postMessage({ type: "error", id, message: String(error?.message ?? error).slice(0, 200) });
  }
};
