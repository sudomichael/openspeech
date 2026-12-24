import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HostedCta from "@/components/HostedCta";
import TrackedLink from "@/components/TrackedLink";
import { ArrowRight } from "@/components/Icons";
import { getModel } from "@/lib/data";
import { CLOUD_URL, languageNames } from "@/lib/site";
import type { Model } from "@/lib/types";

export const metadata: Metadata = {
  title: "Open-source ElevenLabs alternatives: prices, samples and licenses",
  description:
    "Compare Kokoro, Qwen3-TTS, Chatterbox, VoxCPM2, Soprano and Pocket TTS by task, license and cost. See current hosted prices and self-hosting options.",
  alternates: { canonical: "/elevenlabs-alternatives" },
  openGraph: {
    title: "Open-source ElevenLabs alternatives: prices, samples and licenses",
    description:
      "Task-based open-model choices with explicit license restrictions, samples where available and current hosting costs.",
    url: "/elevenlabs-alternatives",
  },
  twitter: {
    card: "summary_large_image",
    title: "Open-source ElevenLabs alternatives: prices, samples and licenses",
    description:
      "Task-based open-model choices with explicit license restrictions, samples where available and current hosting costs.",
  },
};

type Pick = { id: string; bestFor: string; blurb: string };

const PICKS: Pick[] = [
  { id: "kokoro-82m", bestFor: "Economical narration", blurb: "Eight English voices in our paid studio. The paragraph editor combines recordings into an MP3 or WAV. No voice cloning. Compare the existing samples with your own script." },
  { id: "qwen3-tts", bestFor: "Multilingual and controlled speech", blurb: "The upstream family offers presets, design and cloning modes. Our current hosted integration exposes an English preset; not all upstream capabilities are available in our studio." },
  { id: "chatterbox-turbo", bestFor: "Expressive short speech", blurb: "An MIT-licensed speech model with expressive controls. Our hosted preset accepts up to 500 characters. Its generation price is higher than Kokoro." },
  { id: "voxcpm2", bestFor: "Multilingual voice design", blurb: "A 2B model with Apache-licensed code and weights. Evaluate the official checkpoint on your languages and scripts. Not currently hosted by OpenSpeech." },
  { id: "soprano-1-1", bestFor: "Compact English inference", blurb: "An 80M English model supporting CPU and GPU inference. No cloning. We measured local generation; cloud economics and blind quality comparisons remain unverified." },
  { id: "pocket-tts", bestFor: "CPU speech generation", blurb: "The original English checkpoint has CC-BY-4.0 weights. Reference-voice licenses need separate review. Newer language checkpoints require their own checks." },
];
const FAQ = [
  { q: "Which open model should I try first?", a: "Kokoro is our starting point for economical English narration. Evaluate Qwen3-TTS and Chatterbox for different speech styles. We have not established an overall quality winner." },
  { q: "Are these models free for commercial use?", a: "Review code, weights, tokenizers and reference voices separately. Permissive model terms still have conditions. Fish S2 Pro requires a separate commercial license; XTTS and F5 weights also have restrictions. Higgs weights use a custom community agreement." },
  { q: "Is OpenSpeech cheaper than ElevenLabs?", a: "At exactly 1,000 characters, OpenSpeech Kokoro costs $0.02 versus the current $0.05 ElevenLabs Flash/Turbo direct API rate. This compares generation charges, not quality or feature parity. A $0.01 recording minimum and whole-cent rounding affect shorter scripts; credit packs start at $5." },
  { q: "What does self-hosting cost?", a: "Model weights can be free to use while compute, storage, idle capacity and maintenance still cost money. Benchmark your actual deployment and include failed attempts. Local CPU timing is not a measured cloud bill." },
  { q: "How should I compare quality?", a: "Use the same original scripts and record the checkpoint, voice and settings. Listen for missing words, repetition, pronunciation and clean endings. Existing samples are auditions; missing samples and incomplete reviews are labeled." },
];

export default function Page() {
  const picks = PICKS.map((p) => ({ ...p, model: getModel(p.id)! })).filter(
    (p) => p.model
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name: "Open-source ElevenLabs alternatives",
        itemListElement: picks.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: p.model.name,
          url: `/models/${p.model.id}`,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 w-full">
        <div className="mx-auto max-w-7xl px-6 pt-8 pb-16">
          {/* Hero */}
          <div className="border-b border-border pb-10 mb-10 max-w-3xl">
            <span className="inline-block text-xs text-fg-muted border border-border rounded-full px-3 py-1 mb-5">
              Reviewed September 20, 2026
            </span>
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-4">
              Open-source ElevenLabs alternatives, compared.
            </h1>
            <p className="text-lg text-fg-muted leading-relaxed">
              Choose by the recording you need: economical narration, expressive speech, multilingual output or local inference. These are task-based candidates, with samples where available and explicit licensing differences.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 min-w-0">
              {/* Why switch */}
              <h2 className="text-xl font-semibold tracking-tight mb-4">
                Why people look for an alternative
              </h2>
              <p className="text-fg-muted text-sm leading-relaxed mb-8 max-w-2xl">
                Kokoro costs $0.02 per 1,000 characters in OpenSpeech, with a $0.01 minimum per recording and whole-cent rounding. At exactly 1,000 characters that is 60% below ElevenLabs Flash/Turbo’s $0.05 direct API rate. Paragraph projects sum individual paragraph prices. This compares usage charges, not feature parity or voice quality. <a href="https://elevenlabs.io/pricing/api" className="underline">Official ElevenLabs API prices</a>, checked September 20, 2026. <TrackedLink href={`${CLOUD_URL}/studio/voiceover`} model="kokoro-82m" className="underline text-highlight">Create an affordable voiceover →</TrackedLink>
              </p>

              <p className="mb-8 text-sm"><Link href="/benchmarks" className="underline text-highlight">Hear the same-script benchmark and inspect the measurements →</Link></p>
              {/* The list */}
              <h2 className="text-xl font-semibold tracking-tight mb-5">
                Six candidates worth evaluating
              </h2>
              <div className="flex flex-col gap-4">
                {picks.map((p, i) => (
                  <AlternativeCard
                    key={p.id}
                    pick={p}
                    model={p.model}
                    index={i}
                  />
                ))}
              </div>

              {/* FAQ */}
              <h2 className="text-xl font-semibold tracking-tight mt-12 mb-5">
                ElevenLabs alternatives FAQ
              </h2>
              <div className="flex flex-col gap-5">
                {FAQ.map((item) => (
                  <div key={item.q}>
                    <h3 className="font-medium text-sm mb-1">{item.q}</h3>
                    <p className="text-sm text-fg-muted leading-relaxed">
                      {item.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Sidebar */}
            <aside className="lg:sticky lg:top-20 self-start space-y-6">
              <HostedCta />
              <div className="bg-surface border border-border rounded-xl p-5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-subtle mb-2">
                  Can&rsquo;t decide?
                </div>
                <p className="text-sm text-fg-muted leading-relaxed mb-4">
                  Blind-test the voices head-to-head and let your ears pick.
                </p>
                <Link
                  href="/arena"
                  className="inline-flex items-center gap-2 text-sm font-medium text-fg hover:text-highlight transition-colors"
                >
                  Open the Arena
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}

function AlternativeCard({
  pick,
  model,
  index,
}: {
  pick: Pick;
  model: Model;
  index: number;
}) {
  return (
    <div className="bg-surface border border-border rounded-xl p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-2">
        <span className="text-fg-subtle text-sm font-mono">
          {String(index + 1).padStart(2, "0")}
        </span>
        <h3 className="text-base font-semibold tracking-tight">
          {model.name}
        </h3>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-highlight bg-highlight-soft rounded-full px-2 py-0.5">
          {pick.bestFor}
        </span>
      </div>
      <p className="text-sm text-fg-muted leading-relaxed mb-3">
        {pick.blurb}
      </p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-fg-subtle">
        <span>{model.license}</span>
        <span>{languageNames(model.languages)}</span>
        <span>{model.voice_cloning ? "Voice cloning" : "Preset voices"}</span>
        <Link
          href={`/models/${model.id}`}
          className="text-fg-muted hover:text-fg transition-colors inline-flex items-center gap-1"
        >
          Sources, samples &amp; setup
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}
