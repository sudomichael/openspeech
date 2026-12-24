import manifest from "@/data/hosted-manifest.json";
export const HOSTED_MANIFEST = manifest;
export type PricedModel = (typeof manifest.models)[number];
export function recordingQuote(model: PricedModel, script: string, recordings = 1) {
  const text = script.trim(), characters = Array.from(text).length;
  const bytes = new TextEncoder().encode(text).length;
  const count = Number.isSafeInteger(recordings) && recordings >= 1 && recordings <= 1000 ? recordings : 1;
  const perRecording = Math.max(model.minimumCredits, Math.ceil(characters * model.creditsPer1000 / 1000));
  return { characters, bytes, count, perRecording, totalCredits: perRecording * count,
    valid: count === recordings && characters > 0 && characters <= model.maxCharacters && bytes <= manifest.maxTextBytes };
}
