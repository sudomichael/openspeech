import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ModelGrid from "@/components/ModelGrid";
import { refreshModels } from "@/lib/catalog-state";
import { listCheckedOn, models } from "@/lib/data";

export const metadata = {
  alternates: { canonical: "/directory" },
  title: "Full directory",
  description:
    "Open speech models in OpenSpeech. Filter by license, VRAM, language, and capability.",
};

export const revalidate = 3600;

export default async function DirectoryPage() {
  await refreshModels();
  return (
    <>
      <Navbar />
      <main className="flex-1 w-full">
        <div className="mx-auto max-w-7xl px-6 pt-10 pb-20">
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-3">
            The full directory.
          </h1>
          <p className="text-lg text-fg-muted leading-relaxed max-w-2xl mb-10">
            Browse {models.length} models. Filter by license, VRAM, language, capability. Tap the
            checkbox on any card to add it to the comparison bar.
          </p>
          <p className="text-sm text-fg-muted mb-6">We checked all {models.length} models against their publishers’ pages on {listCheckedOn()}. Some restrict commercial use or have unresolved weight terms. Each model page separates code, weights and additional conditions.</p>
          <ModelGrid models={models} />
        </div>
      </main>
      <Footer />
    </>
  );
}
