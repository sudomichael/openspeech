import InstallSnippet from "@/components/InstallSnippet";
import SamplePlayer from "@/components/SamplePlayer";
import type { Guide } from "@/lib/guides";

const heading = "text-xl font-semibold tracking-tight mb-4";

/** The commands for each kind of computer. Says of each whether we ran it. */
export function GuideSetup({ guide, model }: { guide: Guide; model: string }) {
  return <>{guide.setup?.map((setup) => <div key={setup.system}>
    <h3 className="text-base font-semibold mb-1">{model} on {setup.system}</h3>
    <p className="text-sm text-fg-muted mb-3">{setup.ran ? "We ran these lines ourselves." : "Not run by us. The lines follow the publisher’s own instructions."}{setup.note ? ` ${setup.note}` : ""}</p>
    <InstallSnippet code={setup.code} model={model} />
  </div>)}</>;
}

export function GuideProblems({ guide }: { guide: Guide }) {
  if (!guide.problems?.length) return null;
  return <section className="mb-12">
    <h2 className={heading}>When something goes wrong</h2>
    <dl className="divide-y divide-border border-y border-border text-sm">{guide.problems.map((problem) => <div key={problem.what} className="py-4">
      <dt className="font-medium">{problem.what}{problem.seen_by_us ? " (this happened to us)" : ""}</dt>
      <dd className="mt-1 text-fg-muted leading-relaxed">{problem.fix}{problem.source && <> <a href={problem.source} className="underline">Source</a></>}</dd>
    </div>)}</dl>
  </section>;
}

export function GuideVoices({ guide, model }: { guide: Guide; model: string }) {
  if (!guide.voices?.length) return null;
  return <section className="mb-12">
    <h2 className={heading}>Voices in {model}</h2>
    {guide.voices_note && <p className="text-sm text-fg-muted mb-4 max-w-3xl leading-relaxed">{guide.voices_note}</p>}
    <dl className="divide-y divide-border border-y border-border text-sm">{guide.voices.map((voice) => <div key={voice.name} className="py-4">
      <dt className="font-medium">{voice.name}</dt><dd className="mt-1 text-fg-muted">{voice.about}
        {voice.hear && <span className="mt-3 flex flex-wrap gap-2">{voice.hear.map((one) => <SamplePlayer key={one.src} src={one.src} label={one.name} variant="compact" />)}</span>}
      </dd>
    </div>)}</dl>
  </section>;
}

export function GuideLimits({ guide }: { guide: Guide }) {
  if (!guide.limits?.length) return null;
  return <section className="mb-12">
    <h2 className={heading}>What it cannot do</h2>
    <ul className="list-disc pl-5 space-y-2 text-sm text-fg-muted leading-relaxed">{guide.limits.map((limit) => <li key={limit}>{limit}</li>)}</ul>
  </section>;
}
