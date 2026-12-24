/** The shape of a spoken line, measured from its recording: when each word is said, how loud and how high. */
export type SpokenWord = { text: string; start: number; end: number; loud: number; pitch: number };
export type SpokenTake = { duration: number; peaks: number[]; words: SpokenWord[] };

export const PEAKS = 160;
const FRAME = 0.01;

const round = (n: number) => Math.round(n * 1000) / 1000;
const median = (values: number[]) => values.length ? [...values].sort((a, b) => a - b)[values.length >> 1] : 0;

function frames(samples: Float32Array, rate: number) {
  const size = Math.max(1, Math.round(rate * FRAME));
  return Array.from({ length: Math.floor(samples.length / size) }, (_, i) => {
    let sum = 0;
    for (let n = i * size; n < (i + 1) * size; n++) sum += samples[n] ** 2;
    return Math.sqrt(sum / size);
  });
}

/** Rough time a word takes to say: longer words take longer, and digits are read out as words. */
const weight = (word: string) => [...word].reduce((n, c) => n + (/\d/.test(c) ? 4 : /[\p{L}]/u.test(c) ? 1 : 0), 1.5);

/** Word times estimated from the length of each word, counting only the time somebody is speaking. */
export function estimateTimes(words: string[], level: number[]): [number, number][] {
  const threshold = Math.max(...level, 0) * 0.05;
  const spoken = level.map((v) => v > threshold ? 1 : 0) as number[];
  const total = spoken.reduce((a, b) => a + b, 0), weights = words.map(weight), all = weights.reduce((a, b) => a + b, 0);
  const ends: number[] = [];
  let frame = 0, count = 0, target = 0;
  for (const w of weights) {
    target += (w / all) * total;
    while (frame < spoken.length && count + spoken[frame] <= target + 1e-6) count += spoken[frame++];
    ends.push(frame * FRAME);
  }
  return words.map((_, i) => [i ? ends[i - 1] : Math.max(0, spoken.indexOf(1)) * FRAME, ends[i]]);
}

/** Median pitch in Hz between two times, or 0 where the voice is whispered or silent. */
function pitchBetween(samples: Float32Array, rate: number, from: number, to: number) {
  const step = Math.max(1, Math.round(rate / 8000)), r = rate / step, size = Math.round(r * 0.04), found: number[] = [];
  const at = (i: number) => samples[i * step] ?? 0;
  for (let t = from; t + 0.06 < to; t += 0.02) {
    const start = Math.round(t * r);
    const first = Math.floor(r / 400), scores: number[] = [];
    for (let l = first; l <= r / 70; l++) {
      let same = 0, a = 0, b = 0;
      for (let i = start; i < start + size; i++) { same += at(i) * at(i + l); a += at(i) ** 2; b += at(i + l) ** 2; }
      scores.push(same / (Math.sqrt(a * b) || 1));
    }
    // The first peak close to the best one is the voice; later ones are the same wave counted twice.
    const best = Math.max(...scores);
    const peak = scores.findIndex((v, k) => k > 0 && v >= best * 0.9 && v >= scores[k - 1] && v >= (scores[k + 1] ?? 0));
    if (best > 0.6 && peak > 0) found.push(r / (first + peak));
  }
  return median(found);
}

export function measureLine(samples: Float32Array, rate: number, line: string, known?: [number, number][]): SpokenTake {
  const words = line.trim().split(/\s+/).filter(Boolean), level = frames(samples, rate);
  const times = known?.length === words.length ? known : estimateTimes(words, level);
  const loudness = times.map(([a, b]) => {
    const part = level.slice(Math.floor(a / FRAME), Math.max(Math.floor(a / FRAME) + 1, Math.ceil(b / FRAME))).sort((x, y) => y - x);
    return part.slice(0, Math.max(1, part.length >> 1)).reduce((x, y) => x + y, 0) / Math.max(1, part.length >> 1);
  });
  // Half measured level, half order from quietest to loudest, so one stressed word does not flatten all the others.
  const low = Math.min(...loudness), span = Math.max(...loudness) - low || 1, order = [...loudness].sort((a, b) => a - b);
  const loud = (v: number) => ((v - low) / span + order.indexOf(v) / Math.max(1, order.length - 1)) / 2;
  const pitches = times.map(([a, b]) => pitchBetween(samples, rate, a, b)), middle = median(pitches.filter(Boolean));
  const peaks = Array.from({ length: PEAKS }, (_, i) => {
    const part = level.slice(Math.floor(i * level.length / PEAKS), Math.max(Math.floor(i * level.length / PEAKS) + 1, Math.floor((i + 1) * level.length / PEAKS)));
    return Math.max(0, ...part);
  }), top = Math.max(...peaks) || 1;
  return {
    duration: round(samples.length / rate),
    peaks: peaks.map((p) => Math.round(p / top * 100) / 100),
    words: words.map((text, i) => ({
      text, start: round(times[i][0]), end: round(times[i][1]), loud: round(loud(loudness[i])),
      // Semitones away from the voice's own middle, so deep and high voices use the same height on the page.
      pitch: pitches[i] && middle ? Math.max(-6, Math.min(6, Math.round(12 * Math.log2(pitches[i] / middle) * 10) / 10)) : 0,
    })),
  };
}

export async function measureBlob(blob: Blob, line: string) {
  const audio = await new OfflineAudioContext(1, 1, 24000).decodeAudioData(await blob.arrayBuffer());
  return measureLine(audio.getChannelData(0), audio.sampleRate, line);
}
