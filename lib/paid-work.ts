import { commercialStatus } from "./model-eligibility";
import type { Model } from "./types";

export type PaidWork = { label: string; reason: string; source: string };

const hf = (repo: string) => `https://huggingface.co/${repo}`;
const CREDIT = "Free to use in paid work, with credit";
// Only what the publisher's own page says. Anything that needs more than one plain sentence is "Check first".
const DETAILS: Record<string, Partial<PaidWork>> = {
  "voicecraft": { reason: "The Coqui license on the weights excludes commercial use." },
  "zipvoice": { reason: "The code is open, but the model weights are for noncommercial use only (CC-BY-NC-4.0)." },
  "echo-tts": { reason: "Both the model and the sound it makes are for noncommercial use only (CC-BY-NC-SA-4.0)." },
  "miratts": { reason: "The model weights are for noncommercial use only (CC-BY-NC-SA-4.0)." },
  "mms-tts": { reason: "The model weights are for noncommercial use only (CC-BY-NC-4.0), in every language." },
  "miotts": { reason: "Free for companies below 10 million US dollars in yearly revenue. The smallest size has a different license." },
  "kani-tts-2": { reason: "Free for companies below 10 million US dollars in yearly revenue (LFM Open License)." },
  "dramabox": { reason: "Free for companies below 10 million US dollars in yearly revenue. Larger ones need a paid license." },
  "scenema-audio": { reason: "Free for companies below 10 million US dollars in yearly revenue. Larger ones need a paid license." },
  "miso-tts": { reason: "Free to use in paid work. Only very large products must show the name Miso Labs." },
  "mars5-tts": { reason: "Paid work is allowed, but the AGPL can oblige you to publish the source code of your service." },
  "indicf5": { reason: "The model page says MIT, but the code it needs has no license file." },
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
  "drama-3": { reason: "Free under USD 500,000 yearly revenue, with credit. A hosted service needs its own license.", source: "https://huggingface.co/fishaudio/drama-3/blob/main/LICENSE" },
  "kitten-tts-2": { reason: "Large model: register, free up to USD 1 million a year. Mini, Nano and Pico: Apache-2.0.", source: "https://huggingface.co/KittenML/kitten-tts-2/blob/main/LICENSE.md" },
  "supertonic-3": { reason: "Paid use is allowed, but you must say a machine made the speech and respect a list of bans.", source: "https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE" },
  "higgs-tts-3": { reason: "Creators may sell their own videos and podcasts, with credit. Other paid use needs a license.", source: "https://huggingface.co/bosonai/higgs-tts-3-4b/blob/main/LICENSE" },
  "indextts-2-5": { reason: "The Bilibili license sets conditions, and very large companies need a separate license.", source: "https://huggingface.co/IndexTeam/IndexTTS-2.5/blob/main/LICENSE" },
  "vibevoice-realtime": { reason: "The license is MIT, but Microsoft says the model is for research.", source: "https://huggingface.co/microsoft/VibeVoice-Realtime-0.5B" },
  "breeze-tts-2": { reason: "The model and the speech you make with it are for noncommercial use only.", source: "https://huggingface.co/BreezeBlue/Breeze-TTS-2" },
  "magpie-tts": { reason: "NVIDIA's own license allows paid use if you keep its notice and its safety limits.", source: "https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license/" },
  "sanotts": { reason: "GPL-3.0 sets terms when you pass it on, and the publisher asks businesses to get in touch.", source: "https://huggingface.co/ampixa/sanoTTS" },
  "underdog-woof": { reason: "The voice weights are CC-BY-NC-4.0. For paid use, write to the publisher.", source: "https://huggingface.co/LoyalAI/Underdog-Woof/blob/main/NOTICE" },
  "voxtream3": { reason: "The code is Apache-2.0, but the voice weights are noncommercial.", source: "https://huggingface.co/herimor/voxtream3" },
  "wilga": { reason: "The code and the voices are CC-BY-NC-4.0, for noncommercial use only.", source: "https://huggingface.co/lion-ai/wilga/blob/main/LICENSE" },
  "robin": { reason: "Free until what you make with it earns over USD 2 million a year. Then you need a license.", source: "https://huggingface.co/FixedSeed/Robin/blob/main/LICENSE" },
  "velvetvoice": { label: CREDIT, reason: "The weights are CC-BY-4.0, so name the author." },
  "tiny-ava": { label: CREDIT, reason: "The weights are CC-BY-4.0, so name the author." },
  "kartoffel-tinyvoca": { label: CREDIT, reason: "CC-BY-4.0, so name the author." },
  "gepard": { reason: "The model is Apache-2.0. The sound codec inside has NVIDIA's own license, with rules of its own.", source: "https://huggingface.co/nineninesix/gepard-1.0" },
  "maya2-native": { label: CREDIT, reason: "Apache-2.0. The included Mimi codec is CC-BY-4.0, so name Kyutai." },
  "step-audio-editx": { reason: "The code is Apache-2.0, but we found no license for the model weights." },
};

export const paidWorkLabels = { permissive: "Free to use in paid work", conditional: "Check first", noncommercial: "Not for paid work" } as const;
export type PaidWorkGroup = keyof typeof paidWorkLabels;

export function paidWorkGroup(model: Model): PaidWorkGroup {
  if (model.terms_changed) return "conditional";
  const status = commercialStatus(model);
  return status === "permissive" || status === "noncommercial" ? status : "conditional";
}

/** The plain answer to "may I use this in paid work?", with the page that says so. */
export function paidWork(model: Model): PaidWork {
  if (model.terms_changed) return { label: paidWorkLabels.conditional, reason: "The publisher's page changed after we read its terms. We are reading it again.", source: model.hf_url ?? model.repo_url };
  const group = paidWorkGroup(model), sources = model.license_review?.sources ?? [];
  return {
    label: paidWorkLabels[group],
    reason: group === "permissive" ? `The model is published under ${model.license_review!.weights.split(" ")[0].replace(/;$/, "")}. Keep the license notice.` : "Read the license before you use it in paid work.",
    source: sources.find((url) => url.startsWith("https://huggingface.co/")) ?? sources[0] ?? model.repo_url,
    ...DETAILS[model.id],
  };
}
