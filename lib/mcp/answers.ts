import manifest from "@/data/hosted-manifest.json";
import { models, getDefaultVoice, hasSamples, ranByUs } from "@/lib/data";
import { comparisonFor } from "@/lib/comparisons";
import { RECOMMENDED_IDS } from "@/lib/recommendations";
import { CLOUD_URL, SITE_URL, languageNames } from "@/lib/site";
import type { Model } from "@/lib/types";

/**
 * What the MCP tools answer. Everything here comes from the same public data
 * files as the pages, so an answer can never say more than the site does.
 */

export type Link = (path: string) => string;
export type Need = {
  language?: string;
  commercial_use?: boolean;
  voice_cloning?: boolean;
  streaming?: boolean;
  runs_on_cpu?: boolean;
  max_vram_gb?: number;
  purpose?: string;
};
export type Answer = { text: string; data: Record<string, unknown>; ok: boolean };

const MAX_RESULTS = 5;

/** Tags links so visits that start from an answer can be counted. */
export function linker(source: string): Link {
  return (path) => {
    const url = new URL(path, SITE_URL);
    url.searchParams.set("utm_source", source);
    url.searchParams.set("utm_medium", "mcp");
    return url.toString();
  };
}

const plain = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "");

const LANGUAGE_CODES: Record<string, string> = (() => {
  const names = new Intl.DisplayNames(["en"], { type: "language", fallback: "none" });
  const out: Record<string, string> = {};
  for (const code of new Set(models.flatMap((m) => m.languages))) {
    out[plain(code)] = code;
    // Some catalog entries are dialect names, not language codes.
    const name = /^[a-z]{2,3}$/.test(code) ? names.of(code) : undefined;
    if (name) out[plain(name)] = code;
    out[plain(languageNames([code]))] = code;
  }
  out.mandarin = "zh";
  return out;
})();

/** "German", "de" and "de-DE" all mean de; undefined when no model speaks it. */
export function languageCode(value: string): string | undefined {
  return LANGUAGE_CODES[plain(value)] ?? LANGUAGE_CODES[plain(value.split(/[-_]/)[0])];
}

export function findModel(name: string): Model | undefined {
  const want = plain(name);
  if (!want) return undefined;
  const exact = models.find((m) => plain(m.id) === want || plain(m.name) === want);
  if (exact) return exact;
  // "Kokoro" or "XTTS": the shortest name that starts with it, else contains it.
  const by = (test: (m: Model) => boolean) =>
    models.filter(test).sort((a, b) => a.name.length - b.name.length)[0];
  if (want.length < 3) return undefined;
  return (
    by((m) => plain(m.name).startsWith(want) || plain(m.id).startsWith(want)) ??
    by((m) => plain(m.name).includes(want))
  );
}

const licenseLine = (m: Model) => {
  if (m.terms_changed) return `${m.license}: check first. The publisher's page changed after we read its terms (seen ${m.checked_on})`;
  const verdict = {
    permissive: "commercial use allowed by the license",
    conditional: "commercial use only under conditions",
    noncommercial: "not for commercial use",
    unreviewed: "commercial use not reviewed",
    unresolved: "commercial use unclear",
  }[m.commercial_use ?? "unreviewed"];
  return `${m.license}: ${verdict} (checked ${m.checked_on})`;
};
const hardwareLine = (m: Model) =>
  m.vram_gb === 0
    ? "runs on a CPU"
    : m.vram_gb
      ? `about ${m.vram_gb} GB of GPU memory`
      : "GPU memory not stated";

function facts(m: Model, link: Link) {
  return {
    id: m.id,
    name: m.name,
    summary: m.tagline,
    license: licenseLine(m),
    commercial_use: m.terms_changed ? "conditional" : m.commercial_use ?? "unreviewed",
    hardware: hardwareLine(m),
    voice_cloning: m.voice_cloning,
    streaming: m.streaming,
    languages: languageNames(m.languages),
    recordings: hasSamples(m),
    page: link(`/models/${m.id}`),
  };
}

/** The finished file without any setup: only for models the studio offers. */
function studio(m: Model, link: Link) {
  const hosted = manifest.models.find((h) => h.id === m.id);
  if (!hosted) return undefined;
  const cents = hosted.creditsPer1000 * manifest.centsPerCredit;
  const path = m.id === "kokoro-82m" ? "/studio/voiceover" : `/studio?model=${m.id}`;
  return {
    url: link(new URL(path, CLOUD_URL).toString()),
    text: `Without installing anything: the paid OpenSpeech studio makes English recordings with ${m.name} at $${(cents / 100).toFixed(2)} per 1,000 characters (small minimum per recording, prepaid credits from $5, no free recordings). The price is shown before you record.`,
  };
}

function order(a: Model, b: Model) {
  const score = (m: Model) => {
    const pick = RECOMMENDED_IDS.indexOf(m.id);
    return (
      (pick >= 0 ? 100 - pick : 0) +
      (m.commercial_use === "permissive" ? 20 : 0) +
      (m.editorial?.rank ? 10 : 0) +
      (hasSamples(m) ? 6 : 0) +
      (m.reviewed_at ? 3 : 0) -
      (m.newer_model_id ? 8 : 0)
    );
  };
  return score(b) - score(a);
}

const PURPOSE_STOP = new Set(["the", "and", "for", "with", "that", "voice", "speech", "text", "tts", "model", "need", "want"]);
function purposeHits(m: Model, purpose?: string) {
  if (!purpose) return 0;
  const words = [...new Set(purpose.toLowerCase().match(/[a-z]{3,}/g) ?? [])].filter((w) => !PURPOSE_STOP.has(w));
  const about = `${m.category} ${m.tagline} ${m.best_for ?? ""} ${m.editorial?.good_for ?? ""}`.toLowerCase();
  return words.filter((w) => about.includes(w.replace(/(ing|s)$/, ""))).length;
}

export function findModels(need: Need, link: Link): Answer {
  const language = need.language ? languageCode(need.language) : undefined;
  if (need.language && !language)
    return {
      ok: false,
      text: `No open-source text-to-speech model in this directory lists "${need.language}" as a language. Languages covered: ${languageNames([...new Set(models.flatMap((m) => m.languages))])}.`,
      data: { matches: 0, models: [] },
    };
  const wantsHardware = need.runs_on_cpu || need.max_vram_gb !== undefined;
  const fits = models.filter(
    (m) =>
      (!language || m.languages.includes(language)) &&
      (!need.commercial_use || ["permissive", "conditional"].includes(m.commercial_use ?? "")) &&
      (!need.voice_cloning || m.voice_cloning) &&
      (!need.streaming || m.streaming),
  );
  const known = fits.filter(
    (m) =>
      !wantsHardware ||
      (m.vram_gb !== null && m.vram_gb <= (need.runs_on_cpu ? 0 : need.max_vram_gb!)),
  );
  const unknown = wantsHardware ? fits.filter((m) => m.vram_gb === null).length : 0;
  const ranked = [...known].sort(
    (a, b) => purposeHits(b, need.purpose) - purposeHits(a, need.purpose) || order(a, b),
  );
  const top = ranked.slice(0, MAX_RESULTS);
  if (!top.length)
    return {
      ok: true,
      text: `None of the ${models.length} models in the directory meets all of these needs together.${unknown ? ` ${unknown} more would fit but do not state their GPU memory.` : ""} Drop one need and ask again, or browse: ${link("/directory")}`,
      data: { matches: 0, models: [], browse: link("/directory") },
    };
  const heard = top.filter(hasSamples).slice(0, 3);
  const compare = heard.length > 1 ? link(`/compare?ids=${heard.map((m) => m.id).join(",")}`) : undefined;
  const foreign = language !== undefined && language !== "en";
  const lines = top.map((m, i) => {
    const why = m.best_for ?? m.editorial?.good_for ?? m.tagline;
    return `${i + 1}. ${m.name}: ${why.replace(/\.$/, "")}. ${hardwareLine(m)}; ${licenseLine(m)}; voice cloning ${m.voice_cloning ? "yes" : "no"}.${m.limitations ? ` Limits: ${m.limitations}` : ""} ${hasSamples(m) ? "Listen" : "Details (no recording yet)"}: ${link(`/models/${m.id}`)}`;
  });
  // The studio records English only, so it is no answer to another language.
  const hosted = foreign ? undefined : top.map((m) => studio(m, link)).find(Boolean);
  const filtered = Object.entries(need).some(([key, value]) => key !== "purpose" && value !== undefined && value !== false);
  return {
    ok: true,
    text: [
      filtered
        ? `${known.length} of ${models.length} open-source text-to-speech models fit.${known.length > top.length ? ` The first ${top.length}:` : ""}`
        : `The closest of ${models.length} open-source text-to-speech models:`,
      ...lines,
      unknown ? `${unknown} more fit but do not state their GPU memory, so they are left out.` : "",
      compare ? `Hear ${heard.map((m) => m.name).join(", ")} read the same script side by side${foreign ? " (the recordings are in English)" : ""}: ${compare}` : "",
      hosted ? `${hosted.text} ${hosted.url}` : "",
      "Read the license itself before you ship.",
    ].filter(Boolean).join("\n"),
    data: { matches: known.length, models: top.map((m) => facts(m, link)), ...(compare ? { compare } : {}), ...(hosted ? { studio: hosted.url } : {}) },
  };
}

function missing(names: string[], link: Link): Answer {
  return {
    ok: false,
    text: `Not in the directory: ${names.map((n) => `"${n}"`).join(", ")}. It lists open-source text-to-speech models only, not services such as ElevenLabs. Use find_tts_model to search by need, or browse: ${link("/directory")}`,
    data: { not_found: names, known: models.map((m) => m.name) },
  };
}

export function compareModels(names: string[], link: Link): Answer {
  const found = names.map((n) => findModel(n));
  const lost = names.filter((_, i) => !found[i]);
  if (lost.length) return missing(lost, link);
  const picked = [...new Map((found as Model[]).map((m) => [m.id, m])).values()];
  if (picked.length < 2)
    return { ok: false, text: `Those names are the same model (${picked[0].name}). Give two different models.`, data: { models: [picked[0].id] } };
  const written = picked.length === 2 ? comparisonFor(picked[0].id, picked[1].id) : undefined;
  const page = link(written ? `/compare/${written.slug}` : `/compare?ids=${picked.map((m) => m.id).join(",")}`);
  const row = (label: string, value: (m: Model) => string) =>
    `| ${label} | ${picked.map((m) => value(m).replace(/\|/g, "/")).join(" | ")} |`;
  return {
    ok: true,
    text: [
      written?.summary ?? "",
      `| | ${picked.map((m) => m.name).join(" | ")} |`,
      `|---|${picked.map(() => "---").join("|")}|`,
      row("Good for", (m) => m.best_for ?? m.editorial?.good_for ?? m.tagline),
      row("License", licenseLine),
      row("Hardware", hardwareLine),
      row("Size", (m) => m.params),
      row("Voice cloning", (m) => (m.voice_cloning ? "yes" : "no")),
      row("Streaming", (m) => (m.streaming ? "yes" : "no")),
      row("Languages", (m) => languageNames(m.languages)),
      row("Limits", (m) => m.limitations ?? "none noted"),
      `${picked.every(hasSamples) ? "Hear them read the same script" : "Open the comparison (not every model has a recording yet)"}: ${page}`,
    ].filter(Boolean).join("\n"),
    data: { models: picked.map((m) => facts(m, link)), page },
  };
}

export function modelDetails(name: string, link: Link): Answer {
  const m = findModel(name);
  if (!m) return missing([name], link);
  const sample = getDefaultVoice(m)?.samples.neutral;
  const newer = m.newer_model_id ? findModel(m.newer_model_id) : undefined;
  const hosted = studio(m, link);
  const page = link(`/models/${m.id}`);
  return {
    ok: true,
    text: [
      `${m.name}: ${m.about ?? m.tagline}`,
      `License: ${licenseLine(m)}.${m.license_review?.notes ? ` ${m.license_review.notes}` : ""}`,
      `Hardware: ${hardwareLine(m)}. Size: ${m.params}. Voice cloning: ${m.voice_cloning ? "yes" : "no"}. Streaming: ${m.streaming ? "yes" : "no"}.`,
      `Languages: ${languageNames(m.languages)}.`,
      m.limitations ? `Limits: ${m.limitations}` : "",
      newer ? `Newer version in the directory: ${newer.name}.` : "",
      `Install: ${m.install}`,
      ranByUs(m),
      m.install_note ? `Correction: ${m.install_note}` : "",
      m.quickstart ? `Example:\n${m.quickstart}` : "",
      `Code: ${m.repo_url}`,
      `${hasSamples(m) ? "Listen to every voice" : "Page (no recording yet)"}: ${page}`,
      hosted ? `${hosted.text} ${hosted.url}` : "",
    ].filter(Boolean).join("\n"),
    data: { ...facts(m, link), install: m.install, repository: m.repo_url, ...(sample ? { sample_audio: new URL(sample, SITE_URL).toString() } : {}), ...(hosted ? { studio: hosted.url } : {}) },
  };
}
