import test from 'node:test';
import assert from 'node:assert/strict';
import { commercialStatus } from '../lib/model-eligibility';
import { models } from '../lib/data';
test('a permissive label alone cannot qualify an unreviewed model', () => {
  const model = { ...models[0], license: 'Apache-2.0', commercial_use: 'permissive' as const, license_review: undefined };
  assert.equal(commercialStatus(model), 'unreviewed');
  assert.equal(commercialStatus(models.find(m => m.id === 'fish-audio-s2-pro')!), 'noncommercial');
  assert.equal(commercialStatus(models.find(m => m.id === 'higgs-audio-v2')!), 'conditional');
});
test('every catalog entry has source evidence while unresolved terms remain ineligible', () => {
  for (const model of models) {
    assert(model.license_review?.checked_at, model.id);
    assert(model.license_review.sources.length > 0, model.id);
    assert.notEqual(commercialStatus(model), 'unreviewed', model.id);
  }
  assert.equal(commercialStatus(models.find(m => m.id === 'step-audio-editx')!), 'unresolved');
  assert.equal(commercialStatus(models.find(m => m.id === 'indextts2')!), 'conditional');
});
