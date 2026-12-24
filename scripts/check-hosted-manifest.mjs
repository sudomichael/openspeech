import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

// Read-only release gate: the directory must not advertise stale hosted prices.
const endpoint = process.argv[2] ?? 'https://app.openspeech.dev/api/models';
const checkedIn = JSON.parse(await readFile(new URL('../data/hosted-manifest.json', import.meta.url), 'utf8'));
const response = await fetch(endpoint, { signal: AbortSignal.timeout(15000) });
assert.equal(response.status, 200, 'Hosted catalog must be available');
const live = await response.json();
assert.deepEqual(checkedIn, live, 'Refresh the reviewed directory manifest from the app before releasing');
console.log(`Hosted manifest matches ${live.version}: ${live.models.length} model presets.`);
