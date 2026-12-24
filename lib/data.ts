import modelsData from "@/data/models.json";
import scriptsData from "@/data/scripts.json";
import type { Model, Script, ScriptId, Voice } from "./types";

export const models = modelsData as Model[];
export const scripts = scriptsData as Record<ScriptId, Script>;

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
export const listCheckedOn = models.reduce((oldest, m) => (m.checked_on < oldest ? m.checked_on : oldest), models[0].checked_on);

export const isIndexable = (m: Model) => m.indexable !== false;

/** Newest first, by the day the publisher released them. */
export const newestModels = [...models].filter((m) => m.release_date).sort((a, b) => b.release_date!.localeCompare(a.release_date!) || a.name.localeCompare(b.name));

export function hasSamples(m: Model): boolean {
  return m.voices.some((v) => v.samples.neutral);
}
