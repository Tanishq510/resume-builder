import Link from "next/link";
import { FileText } from "lucide-react";
import { FooterJoke } from "@/components/FooterJoke";

// Rendered by the root layout, so these links are on every page. Payment
// providers check that pricing, refunds, terms, privacy and contact are all
// reachable from one consistent place.
const links = [
  { href: "/pricing", label: "Pricing" },
  { href: "/refund", label: "Refund Policy" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/contact", label: "Contact" },
  { href: "/about", label: "About" },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-[1400px] px-4 py-8 text-sm sm:px-6">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-2 text-slate-500">
            <FileText size={16} />
            <span>
              &copy; {new Date().getFullYear()} createfreeresume.com. All rights
              reserved.
            </span>
          </div>
          <nav aria-label="Site" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-slate-500 hover:text-slate-900"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <FooterJoke />
      </div>
    </footer>
  );
}
