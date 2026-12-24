import Link from "next/link";
import ThemeToggle from "./ThemeToggle";
import SearchTrigger from "./SearchTrigger";
import MobileMenu from "./MobileMenu";
import TrackedLink from "./TrackedLink";
import { CLOUD_URL } from "@/lib/site";

const NAV_LINKS = [
  { href: "/directory", label: "Directory" },
  { href: "/compare", label: "Compare" },
  { href: "/new-models", label: "New models" },
  { href: "/calculator", label: "Calculator" },
  { href: "/about", label: "About" },
];

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-40 backdrop-blur-md bg-canvas/80 border-b border-border">
      <div className="mx-auto max-w-7xl px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex shrink-0 items-center gap-2 group">
          <span className="font-display text-lg font-bold tracking-tight [font-stretch:112%]">OpenSpeech</span>
        </Link>

        <div className="flex min-w-0 items-center gap-1 sm:gap-2 text-sm">
          <span className="lg:hidden xl:inline-flex"><SearchTrigger /></span>
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hidden lg:inline-flex px-3 py-1.5 rounded-md text-fg-muted hover:text-fg hover:bg-surface-2 transition-colors"
            >
              {link.label}
            </Link>
          ))}
          <ThemeToggle />
          <TrackedLink href={`${CLOUD_URL}/studio/voiceover`} model="kokoro-82m"
            className="hidden lg:inline-flex ml-1 shrink-0 items-center justify-center gap-2 rounded-md bg-fg text-canvas px-3.5 py-2 text-[13px] font-medium hover:opacity-90">
            Create voiceover <span className="text-[10px] uppercase tracking-wide opacity-75">Paid</span>
          </TrackedLink>
          <MobileMenu links={NAV_LINKS} />
        </div>
      </div>
    </nav>
  );
}
