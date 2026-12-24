import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Calculator from "@/components/Calculator";
import { ArrowRight } from "@/components/Icons";

export const metadata = {
  alternates: { canonical: "/calculator" },
  title: "Text-to-speech API cost calculator — OpenSpeech presets",
  description:
    "Calculate OpenSpeech recording costs from your actual script, model rate and per-recording minimum. Check length limits and open the paid studio.",
};

export default function CalculatorPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 w-full">
        <div className="mx-auto max-w-7xl px-6 pt-10 pb-20">
          <div className="min-w-0">
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-4">
              How much will TTS{" "}
              actually cost?
            </h1>
            <p className="text-lg text-fg-muted leading-relaxed mb-10 max-w-3xl">
              Get a recording quote before you buy credits. Paste your script,
              choose a hosted voice preset, and see how the per-recording minimum
              affects your total.
            </p>

            <Calculator />

            <div className="mt-12 text-sm text-fg-muted bg-surface-2/50 border border-border rounded-xl p-5">
              <div className="font-semibold text-fg mb-2">What this quote includes</div>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  One credit is $0.01. Rates apply to each separately generated
                  recording; prepaid credit packs start at $5.
                </li>
                <li>
                  Leading and trailing whitespace is removed before counting.
                  Both character and UTF-8 byte limits apply to your script.
                </li>
                <li>
                  The calculator runs locally in your browser. Your script is not
                  sent to analytics or included in the studio link. Copy and paste
                  it into the studio when you are ready.
                </li>
                <li>
                  The studio confirms the current price before you generate.
                  Each listed model uses its hosted preset; directory samples may
                  demonstrate other voices or features.
                </li>
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm text-fg-muted hover:text-fg"
              >
                ← Browse models
              </Link>
              <Link
                href="/compare"
                className="inline-flex items-center gap-2 text-sm text-fg-muted hover:text-fg"
              >
                Compare voices
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
