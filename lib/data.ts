import modelsData from "@/data/models.json";
import scriptsData from "@/data/scripts.json";
import type { Model, Script, ScriptId, Voice } from "./types";

export const models = modelsData as Model[];
export const scripts = scriptsData as Record<ScriptId, Script>;

/** What the recordings of this model say, in their own language. */
export const spokenText = (m: Model, id: ScriptId) => m.sample_texts?.[id] ?? scripts[id].text;

export function getModel(id: string): Model | undefined {
  return models.find((m) => m.id === id);
}

/** Undefined for models we have no recording of. */
export function getDefaultVoice(model: Model): Voice | undefined {
  return (
    model.voices.find((v) => v.id === model.default_voice) ?? model.voices[0]
  );
}

/** The whole list was checked on this day or later. */
export const listCheckedOn = () => models.reduce((oldest, m) => (m.checked_on < oldest ? m.checked_on : oldest), models[0].checked_on);

export const isIndexable = (m: Model) => m.indexable !== false;

/** Newest first, by the day the publisher released them. */
export const newestModels = [...models].filter((m) => m.release_date).sort((a, b) => b.release_date!.localeCompare(a.release_date!) || a.name.localeCompare(b.name));

export function hasSamples(m: Model): boolean {
  return m.voices.some((v) => v.samples.neutral);
}

const longDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
/** Whether we tried the install command and the first example ourselves, in one plain line. */
export function ranByUs(m: Model): string {
  const r = m.ran_by_us;
  if (!r) return m.not_run_reason ? `Not run by us. ${m.not_run_reason}` : "Not run by us.";
  const minutes = r.minutes_to_first_sound;
  return `We ran ${r.version ?? "this"} on ${longDate(r.on)}, ${r.machine}. First sound after about ${minutes === 1 ? "1 minute" : `${minutes} minutes`}, install and downloads included.${r.story ? ` It read a story of 103 words (${Math.round(r.story.audio_seconds)} seconds of sound) in ${r.story.seconds < 10 ? r.story.seconds.toFixed(1).replace(".0", "") : Math.round(r.story.seconds)} seconds.` : ""}${r.memory_gb ? ` It used up to ${r.memory_gb} GB of memory.` : ""}${r.note ? ` ${r.note}` : ""}`;
}
