import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import OwnLine from "@/components/OwnLine";
import SamplePlayer from "@/components/SamplePlayer";
import TrackedLink from "@/components/TrackedLink";
import samples from "@/data/kokoro-samples.json";
import scripts from "@/data/scripts.json";
import { CLOUD_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Kokoro voices — hear 8 English voices with matching studio presets",
  description: "Compare Bella, Nicole, Michael, Adam, Emma, George, Sky and Onyx on the same three scripts. Hear free Kokoro samples, check prices and select your studio voice.",
  alternates: { canonical: "/voices/kokoro" },
};
export default function KokoroVoices() {
  return <><Navbar /><main className="flex-1 w-full"><div className="mx-auto max-w-7xl px-6 py-12">
    <Link href="/models/kokoro-82m" className="text-sm text-fg-muted underline">Kokoro model, setup and specifications</Link>
    <h1 className="mt-5 text-4xl sm:text-5xl font-semibold tracking-tight">Find your Kokoro voice</h1>
    <p className="mt-5 max-w-3xl text-lg leading-relaxed text-fg-muted">Eight English voices, the same three scripts, and one sentence of your own. Listen for pacing, pronunciation and tone, then carry that exact voice into the paid studio.</p>
    <p className="mt-3 text-sm text-fg-muted">Listening is free, and so is a sentence of your own on a computer. Longer recordings use prepaid credits from $5, at $0.02 per 1,000 characters with a $0.01 minimum per recording. English presets at normal speed; no voice cloning.</p>
    <div className="mt-7"><OwnLine /></div>
    <nav aria-label="Kokoro voice shortcuts" className="my-7 flex flex-wrap items-center gap-2"><span className="mr-2 text-sm text-fg-muted">Jump to a voice’s recordings</span>{samples.voices.map(v => <a key={v.id} href={`#${v.id}`} className="rounded-full border border-border px-4 py-2 text-sm hover:bg-surface">{v.name}</a>)}</nav>
    <div className="grid gap-5 sm:grid-cols-2">{samples.voices.map(v => <section key={v.id} id={v.id} aria-labelledby={`name-${v.id}`} className="scroll-mt-24 rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex justify-between gap-3"><div><h2 id={`name-${v.id}`} className="text-xl font-semibold">{v.name}</h2><p className="mt-1 text-sm text-fg-muted">{v.accent === "british" ? "British" : "American"} English · {v.gender === "f" ? "Female" : "Male"} preset</p></div><code className="text-xs text-fg-subtle pt-2">{v.id}</code></div>
      <div className="mt-5 space-y-4">{(["neutral", "emotional", "numbers"] as const).map(id => <div key={id}>
        <SamplePlayer src={v.samples[id].sample} label={`${v.name} ${scripts[id].label}`} />
        <p className="mt-2 text-xs leading-relaxed text-fg-muted">{scripts[id].text}</p>
      </div>)}</div>
      <TrackedLink href={`${CLOUD_URL}/studio/voiceover?model=kokoro-82m&voice=${v.id}`} model="kokoro-82m" voice={v.id} className="inline-block mt-6 rounded-full bg-fg px-4 py-2.5 text-sm font-medium text-canvas">Use {v.name} in the paid studio →</TrackedLink>
    </section>)}</div>
    <section className="mt-12 max-w-3xl space-y-4 text-sm leading-relaxed text-fg-muted">
      <h2 className="text-2xl font-semibold text-fg">How to choose from the samples</h2>
      <p>Start with the neutral sentence to compare pacing without changing the words. Use the emotional sentence to hear how each preset handles excitement. The numbers example is a separate pronunciation check: dates, currency and percentages may need rewriting in your own script. A longer sample does not necessarily mean clearer speech.</p>
      <p>For an American-English delivery, compare Bella, Nicole, Michael, Adam, Sky and Onyx. For British-English delivery, compare Emma and George. These are selectable presets, not controls for copying a real person’s voice. Samples help you choose a preference; they are not a ranking or an accuracy guarantee.</p>
      <h2 className="pt-4 text-2xl font-semibold text-fg">What will your recording cost?</h2>
      <p>Kokoro costs 2 credits per 1,000 characters, rounded up, with a 1-credit minimum for each recording. One credit is $0.01. A 100-character recording is $0.01; a 1,000-character recording is $0.02. The minimum credit-pack purchase is $5. Switching these voices does not change the rate.</p>
      <p>The voiceover editor accepts scripts up to 20,000 characters and splits long paragraphs into sections of up to 1,500 characters. It preserves your selected voice, shows the paragraph prices before you generate, and combines completed audio into one MP3 or WAV. New recordings remain privately downloadable for seven days. <Link href="/calculator" className="text-highlight underline">Calculate the price of your actual script</Link>.</p>
      <h2 className="pt-4 text-2xl font-semibold text-fg">Same settings from sample to studio</h2>
      <p>These 24 examples were generated on September 19, 2026 using the studio’s pinned Replicate adapter, each named voice ID, and speed 1. They replace older Kokoro examples whose checkpoint provenance was incomplete. Provider outputs can vary between runs; the link preserves the voice and settings, not identical audio bytes.</p>
      <p>Audio format, duration and file integrity were checked for all samples. Additional Bella checks covered a longer passage and the 2,000-character limit. A full human pronunciation review is still pending. Review the audible examples against your own requirements before creating paid audio.</p>
      <details className="rounded-lg border border-border p-4"><summary className="cursor-pointer font-medium text-fg">Sample provenance and sources</summary>
        <p className="mt-3">Provider: {samples.provider} · WAV · 24 kHz · speed 1</p>
        <p className="mt-2 break-all">Pinned adapter version: <code>{samples.providerVersion}</code></p>
        <ul className="mt-3 space-y-2 underline">
          <li><a href="/data/kokoro-sample-provenance.json">Download sample settings, hashes and durations</a></li>
          <li><a href="https://replicate.com/jaaari/kokoro-82m">Hosted adapter and voice list</a></li>
          <li><a href="https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md">Original Kokoro voice documentation</a></li>
          <li><a href="https://huggingface.co/hexgrad/Kokoro-82M">Model card and license</a></li>
          <li><a href="https://replicate.com/terms">Provider terms</a></li>
        </ul>
        <p className="mt-3">The model card lists Apache-2.0. Model, provider and content terms still apply; this page does not grant rights to scripts or imply endorsement by the model authors.</p>
      </details>
      <p><Link href="/compare/kokoro-vs-chatterbox-turbo" className="text-highlight underline">Compare Kokoro with Chatterbox Turbo</Link> · <Link href="/models/kokoro-82m#install" className="text-highlight underline">Run Kokoro yourself</Link></p>
    </section>
  </div></main><Footer /></>;
}
