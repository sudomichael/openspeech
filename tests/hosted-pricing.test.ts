import test from 'node:test';
import assert from 'node:assert/strict';
import { HOSTED_MANIFEST, recordingQuote } from '../lib/hosted-pricing';

const kokoro = HOSTED_MANIFEST.models.find(m => m.id === 'kokoro-82m')!;
test('recording minimum applies to each job, not aggregated characters', () => {
  assert.equal(recordingQuote(kokoro, 'x'.repeat(100), 10).totalCredits, 10);
  assert.equal(recordingQuote(kokoro, 'x'.repeat(1000)).totalCredits, 2);
  assert.equal(recordingQuote(kokoro, 'x'.repeat(1001)).totalCredits, 3);
});
test('quotes count Unicode code points and enforce byte and character limits', () => {
  assert.equal(recordingQuote(kokoro, '  🎤🎤  ').characters, 2);
  assert.equal(recordingQuote(kokoro, '  🎤🎤  ').bytes, 8);
  assert.equal(recordingQuote(kokoro, '🎤'.repeat(1000)).valid, true);
  assert.equal(recordingQuote(kokoro, '🎤'.repeat(1001)).valid, false);
  assert.equal(recordingQuote(kokoro, 'x'.repeat(2001)).valid, false);
  assert.equal(recordingQuote(kokoro, '  ').valid, false);
});
test('invalid recording counts cannot produce an accepted quote', () => {
  for (const count of [0, -1, 1.5, Infinity, NaN, 1001])
    assert.equal(recordingQuote(kokoro, 'Hello', count).valid, false);
});
