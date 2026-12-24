"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { sampleProperties, track } from "@/lib/analytics";
import type { PaidWork } from "@/lib/paid-work";
import type { SpokenTake } from "@/lib/spoken-line";
import { useCompare } from "./CompareProvider";
import SpokenLine, { PlayButton } from "./SpokenLine";

export type HeroModel = { id: string; name: string; src: string; take: SpokenTake; tagline: string; facts: string; paid: PaidWork };

/** One sentence, spoken by whichever model the visitor presses, or by all of them in a row. */
export default function ModelHero({ models }: { models: HeroModel[] }) {
  const group = useId(), compare = useCompare();
  const [id, setId] = useState(models[0].id), [playing, setPlaying] = useState(false), [all, setAll] = useState(false), [failed, setFailed] = useState(false);
  const at = models.findIndex((m) => m.id === id), model = models[at], next = models[at + 1];
  // Lines are broken for the heaviest reading of each word, so another model never moves a word to another line.
  const [widest] = useState(() => models[0].take.words.map((_, i) => Math.max(...models.map((m) => m.take.words[i].loud))));
  const choose = (to: string) => { setId(to); setFailed(false); setPlaying(true); };

  return <div>
    <SpokenLine take={model.take} src={model.src} widest={widest} label={`${model.name} sample`} playing={playing}
      onPlayingChange={(on) => { setPlaying(on); if (!on) setAll(false); }}
      onPlay={() => track("sample_play", { ...sampleProperties(model.src), source: all ? "hero_all" : "hero" })}
      onError={() => setFailed(true)}
      onEnded={all && next ? () => choose(next.id) : undefined}
      button={<PlayButton playing={playing} label={playing ? "Pause" : `Play ${model.name}`} onClick={() => { setFailed(false); if (playing) setAll(false); setPlaying(!playing); }} />} />
    {failed && <p role="status" className="mt-3 text-sm">This recording could not load. Try another model.</p>}

    <div className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
      <div className="min-w-0 sm:min-h-26">
        <p className="font-display text-xl font-bold">{model.name}</p>
        <p className="text-sm"><strong>{model.paid.label}.</strong> {model.paid.reason} <a href={model.paid.source} className="underline">Source</a></p>
        <p className="text-sm text-fg-muted">{model.tagline}</p>
        <p className="text-sm text-fg-muted">{model.facts}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <Link href={`/models/${model.id}`} className="rounded-full bg-fg px-5 py-2.5 font-medium text-canvas hover:opacity-85">See {model.name}</Link>
        <button type="button" className="underline" aria-pressed={compare.isSelected(model.id)} onClick={() => compare.toggle(model.id)}>{compare.isSelected(model.id) ? "Remove from comparison" : "Add to comparison"}</button>
      </div>
    </div>

    <fieldset className="mt-5 min-w-0">
      <legend className="sr-only">Model</legend>
      <p className="mb-2 text-sm text-fg-muted sm:hidden" aria-hidden>{models.length} models. Swipe for more →</p>
      <div className="grid grid-flow-col grid-rows-4 auto-cols-[44%] overflow-x-auto max-lg:[mask-image:linear-gradient(to_right,#000_82%,transparent)] border-y border-border py-1 sm:auto-cols-[24%] lg:grid-flow-row lg:grid-rows-none lg:grid-cols-7 scrollbar-thin">
        {models.map((m) => <label key={m.id} className={`relative cursor-pointer truncate py-2 pr-3 font-display text-[15px] has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-highlight ${m.id === id ? "font-bold text-highlight" : "font-medium hover:text-highlight"}`}>
          <input type="radio" name={group} value={m.id} checked={m.id === id} onChange={() => { setAll(false); choose(m.id); }} className="sr-only" />{m.name}<span className="block truncate text-xs font-normal text-fg-muted">{m.paid.label.replace("to use ", "")}</span>
        </label>)}
      </div>
    </fieldset>
    <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-fg-muted">
      <button type="button" className="font-medium text-fg underline" onClick={() => { if (all) { setAll(false); setPlaying(false); } else { setAll(true); choose(models[0].id); } }}>{all ? "Stop" : `Play all ${models.length} in a row`}</button>
      <span>Each model’s default voice, recorded once with the same text. Paid-work answers are about the model’s license. To copy a real person’s voice you also need their permission.</span>
    </p>
  </div>;
}
