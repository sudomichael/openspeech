import type { MetadataRoute } from "next";
import { refreshModels } from "@/lib/catalog-state";
import { comparisons } from "@/lib/comparisons";
import { isIndexable, listCheckedOn, models } from "@/lib/data";

const SITE_URL = "https://www.openspeech.dev";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await refreshModels();
  const previousContentUpdate = new Date("2026-09-20");
  const conversionContentUpdate = new Date("2026-10-19");

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/benchmarks/listen`, lastModified: new Date("2026-09-20"), changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/benchmarks`, lastModified: previousContentUpdate, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/`, lastModified: new Date(listCheckedOn()), changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/new-models`, lastModified: new Date(listCheckedOn()), changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/directory`, lastModified: new Date(listCheckedOn()), changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/compare`, lastModified: conversionContentUpdate, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/arena`, lastModified: previousContentUpdate, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/calculator`, lastModified: conversionContentUpdate, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/voices/kokoro`, lastModified: conversionContentUpdate, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/about`, lastModified: previousContentUpdate, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/elevenlabs-alternatives`, lastModified: conversionContentUpdate, changeFrequency: "monthly", priority: 0.9 },
  ];

  const modelRoutes: MetadataRoute.Sitemap = models.filter(isIndexable).map((m) => ({
    url: `${SITE_URL}/models/${m.id}`,
    lastModified: m.reviewed_at ? new Date(m.reviewed_at) : undefined,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...modelRoutes, ...comparisons.map(c => ({url: `${SITE_URL}/compare/${c.slug}`, lastModified: conversionContentUpdate}))];
}
