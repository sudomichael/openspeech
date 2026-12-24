// Rebuilds data/spoken-line.json: the shape of each model's "emotional" recording, for the front page.
// Word times in data/spoken-line-times.json come from a transcription; null means they are estimated.
// Left out on purpose, because their recording may not say the sentence as written: bark (disputed), moss-tts-nano (repeats).
// Run: npx tsx scripts/measure-spoken-line.mts (needs ffmpeg)
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { getDefaultVoice, getModel, scripts } from "../lib/data";
import { measureLine } from "../lib/spoken-line";

const times: Record<string, [number, number][] | null> = JSON.parse(readFileSync("data/spoken-line-times.json", "utf8"));
const takes = Object.fromEntries(Object.entries(times).map(([id, known]) => {
  const src = getDefaultVoice(getModel(id)!).samples.emotional!;
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", `public${src}`, "-ar", "24000", "-ac", "1", "-f", "f32le", "-"], { maxBuffer: 1e8 });
  return [id, measureLine(new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), 24000, scripts.emotional.text, known ?? undefined)];
}));
writeFileSync("data/spoken-line.json", JSON.stringify(takes) + "\n");
console.log(Object.keys(takes).length, "models");
