import Link from "next/link";
import OwnLine from "./OwnLine";
import TrackedLink from "./TrackedLink";
import hostedModels from "@/data/hosted-models.json";
import manifest from "@/data/hosted-manifest.json";
import { getModel } from "@/lib/data";
import { CLOUD_URL } from "@/lib/site";

export default function CustomComparison({ initialModels = [], kokoroVoice }: { initialModels?: readonly string[]; kokoroVoice?: string }) {
  const selected = [...new Set(initialModels)];
  const offered = selected.length ? selected : ["kokoro-82m"];
  const available = offered.flatMap((id) => {
    const model = hostedModels.find((item) => item.id === id);
    return model ? [model] : [];
  });
  const unavailable = selected.filter((id) => !hostedModels.some((model) => model.id === id));

  return (
    <>
    {selected.includes("kokoro-82m") && <OwnLine voice={kokoroVoice} />}
    <section id="your-text" className="rounded-xl border border-highlight/30 bg-highlight-soft p-5 sm:p-7 my-8 scroll-mt-32">
      <h2 className="text-xl font-semibold">Try your text with a hosted preset</h2>
      <p className="text-sm text-fg-muted mt-3 leading-relaxed">
        Open a model below, paste your script, and review its individual quote. Each model records separately using prepaid credits from $5. To compare your own text, create a separate recording with each available model; there is no automatic side-by-side generation.
      </p>
      <p className="text-sm text-fg-muted mt-2 leading-relaxed">The hosted studio exposes English preset voices, with model-specific limits. Directory recordings may use other voices or upstream features. The existing samples here remain free to hear.</p>
      {available.length > 0 && <div className="grid gap-3 mt-5 sm:grid-cols-2">
        {available.map((model) => {
          const preset = manifest.models.find((item) => item.id === model.id);
          const narration = model.id === "kokoro-82m";
          const chosenVoice = narration ? preset?.voices.find(voice => voice.id === kokoroVoice) : undefined;
          const voiceQuery = chosenVoice ? `&voice=${encodeURIComponent(chosenVoice.id)}` : "";
          return <div key={model.id} className="min-w-0 rounded-lg border border-border bg-surface p-4">
            <h3 className="font-medium text-sm">{model.name}</h3>
            <p className="mt-2 text-xs text-fg-muted leading-relaxed">{narration
              ? "Eight English voices. Your first sentence is free on a computer. Edit and quote each paragraph, then export one MP3 or WAV."
              : `${preset?.voice ?? "English"} preset${preset ? ` · Up to ${preset.maxCharacters.toLocaleString()} characters per recording` : ""}. Review this model’s quote before generating.`}</p>
            <TrackedLink model={model.id} voice={chosenVoice?.id} href={`${CLOUD_URL}${narration ? "/studio/voiceover" : "/studio"}?model=${encodeURIComponent(model.id)}${voiceQuery}`} className="inline-flex mt-4 rounded-full bg-fg text-canvas px-4 py-2.5 text-sm font-medium">
              {chosenVoice ? `Create with ${chosenVoice.name} (paid) →` : narration ? "Create a paid Kokoro voiceover →" : `Record with ${model.name} (paid) →`}
            </TrackedLink>
          </div>;
        })}
      </div>}
      {unavailable.map((id) => {
        const model = getModel(id);
        return <p key={id} className="mt-4 text-sm text-fg-muted leading-relaxed"><strong className="text-fg">{model?.name ?? "This selection"}</strong> is not currently hosted in the paid studio. {model ? <Link href={`/models/${model.id}`} className="underline">See its sources and setup options</Link> : <Link href="/directory" className="underline">Choose a listed directory model</Link>}.</p>;
      })}
      <TrackedLink href={`${CLOUD_URL}/pricing`} className="inline-block mt-5 text-sm underline">Review all model prices and credit packs →</TrackedLink>
    </section>
    </>
  );
}
