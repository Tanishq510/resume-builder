import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { SiteHeader } from "@/components/templates/SiteHeader";
import { TemplatesCatalog } from "@/components/templates/TemplatesCatalog";
import { PageFan } from "@/components/templates/PageFan";
import { Faq } from "@/components/templates/Faq";
import { atsPoints, catalog, catalogById, galleryFaq, guide } from "@/lib/templateCatalog";

const SITE_URL = "https://createfreeresume.com";
const COUNT = catalog.length;

export const metadata: Metadata = {
  title: `Free ATS Resume Templates: ${COUNT} One-Column Layouts`,
  description: `${COUNT} free, ATS-friendly resume templates. Fill one in on your phone or computer and download a PDF. No Word, no Google Docs copy, no sign-up.`,
  alternates: { canonical: "/templates" },
  openGraph: {
    title: `Free ATS Resume Templates: ${COUNT} One-Column Layouts`,
    description: `Pick a template, fill it in right in your browser and download a PDF. Free, no sign-up.`,
    url: `${SITE_URL}/templates`,
  },
};

function JsonLd() {
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Free ATS resume templates",
      numberOfItems: COUNT,
      itemListElement: catalog.map((t, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `${t.name} ATS resume template`,
        url: `${SITE_URL}/templates/${t.slug}`,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: galleryFaq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];
  return (
    <script
      type="application/ld+json"
      // Static data from this file; nothing user-provided.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export default function TemplatesPage() {
  return (
    <div className="flex-1 bg-desk">
      <JsonLd />
      <SiteHeader />

      <main>
        {/* Hero */}
        <section className="overflow-hidden border-b border-rule bg-white">
          <div className="mx-auto grid max-w-[1280px] items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-20">
            <div>
              <h1 className="max-w-xl text-[42px] font-extrabold leading-[1.02] tracking-[-0.035em] text-ink sm:text-[56px]">
                Free ATS resume templates
              </h1>
              <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink-soft">
                {COUNT} one-column layouts you fill in right here, on your phone or laptop, then
                download as a PDF. No Word, no Google Docs copy, no sign-up.
              </p>
              <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-ink">
                {["Edit in your browser", "PDF made of real text", "Switch templates any time"].map((x) => (
                  <li key={x} className="flex items-center gap-2">
                    <Check size={16} className="text-ink" aria-hidden />
                    {x}
                  </li>
                ))}
              </ul>
              <div className="mt-9 flex flex-wrap gap-3">
                <a
                  href="#templates"
                  className="rounded-xl bg-ink px-5 py-3 text-[15px] font-semibold text-white transition hover:-translate-y-px hover:bg-ink-soft"
                >
                  Browse the templates
                </a>
                <Link
                  href="/templates/examples"
                  className="rounded-xl border border-rule px-5 py-3 text-[15px] font-semibold text-ink transition hover:border-ink/30 hover:bg-desk"
                >
                  See sample resumes
                </Link>
              </div>
            </div>
            <PageFan ids={["executive", "modern", "banner"]} />
          </div>
        </section>

        {/* Catalogue */}
        <section id="templates" aria-labelledby="find" className="mx-auto max-w-[1280px] scroll-mt-20 px-4 py-14 sm:px-6">
          <h2 id="find" className="text-3xl font-bold tracking-tight text-ink">
            Find your template
          </h2>
          <p className="mt-2 max-w-2xl text-ink-soft">
            Every template is a real page you can open in the builder. Your words stay the same when you
            switch, so trying another one takes a second.
          </p>
          <div className="mt-8">
            <TemplatesCatalog />
          </div>
        </section>

        {/* Picking guide + comparison */}
        <section aria-labelledby="fits" className="border-y border-rule bg-white">
          <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6">
            <h2 id="fits" className="text-3xl font-bold tracking-tight text-ink">
              Which template fits you?
            </h2>
            <ul className="mt-8 grid gap-x-10 gap-y-1 md:grid-cols-2">
              {guide.map((g) => (
                <li key={g.who} className="flex flex-col gap-2 border-b border-rule py-4 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-[15px] text-ink">{g.who}</span>
                  <span className="flex shrink-0 gap-2">
                    {g.ids.map((id) => (
                      <Link
                        key={id}
                        href={`/templates/${catalogById[id].slug}`}
                        className="rounded-lg border border-rule px-3 py-1.5 text-sm font-semibold text-ink transition hover:border-ink/30 hover:bg-marker-soft"
                      >
                        {catalogById[id].name}
                      </Link>
                    ))}
                  </span>
                </li>
              ))}
            </ul>

            <h3 className="mt-16 text-xl font-bold tracking-tight text-ink">All {COUNT} templates side by side</h3>
            <div className="mt-5 overflow-x-auto rounded-2xl border border-rule">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-desk text-ink">
                  <tr>
                    {["Template", "Type", "Header", "Colour", "Best for"].map((h) => (
                      <th key={h} scope="col" className="px-4 py-3 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {catalog.map((t) => (
                    <tr key={t.id} className="transition-colors hover:bg-marker-soft/60">
                      <th scope="row" className="px-4 py-3 font-semibold text-ink">
                        <Link href={`/templates/${t.slug}`} className="underline decoration-rule underline-offset-4 hover:decoration-ink">
                          {t.name}
                        </Link>
                      </th>
                      <td className="px-4 py-3 text-ink-soft">{t.font}</td>
                      <td className="px-4 py-3 text-ink-soft">{t.header}</td>
                      <td className="px-4 py-3 text-ink-soft">{t.colourDetail}</td>
                      <td className="px-4 py-3 text-ink-soft">{t.bestFor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ATS */}
        <section aria-labelledby="ats" className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6">
          <h2 id="ats" className="max-w-2xl text-3xl font-bold tracking-tight text-ink">
            What makes these templates ATS-friendly
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {atsPoints.map((p) => (
              <div key={p.title} className="rounded-2xl border border-rule bg-white p-6">
                <h3 className="text-[17px] font-bold text-ink">{p.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{p.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl bg-ink px-6 py-7 text-white sm:flex-row sm:items-center sm:px-8">
            <div>
              <p className="text-xl font-bold tracking-tight">Rather start from a filled-in example?</p>
              <p className="mt-1 text-white/75">Sample resumes for freshers and experienced professionals, ready to edit.</p>
            </div>
            <Link
              href="/templates/examples"
              className="shrink-0 rounded-xl bg-marker px-5 py-3 text-[15px] font-semibold text-ink transition hover:-translate-y-px"
            >
              See sample resumes
            </Link>
          </div>
        </section>

        <div className="border-t border-rule bg-white px-4 py-16 sm:px-6">
          <Faq items={galleryFaq} />
        </div>
      </main>
    </div>
  );
}
