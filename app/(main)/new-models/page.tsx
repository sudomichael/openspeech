import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ModelCard from "@/components/ModelCard";
import { refreshModels } from "@/lib/catalog-state";
import { listCheckedOn, newestModels } from "@/lib/data";

export const metadata = {
  title: "New open TTS models and recent releases",
  description: "The newest open text-to-speech models by release date, with license, languages, hardware, install command and source links.",
  alternates: { canonical: "/new-models" },
};
export const revalidate = 3600;

export default async function NewModelsPage() {
  await refreshModels();
  const recent = newestModels;
  return <><Navbar /><main className="mx-auto w-full max-w-7xl px-6 py-12">
    <h1 className="text-4xl font-semibold mb-4">Newest open speech models</h1>
    <p className="text-lg text-fg-muted max-w-3xl mb-3">Sorted by release date. Each page says what the model needs, how to install it and whether you may use it in paid work.</p>
    <p className="text-sm text-fg-muted mb-8">We checked the whole list against the publishers’ pages on {listCheckedOn()}.</p>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">{recent.map((model) => <ModelCard key={model.id} model={model} />)}</div>
    <p className="mt-10 text-sm text-fg-muted">Looking for a specific language or hardware requirement? <Link href="/directory" className="text-highlight underline">Filter the full directory</Link>.</p>
  </main><Footer /></>;
}
