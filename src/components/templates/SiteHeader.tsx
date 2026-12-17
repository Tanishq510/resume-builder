"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText } from "lucide-react";
import { builderHref } from "@/lib/routes";
import { useInProgressResume } from "@/components/landing/useInProgress";

const NAV = [
  { href: "/templates", label: "Templates", match: (p: string) => p.startsWith("/templates") },
  { href: "/templates/examples", label: "Sample resumes", match: (p: string) => p === "/templates/examples" },
  { href: "/pricing", label: "Pricing", match: (p: string) => p === "/pricing" },
];

/** Header for the public pages (landing, templates, pricing). The builder has its own. */
export function SiteHeader() {
  const pathname = usePathname() ?? "";
  const draft = useInProgressResume();

  return (
    <header className="sticky top-0 z-30 border-b border-rule bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-ink">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink text-white">
            <FileText size={17} aria-hidden />
          </span>
          <span className="text-[14px] font-bold tracking-tight sm:text-[15px]">createfreeresume.com</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => {
            const active =
              item.href === "/templates"
                ? item.match(pathname) && pathname !== "/templates/examples"
                : item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  active ? "text-ink" : "text-graphite hover:text-ink"
                }`}
              >
                <span className={active ? "marker" : undefined}>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <Link
          href={builderHref(draft?.resumeId)}
          className="ml-auto whitespace-nowrap rounded-lg bg-ink px-3.5 py-2 text-sm font-semibold text-white transition-transform hover:-translate-y-px hover:bg-ink-soft active:translate-y-0 sm:px-4"
        >
          <span className="sm:hidden">{draft ? "Continue" : "Open builder"}</span>
          <span className="hidden sm:inline">{draft ? "Continue your resume" : "Open the builder"}</span>
        </Link>
      </div>
    </header>
  );
}
