import Link from "next/link";
import WaitlistForm from "./WaitlistForm";
import TrackedLink from "./TrackedLink";
import { CLOUD_URL } from "@/lib/site";
import GENERATION_MODELS from "@/data/hosted-models.json";
export default function HostedCta({
  modelName,
  modelId,
}: {
  modelName?: string;
  modelId?: string;
}) {
  const available = GENERATION_MODELS.some((m) => m.id === modelId);
  const narration = !available || modelId === "kokoro-82m";
  const destination = `${CLOUD_URL}${narration ? "/studio/voiceover" : "/studio"}${available ? `?model=${encodeURIComponent(modelId!)}` : ""}`;
  return (
    <div className="bg-highlight-soft border border-highlight/25 rounded-xl p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-highlight mb-2">
        OpenSpeech Cloud · Paid studio
      </p>
      <h2 className="text-lg font-semibold mb-2">
        {available && !narration
          ? `Create speech with ${modelName}`
          : "Finish your script as one MP3 or WAV"}
      </h2>
      <p className="text-sm text-fg-muted mb-4">
        {available && !narration
          ? "Create an English recording with this model’s hosted preset. The studio shows the preset and price before generation; directory sample voices may differ."
          : modelId && !available
            ? `${modelName ?? "This model"} is not currently hosted in Cloud. For paid English narration, choose a Kokoro voice instead, review your paragraph quote and export one MP3 or WAV. Voice cloning and custom reference voices are not available there.`
            : "Choose one of eight Kokoro voices, edit your script in paragraphs and review the total before recording. Download a combined MP3 or WAV; no software setup required."}
      </p>
      <TrackedLink
        href={destination}
        model={available ? modelId : "kokoro-82m"}
        className="inline-flex rounded-full bg-fg text-canvas px-4 py-2.5 text-sm font-medium"
      >
        {narration ? "Create a paid voiceover →" : `Use ${modelName ?? "this model"} in the paid studio →`}
      </TrackedLink>
      <p className="text-xs text-fg-muted mt-3">
        {narration ? "Your first sentence is free on a computer · Prepaid credits from $5" : "Prepaid credits from $5 · No free generation allowance · Model-specific limits."}
      </p>
      <details className="border-t border-highlight/20 mt-5 pt-4">
        <summary className="cursor-pointer text-sm font-medium">
          Need an unavailable capability?
        </summary>
        <p className="text-sm font-medium mb-3">
          {modelName && !available
            ? `Want hosted ${modelName}?`
            : "Need higher limits?"}
        </p>
        <WaitlistForm model={modelId} />
      </details>
      <Link
        href="/calculator"
        className="inline-block mt-3 text-xs text-fg-muted underline"
      >
        Price your recording
      </Link>
    </div>
  );
}
