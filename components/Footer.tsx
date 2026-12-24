import Link from "next/link";
import { CLOUD_URL } from "@/lib/site";
import TrackedLink from "./TrackedLink";

export default function Footer() {
  return (
    <footer className="border-t border-border mt-24">
      <div className="mx-auto max-w-7xl px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <span className="font-display text-lg font-bold tracking-tight [font-stretch:112%]">OpenSpeech</span>
          </div>
          <p className="text-sm text-fg-muted leading-relaxed max-w-sm">
            An open directory of open-source and open-weight text-to-speech models. Same scripts,
            every voice — so you can actually compare them.
          </p>
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-fg-subtle mb-3">
            Project
          </div>
          <ul className="space-y-2 text-sm">
            <li><Link href="/new-models" className="text-fg-muted hover:text-fg">New models</Link></li>
            <li><TrackedLink href={`${CLOUD_URL}/help`} event="suggest_model" className="text-fg-muted hover:text-fg">Suggest a model or correction</TrackedLink></li>
            <li>
              <Link
                href="/elevenlabs-alternatives"
                className="text-fg-muted hover:text-fg"
              >
                ElevenLabs alternatives
              </Link>
            </li>
            <li>
              <TrackedLink href={`${CLOUD_URL}/studio/voiceover`} model="kokoro-82m" className="text-fg-muted hover:text-fg">
                Paid voiceover studio
              </TrackedLink>
            </li>
            <li><TrackedLink href={`${CLOUD_URL}/help`} className="text-fg-muted hover:text-fg">Paid studio help</TrackedLink></li>
          </ul>
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-fg-subtle mb-3">
            Credits
          </div>
          <ul className="space-y-2 text-sm">
            <li>
              <a
                href="https://github.com/wildminder/awesome-ai-voice"
                target="_blank"
                rel="noopener noreferrer"
                className="text-fg-muted hover:text-fg"
              >
                awesome-ai-voice
              </a>
            </li>
            <li>
              <a
                href="https://replicate.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-fg-muted hover:text-fg"
              >
                Replicate
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto max-w-7xl px-6 py-5 text-xs text-fg-subtle flex flex-wrap items-center justify-between gap-2">
          <span>
            Not affiliated with any model author. All models linked to their original sources.
          </span>
          <a
            href="https://gizmoanalytics.io/?ref=badge"
            target="_blank"
            rel="noopener"
            aria-label="Powered by Gizmo Analytics"
            style={{
              whiteSpace: "nowrap",
              color: "inherit",
              fontSize: "inherit",
              textDecoration: "none",
              opacity: 0.75,
            }}
          >
            Powered by <strong style={{ fontWeight: 600 }}>Gizmo</strong>
          </a>
        </div>
      </div>
    </footer>
  );
}
