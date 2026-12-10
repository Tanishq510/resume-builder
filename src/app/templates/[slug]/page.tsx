import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { SiteHeader } from "@/components/templates/SiteHeader";
import { TemplateThumb } from "@/components/templates/TemplateThumb";
import { UseTemplateButton } from "@/components/templates/UseTemplateButton";
import { SimilarTemplates } from "@/components/templates/SimilarTemplates";
import { Faq } from "@/components/templates/Faq";
import { catalog, collections, findBySlug, similarTo, templateFaq } from "@/lib/templateCatalog";

const SITE_URL = "https://createfreeresume.com";
const LABEL = Object.fromEntries(collections.map((c) => [c.id, c.label]));

// Only the catalogue's own pages exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return catalog.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const t = findBySlug(slug);
  if (!t) return {};
  const title = `Free ${t.name} ATS Resume Template`;
  const description = `${t.descriptor}. A free, one-column ${t.name.toLowerCase()} resume template you fill in online and download as a PDF. Best for ${t.bestFor.charAt(0).toLowerCase()}${t.bestFor.slice(1)}.`;
  return {
    title,
    description,
    alternates: { canonical: `/templates/${t.slug}` },
    openGraph: { title, description, url: `${SITE_URL}/templates/${t.slug}` },
  };
}

export default async function TemplatePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = findBySlug(slug);
  if (!t) notFound();

  const faq = templateFaq(t);
  const similar = similarTo(t, 3);
  const details: [string, string][] = [
    ["Best for", t.bestFor],
    ["Layout", "One column"],
    ["Type", t.font],
    ["Header", t.header],
    ["Section headings", t.headings],
    ["Colour", t.colourDetail],
    ["Length", t.length],
    ["Download", "PDF, or save to Google Drive"],
    ["Price", "Free, no sign-up"],
  ];
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Resume templates", item: `${SITE_URL}/templates` },
        { "@type": "ListItem", position: 2, name: `${t.name} template`, item: `${SITE_URL}/templates/${t.slug}` },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <div className="flex-1 bg-white">
      <script
        type="application/ld+json"
        // Static catalogue data; nothing user-provided.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader />

      <main className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <nav aria-label="Breadcrumb" className="pt-6 text-sm text-graphite">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/templates" className="hover:text-ink hover:underline">
                Resume templates
              </Link>
            </li>
            <li aria-hidden>
              <ChevronRight size={14} />
            </li>
            <li aria-current="page" className="font-medium text-ink">
              {t.name}
            </li>
          </ol>
        </nav>

        <section className="grid gap-10 py-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14 lg:py-10">
          <figure className="order-2 lg:order-1">
            <div className="rounded-3xl bg-desk p-6 sm:p-10">
              <div className="mx-auto max-w-[460px] overflow-hidden rounded-[4px] shadow-[0_34px_70px_-30px_rgba(23,33,58,0.55)] ring-1 ring-ink/5">
                <TemplateThumb templateId={t.id} />
              </div>
            </div>
            <figcaption className="mt-3 text-center text-sm text-graphite">
              The {t.name} template, filled in with a sample resume
            </figcaption>
          </figure>

          <div className="order-1 lg:order-2 lg:pt-4">
            <h1 className="text-[38px] font-extrabold leading-[1.04] tracking-[-0.035em] text-ink sm:text-[50px]">
              Free {t.name} ATS Resume Template
            </h1>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Template tags">
              {["One column", t.typeface, ...t.collections.map((c) => LABEL[c])].map((tag) => (
                <li key={tag} className="rounded-lg border border-rule px-2.5 py-1 text-sm font-medium text-ink-soft">
                  {tag}
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink-soft">{t.intro}</p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <UseTemplateButton templateId={t.id} from="template_page" />
              <Link
                href="/templates#templates"
                className="rounded-xl px-4 py-3 text-center text-[15px] font-semibold text-ink-soft transition hover:bg-desk hover:text-ink"
              >
                Compare all {catalog.length} templates
              </Link>
            </div>
            <p className="mt-3 text-sm text-graphite">
              Opens the builder with this layout. Already started a resume? Your words stay; only the look changes.
            </p>

            <h2 className="mt-12 text-xl font-bold tracking-tight text-ink">Template details</h2>
            <dl className="mt-4 divide-y divide-rule border-y border-rule">
              {details.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[150px_minmax(0,1fr)] gap-4 py-3 text-[15px]">
                  <dt className="text-graphite">{k}</dt>
                  <dd className="text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section aria-labelledby="yours" className="border-t border-rule py-16">
          <h2 id="yours" className="max-w-3xl text-3xl font-bold tracking-tight text-ink">
            How to make the {t.name} template yours
          </h2>
          <div className="mt-8 grid gap-x-12 gap-y-8 md:grid-cols-2">
            {[
              ...t.tips,
              {
                title: "Use the words from the job posting",
                body: "Copy the exact skill names and job title from the ad where they are true for you. Tracking systems match words, not meanings.",
              },
              {
                title: "Check it against the resume score",
                body: "Once you have an account, the score flags missing dates, weak verbs and bullets without numbers, and takes you to each one.",
              },
            ].map((tip) => (
              <div key={tip.title} className="border-l-[3px] border-marker pl-5">
                <h3 className="text-lg font-bold text-ink">{tip.title}</h3>
                <p className="mt-1.5 leading-relaxed text-ink-soft">{tip.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="similar" className="border-t border-rule py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="similar" className="text-3xl font-bold tracking-tight text-ink">
              Similar templates
            </h2>
            <Link href="/templates#templates" className="text-[15px] font-semibold text-ink underline decoration-marker decoration-[3px] underline-offset-4">
              See all {catalog.length}
            </Link>
          </div>
          <div className="mt-8 rounded-3xl bg-desk p-4 sm:p-6">
            <SimilarTemplates items={similar} />
          </div>
        </section>

        <div className="border-t border-rule py-16">
          <Faq items={faq} />
        </div>

        <section className="mb-16 flex flex-col items-start justify-between gap-5 rounded-3xl bg-ink px-6 py-8 text-white sm:flex-row sm:items-center sm:px-10">
          <p className="text-2xl font-bold tracking-tight">Ready to fill in the {t.name} template?</p>
          <UseTemplateButton
            templateId={t.id}
            from="template_page_footer"
            label="Use this template"
            className="!bg-marker !text-ink hover:!bg-marker"
          />
        </section>
      </main>
    </div>
  );
}
