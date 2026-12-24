import { commercialStatus } from "./model-eligibility";
import type { Model } from "./types";

export type PaidWork = { label: string; reason: string; source: string };

const hf = (repo: string) => `https://huggingface.co/${repo}`;
const CREDIT = "Free to use in paid work, with credit";
// Only what the publisher's own page says. Anything that needs more than one plain sentence is "Check first".
const DETAILS: Record<string, Partial<PaidWork>> = {
  "pocket-tts": { label: CREDIT, reason: "The CC-BY-4.0 license asks you to name Kyutai. Each voice has its own license." },
  "kyutai-tts": { reason: "The model is free to use with credit, but some of its voices are for noncommercial use only.", source: hf("kyutai/tts-voices") },
  "xtts-v2": { reason: "The Coqui license limits the model and its recordings to noncommercial use.", source: hf("coqui/XTTS-v2/blob/main/LICENSE.txt") },
  "fish-speech": { reason: "The model weights are for noncommercial use only (CC-BY-NC-SA-4.0)." },
  "f5-tts": { reason: "The model weights are for noncommercial use only (CC-BY-NC-4.0)." },
  "spark-tts": { reason: "The model weights are for noncommercial use only (CC-BY-NC-SA-4.0)." },
  "voxtral-tts": { reason: "The model weights are for noncommercial use only (CC-BY-NC-4.0)." },
  "llasa": { reason: "The model weights are for noncommercial use only (CC-BY-NC-4.0)." },
  "omnivoice": { reason: "The model weights are for noncommercial use only (CC-BY-NC)." },
  "fish-audio-s2-pro": { reason: "Research and noncommercial use only. Paid use needs a separate license from Fish Audio." },
  "piper": { reason: "Every Piper voice has its own license. Read the model card of the voice you choose." },
  "indextts2": { reason: "The Bilibili license sets conditions, and very large companies need a separate license.", source: hf("IndexTeam/IndexTTS-2/blob/main/LICENSE.txt") },
  "vibevoice": { reason: "The license is MIT, but Microsoft says the model is for research and development only." },
  "orpheus-tts": { reason: "Published as Apache-2.0, but built on Llama 3.2, which has its own license." },
  "muyan-tts": { reason: "Published as Apache-2.0, but built on Llama 3.2, which has its own license.", source: "https://github.com/MYZY-AI/Muyan-TTS/blob/main/README.md" },
  "sesame-csm-1b": { reason: "Published as Apache-2.0, but it needs Llama 3.2, which has its own license." },
  "tada-3b-ml": { reason: "The weights follow the Llama 3.2 license, which has its own conditions." },
  "styletts2": { reason: "You must say the speech is synthetic, or have the speaker's permission.", source: "https://github.com/yl4579/StyleTTS2/blob/main/README.md" },
  "higgs-audio-v2": { reason: "The Boson license sets conditions, and more than 100,000 users a year need a separate license.", source: hf("bosonai/higgs-tts-2-3b-base/blob/main/LICENSE") },
  "neutts-air": { reason: "The Air weights are Apache-2.0, but the current code has its own license.", source: "https://github.com/neuphonic/neutts/blob/main/README.md" },
  "step-audio-editx": { reason: "The code is Apache-2.0, but we found no license for the model weights." },
};

export const paidWorkLabels = { permissive: "Free to use in paid work", conditional: "Check first", noncommercial: "Not for paid work" } as const;
export type PaidWorkGroup = keyof typeof paidWorkLabels;

export function paidWorkGroup(model: Model): PaidWorkGroup {
  const status = commercialStatus(model);
  return status === "permissive" || status === "noncommercial" ? status : "conditional";
}

/** The plain answer to "may I use this in paid work?", with the page that says so. */
export function paidWork(model: Model): PaidWork {
  const group = paidWorkGroup(model), sources = model.license_review?.sources ?? [];
  return {
    label: paidWorkLabels[group],
    reason: group === "permissive" ? `The model is published under ${model.license_review!.weights.split(" ")[0].replace(/;$/, "")}. Keep the license notice.` : "Read the license before you use it in paid work.",
    source: sources.find((url) => url.startsWith("https://huggingface.co/")) ?? sources[0] ?? model.repo_url,
    ...DETAILS[model.id],
  };
}
