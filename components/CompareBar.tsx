"use client";

import Link from "next/link";
import { useCompare } from "./CompareProvider";
import { ArrowRight } from "./Icons";
import { models } from "@/lib/data";

export default function CompareBar() {
  const { selected, clear, maxItems, toggle } = useCompare();
  if (selected.length === 0) return null;

  const picked = selected
    .map((id) => models.find((m) => m.id === id))
    .filter((m): m is NonNullable<typeof m> => !!m);

  const compareHref = `/compare?ids=${selected.join(",")}`;

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 bg-fg text-canvas shadow-2xl">
      <div className="mx-auto max-w-7xl px-6">
        <div className="py-3 flex flex-wrap items-center gap-3">
          <div className="flex shrink-0 items-center gap-1 text-xs font-medium">
            <span>{selected.length} / {maxItems}</span>
            <span className="text-canvas/60">selected</span>
          </div>
          <div className="order-3 basis-full min-w-0 flex items-center gap-1 overflow-x-auto sm:order-none sm:basis-0 sm:flex-1">
            {picked.map((m) => (
              <button
                key={m.id}
                onClick={() => toggle(m.id)}
                className="shrink-0 text-[11px] bg-canvas/10 hover:bg-canvas/20 rounded-full px-2.5 py-1 whitespace-nowrap flex items-center gap-1.5 transition-colors"
              >
                {m.name}
                <span className="text-canvas/60 text-[10px]">×</span>
              </button>
            ))}
          </div>
          <button
            onClick={clear}
            className="shrink-0 ml-auto sm:ml-0 text-[11px] text-canvas/60 hover:text-canvas px-2 py-1 transition-colors"
          >
            Clear
          </button>
          <Link
            href={compareHref}
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-opacity ${
              selected.length >= 2
                ? "bg-accent text-accent-fg hover:opacity-90"
                : "bg-canvas/10 text-canvas/50 pointer-events-none"
            }`}
            aria-disabled={selected.length < 2}
            tabIndex={selected.length < 2 ? -1 : undefined}
          >
            Compare
            <ArrowRight />
          </Link>
        </div>
      </div>
    </div>
  );
}
