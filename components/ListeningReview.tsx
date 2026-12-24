'use client';
import { useState } from 'react';
import Link from 'next/link';
import { claimPlayback } from '@/lib/audio-bus';
import { REVIEW_VERSION, REVIEW_SCRIPTS, reviewClip, shuffleEngines, type ListeningReview as Review, type ListeningRating } from '@/lib/listening-review';
import { track } from '@/lib/analytics';
const storageKey = 'openspeech-listening-review-v1';
const blank = (engine: string): ListeningRating => ({ engine, naturalness: 0, pronunciation: 0, missingWords: false, unwantedSounds: false, usable: false });
export default function ListeningReview() {
  const [script, setScript] = useState('paragraph'), [relationship, setRelationship] = useState<'team'|'independent'>('independent'), [english, setEnglish] = useState<'native'|'fluent'|'learning'>('fluent'), [device, setDevice] = useState<'headphones'|'speakers'>('headphones');
  const [review, setReview] = useState<Review|null>(null), [heard, setHeard] = useState<string[]>([]), [busy, setBusy] = useState(false), [submitted, setSubmitted] = useState(false), [error, setError] = useState('');
  function start() {
    try {
      let listener = localStorage.getItem(storageKey);
      if (!listener || !/^[a-f0-9-]{36}$/.test(listener)) { listener = crypto.randomUUID(); localStorage.setItem(storageKey, listener); }
      setReview({ version: REVIEW_VERSION, id: crypto.randomUUID(), listener, script, relationship, english, device, ratings: shuffleEngines(() => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296).map(blank) });
      setError(''); track('listening_review_started', { script });
    } catch { setError('Enable browser storage to keep your anonymous reviewer identity.'); }
  }
  function update(index: number, patch: Partial<ListeningRating>) {
    if (review && !submitted) setReview({ ...review, ratings: review.ratings.map((r, i) => i === index ? { ...r, ...patch } : r) });
  }
  function download() {
    if (!review) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(review, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'openspeech-listening-review.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  async function submit() {
    setBusy(true); setError('');
    try { const r = await fetch('/api/listening-review', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(review) }); const data = await r.json(); if (!r.ok) throw Error(data.error); setSubmitted(true); track('listening_review_submitted', { script: review!.script }); }
    catch(e) { setError(e instanceof Error ? e.message : 'Could not save. Download a copy and retry.'); }
    finally { setBusy(false); }
  }
  const ready = review?.ratings.every(r => heard.includes(r.engine) && r.naturalness > 0 && r.pronunciation > 0);
  return <div className="max-w-4xl mx-auto px-6 py-12">
    <Link href="/benchmarks" className="text-sm underline">Benchmark methods and evidence</Link>
    <h1 className="text-4xl font-semibold mt-5">Help evaluate open speech</h1>
    <p className="text-fg-muted mt-5">Listen to six recordings of the same script. Model names stay hidden until you submit. Rate what you hear, including missing words, pronunciation and whether you would use this take.</p>
    <p className="text-sm text-fg-muted mt-3">Use a quiet room and consistent volume. This is an informal listening study; participant independence is self-reported. Scores alone do not establish a quality winner.</p>
    {!review ? <section className="mt-8 border border-border rounded-xl p-5 space-y-4">
      <label className="block">Script<select aria-label="Review script" value={script} onChange={e=>setScript(e.target.value)} className="block w-full bg-surface border border-border p-3 mt-2">{REVIEW_SCRIPTS.map(s=><option key={s} value={s}>{s}</option>)}</select></label>
      <label className="block">Your relationship to OpenSpeech<select aria-label="Reviewer relationship" value={relationship} onChange={e=>setRelationship(e.target.value as typeof relationship)} className="block w-full bg-surface border border-border p-3 mt-2"><option value="independent">Independent participant</option><option value="team">Team or project contributor</option></select></label>
      <label className="block">English proficiency<select aria-label="English proficiency" value={english} onChange={e=>setEnglish(e.target.value as typeof english)} className="block w-full bg-surface border border-border p-3 mt-2"><option value="native">Native</option><option value="fluent">Fluent</option><option value="learning">Learning</option></select></label>
      <label className="block">Listening device<select aria-label="Listening device" value={device} onChange={e=>setDevice(e.target.value as typeof device)} className="block w-full bg-surface border border-border p-3 mt-2"><option value="headphones">Headphones</option><option value="speakers">Speakers</option></select></label>
      <p className="text-xs text-fg-muted">Submitting stores an anonymous browser ID, these choices and your scores for up to one year. No name or email is collected. You may instead download your review.</p>
      <button onClick={start} className="bg-fg text-canvas rounded-full px-5 py-3">Start listening</button>
    </section> : <>
      <blockquote className="mt-7 border-l-2 border-border pl-4 text-fg-muted">{reviewClip(review.ratings[0].engine, review.script).text}</blockquote>
      <p className="text-sm mt-5">1 = poor, 3 = acceptable, 5 = excellent. Play every clip through to the end before submitting. Please listen to each full clip without skipping.</p>
      <div className="space-y-5 mt-6">{review.ratings.map((r,i)=><section key={r.engine} className="rounded-xl border border-border p-5">
        <h2 className="text-xl font-medium">Clip {i+1}{submitted ? ` · ${r.engine}` : ''}</h2>
        <audio aria-label={`Clip ${i+1}`} controls preload="none" src={reviewClip(r.engine,review.script).sample} onPlay={e=>claimPlayback(e.currentTarget)} onEnded={()=>setHeard(old=>old.includes(r.engine)?old:[...old,r.engine])} className="w-full mt-4" />
        <p className="text-xs text-fg-muted mt-2">{heard.includes(r.engine)?'Playback reached the end':'Listen before scoring'}</p>
        <div className="grid sm:grid-cols-2 gap-4 mt-4">{(['naturalness','pronunciation'] as const).map(field=><label key={field} className="capitalize">{field}<select aria-label={`Clip ${i+1} ${field}`} disabled={submitted || busy} value={r[field]} onChange={e=>update(i,{[field]:Number(e.target.value)})} className="block bg-surface border border-border w-full p-2 mt-1"><option value={0}>Choose a score</option>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n}</option>)}</select></label>)}</div>
        <div className="space-y-2 mt-4">{([['missingWords','Words missing or repeated'],['unwantedSounds','Unwanted sounds or distortion'],['usable','I would use this take without regenerating']] as const).map(([field,label])=><label key={field} className="flex gap-2 text-sm"><input type="checkbox" disabled={submitted||busy} checked={r[field]} onChange={e=>update(i,{[field]:e.target.checked})}/>{label}</label>)}</div>
      </section>)}</div>
      <div className="flex flex-wrap gap-4 mt-6"><button disabled={!ready||busy||submitted} onClick={()=>void submit()} className="bg-fg text-canvas rounded-full px-5 py-3 disabled:opacity-40">{submitted?'Review saved':busy?'Saving…':'Submit review and reveal models'}</button><button disabled={!ready} className="underline disabled:opacity-40" onClick={download}>Download review JSON</button></div>
      {submitted&&<p role="status" className="mt-4">Thank you. Your review was saved. Names are revealed above.</p>}
    </>}
    {error&&<p role="alert" className="mt-5 text-highlight">{error}</p>}
  </div>;
}
