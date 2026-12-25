import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HostedCta from "@/components/HostedCta";
import SamplePlayer from "@/components/SamplePlayer";
import { refreshModels } from "@/lib/catalog-state";
import { comparisons } from "@/lib/comparisons";
import { getDefaultVoice, getModel, scripts } from "@/lib/data";
import { paidWork } from "@/lib/paid-work";
import { languageNames } from "@/lib/site";
import type { Model } from "@/lib/types";

export const revalidate = 3600;

const title = "Open source ElevenLabs alternatives you can hear first";
const description = "Seven free speech models you can run yourself instead of ElevenLabs. Hear each one read the same sentence, see which copy a voice, and which are allowed for paid work.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/elevenlabs-alternatives" },
  openGraph: { title, description, url: "/elevenlabs-alternatives" },
  twitter: { card: "summary_large_image", title, description },
};

/** Ordered by how often people search for the name, not by quality. */
const PICKS = [
  { id: "qwen3-tts", when: "You want ready voices, copied voices and voices made from a description, in ten languages, and you have a graphics card or some patience." },
  { id: "kokoro-82m", when: "A ready voice is enough and it should run on a normal computer. 54 voices in eight languages." },
  { id: "piper", when: "It has to work without internet, on an old or tiny computer, or in one of 59 languages." },
  { id: "chatterbox", when: "You want to copy a voice from a short recording and set how strongly it acts." },
  { id: "orpheus-tts", when: "The voice should laugh, sigh or gasp where you write it. Eight ready voices, in English." },
  { id: "kittentts", when: "The download has to be tiny, for example inside your own app. English only." },
  { id: "voxcpm2", when: "You need many languages: it speaks 30, copies voices and makes new ones from a description." },
];

const FAQ = [
  { q: "Is there a free, open source version of ElevenLabs?", a: "Not from ElevenLabs itself. But there are free models that do single parts of it: read text with a ready voice, copy a voice from a recording, or make a new voice from a description. You download them and run them on your own computer." },
  { q: "What do I lose compared with ElevenLabs?", a: "Convenience. You install the program yourself, nobody answers your questions, and larger models need a graphics card. There is no big library of voices, no dubbing tool and no phone app." },
  { q: "What does ElevenLabs charge, and what does this cost?", a: "On December 24, 2026 ElevenLabs asked between $0.04 and $0.08 for 1,000 characters through its programming interface, about one minute of speech. A model on your own computer costs nothing for each text. On a rented computer you pay for the computer." },
  { q: "Which of them can copy my voice?", a: "Qwen3-TTS, Chatterbox and VoxCPM2 copy a voice from a short recording. Use only a voice you have permission for. Kokoro, Piper and Kitten TTS have ready voices only." },
  { q: "May I use the result for paid work?", a: "It depends on the model, and we show it for each one. XTTS v2, F5-TTS and the free Fish Speech models often turn up in lists like this one, but their models are not free for paid work." },
];

function needs(m: Model) {
  if (m.ran_by_us?.story) return `Read ${Math.round(m.ran_by_us.story.audio_seconds)} seconds of text in ${m.ran_by_us.story.seconds < 10 ? m.ran_by_us.story.seconds : Math.round(m.ran_by_us.story.seconds)} seconds on our Mac, without a graphics card`;
  if (m.vram_gb === 0) return "Runs without a graphics card";
  return m.vram_gb ? `Graphics card with about ${m.vram_gb} GB` : "Made for a graphics card";
}

export default async function Page() {
  await refreshModels();
  const picks = PICKS.flatMap((p) => { const model = getModel(p.id); return model ? [{ ...p, model }] : []; });
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "ItemList", name: title, itemListElement: picks.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.model.name, url: `https://www.openspeech.dev/models/${p.id}` })) },
      { "@type": "FAQPage", mainEntity: FAQ.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })) },
    ],
  };
  return (
    <>
      <Navbar />
      <main className="flex-1 w-full">
        <div className="mx-auto max-w-7xl px-6 pt-10 pb-20">
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-5 max-w-3xl">Open source ElevenLabs alternatives</h1>
          <p className="text-lg text-fg-muted leading-relaxed max-w-3xl">Seven free models you can run on your own computer. Hear each one read the same sentence, then decide.</p>
          <p className="text-sm text-fg-muted mt-4 mb-12">Checked on {picks[0].model.checked_on}. In the order people search for them. We do not say which one sounds better.</p>

          <ul className="divide-y divide-border border-y border-border mb-16">
            {picks.map(({ id, when, model }) => {
              const voice = getDefaultVoice(model), paid = paidWork(model);
              return <li key={id} className="py-8 grid gap-5 md:grid-cols-[1fr_1.4fr] md:gap-12">
                <div>
                  <h2 className="text-2xl font-semibold tracking-tight mb-3"><Link href={`/models/${id}`} className="hover:underline">{model.name}</Link></h2>
                  {voice?.samples.neutral ? <SamplePlayer src={voice.samples.neutral} label={`Hear ${voice.name === "Default" ? model.name : voice.name}`} /> : <p className="text-sm text-fg-muted">We have no recording yet.</p>}
                </div>
                <div>
                  <p className="leading-relaxed mb-4">{when}</p>
                  <dl className="grid gap-x-6 gap-y-1 text-sm text-fg-muted sm:grid-cols-[auto_1fr]">
                    <dt>Copies a voice</dt><dd className="text-fg">{model.voice_cloning ? "Yes" : "No"}</dd>
                    <dt>Paid work</dt><dd className="text-fg"><a href={paid.source} className="underline" title={paid.reason}>{paid.label}</a></dd>
                    <dt>Languages</dt><dd className="text-fg">{model.languages.length > 4 ? String(model.languages.length) : languageNames(model.languages)}</dd>
                    <dt>Computer</dt><dd className="text-fg">{needs(model)}</dd>
                  </dl>
                  <p className="mt-4 text-sm"><Link href={`/models/${id}#install`} className="text-highlight underline">How to install {model.name}</Link></p>
                </div>
              </li>;
            })}
          </ul>
          <p className="text-sm text-fg-muted mb-16 max-w-3xl">The sentence you hear: “{scripts.neutral.text}”</p>

          <div className="grid gap-12 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-semibold tracking-tight mb-6">Questions</h2>
              <div className="space-y-7">{FAQ.map((item) => <div key={item.q}>
                <h3 className="font-medium mb-1">{item.q}</h3>
                <p className="text-fg-muted leading-relaxed">{item.a}{item.q.startsWith("What does ElevenLabs") && <> <a href="https://elevenlabs.io/pricing/api" className="underline">Price list</a></>}</p>
              </div>)}</div>
              <h2 className="text-2xl font-semibold tracking-tight mt-14 mb-4">Two of them side by side</h2>
              <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">{comparisons.map((c) => <li key={c.slug}><Link href={`/compare/${c.slug}`} className="text-highlight underline">{c.title}</Link></li>)}</ul>
            </div>
            <aside><HostedCta /></aside>
          </div>
        </div>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
