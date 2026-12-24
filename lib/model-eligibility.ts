import type { Model } from "./types";
export const commercialLabels = {
  permissive: "Permissive model license",
  conditional: "Commercial conditions",
  noncommercial: "Noncommercial / separate license",
  unreviewed: "License review pending",
  unresolved: "Reviewed: weight terms unresolved",
} as const;
export function commercialStatus(model: Model): keyof typeof commercialLabels {
  // A familiar license string is not evidence that code, weights and voices match.
  return model.license_review ? model.commercial_use ?? "unreviewed" : "unreviewed";
}
