import models from "@/data/models.json";
import packages from "@/data/packages.json";
import skipped from "@/data/catalog-skipped.json";
import terms from "@/data/catalog-terms.json";

export const dynamic = "force-static";

/** What the daily check has to look at. The job reads this at run time, so a list release never needs a new job image. */
export function GET() {
  return Response.json({
    models: models.map(({ id, name, hf_url, ...m }) => ({ id, name, hf_url, versions: "versions" in m ? m.versions?.map((v) => v.hf_url) : [] })),
    packages: packages.packages,
    terms,
    skipped,
  });
}
