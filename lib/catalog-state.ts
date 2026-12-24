import terms from "@/data/catalog-terms.json";
import { models } from "./data";
import type { Model } from "./types";

/** What the daily check writes under this key; see scripts/catalog/run.mjs. */
export type CatalogState = { checked_at: string; models: Record<string, { print: string | null; checked_on: string | null; gone?: boolean }> };
const KEY = "openspeech:catalog:v1";
const released = new Map(models.map((m) => [m.id, m.checked_on]));

/**
 * Puts the newest check onto the released entries. The date moves only when the page was really read that day. When the
 * terms differ from the ones we read, or the page is gone, the answer about paid work falls back to "Check first".
 */
export function applyState(list: Model[], state: CatalogState | null, known: Record<string, string>) {
  for (const m of list) {
    const base = released.get(m.id) ?? m.checked_on, seen = state?.models[m.id];
    m.checked_on = seen?.checked_on && seen.checked_on > base ? seen.checked_on : base;
    // Only a check from after the release counts: one from the release day may have seen terms we have read since.
    // Compared with the terms of THIS release: once we have read the new terms and released them, the warning ends by itself.
    m.terms_changed = Boolean(seen && seen.checked_on && seen.checked_on > base && (seen.gone || (seen.print && seen.print !== known[m.id])));
  }
}

/** Call at the top of a server page. Reads the store at most once an hour; without an answer the release's own dates stay. */
export async function refreshModels() {
  const url = process.env.KV_REST_API_URL, token = process.env.KV_REST_API_READ_ONLY_TOKEN ?? process.env.KV_REST_API_TOKEN;
  if (!url || !token) return;
  try {
    const r = await fetch(`${url}/get/${encodeURIComponent(KEY)}`, { headers: { Authorization: `Bearer ${token}` }, next: { revalidate: 3600 }, signal: AbortSignal.timeout(4000) });
    if (!r.ok) return;
    const { result } = (await r.json()) as { result: string | null };
    if (result) applyState(models, JSON.parse(result), terms);
  } catch { /* The site must not depend on the store. */ }
}
