import { models } from "./data";
import type { Model } from "./types";

export function getRecommendations(): Model[] {
  return RECOMMENDED_IDS.map(id => models.find(m => m.id === id)).filter((m): m is Model => !!m);
}

export const RECOMMENDED_IDS = [
  "kokoro-82m",
  "qwen3-tts",
  "chatterbox-turbo",
];
