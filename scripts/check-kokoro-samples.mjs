import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const read = async path => JSON.parse(await readFile(path, 'utf8'));
const samples = await read('data/kokoro-samples.json');
const manifest = await read('data/hosted-manifest.json');
const model = manifest.models.find(m => m.id === 'kokoro-82m');
assert.equal(samples.providerVersion, model.providerVersion);
assert.deepEqual(samples.voices.map(v => v.id).sort(), model.voices.map(v => v.id).sort());
assert.deepEqual(samples, await read('public/data/kokoro-sample-provenance.json'));
let count = 0;
for (const voice of samples.voices) {
  for (const script of ['neutral', 'emotional', 'numbers']) {
    const sample = voice.samples[script];
    assert(sample.sample.startsWith(`/samples/kokoro-hosted-v1/${voice.id}/`));
    const bytes = await readFile(`public${sample.sample}`);
    assert.equal(bytes.length, sample.bytes);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), sample.sha256);
    assert(sample.durationSeconds > 0 && sample.sampleRate === 24000);
    count++;
  }
}
console.log(`${count} matching Kokoro samples verified against the hosted voice/version contract.`);
