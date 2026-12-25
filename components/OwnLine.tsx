"use client";

import { useEffect, useId, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { firstLine, FIRST_LINE_LIMIT } from "@/lib/first-line";
import { KOKORO_VOICES, kokoroVoice } from "@/lib/kokoro-voices";
import { CLOUD_URL } from "@/lib/site";
import { measureBlob, PEAKS, type SpokenTake } from "@/lib/spoken-line";
import SpokenLine, { PlayButton } from "./SpokenLine";
import TrackedLink from "./TrackedLink";

type Failure = "load_failed" | "too_slow";
type Phase = { name: "idle" | "speaking" | Failure } | { name: "loading"; percent: number };
type Take = { url: string; line: string; voice: string; shape: SpokenTake };

// No download progress, or no speech, for this long means the visitor needs another way on.
const LOAD_STALL_MS = 45_000, SPEAK_LIMIT_MS = 75_000;
// The empty wave of a sentence nobody has read yet.
const WAITING: SpokenTake = { duration: 1, words: [], peaks: Array(PEAKS).fill(0) };
const EXAMPLE = "Thanks for calling. Tell me what happened, and we will sort it out together.";

const stopwatch = () => { const start = performance.now(); return () => Math.round((performance.now() - start) / 1000); };

/** For computers only (a phone runs out of memory). Kokoro reads the visitor's own sentence on the visitor's own computer: no account, no paid call, and the text stays there. */
export default function OwnLine({ voice: startVoice }: { voice?: string }) {
  const [text, setText] = useState(EXAMPLE), [voice, setVoice] = useState<string>(kokoroVoice(startVoice)?.id ?? KOKORO_VOICES[0].id);
  const [phase, setPhase] = useState<Phase>({ name: "idle" }), [take, setTake] = useState<Take | null>(null), [playing, setPlaying] = useState(false);
  const worker = useRef<Worker | null>(null), url = useRef(""), request = useRef(0), loaded = useRef(false);
  const watchdog = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const field = useId(), group = useId();
  useEffect(() => () => { clearTimeout(watchdog.current); worker.current?.terminate(); if (url.current) URL.revokeObjectURL(url.current); }, []);

  const line = firstLine(text), busy = phase.name === "loading" || phase.name === "speaking";
  const failed = phase.name === "load_failed" || phase.name === "too_slow";
  const name = kokoroVoice(voice)?.name ?? "This voice";
  const mine = take && take.line === line && take.voice === voice ? take : null;
  const cut = line.length < text.trim().replace(/\s+/g, " ").length;

  function speak(asVoice = voice) {
    const seconds = stopwatch(), id = ++request.current, first = !loaded.current, source = window.location.pathname;
    const fail = (reason: Failure) => {
      clearTimeout(watchdog.current);
      worker.current?.terminate(); worker.current = null; loaded.current = false;
      setPhase({ name: reason }); track("first_line_error", { voice: asVoice, reason, source });
    };
    const expect = (ms: number, reason: Failure) => { clearTimeout(watchdog.current); watchdog.current = setTimeout(() => fail(reason), ms); };
    setPlaying(false);
    setPhase(first ? { name: "loading", percent: 0 } : { name: "speaking" });
    expect(first ? LOAD_STALL_MS : SPEAK_LIMIT_MS, first ? "load_failed" : "too_slow");
    track("first_line_start", { voice: asVoice, characters: line.length, source });
    try { worker.current ??= new Worker("/third-party/kokoro/worker.js", { type: "module" }); } catch { return fail("load_failed"); }
    worker.current.onerror = () => fail("load_failed");
    worker.current.onmessage = async ({ data }) => {
      if (data.type === "progress") { setPhase({ name: "loading", percent: data.percent }); expect(LOAD_STALL_MS, "load_failed"); }
      if (data.type === "speaking") { loaded.current = true; setPhase({ name: "speaking" }); expect(SPEAK_LIMIT_MS, "too_slow"); }
      if (data.type === "error") fail(loaded.current ? "too_slow" : "load_failed");
      if (data.type === "done" && data.id === request.current) {
        clearTimeout(watchdog.current);
        const shape = await measureBlob(data.blob, line).catch(() => null);
        if (!shape) return fail("load_failed");
        if (url.current) URL.revokeObjectURL(url.current);
        url.current = URL.createObjectURL(data.blob);
        setTake({ url: url.current, line, voice: asVoice, shape }); setPhase({ name: "idle" }); setPlaying(true);
        track("first_line_ready", { voice: asVoice, first, seconds: seconds(), source });
      }
    };
    worker.current.postMessage({ id, text: line, voice: asVoice });
  }

  const status = phase.name === "loading" ? phase.percent < 100 ? `Getting the model, about 90 MB the first time.` : "Starting the model…"
    : phase.name === "speaking" ? `${name} is reading your sentence…`
    : phase.name === "load_failed" ? "The model did not load." : phase.name === "too_slow" ? "This computer took too long."
    : mine ? `Your sentence, read by ${name}.` : `Hear it in ${name}’s voice, free`;

  return <section id="own-line" aria-labelledby={`${field}-title`} className="scroll-mt-24 rounded-xl border border-border bg-surface p-5 pointer-coarse:hidden sm:p-7">
    <h2 id={`${field}-title`} className="text-xl font-semibold">Type a sentence and hear Kokoro say it</h2>
    <label htmlFor={field} className="mt-2 block text-sm text-fg-muted">Free, no account. Kokoro runs on your own computer, so your text stays with you.</label>
    <textarea id={field} rows={2} value={text} readOnly={busy} onChange={(e) => { setText(e.target.value); setPlaying(false); }} onFocus={(e) => { if (text === EXAMPLE) e.currentTarget.select(); }}
      className="mt-3 block w-full resize-y rounded-lg border border-border bg-canvas p-3 text-lg leading-relaxed focus-visible:outline-2 focus-visible:outline-highlight" />
    {cut && <p className="mt-2 text-sm text-fg-muted">The free reading takes the opening, up to {FIRST_LINE_LIMIT} characters.</p>}
    <fieldset className="mt-4 min-w-0">
      <legend className="sr-only">Voice</legend>
      <div className="flex flex-wrap gap-2">{KOKORO_VOICES.map((v) => <label key={v.id} className={`cursor-pointer rounded-full border px-4 py-2 text-sm has-focus-visible:outline-2 has-focus-visible:outline-highlight ${v.id === voice ? "border-fg bg-fg text-canvas" : "border-border hover:bg-surface-2"}`}>
        <input type="radio" name={group} value={v.id} checked={v.id === voice} onChange={() => { setVoice(v.id); setPlaying(false); if (line && (busy || take)) speak(v.id); }} className="sr-only" aria-label={`${v.name}, ${v.accent}`} />
        {v.name}{v.accent === "British English" ? " · British" : ""}
      </label>)}</div>
    </fieldset>
    <div className="mt-6">
      <SpokenLine take={mine?.shape ?? WAITING} src={mine?.url ?? ""} hideWords={!mine} label="Your sentence" playing={playing} onPlayingChange={setPlaying}
        onPlay={() => track("first_line_play", { voice, source: window.location.pathname })}
        button={<PlayButton id={`${field}-play`} playing={playing} busy={busy} disabled={!line} percent={phase.name === "loading" && phase.percent < 100 ? phase.percent : undefined}
          label={playing ? "Pause" : failed ? "Try again" : status} onClick={() => { if (playing) setPlaying(false); else if (mine) setPlaying(true); else speak(); }} />}
        rest={<>
          <label htmlFor={`${field}-play`} className="cursor-pointer text-base font-semibold text-fg"><span role="status">{status}</span></label>
          {!take && !busy && !failed && <p className="mt-1">The first time takes a moment: it downloads the model, about 90 MB.</p>}
          {failed && <p className="mt-1">{phase.name === "load_failed" ? "Your connection, a blocker or this browser stopped it." : "A shorter sentence may work."} The recordings on this page still play. <button type="button" onClick={() => speak()} className="cursor-pointer font-medium text-fg underline">Try again</button></p>}
          {mine && <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
            <a href={mine.url} download={`kokoro-${name.toLowerCase()}.wav`} onClick={() => track("first_line_download", { voice })} className="underline">Download this sentence</a>
            <TrackedLink href={`${CLOUD_URL}/studio/voiceover?model=kokoro-82m&voice=${voice}`} model="kokoro-82m" voice={voice} className="font-medium text-fg underline">Record a whole script with {name}</TrackedLink>
          </p>}
        </>} />
    </div>
  </section>;
}
