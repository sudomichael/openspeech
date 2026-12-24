"use client";

import { useState } from "react";
import { HOSTED_MANIFEST, recordingQuote } from "@/lib/hosted-pricing";
import { CLOUD_URL } from "@/lib/site";
import { track } from "@/lib/analytics";
import TrackedLink from "./TrackedLink";

const usd = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
export default function Calculator() {
  const [script, setScript] = useState("Every great story starts with a voice. Find the one that brings your words to life.");
  const [modelId, setModelId] = useState("kokoro-82m");
  const [voiceId, setVoiceId] = useState("af_bella");
  const [recordings, setRecordings] = useState(1);
  const [copyStatus, setCopyStatus] = useState("");
  const model = HOSTED_MANIFEST.models.find(m => m.id === modelId)!;
  const quote = recordingQuote(model, script, recordings);
  const kokoro = model.id === "kokoro-82m";
  const voiceoverVoice = kokoro ? voiceId : HOSTED_MANIFEST.models.find(item => item.id === "kokoro-82m")!.defaultVoice;
  const voiceoverHref = `${CLOUD_URL}/studio/voiceover?model=kokoro-82m&voice=${encodeURIComponent(voiceoverVoice)}`;
  const beyondVoiceoverLimit = kokoro && quote.characters > 20000;
  async function copyScript() {
    try { await navigator.clipboard.writeText(script); setCopyStatus("Script copied. Paste it into the studio."); track("tool_complete", { tool: "recording_cost", model: model.id, characters: quote.characters }); }
    catch { setCopyStatus("Copy the text above, then paste it into the studio."); }
  }
  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-border bg-surface p-5 sm:p-7" aria-label="OpenSpeech recording quote">
        <h2 className="text-xl font-semibold">Price your actual script</h2>
        <p className="mt-2 text-sm text-fg-muted">OpenSpeech charges by characters, with a minimum for each recording. This calculation runs on your browser.</p>
        <label htmlFor="quote-script" className="block mt-6 mb-2 text-sm font-medium">Your script</label>
        <textarea id="quote-script" value={script} onChange={e => { setScript(e.target.value); setCopyStatus(""); }} className="w-full min-w-0 min-h-36 rounded-lg border border-border bg-canvas p-3" />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button className="rounded-full border border-border px-4 py-2 text-sm disabled:opacity-50" disabled={!script.trim()} onClick={() => void copyScript()}>Copy script</button>
          <p role="status" className="text-xs text-fg-muted">{copyStatus || "Copy your script, then paste it into the studio. The link carries only your model and voice."}</p>
        </div>
        <div className="mt-4 min-w-0 grid gap-4 sm:grid-cols-2">
          <div className="min-w-0"><label htmlFor="quote-model" className="block mb-2 text-sm">Hosted model and preset</label>
            <select id="quote-model" value={modelId} onChange={e => { setModelId(e.target.value); setVoiceId(HOSTED_MANIFEST.models.find(m => m.id === e.target.value)!.defaultVoice); }} className="w-full min-w-0 rounded-lg border border-border bg-canvas p-3">
              {HOSTED_MANIFEST.models.map(m => <option key={m.id} value={m.id}>{m.name} · {m.voice}</option>)}
            </select>
          </div>
          <div className="min-w-0"><label htmlFor="quote-voice" className="block mb-2 text-sm">Recording voice</label>
            <select id="quote-voice" value={voiceId} onChange={e => setVoiceId(e.target.value)} className="w-full min-w-0 rounded-lg border border-border bg-canvas p-3">
              {model.voices.map(v => <option key={v.id} value={v.id}>{v.name} · {v.accent}</option>)}
            </select>
          </div>
          <div className="min-w-0"><label htmlFor="quote-recordings" className="block mb-2 text-sm">Separate recordings of this script</label>
            <input id="quote-recordings" type="number" min="1" max="1000" step="1" value={recordings} onChange={e => setRecordings(Math.max(1, Math.min(1000, Math.floor(Number(e.target.value)) || 1)))} className="w-full min-w-0 rounded-lg border border-border bg-canvas p-3" />
          </div>
        </div>
        <p className="mt-3 text-xs text-fg-muted">{quote.characters.toLocaleString()} characters · {quote.bytes.toLocaleString()} UTF-8 bytes · {model.maxCharacters.toLocaleString()} characters / {HOSTED_MANIFEST.maxTextBytes.toLocaleString()} bytes maximum per recording</p>
        {!quote.valid ? <div className="mt-4">
          <p role="alert" className="text-sm text-highlight">{!quote.characters
            ? "Enter a script to calculate a recording price."
            : beyondVoiceoverLimit
              ? "Kokoro voiceover projects accept up to 20,000 characters. Shorten this script before pasting it into the paragraph editor."
              : "This script exceeds the selected preset’s character or UTF-8 byte limit for one recording."}</p>
          {kokoro && quote.characters > 0 && <>
            <p className="mt-3 text-sm text-fg-muted">The Kokoro paragraph editor quotes sections separately and supports up to 20,000 characters per project. Your selected voice is preserved; paste your script there to review its total before paid generation.</p>
            <TrackedLink href={voiceoverHref} model={model.id} voice={voiceId} className="inline-block mt-3 text-sm underline">Open the Kokoro paragraph editor →</TrackedLink>
          </>}
        </div> : (
          <div className="mt-5 border-t border-border pt-5">
            <p className="text-3xl font-semibold" aria-label="Total recording price">{usd(quote.totalCredits)}</p>
            <p className="mt-2 text-sm text-fg-muted">{quote.totalCredits} credits total · {usd(quote.perRecording)} per recording · {model.minimumCredits}-credit minimum each</p>
            <p className="mt-2 text-xs text-fg-muted">Prepaid packs start at $5. This is usage cost, not the minimum checkout amount. Each recording is started separately.</p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <TrackedLink href={`${CLOUD_URL}${model.id === "kokoro-82m" ? "/studio/voiceover" : "/studio"}?model=${encodeURIComponent(model.id)}&voice=${encodeURIComponent(voiceId)}`} model={model.id} voice={voiceId} className="rounded-full bg-fg px-4 py-2 text-sm text-canvas">Open {model.name} studio →</TrackedLink>
            </div>
            <p className="mt-3 text-xs text-fg-muted">{kokoro ? "The voiceover editor quotes each paragraph separately; review its final total before recording." : "The studio confirms this model’s current price before creating audio."}</p>
          </div>
        )}
      </section>
      <section>
        <h2 className="text-xl font-semibold">Why minimums change the total</h2><TrackedLink href={voiceoverHref} model="kokoro-82m" voice={voiceoverVoice} className="inline-block mt-3 text-sm underline">Quote and create a multi-paragraph voiceover →</TrackedLink>
        <p className="mt-3 text-sm leading-relaxed text-fg-muted">Ten short recordings can cost more than one long recording with the same total characters. Kokoro charges 2 credits per 1,000 characters, with a 1-credit minimum for each job. Ten 100-character recordings cost $0.10; one 1,000-character recording costs $0.02. Paragraph projects round each paragraph separately.</p>
        <p className="mt-3 text-sm text-fg-muted">Playback length varies with the voice, punctuation and speaking speed. Minutes are not OpenSpeech billing units.</p>
      </section>
      <section className="rounded-xl border border-border p-5">
        <h2 className="font-semibold">Comparing other providers</h2>
        <p className="mt-2 text-sm leading-relaxed text-fg-muted">Provider subscriptions, character billing and compute time cover different services. Check the selected model, included allowance, overages and commercial terms at the source.</p>
        <ul className="mt-4 flex flex-wrap gap-4 text-sm underline">
          <li><a href="https://elevenlabs.io/pricing">ElevenLabs plans ↗</a></li>
          <li><a href="https://openai.com/api/pricing/">OpenAI API pricing ↗</a></li>
          <li><a href={model.source}>{model.name} on Replicate ↗</a></li>
        </ul>
        <p className="mt-4 text-xs text-fg-muted">Self-hosting also includes idle capacity, storage, deployment and maintenance. There is no universal cheapest option. OpenSpeech rate snapshot: {HOSTED_MANIFEST.version}; the studio confirms the current charge.</p>
      </section>
    </div>
  );
}
