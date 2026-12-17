import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { StaticPageShell } from "@/components/StaticPageShell";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Email createfreeresume.com about the resume builder, your account, a paid plan, billing or a refund.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  return (
    <StaticPageShell title="Contact Us">
      <p>
        Have a question about the resume builder, your account, a paid plan,
        billing or a refund? Found a bug, or have feedback? Email us and
        we&apos;ll get back to you.
      </p>

      <a
        href={`mailto:${CONTACT_EMAIL}`}
        className="mt-2 flex w-fit items-center gap-2 rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-50"
      >
        <Mail size={16} />
        {CONTACT_EMAIL}
      </a>

      <p className="text-sm text-slate-500">
        Email is the only way to reach us; there&apos;s no contact form or
        ticket system. For billing or refunds, write from the address you
        used at checkout and include the order number from your Dodo
        Payments receipt. For a problem with the tool, mention your browser
        and what you were doing when it happened.
      </p>
    </StaticPageShell>
  );
}
