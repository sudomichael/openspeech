/** Pure rules of the daily model check. No network, no clock: everything comes in as an argument. */
import { createHash } from "node:crypto";

export const LIKES = 20, DOWNLOADS = 5000;
const SPEECH = new Set(["text-to-speech"]);
const COPY = /gguf|mlx|onnx|\bint[48]\b|int[48]$|[-_][48]bit|fp16|bf16|awq|gptq|quant|comfyui|[-_]hf$|lora|litert|audiocpp|nvfp4/i;
const COPIERS = /^(mlx-community|onnx-community|ggml-org|audio-cpp|litert-community|comfy-org|unsloth|mradermacher|prithivmlmods)\//i;
const SPEECH_NAME = /tts|voice|speech|kokoro|drama|phonon|voca|zonos|chatterbox/i;

const list = (v) => [].concat(v ?? []).filter((x) => typeof x === "string");
export const parents = (m) => list(m.cardData?.base_model);

/** Why a page is not an entry of its own, or null when it is an original speech model. */
export function skipReason(m, speechIds) {
  if (!SPEECH.has(m.pipeline_tag) && !m.tags?.includes("text-to-speech")) return "not a speech model";
  if (COPIERS.test(m.id) || COPY.test(m.id.split("/")[1] ?? "") || m.tags?.some((t) => t.startsWith("base_model:quantized:"))) return "copy or conversion";
  if (parents(m).some((p) => speechIds.has(p.toLowerCase()) || SPEECH_NAME.test(p))) return "fine-tune of another speech model";
  return null;
}
export const popular = (m, watched) => (m.likes ?? 0) >= LIKES || ((m.downloads ?? 0) >= DOWNLOADS && (m.likes ?? 0) >= 5) || (watched.has(m.id.split("/")[0].toLowerCase()) && (m.likes ?? 0) >= 5);

const VARIANT = /^(\d+(\.\d+)?[mbk]|\d+hz|mini|small|large|nano|pico|tiny|micro|lite|medium|base|preview|beta|tts|model|models|multilingual|[a-z]{2}|\d+voices|arabic|english|japanese)$/i;
/** Sizes and languages of one release belong together: gradium/phonon-40m-de and phonon-31m-en are both gradium/phonon. */
export function familyOf(id) {
  const [owner, name = ""] = id.toLowerCase().split("/"), parts = name.split(/[-_ ]+/).filter(Boolean);
  const kept = parts.filter((p, i) => i === 0 || !VARIANT.test(p));
  return `${owner}/${kept.join("-")}`;
}

const body = (readme) => readme.replace(/^---\n[\s\S]*?\n---\n?/, "");
const plain = (s) => s.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/<[^>]+>/g, " ").replace(/[*`#>|]/g, " ").replace(/\s+/g, " ").trim();
/** Sentences of the page that speak about the terms, in the page's own words. */
export const termLines = (readme) => body(readme).split("\n").map(plain).filter((l) => /licen[sc]e|commercial|non-?commercial|terms of use|research (use|purposes?) only|permitted|prohibited/i.test(l));

export const hash = (s) => createHash("sha256").update(s).digest("hex").slice(0, 16);
/** Changes whenever anything about the terms changes: the label, a license file, or a sentence about them. */
export function fingerprint({ card, licenseFiles, readme }) {
  return hash(JSON.stringify([card?.license ?? null, card?.license_name ?? null, card?.license_link ?? null,
    Object.entries(licenseFiles).sort(([a], [b]) => a.localeCompare(b)).map(([n, t]) => [n, hash(t.replace(/\s+/g, " ").trim())]), termLines(readme)]));
}

const quote = (readme, test) => {
  for (const line of body(readme).split("\n")) for (const s of plain(line).split(/(?<=[.!?])\s+/)) if (s.length > 15 && s.length < 240 && test.test(s)) return s;
  return null;
};
const WEIGHTS = [/\.safetensors$/, /\.(pt|pth|bin|ckpt|nemo)$/, /\.onnx$/, /\.gguf$/];
export function weightBytes(files) {
  for (const kind of WEIGHTS) { const hit = files.filter((f) => kind.test(f.rfilename) && f.size > 0); if (hit.length) return hit.reduce((n, f) => n + f.size, 0); }
  return null;
}
export const githubRepo = (readme) => { const m = readme.match(/https?:\/\/github\.com\/([\w.-]+\/[\w.-]+)/); return m ? m[1].replace(/\.git$/, "").replace(/[.)]+$/, "") : null; };

/** What the page itself says. A fact we do not find stays null; nothing is guessed. */
export function facts(m, readme) {
  const card = m.cardData ?? {}, page = `https://huggingface.co/${m.id}`;
  const languages = [...new Set(list(card.language).map((l) => l.toLowerCase()).filter((l) => /^[a-z]{2,3}(-[a-z]+)?$/.test(l)))];
  const license = card.license ? (card.license === "other" ? card.license_name ?? "other" : card.license) : null;
  return {
    license: { value: Array.isArray(license) ? license.join(", ") : license, source: page },
    languages: { value: languages.length ? languages : null, source: page },
    parameters: { value: m.safetensors?.total ?? null, source: page },
    download_bytes: { value: weightBytes(m.siblings ?? []), source: `${page}/tree/main` },
    hardware: { value: quote(readme, /\b(V?RAM|CPU|GPU|Raspberry|real-?time factor|RTF)\b/i), source: page },
    cloning: { value: quote(readme, /voice[- ]clon|zero-shot|reference audio/i), source: page },
    needs_account: { value: !!m.gated, source: page },
  };
}

/**
 * Compares one listed page with the terms we read. A machine never gives the answer about paid work: it only says
 * "same" (our answer stands), "changed" (the site falls back to "Check first") or "unknown" (not reached today).
 */
export function compareTerms(print, known) {
  if (!print) return "unknown";
  return print === known ? "same" : "changed";
}

/** Everything that waits for a person, with the day it first waited. */
export function waiting(items, before = {}, today) {
  return Object.fromEntries(items.map((i) => [i.key, { ...i, since: before[i.key]?.since ?? today }]));
}
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
/** At most one message a day: only when something is new, or has just waited longer than three days. */
export function digest(now, before, today) {
  // Older models we never listed are our own backlog. They are kept and counted elsewhere, never announced.
  const all = Object.values(now).filter((i) => i.kind !== "older"), fresh = all.filter((i) => !before[i.key]), late = all.filter((i) => days(i.since, today) > 3), newlyLate = late.filter((i) => days(i.since, today) === 4);
  if (!fresh.length && !newlyLate.length) return null;
  const names = (l) => l.slice(0, 8).map((i) => i.text).join("; ") + (l.length > 8 ? `; and ${l.length - 8} more` : ""), of = (kind) => fresh.filter((i) => i.kind === kind);
  return ["OpenSpeech model list", of("new").length && `New models to read: ${names(of("new"))}.`, of("terms").length && `Terms changed, now shown as "Check first": ${names(of("terms"))}.`,
    of("gone").length && `Page gone: ${names(of("gone"))}.`, of("package").length && `Install packages: ${names(of("package"))}`, late.length && `Waiting longer than three days: ${names(late)}.`, `${all.length} waiting in all.`].filter(Boolean).join("\n");
}
