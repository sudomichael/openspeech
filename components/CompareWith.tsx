"use client";
import { comparisonFor } from "@/lib/comparisons";

import Link from "next/link";
import type { Model } from "@/lib/types";


type Props = {
  current: Model;
  similar: Model[];
};

export default function CompareWith({ current, similar }: Props) {
  if (similar.length === 0) return null;

  const hearBoth = current.voices.some((v) => v.samples.neutral);
  const compareIds = [current.id, ...similar.slice(0, 2).map((m) => m.id)].join(",");

  return (
    <div className="border border-border bg-surface-2/50 rounded-xl p-5">
      <div className="flex items-baseline justify-between gap-2 mb-3">
        <h3 className="font-semibold text-sm">Compare with similar</h3>
        <Link
          href={`/compare?ids=${compareIds}`}
          className="text-xs text-highlight hover:underline"
        >
          Compare all →
        </Link>
      </div>
      <div className="space-y-2">
        {similar.slice(0, 3).map((m) => (
          <Link
            key={m.id}
            href={comparisonFor(current.id, m.id) ? `/compare/${comparisonFor(current.id, m.id)!.slug}` : `/compare?ids=${current.id},${m.id}`}
            className="w-full text-left flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-surface border border-border hover:border-border-strong text-sm transition-colors"
          >
            <span className="truncate">{m.name}</span>
            <span className="text-[11px] text-highlight whitespace-nowrap">{hearBoth ? "Listen side-by-side →" : "Compare the facts →"}</span>
          </Link>
        ))}
      </div>
      <p className="text-[11px] text-fg-subtle mt-3">
        {hearBoth ? "Choose an alternative to hear both models together." : `We have no recording of ${current.name} yet.`}
      </p>
    </div>
  );
}
