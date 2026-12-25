import type { Metadata } from "next";
import { refreshModels } from "@/lib/catalog-state";
import { notFound } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import OwnLine from "@/components/OwnLine";
import SamplePlayer from "@/components/SamplePlayer";
import ShareButton from "@/components/ShareButton";
import CompareWith from "@/components/CompareWith";
import EmbedButton from "@/components/EmbedButton";
import InstallSnippet from "@/components/InstallSnippet";
import GENERATION_MODELS from "@/data/hosted-models.json";
import HostedCta from "@/components/HostedCta";
import TrackedLink from "@/components/TrackedLink";
import { ArrowRight, GithubIcon } from "@/components/Icons";
import { getModel, getDefaultVoice, hasSamples, isIndexable, models, ranByUs, scripts, spokenText } from "@/lib/data";
import { guideFor } from "@/lib/guides";
import { GuideLimits, GuideProblems, GuideSetup, GuideVoices } from "@/components/ModelGuide";
import { CLOUD_URL, languageName, languageNames } from "@/lib/site";
import type { Model, ScriptId, Voice } from "@/lib/types";
import { paidWork } from "@/lib/paid-work";
import { recordingNote } from "@/lib/recording-notes";

export const revalidate = 3600;

export function generateStaticParams() {
  return models.map((m) => ({ id: m.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  await refreshModels();
  const model = getModel(id);
  if (!model) return {};
  const sampleCount = model.voices.filter((v) => v.samples.neutral).length;
  const title = sampleCount > 0 ? `${model.name} — voice samples, specs & how to run it` : `${model.name}: install, license and languages`;
  const description = !sampleCount ? `${model.tagline}. ${paidWork(model).label}. How to install ${model.name}, what computer it needs and which languages it speaks, checked ${model.checked_on}.` : `${model.tagline}. ${
    sampleCount > 0
      ? `Listen to ${model.name} voice samples, `
      : `${model.name} specs, `
  }compare it against ${
    models.length - 1
  } other open-source TTS models, and see VRAM, license, and language support.`;
  const guide = guideFor(model.id);
  return {
    title: guide?.title ?? title,
    description: guide?.description ?? description,
    ...(isIndexable(model) ? {} : { robots: { index: false, follow: true } }),
    alternates: { canonical: `/models/${model.id}` },
    openGraph: { title, description, url: `/models/${model.id}` },
    twitter: { card: "summary_large_image", title, description },
  };
}

function buildFaq(model: Model) {
  return [
    {
      q: `Do I need a GPU to run ${model.name}?`,
      a:
        model.hardware_notes && model.fact_sources?.hardware ? model.hardware_notes : model.vram_gb === 0
          ? `${model.name} supports CPU inference. Speed depends on your processor, runtime, and text.`
          : model.vram_gb === null ? "We have not verified a hardware requirement for this release. Follow the official setup instructions."
          : `The directory lists roughly ${model.vram_gb} GB of VRAM as a historical estimate. Check the model documentation for your checkpoint and runtime.`,
    },
    {
      q: `Can ${model.name} clone voices?`,
      a: model.voice_cloning
        ? `Yes — ${model.name} supports voice cloning from reference audio.`
        : `No. ${model.name} uses ready voices. Browse the voice-cloning category for models that clone from reference audio.`,
    },
    {
      q: `What license is ${model.name} released under?`,
      a: `${model.name} is released under the ${model.license} license. Always check the repository for the exact terms — some models license code and weights separately.`,
    },
    {
      q: `What languages does ${model.name} support?`,
      a: `${model.name} supports ${languageNames(model.languages)}.`,
    },
    {
      q: `Is there a hosted ${model.name} API?`,
      a: GENERATION_MODELS.some(m => m.id === model.id) ? `Yes. OpenSpeech Cloud offers ${model.name} in its paid English preset-voice studio and API, using prepaid credits. See the Cloud documentation for current availability.` : `${model.name} is not hosted on OpenSpeech. Run it yourself with the official setup, or look for a hosted offer on the publisher’s page.`,
    },
  ];
}

const CATEGORY_COLORS: Record<string, string> = {
  flagship: "bg-accent",
  lightweight: "bg-emerald-500",
  "voice-cloning": "bg-violet-500",
  expressive: "bg-amber-500",
  dialogue: "bg-pink-500",
  realtime: "bg-sky-500",
  controllable: "bg-indigo-500",
  "long-form": "bg-orange-500",
  experimental: "bg-zinc-400",
};

function findSimilar(current: (typeof models)[number], all: typeof models) {
  return all
    .filter((m) => m.id !== current.id)
    .filter((m) => m.voices.some((v) => v.samples.neutral))
    .map((m) => {
      let score = 0;
      if (m.category === current.category) score += 3;
      if (m.voice_cloning === current.voice_cloning) score += 1;
      if (m.streaming === current.streaming) score += 1;
      const sharedLangs = m.languages.filter((l) => current.languages.includes(l)).length;
      score += Math.min(sharedLangs, 3) * 0.5;
      return { m, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.m);
}

export default async function ModelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await refreshModels();
  const model = getModel(id);
  if (!model) notFound();

  const scriptIds: ScriptId[] = ["neutral", "emotional", "numbers"];
  const grouped: Record<string, Voice[]> = { f: [], m: [], n: [] };
  for (const v of model.voices) {
    (grouped[v.gender] ??= []).push(v);
  }
  const groupLabels: Record<string, string> = {
    f: "Female",
    m: "Male",
    n: "Neutral",
  };
  const color = CATEGORY_COLORS[model.category] ?? "bg-zinc-400";
  const similar = findSimilar(model, models);
  const defaultVoice = getDefaultVoice(model);
  const newer = model.newer_model_id ? getModel(model.newer_model_id) : undefined;
  const modelPath = `/models/${model.id}`;
  const faq = buildFaq(model);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: model.name,
        applicationCategory: "MultimediaApplication",
        operatingSystem: "Linux, macOS, Windows",
        description: model.about ?? model.tagline,
        license: model.repo_url,
        url: `https://www.openspeech.dev/models/${model.id}`,
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  const paid = paidWork(model), guide = guideFor(model.id);
  const misread = model.voices.flatMap((v) => scriptIds.flatMap((sid) => { const note = recordingNote(v.samples[sid]); return note ? [{ voice: v.name, sid, note }] : []; }));

  return (
    <>
      <Navbar />
      <main className="flex-1 w-full">
        <div className="mx-auto max-w-7xl px-6 pt-8 pb-16">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg mb-8 transition-colors"
          >
            <ArrowRight className="w-3.5 h-3.5 rotate-180" />
            All models
          </Link>

          {/* Header */}
          <div className="border-b border-border pb-10 mb-10">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2.5">
                <span className={`w-2 h-2 rounded-full ${color}`} />
                <span className="text-xs uppercase tracking-wider text-fg-subtle font-semibold">
                  {model.category}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <ShareButton url={modelPath} />
                {model.voices.length > 0 && <EmbedButton modelId={model.id} />}
              </div>
            </div>
            <div className="flex flex-wrap items-baseline gap-4 mb-4">
              <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight">
                {model.name}
              </h1>
              <span className="text-xs uppercase tracking-wider text-fg-muted border border-border rounded-full px-3 py-1">
                {model.license}
              </span>
            </div>
            <p className="text-lg text-fg-muted leading-relaxed max-w-3xl">
              {model.tagline}
            </p>
            {(guide?.answer ?? model.about) && (
              <p className="text-sm text-fg-muted leading-relaxed max-w-3xl mt-4">
                {guide?.answer ?? model.about}
              </p>
            )}
          </div>

          {newer && <p className="mb-6 rounded-xl border border-highlight/30 bg-highlight-soft p-4 text-sm">Looking for the newer release? <Link href={`/models/${newer.id}`} className="font-medium underline">See {newer.name} →</Link> These recordings remain labeled with their original version.</p>}
          {model.id === "kokoro-82m" && <div className="mb-10 pointer-coarse:hidden"><OwnLine /></div>}
          <section className="mb-10 grid gap-5 md:grid-cols-2 rounded-xl border border-border bg-surface p-5">
            <div>
              <h2 className="text-lg font-semibold mb-3">Hear {model.name}</h2>
              {defaultVoice && hasSamples(model) ? <div className="flex flex-wrap gap-2">{scriptIds.map((sid) => <SamplePlayer key={sid} src={defaultVoice?.samples[sid] ?? null} label={scripts[sid].label} />)}</div> : <p className="text-sm text-fg-muted">We have not recorded this model yet. The publisher’s page may have examples.</p>}
              {defaultVoice && <p className="text-xs text-fg-muted mt-3">{model.sample_version ?? `${model.name} · ${defaultVoice.name}`} · {model.sample_texts ? "The same three sentences as everywhere, translated." : "Same three scripts across the directory."} {model.samples_note}</p>}
              <div className="flex flex-wrap gap-4 mt-4 text-sm">
                {model.id === "kokoro-82m" && <Link href="/voices/kokoro" className="text-highlight underline">Hear all 8 voices with matching studio presets</Link>}
                <a href="#install" className="text-highlight underline">Run it yourself</a>
                {GENERATION_MODELS.some((m) => m.id === model.id) && <TrackedLink href={`${CLOUD_URL}${model.id === "kokoro-82m" ? "/studio/voiceover" : "/studio"}?model=${encodeURIComponent(model.id)}`} model={model.id} className="text-highlight underline">{model.id === "kokoro-82m" ? "Record your whole script in the studio" : "Use your text in the paid studio"}</TrackedLink>}
              </div>
            </div>
            <div className="text-sm space-y-3">
              <p><strong>Made for: </strong>{model.best_for ?? model.tagline}</p>
              <p><strong>{paid.label}. </strong>{paid.reason} <a href={paid.source} className="underline">Read it at the source</a></p>
              <p className="text-fg-muted">{model.license_review?.notes ?? "Code, weights and reference voices need a fresh license review before commercial deployment."}</p>
              {model.license_review && <p className="text-xs text-fg-muted">Code: {model.license_review.code}. Weights: {model.license_review.weights}. License sources checked {model.license_review.checked_at}. {model.license_review.sources.map((url, i) => <a key={url} href={url} className="underline mr-2">Source {i + 1}</a>)}</p>}
              <p><strong>Before you choose: </strong>{model.limitations ?? "Compare the samples with your own use case. Check the linked documentation for code, weight, and voice license terms."}</p>
              {model.hardware_notes && <p className="text-fg-muted">{model.hardware_notes}</p>}
              <p className="text-xs text-fg-muted">Checked on {model.checked_on} against the publisher’s pages. {model.fact_sources?.hardware ? "Hardware needs are the publisher’s own figures." : "Hardware figures are estimates unless a benchmark is linked."}</p>
            </div>
          </section>
          <div className="mb-10"><CompareWith current={model} similar={similar} /></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 min-w-0">
              {hasSamples(model) ? (
                <>
                  {/* Voices */}
                  <div className="flex items-baseline justify-between mb-5">
                    <h2 className="text-xl font-semibold tracking-tight">Voices</h2>
                    <span className="text-xs text-fg-subtle">
                      {model.voices.length} {model.voices.length === 1 ? "voice" : "voices"}
                    </span>
                  </div>

                  <div className="flex flex-col gap-8 mb-12">
                    {(["f", "m", "n"] as const).map((g) => {
                      if (!grouped[g]?.length) return null;
                      return (
                        <div key={g}>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-subtle mb-3">
                            {groupLabels[g]}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {grouped[g].map((voice) => (
                              <div
                                key={voice.id}
                                id={`voice-${voice.id}`}
                                className="bg-surface border border-border rounded-xl p-4 hover:border-border-strong transition-colors scroll-mt-20"
                              >
                                <div className="flex items-start justify-between gap-3 mb-3">
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2 mb-0.5">
                                      <span className="font-medium text-sm truncate">
                                        {voice.name}
                                      </span>
                                      {voice.id === model.default_voice && (
                                        <span className="text-[9px] uppercase tracking-wider text-highlight bg-highlight-soft rounded px-1.5 py-0.5 font-semibold">
                                          default
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-[11px] text-fg-subtle">
                                      {voice.accent !== "unspecified"
                                        ? voice.accent
                                        : "—"}
                                    </div>
                                  </div>
                                  <ShareButton
                                    url={`${modelPath}?voice=${voice.id}`}
                                    label=""
                                    className="opacity-0 group-hover:opacity-100"
                                  />
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {scriptIds.map((sid) => (
                                    <SamplePlayer
                                      key={sid}
                                      src={voice.samples[sid]}
                                      label={scripts[sid].label}
                                      variant="compact"
                                      autoplayKey={`${voice.id}:${sid}`}
                                    />
                                  ))}
                                </div>
                                {model.id === "kokoro-82m" && <TrackedLink href={`${CLOUD_URL}/studio/voiceover?model=kokoro-82m&voice=${voice.id}`} model={model.id} voice={voice.id} className="inline-block mt-3 text-xs text-highlight underline">Use {voice.name} in the paid studio →</TrackedLink>}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {misread.length > 0 && <div className="mb-12 text-sm">
                    <h2 className="text-xl font-semibold tracking-tight mb-2">Recordings that differ from the script</h2>
                    <p className="text-fg-muted mb-3">We ran every recording through automatic speech recognition. It can mishear, so listen before you judge.</p>
                    <ul className="space-y-2">{misread.map(({ voice, sid, note }) => <li key={`${voice}:${sid}`}><strong>{voice}, {scripts[sid].label}:</strong> heard as “{note.heard}”</li>)}</ul>
                  </div>}
                  {/* Scripts */}
                  <h2 className="text-xl font-semibold tracking-tight mb-4">The scripts</h2>
                  <div className="flex flex-col gap-3 mb-12">
                    {scriptIds.map((sid) => (
                      <div
                        key={sid}
                        className="border-l-2 border-highlight pl-4 py-1"
                      >
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-highlight mb-1">
                          {scripts[sid].label}
                        </div>
                        <div className="display text-lg leading-snug">
                          &ldquo;{spokenText(model, sid)}&rdquo;
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : null}

              {model.versions && <div className="mb-12">
                <h2 className="text-xl font-semibold tracking-tight mb-4">Versions</h2>
                <ul className="divide-y divide-border border-y border-border">{model.versions.map((version) => <li key={version.hf_url} className="py-3 text-sm">
                  <a href={version.hf_url} className="font-medium underline">{version.name}</a>
                  <p className="mt-1 text-fg-muted">{[version.params, version.languages && `${version.languages} ${version.languages === 1 ? "language" : "languages"}`, version.license].filter(Boolean).join(" · ")}</p>
                  {version.note && <p className="mt-1 text-fg-muted">{version.note}</p>}
                </li>)}</ul>
              </div>}
              {/* Install */}
              <h2 id="install" className="text-xl font-semibold tracking-tight mb-4 scroll-mt-24">Run {model.name}</h2>
              <p className={`mb-4 max-w-3xl text-sm leading-relaxed ${model.ran_by_us ? "font-medium" : "text-fg-muted"}`}>{ranByUs(model)}</p>
              {guide?.setup ? <GuideSetup guide={guide} model={model.name} /> : <InstallSnippet code={model.install} model={model.id} />}
              {model.install_note && <p role="note" className="mb-6 max-w-3xl border-l-4 border-highlight pl-4 text-sm leading-relaxed"><strong>Correction.</strong> {model.install_note}</p>}
              {model.quickstart && <><h3 className="text-base font-semibold mb-3">First audio example</h3><p className="text-sm text-fg-muted mb-3">Based on the publisher’s own example. Run the install command above first.</p><InstallSnippet code={model.quickstart} model={model.id} /></>}
              <div className="mb-10 text-sm"><h3 className="font-semibold mb-2">Sources &amp; setup details</h3><ul className="space-y-2">{(model.sources ?? [{ label: "Official repository", url: model.repo_url }]).map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer" className="text-highlight underline">{source.label} ↗</a></li>)}</ul></div>

              {guide && <><GuideProblems guide={guide} /><GuideVoices guide={guide} model={model.name} /><GuideLimits guide={guide} /></>}
              {/* FAQ */}
              <h2 className="text-xl font-semibold tracking-tight mb-5">
                {model.name} FAQ
              </h2>
              <div className="flex flex-col gap-5">
                {faq.map((item) => (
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
              <div className="bg-surface border border-border rounded-xl p-5 space-y-4">
                {model.publisher && <Spec label="Publisher" value={model.publisher} />}
                {model.release_date && <Spec label="Released" value={model.release_date} />}
                <Spec label="Parameters" value={model.params} mono />
                {model.download_bytes && <Spec label="Download" value={model.download_bytes < 1e9 ? `${Math.round(model.download_bytes / 1e6)} MB` : `${(model.download_bytes / 1e9).toFixed(1)} GB`} />}
                <Spec
                  label="VRAM"
                  value={model.vram_gb === 0 ? "CPU supported" : model.vram_gb === null ? (model.fact_sources?.hardware ? "Not stated" : "Not verified") : `~${model.vram_gb} GB (${model.fact_sources?.hardware ? "publisher" : "estimate"})`}
                />
                {model.ran_by_us?.story && <Spec label="Speed on our Mac" value={model.realtime_factor! < 1 ? `${(1 / model.realtime_factor!).toFixed(1)} times as fast as speech` : `Slower than speech: ${model.realtime_factor!.toFixed(1)} seconds for each second`} />}
                <Spec
                  label="Voice cloning"
                  value={model.voice_cloning ? "Yes" : "No"}
                />
                <Spec label="Streaming" value={model.streaming ? "Yes" : "No"} />
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-subtle mb-2">
                    Languages
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {model.languages.map((l) => (
                      <span
                        key={l}
                        className="text-[11px] bg-surface-2 border border-border rounded px-1.5 py-0.5"
                      >
                        {languageName(l)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <HostedCta modelName={model.name} modelId={model.id} />



              <div className="flex flex-col gap-2">
                <a
                  href={model.repo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between text-sm bg-surface border border-border rounded-lg px-4 py-2.5 hover:border-border-strong transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <GithubIcon /> Source repo
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 -rotate-45" />
                </a>
                {model.hf_url && (
                  <a
                    href={model.hf_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between text-sm bg-surface border border-border rounded-lg px-4 py-2.5 hover:border-border-strong transition-colors"
                  >
                    <span>🤗 Hugging Face</span>
                    <ArrowRight className="w-3.5 h-3.5 -rotate-45" />
                  </a>
                )}
                <TrackedLink href={`${CLOUD_URL}/help`} event="suggest_edit" model={model.id} className="inline-flex items-center justify-between text-sm text-fg-muted hover:text-fg px-4 py-2 transition-colors">
                  <span>Suggest a correction</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </TrackedLink>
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
      <VoiceAnchorScroll />
    </>
  );
}

function VoiceAnchorScroll() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `
          (function() {
            try {
              var params = new URLSearchParams(window.location.search);
              var v = params.get('voice');
              if (v) {
                requestAnimationFrame(function() {
                  var el = document.getElementById('voice-' + v);
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                });
              }
            } catch (e) {}
          })();
        `,
      }}
    />
  );
}

function Spec({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div>
      <div className="text-[11px] font-semibold uppercase tracking-wider text-fg-subtle mb-0.5">
        {label}
      </div>
      <div className={`text-sm ${mono ? "font-mono" : ""}`}>{value}</div>
    </div>
  );
}
