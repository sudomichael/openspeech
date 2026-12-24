import benchmark from '../public/data/open-model-benchmark.json';
export const REVIEW_VERSION = 'open-speech-2026-09-20-v1';
export const REVIEW_SCRIPTS = ['short', 'paragraph', 'long'] as const;
export const REVIEW_ENGINES = ['kokoro-82m', 'qwen3-tts', 'chatterbox-turbo', 'soprano', 'pocket', 'voxcpm2'];
export type ListeningRating = { engine: string; naturalness: number; pronunciation: number; missingWords: boolean; unwantedSounds: boolean; usable: boolean };
export type ListeningReview = { version: string; id: string; listener: string; script: string; relationship: 'team' | 'independent'; english: 'native' | 'fluent' | 'learning'; device: 'headphones' | 'speakers'; ratings: ListeningRating[] };
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
export function validReview(value: unknown): value is ListeningReview {
  if (!value || typeof value !== 'object') return false;
  const r = value as ListeningReview;
  if (r.version !== REVIEW_VERSION || !uuid.test(r.id) || !uuid.test(r.listener) || !REVIEW_SCRIPTS.some(s => s === r.script) || !['team', 'independent'].includes(r.relationship) || !['native', 'fluent', 'learning'].includes(r.english) || !['headphones', 'speakers'].includes(r.device) || !Array.isArray(r.ratings) || r.ratings.length !== 6) return false;
  const seen = new Set();
  return r.ratings.every(p => {
    if (!p || !REVIEW_ENGINES.includes(p.engine) || seen.has(p.engine)) return false;
    seen.add(p.engine);
    return [p.naturalness, p.pronunciation].every(n => Number.isInteger(n) && n >= 1 && n <= 5) && [p.missingWords, p.unwantedSounds, p.usable].every(b => typeof b === 'boolean');
  });
}
export function reviewClip(engine: string, script: string) {
  const hosted = benchmark.results.find(r => r.model === engine && r.script === script);
  const local = benchmark.local.find(r => r.engine === engine)?.results.find(r => r.script === script);
  const r = hosted ?? local;
  if (!r) throw Error('Unknown benchmark recording.');
  return { sample: r.sample, text: 'input' in r ? r.input.text : r.text, sha256: r.sha256 };
}
export function shuffleEngines(random: () => number): string[] {
  const engines = [...REVIEW_ENGINES];
  for (let i = engines.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [engines[i], engines[j]] = [engines[j], engines[i]]; }
  return engines;
}
