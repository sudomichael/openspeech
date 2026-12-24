import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import SamplePlayer from '@/components/SamplePlayer';
import TrackedLink from '@/components/TrackedLink';
import evidence from '@/public/data/open-model-benchmark.json';
export const metadata: Metadata = {
  title: 'Open speech benchmarks: same-script audio and timings',
  description: 'Listen to Kokoro, Qwen3, Chatterbox Turbo, Soprano, Pocket and VoxCPM2 on the same scripts. Inspect the settings, the measured times and the limits of the test.',
  alternates: { canonical: '/benchmarks' },
};
const names: Record<string, string> = { 'kokoro-82m': 'Kokoro', 'qwen3-tts': 'Qwen3-TTS', 'chatterbox-turbo': 'Chatterbox Turbo', soprano: 'Soprano 1.1', pocket: 'Pocket TTS', voxcpm2: 'VoxCPM2' };
export default function Page() {
  const hosted = evidence.results.filter(r => r.script === 'paragraph');
  return <><Navbar /><main className="flex-1 w-full"><div className="mx-auto max-w-6xl px-6 py-12">
    <p className="text-sm text-fg-muted">Measured September 20, 2026 · Technical evaluation</p>
    <h1 className="text-4xl font-semibold mt-4">Open speech: listen to the evidence</h1>
    <p className="mt-5 max-w-3xl text-lg text-fg-muted">Six engines, the same original English scripts. These recordings show what our tested settings produced. Human listening responses are still being collected.</p>
    <p className="mt-4 max-w-3xl text-sm text-fg-muted">We completed 12 hosted runs and nine local runs. This small sample cannot establish a failure rate or an overall quality winner.</p>
    <section className="mt-7 border border-border rounded-xl p-5 max-w-3xl">
      <h2 className="text-xl font-semibold">Help evaluate the recordings</h2>
      <p className="mt-3 text-fg-muted">Score six clips with model names hidden until submission. Team and independent participant responses are kept separate; independence is self-reported.</p>
      <Link href="/benchmarks/listen" className="inline-block underline text-highlight mt-4">Start the listening review →</Link>
    </section>
    <h2 className="text-2xl font-semibold mt-10">Compare the same 238-character paragraph</h2>
    <blockquote className="my-5 border-l-2 border-border pl-5 text-fg-muted max-w-3xl">{hosted[0].input.text}</blockquote>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{hosted.map(r => <section key={r.model} className="border border-border rounded-xl bg-surface p-5">
      <h3 className="text-xl font-semibold">{names[r.model]}</h3><p className="text-xs text-fg-muted mt-2 mb-4">Replicate · {r.durationSeconds.toFixed(2)} seconds of audio</p>
      <SamplePlayer src={r.sample} label={`${names[r.model]} paragraph`} />
      <p className="text-sm mt-4">Observed request-to-result time: {(r.wallMs / 1000).toFixed(2)} seconds.</p>
      <Link className="underline text-sm inline-block mt-4" href={`/models/${r.model}`}>Model and license details</Link>
    </section>)}{evidence.local.map(engine => {
      const r = engine.results.find(r => r.script === 'paragraph')!;
      return <section key={engine.engine} className="border border-border rounded-xl bg-surface p-5">
        <h3 className="text-xl font-semibold">{names[engine.engine]}</h3><p className="text-xs text-fg-muted mt-2 mb-4">Local {engine.device.toUpperCase()} · {r.durationSeconds.toFixed(2)} seconds of audio</p>
        <SamplePlayer src={r.sample} label={`${names[engine.engine]} paragraph`} />
        <p className="text-sm mt-4">Generation after loading: {r.inferenceSeconds.toFixed(2)} seconds.</p>
        <p className="text-xs text-fg-muted mt-2">{engine.checkpoint} · macOS ARM64 · four PyTorch threads. These timings use a different environment and timing boundary from the hosted runs.</p>
      </section>;
    })}</div>
    <section className="mt-10 max-w-3xl space-y-4 text-sm text-fg-muted">
      <h2 className="text-2xl font-semibold text-fg">How these measurements were made</h2>
      <p>The hosted tests pin the adapter version and record every input setting, output duration, byte count and SHA-256 hash. Three scripts contain 105, 238 and 478 characters; Kokoro has additional repeat and 1,911-character checks. Audio decoding confirms a playable file, not that every word was pronounced correctly.</p>
      <p>Local tests use PyTorch 2.14.0 on macOS ARM64, four CPU threads and seed 42. VoxCPM2 uses Apple MPS with float32, guidance 2.0 and ten inference steps, without a reference voice, denoiser or compilation. Its first measured generation includes initial device warm-up. Soprano uses its Transformers backend; Pocket uses the original english_2026-01 checkpoint and Alba prompt. Loading and downloads are recorded separately. None of these local candidates is currently offered in the paid studio.</p>
      <p>Pocket TTS: <a className="underline" href="https://huggingface.co/kyutai/pocket-tts">Kyutai weights, CC-BY-4.0</a>, <a className="underline" href="https://github.com/kyutai-labs/pocket-tts">MIT code and voice documentation</a>. Voice reference: <a className="underline" href="https://huggingface.co/kyutai/tts-voices#alba-mackenna">Alba MacKenna, CC-BY-4.0</a>. These are new synthesized recordings of our original scripts, not the original voice recording or an endorsement.</p>
      <p><a className="underline text-highlight" href="/data/open-model-benchmark.json">Download all settings, measurements, hashes and sample paths</a></p>
      <h2 className="text-2xl font-semibold text-fg pt-5">Automated speech screening</h2>
      <p>We transcribed all 21 recordings with faster-whisper small.en and compared normalized words against the scripts. All decoded samples contain finite audio values. Two short clips triggered our transcript-difference threshold: Kokoro and VoxCPM2. Time formatting explains part of the difference; VoxCPM2’s transcript also renders “appointment” as “point.” Listening is needed to distinguish synthesis errors from recognition errors.</p>
      <p>This is a screening aid, not a human pronunciation score or a quality ranking. Review the original audio before drawing conclusions.</p>
      <p><a href="/data/automated-speech-check.json" className="underline text-highlight">Download automatic transcripts, signal checks and limitations</a></p>
      <h2 className="text-2xl font-semibold text-fg pt-5">Try the economical hosted workflow</h2>
      <p>Kokoro costs $0.02 per 1,000 characters with a $0.01 minimum per paragraph and whole-cent rounding. Choose one of eight voices, review your script’s total and export an MP3 or WAV. Credit packs start at $5.</p>
      <TrackedLink href="https://app.openspeech.dev/studio/voiceover" model="kokoro-82m" className="inline-block rounded-full bg-fg text-canvas px-5 py-3">Review a voiceover script →</TrackedLink>
      <p><Link className="underline" href="/elevenlabs-alternatives">Compare ElevenLabs alternatives</Link> · <Link className="underline" href="/voices/kokoro">Hear all eight Kokoro voices</Link></p>
    </section>
  </div></main><Footer /></>;
}
