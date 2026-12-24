import test from "node:test";
import assert from "node:assert/strict";
import { models } from "../lib/data";
import { commercialStatus } from "../lib/model-eligibility";
import { paidWork, paidWorkGroup } from "../lib/paid-work";

const of = (id: string) => paidWork(models.find((m) => m.id === id)!);

test("every model has a plain paid-work answer with a reason and a publisher source", () => {
  for (const model of models) {
    const { label, reason, source } = paidWork(model);
    assert.match(label, /^(Free to use in paid work(, with credit)?|Check first|Not for paid work)$/, model.id);
    assert.match(source, /^https:\/\/(huggingface\.co|github\.com|www\.nvidia\.com)\/./, model.id);
    assert(reason.length < 110, model.id);
    assert.equal(label.startsWith("Free"), commercialStatus(model) === "permissive", model.id);
    // "Read the license" alone tells nobody why: every other answer carries its own reason.
    if (paidWorkGroup(model) !== "permissive") assert.notEqual(reason, "Read the license before you use it in paid work.", model.id);
  }
});
test("weights under an attribution license ask for credit, and noncommercial tags never read as free", () => {
  for (const model of models) {
    const weights = model.license_review!.weights;
    if (/CC-BY-NC|noncommercial|Research License/i.test(weights)) assert.equal(paidWork(model).label, "Not for paid work", model.id);
    if (/^CC-BY-4/.test(weights) && paidWorkGroup(model) === "permissive") assert.match(paidWork(model).label, /with credit$/, model.id);
  }
  assert.equal(of("kyutai-tts").label, "Check first");
  assert.equal(of("step-audio-editx").label, "Check first");
});
