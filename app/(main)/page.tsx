import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ModelCard from "@/components/ModelCard";
import ModelHero, { type HeroModel } from "@/components/ModelHero";
import TrackedLink from "@/components/TrackedLink";
import spokenLines from "@/data/spoken-line.json";
import type { SpokenTake } from "@/lib/spoken-line";
import { refreshModels } from "@/lib/catalog-state";
import { CLOUD_URL } from "@/lib/site";
import RecommendationCard from "@/components/RecommendationCard";
import CompareLeaders from "@/components/CompareLeaders";
import Shelf from "@/components/Shelf";
import { getDefaultVoice, listCheckedOn, models, newestModels, scripts } from "@/lib/data";
import { paidWork } from "@/lib/paid-work";
import { COLLECTIONS } from "@/lib/collections";
import { getRecommendations } from "@/lib/recommendations";
import { ArrowRight, SparkIcon } from "@/components/Icons";

export const revalidate = 3600;

export default async function Home() {
  await refreshModels();
  const recs = getRecommendations();
  const takes = spokenLines as unknown as Record<string, SpokenTake>;
  const heroModels: HeroModel[] = [...recs, ...models.filter((m) => !recs.includes(m))].flatMap((m) => {
    const src = getDefaultVoice(m)?.samples.emotional;
    if (!takes[m.id] || !src) return [];
    const memory = m.vram_gb === 0 ? "runs on CPU" : m.vram_gb ? `${m.vram_gb} GB VRAM` : "";
    return [{ id: m.id, name: m.name, src, take: takes[m.id], tagline: m.tagline, facts: [m.license, m.params, memory].filter(Boolean).join(" · "), paid: paidWork(m) }];
  });

  return (
    <>
      <Navbar />
      <main className="flex-1 w-full">
        <section className="mx-auto max-w-7xl px-6 pt-6 sm:pt-8">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Which open-source TTS should I try?</h1>
          <p className="mt-1 text-fg-muted">
            Press play, then pick another name. {heroModels.length} models say the same sentence, and the words take the shape of each recording.
            {/* A full page load on purpose: only then may the browser use several processor cores. */}
            <TrackedLink href="/models/kokoro-82m#own-line" event="own_line_open" model="kokoro-82m" className="ml-1 underline hover:text-fg pointer-coarse:hidden">Or type your own sentence and hear it</TrackedLink>
          </p>
          <div className="mt-6 sm:mt-8"><ModelHero models={heroModels} /></div>
        </section>

        <section className="mx-auto max-w-7xl px-6 pt-14 sm:pt-20">
          <div className="bg-fg text-canvas px-6 py-8 sm:px-10 sm:py-12 grid gap-6 md:grid-cols-[minmax(0,1.4fr)_auto] md:items-center">
            <div>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">Turn your script into one finished voiceover.</h2>
              <p className="mt-3 max-w-2xl text-canvas/75 leading-relaxed">Choose a Kokoro voice and hear your own first sentence free on a computer. Then review the quote for each paragraph and export one MP3 or WAV. Full recordings use prepaid credits from $5.</p>
              <p className="mt-3 text-sm"><Link href="/voices/kokoro" className="underline">Hear all eight Kokoro voices</Link></p>
            </div>
            <TrackedLink href={`${CLOUD_URL}/studio/voiceover`} model="kokoro-82m" className="justify-self-start rounded-full bg-canvas text-fg px-6 py-3 text-sm font-medium hover:opacity-85">Hear my own script</TrackedLink>
          </div>
          <Link href="/new-models" className="inline-block mt-4 text-sm underline text-fg-muted">Explore newly added models →</Link>
        </section>
        <section className="mx-auto max-w-7xl px-6 pt-10 sm:pt-14">
          <div className="flex items-baseline justify-between mb-6 flex-wrap gap-2">
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
              Start here
            </h2>
            <Link
              href="/arena"
              className="text-xs text-fg-muted hover:text-fg inline-flex items-center gap-1"
            >
              Compare two voices by ear
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
            {recs.map((m) => (
              <RecommendationCard key={m.id} model={m} />
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 mb-16">
          <CompareLeaders models={recs} />
        </section>

        <section className="mx-auto max-w-7xl px-6 mb-14">
          <div className="flex flex-wrap items-baseline justify-between gap-3 mb-5"><h2 className="text-2xl font-semibold">Newest models</h2><Link href="/new-models" className="text-sm text-highlight underline">See all by date →</Link></div>
          <p className="text-sm text-fg-muted mb-5">Newest first, by release date. We checked all {models.length} models against their publishers’ pages on {listCheckedOn()}.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">{newestModels.slice(0, 6).map((model) => <ModelCard key={model.id} model={model} />)}</div>
        </section>
        <section className="border-y border-border bg-surface-2/40">
          <div className="mx-auto max-w-7xl px-6 py-10">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-fg-subtle font-semibold mb-4">
              <SparkIcon className="w-3 h-3 text-accent" />
              The three scripts (every voice reads these)
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.values(scripts).map((s) => (
                <div key={s.id} className="flex flex-col gap-1.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-highlight">
                    {s.label}
                  </div>
                  <div className="display text-lg text-fg leading-snug">
                    &ldquo;{s.text}&rdquo;
                  </div>
                  <div className="text-xs text-fg-subtle">{s.description}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="mb-10 max-w-2xl">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-highlight mb-2">
              Browse by need
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight mb-3">
              Not sure what you need yet?
            </h2>
            <p className="text-fg-muted leading-relaxed">
              Scroll horizontally to see all
              picks. Add anything to the comparison bar to hear them side-by-side.
            </p>
          </div>
          <div className="flex flex-col gap-14">
            {COLLECTIONS.map((c) => (
              <Shelf
                key={c.id}
                label={c.label}
                description={c.description}
                models={c.filter(models)}
              />
            ))}
          </div>
        </section>

        <section className="border-t border-border bg-surface-2/30">
          <div className="mx-auto max-w-7xl px-6 py-14">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h2 className="text-2xl sm:text-4xl font-bold tracking-tight mb-2">
                  Want the full directory?
                </h2>
                <p className="text-fg-muted leading-relaxed max-w-xl">
                  {`All ${models.length} models with full filters and sort. Checked against the publishers’ pages on ${listCheckedOn()}.`}
                </p>
              </div>
              <div className="flex flex-col items-start md:items-end gap-2 flex-shrink-0">
                <Link
                  href="/directory"
                  className="inline-flex items-center gap-2 bg-fg text-canvas rounded-full px-5 py-2.5 text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  Browse all {models.length} models
                  <ArrowRight />
                </Link>
                <Link
                  href="/elevenlabs-alternatives"
                  className="text-xs text-fg-muted hover:text-fg inline-flex items-center gap-1"
                >
                  Switching from ElevenLabs? Compare alternatives by task
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="relative overflow-hidden border border-border bg-surface rounded-xl px-8 py-10 sm:py-12">
            <div className="relative max-w-2xl">
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight mb-3">
                Missing a model?{" "}
                Add it.
              </h2>
              <p className="text-fg-muted leading-relaxed mb-6">
                Tell us which model to add, or which detail is wrong. We check the
                code and weight licenses before a model is listed.
              </p>
              <div className="flex flex-wrap gap-3">
                <TrackedLink
                  href={`${CLOUD_URL}/help`}
                  event="suggest_model"
                  className="inline-flex items-center gap-2 bg-accent text-accent-fg rounded-full px-5 py-2.5 text-sm font-medium hover:opacity-90 transition-opacity"
                >
                  Suggest a model
                  <ArrowRight />
                </TrackedLink>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
