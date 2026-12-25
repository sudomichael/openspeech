"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { claimPlayback } from "@/lib/audio-bus";
import type { SpokenTake } from "@/lib/spoken-line";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/**
 * A recorded line that takes the shape of its own recording: louder words are heavier and wider, higher words sit higher,
 * and the word being said is lit. `button` and `rest` let each page put its own control beside the wave.
 */
export default function SpokenLine({ take, src, label, playing: wanted, onPlayingChange, onPlay, onError, onEnded, button, rest, hideWords = false, widest }: {
  take: SpokenTake;
  src: string;
  label: string;
  playing: boolean;
  onPlayingChange: (playing: boolean) => void;
  onPlay?: () => void;
  onError?: () => void;
  /** Called instead of stopping, so a list can go on to its next recording. */
  onEnded?: () => void;
  button: ReactNode;
  rest?: ReactNode;
  hideWords?: boolean;
  /** The heaviest each word gets in any voice. Lines are broken for that, so changing the voice never moves a word to another line. */
  widest?: number[];
}) {
  const audio = useRef<HTMLAudioElement>(null), [now, setNow] = useState(0), [shown, setShown] = useState(src);
  if (shown !== src) { setShown(src); setNow(0); }

  useEffect(() => {
    const player = audio.current;
    if (!player) return;
    if (!wanted) { player.pause(); return; }
    let frame = 0;
    const tick = () => { setNow(player.currentTime); frame = requestAnimationFrame(tick); };
    player.play().then(() => { frame = requestAnimationFrame(tick); }, () => onPlayingChange(false));
    return () => cancelAnimationFrame(frame);
    // A new recording starts from the top while `wanted` stays true.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted, src]);

  const box = useRef<HTMLDivElement>(null), [breaks, setBreaks] = useState<number[]>();
  useLayoutEffect(() => {
    const holder = box.current;
    if (!holder || !widest) return;
    const measure = () => {
      const tops = [...holder.querySelectorAll<HTMLElement>("[data-word]")].map((word) => word.offsetTop);
      const found = tops.flatMap((top, i) => i && top > tops[i - 1] + 4 ? [i] : []);
      setBreaks((old) => old?.join() === found.join() ? old : found);
    };
    const watch = new ResizeObserver(measure);
    watch.observe(holder); measure();
    document.fonts.ready.then(measure);
    return () => { watch.disconnect(); setBreaks(undefined); };
  }, [widest, hideWords]);

  // Capitals take about half as much room again.
  const text = take.words.map((w) => w.text).join(" "), room = text.length + (text.match(/[A-Z]/g)?.length ?? 0) / 2;
  const long = room > 72 || take.words.some((w) => w.text.length > 14) || undefined;
  const live = wanted || now > 0, done = now / take.duration;
  return <div>
    {!hideWords && <div className="relative" ref={box}>
      {widest && <p aria-hidden className="spoken-line invisible absolute inset-x-0 top-0" data-long={long}>
        {take.words.map((word, i) => <Fragment key={i}><span data-word style={{ "--loud": widest[i] } as CSSProperties}>{word.text}</span> </Fragment>)}
      </p>}
      <p className="spoken-line" data-long={long}>
        <span className="sr-only">{take.words.map((w) => w.text).join(" ")}</span>
        <span aria-hidden className={breaks ? "whitespace-nowrap" : undefined}>
          {take.words.map((word, i) => {
            const next = take.words[i + 1]?.start ?? Infinity;
            const state = !live ? "said" : now >= next ? "said" : now >= word.start ? "now" : "next";
            return <Fragment key={i}>{breaks?.includes(i) && <br />}<span data-state={state} style={{ "--loud": word.loud, "--pitch": word.pitch } as CSSProperties}>{word.text}</span> </Fragment>;
          })}
        </span>
      </p>
    </div>}
    <div className="mt-6 sm:mt-8 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 sm:gap-x-6">
      {button}
      <div className="relative h-16 sm:h-20">
        <svg viewBox={`0 0 ${take.peaks.length} 100`} preserveAspectRatio="none" className="h-full w-full" aria-hidden>
          {take.peaks.map((peak, i) => <rect key={i} x={i + 0.22} width={0.56} y={50 - Math.max(2, peak * 48)} height={Math.max(4, peak * 96)}
            className={live && i / take.peaks.length > done ? "fill-fg-subtle/50" : "fill-fg"} />)}
        </svg>
        {live && <span aria-hidden className="absolute inset-y-0 w-0.5 bg-highlight" style={{ left: `${Math.min(100, done * 100)}%` }} />}
        <input type="range" min={0} max={take.duration} step={0.05} value={Math.min(now, take.duration)} aria-label={`Position in ${label}`} aria-valuetext={clock(now)}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0 peer" onChange={(e) => { const t = Number(e.target.value); if (audio.current) audio.current.currentTime = t; setNow(t); }} />
        <span aria-hidden className="pointer-events-none absolute inset-0 hidden outline-2 outline-offset-4 outline-highlight peer-focus-visible:block" />
      </div>
      {rest && <div className="col-span-2 sm:col-span-1 sm:col-start-2 mt-3 text-sm text-fg-muted">{rest}</div>}
    </div>
    <audio ref={audio} src={src || undefined} preload="none" aria-label={label} onPlay={(e) => { claimPlayback(e.currentTarget); onPlay?.(); }} onPause={(e) => { if (!e.currentTarget.ended) onPlayingChange(false); }} onError={() => { onPlayingChange(false); onError?.(); }}
      onEnded={() => { if (onEnded) onEnded(); else onPlayingChange(false); setNow(0); }} />
  </div>;
}

export function PlayButton({ id, playing, busy = false, disabled = false, percent, label, onClick }: {
  id?: string; playing: boolean; busy?: boolean; disabled?: boolean; percent?: number; label: string; onClick: () => void;
}) {
  return <button id={id} type="button" aria-label={label} disabled={disabled || busy} onClick={onClick}
    className="relative grid size-16 sm:size-20 shrink-0 place-items-center rounded-full bg-highlight text-white transition-transform hover:scale-105 active:scale-95 disabled:scale-100 disabled:cursor-default">
    {busy ? <>
      <svg viewBox="0 0 80 80" className={`absolute inset-0 -rotate-90 ${percent === undefined ? "motion-safe:animate-spin" : ""}`} aria-hidden>
        <circle cx="40" cy="40" r="36" fill="none" stroke="white" strokeWidth="3" pathLength="100" strokeDasharray={`${percent ?? 25} 100`} />
      </svg>
      {percent !== undefined && <span className="text-sm font-semibold tabular-nums" aria-hidden>{percent}%</span>}
    </> : <svg viewBox="0 0 24 24" className="size-7 sm:size-8" fill="currentColor" aria-hidden>{playing ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M8 4.5v15l12-7.5z" />}</svg>}
  </button>;
}
