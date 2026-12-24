import test from "node:test";
import assert from "node:assert/strict";
import { isIndexable, listCheckedOn, models, newestModels } from "../lib/data";

test("a page only goes to Google when it says more than name and license", () => {
  for (const m of models.filter((m) => m.fact_sources && isIndexable(m)))
    for (const field of ["about", "install", "hardware_notes", "best_for", "limitations"] as const) assert(m[field], `${m.id}: ${field}`);
});
test("the check date of the list is the oldest one, and the newest models come first", () => {
  assert(models.every((m) => m.checked_on >= listCheckedOn()));
  assert.deepEqual(newestModels.map((m) => m.release_date), newestModels.map((m) => m.release_date).sort().reverse());
});
test("one page per family: no version is listed as a model of its own", () => {
  const own = new Set(models.map((m) => m.hf_url));
  for (const m of models) for (const v of m.versions ?? []) assert(v.hf_url === m.hf_url || !own.has(v.hf_url), v.hf_url);
});
