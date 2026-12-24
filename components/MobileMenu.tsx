"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { MenuIcon, XIcon } from "./Icons";
import TrackedLink from "./TrackedLink";
import { CLOUD_URL } from "@/lib/site";

type NavLink = { href: string; label: string };

export default function MobileMenu({
  links,
}: {
  links: NavLink[];
}) {
  const [openAt, setOpenAt] = useState<string | null>(null);
  const pathname = usePathname();

  const open = openAt === pathname;

  return (
    <div className="lg:hidden">
      <button
        onClick={() => setOpenAt(open ? null : pathname)}
        aria-label="Menu"
        aria-expanded={open}
        className="px-2 py-1.5 rounded-md text-fg-muted hover:text-fg transition-colors inline-flex items-center"
      >
        {open ? <XIcon /> : <MenuIcon />}
      </button>

      {open && (
        <div className="absolute top-full inset-x-0 w-full bg-surface border-b border-border">
          <div className="mx-auto max-w-7xl px-6 py-2 flex flex-col">
            <TrackedLink href={`${CLOUD_URL}/studio/voiceover`} model="kokoro-82m" onClick={() => setOpenAt(null)} className="mt-2 mb-1 rounded-md bg-fg text-canvas px-3 py-3 text-sm font-medium">
              Create voiceover · Paid
            </TrackedLink>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpenAt(null)}
                className="py-3 text-sm text-fg-muted hover:text-fg transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
