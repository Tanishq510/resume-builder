import Link from "next/link";
import { Check, Download, FileText, Upload } from "lucide-react";
import { SiteHeader } from "@/components/templates/SiteHeader";
import { TemplateThumb } from "@/components/templates/TemplateThumb";
import { Faq } from "@/components/templates/Faq";
import { Hero } from "@/components/landing/Hero";
import { StepReveal } from "@/components/landing/StepReveal";
import { LandingTemplates } from "@/components/landing/LandingTemplates";
import { PhoneShot } from "@/components/landing/PhoneShot";
import { StartButton } from "@/components/landing/StartButton";
import { atsPoints } from "@/lib/templateCatalog";
import { faqItems } from "@/lib/faq";

const SITE_URL = "https://createfreeresume.com";

function JsonLd() {
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "Free Resume Builder",
      url: SITE_URL,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any",
      description:
        "Free resume builder with 17 one-column, ATS-friendly templates, a live preview and PDF download. No sign-up needed.",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqItems.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    },
  ];
  return (
    <script
      type="application/ld+json"
      // Static content from this repository; nothing user-provided.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

function SectionHead({ id, title, intro }: { id: string; title: string; intro?: string }) {
  return (
    <div className="max-w-2xl">
      <h2 id={id} className="text-[34px] font-bold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[42px]">
        {title}
      </h2>
      {intro && <p className="mt-4 text-lg leading-relaxed text-ink-soft">{intro}</p>}
    </div>
  );
}

const STEP_VISUAL = "mt-6 flex h-44 items-center justify-center overflow-hidden rounded-2xl bg-desk px-5";

function Steps() {
  return (
    <StepReveal className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <li className="flex flex-col rounded-3xl border border-rule bg-white p-6">
        <span className="marker self-start text-sm font-bold text-ink">Step 1</span>
        <h3 className="mt-3 text-xl font-bold tracking-tight text-ink">Pick a template</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">17 layouts, every one a single column. You can switch any time.</p>
        <div className={`${STEP_VISUAL} relative`} aria-hidden>
          {(["classic", "modern", "technical"] as const).map((id, i) => (
            <div
              key={id}
              className={`absolute top-6 w-[38%] overflow-hidden rounded-[3px] shadow-[0_12px_24px_-12px_rgba(23,33,58,0.5)] ${
                i === 0 ? "left-[10%] -rotate-6" : i === 1 ? "left-[31%] z-10" : "left-[52%] rotate-6"
              }`}
            >
              <TemplateThumb templateId={id} />
            </div>
          ))}
        </div>
      </li>
      <li className="flex flex-col rounded-3xl border border-rule bg-white p-6">
        <span className="marker self-start text-sm font-bold text-ink">Step 2</span>
        <h3 className="mt-3 text-xl font-bold tracking-tight text-ink">Fill it in</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">Type in short sections, or tap any line of the preview to jump to it.</p>
        <div className={`${STEP_VISUAL} flex-col items-stretch justify-center gap-2`} aria-hidden>
          {[
            ["Personal details", true],
            ["Experience", true],
            ["Education", false],
          ].map(([label, done]) => (
            <div key={label as string} className="flex items-center justify-between rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-ink shadow-sm">
              {label}
              {done ? (
                <Check size={16} strokeWidth={2.5} className="text-emerald-700" />
              ) : (
                <span className="rounded-full border border-rule px-2.5 py-0.5 text-xs">Add</span>
              )}
            </div>
          ))}
        </div>
      </li>
      <li className="flex flex-col rounded-3xl border border-rule bg-white p-6">
        <span className="marker self-start text-sm font-bold text-ink">Step 3</span>
        <h3 className="mt-3 text-xl font-bold tracking-tight text-ink">Check your score</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">See what to fix first, ranked by how much each fix helps.</p>
        <div className={`${STEP_VISUAL} flex-col items-stretch justify-center`} aria-hidden>
          <div className="rounded-xl bg-white p-4 shadow-sm">
            <p className="text-sm font-semibold text-graphite">Resume score</p>
            <p className="mt-1 text-3xl font-extrabold tabular-nums text-ink">
              82<span className="text-base font-semibold text-graphite">/100</span>
            </p>
            <div className="mt-2 h-2 rounded-full bg-desk">
              <div className="h-2 w-[82%] rounded-full bg-marker" />
            </div>
          </div>
          <p className="mt-2 rounded-lg bg-marker-soft px-3 py-2 text-[13px] font-semibold text-ink">
            Put a number in more bullets <span className="text-marker-ink">+6</span>
          </p>
        </div>
      </li>
      <li className="flex flex-col rounded-3xl border border-rule bg-white p-6">
        <span className="marker self-start text-sm font-bold text-ink">Step 4</span>
        <h3 className="mt-3 text-xl font-bold tracking-tight text-ink">Download a PDF</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">Real text that tracking systems can read. No watermark, and downloading is always free.</p>
        <div className={`${STEP_VISUAL} flex-col items-stretch justify-center gap-2`} aria-hidden>
          <div className="flex items-center justify-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white">
            <Download size={16} /> Download PDF
          </div>
          <div className="rounded-xl bg-white p-1.5 text-[13px] font-medium text-ink-soft shadow-sm">
            {["Save to Google Drive", "Markdown", "JSON backup"].map((x) => (
              <p key={x} className="rounded-md px-2.5 py-1.5">
                {x}
              </p>
            ))}
          </div>
        </div>
      </li>
    </StepReveal>
  );
}

function FeatureRow({
  title,
  body,
  points,
  visual,
  flip = false,
}: {
  title: string;
  body: string;
  points: string[];
  visual: React.ReactNode;
  flip?: boolean;
}) {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
      <div className={flip ? "lg:order-2" : ""}>
        <h3 className="text-[28px] font-bold leading-tight tracking-[-0.025em] text-ink sm:text-[32px]">{title}</h3>
        <p className="mt-4 text-lg leading-relaxed text-ink-soft">{body}</p>
        <ul className="mt-6 space-y-3">
          {points.map((p) => (
            <li key={p} className="flex gap-3 text-[16px] text-ink">
              <Check size={18} strokeWidth={2.5} className="mt-0.5 shrink-0 text-ink" aria-hidden />
              {p}
            </li>
          ))}
        </ul>
      </div>
      <div className={`flex justify-center rounded-[32px] bg-desk px-6 py-10 ${flip ? "lg:order-1" : ""}`}>{visual}</div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="flex-1 bg-white">
      <JsonLd />
      <SiteHeader />
      <main>
        <Hero />

        <section aria-labelledby="how" className="border-t border-rule bg-white">
          <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6">
            <SectionHead id="how" title="From blank page to PDF in four steps" intro="No account, no download, nothing to install. It works in the browser you are reading this in." />
            <Steps />
          </div>
        </section>

        <section id="templates" aria-labelledby="pick" className="scroll-mt-16 bg-desk">
          <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6">
            <SectionHead
              id="pick"
              title="Pick a template to start"
              intro="Each one opens straight in the builder. Already writing? Your words stay where they are; only the look changes."
            />
            <div className="mt-10">
              <LandingTemplates />
            </div>
          </div>
        </section>

        <section aria-labelledby="features" className="bg-white">
          <div className="mx-auto max-w-[1200px] space-y-24 px-4 py-20 sm:px-6">
            <h2 id="features" className="sr-only">
              What the builder does
            </h2>
            <FeatureRow
              title="Tap any line to edit it"
              body="The preview is the editor. Tap a bullet, a date or your phone number on the page and the builder opens that exact field, ready to type."
              points={["A live preview that matches the PDF", "Sections you can reorder by dragging", "Rename any heading right on the page"]}
              visual={
                <div className="relative flex items-start">
                  <PhoneShot src="/landing/phone-preview.webp" alt="The resume preview on a phone, with a hint to tap any line" className="-rotate-3" />
                  <PhoneShot
                    src="/landing/phone-edit.webp"
                    alt="The tapped bullet point opened and highlighted in the editor"
                    className="-ml-24 mt-16 hidden rotate-3 sm:block"
                  />
                </div>
              }
            />
            <FeatureRow
              flip
              title="Know what to fix before you apply"
              body="A free account adds a resume score that checks what recruiters and tracking systems look for, and takes you straight to each fix."
              points={["Bullets that start with action verbs", "Numbers in at least half your bullets", "Dates on every role, and 8 or more relevant skills"]}
              visual={
                <div className="w-full max-w-[360px] rounded-3xl bg-white p-6 shadow-[0_30px_60px_-34px_rgba(23,33,58,0.55)] ring-1 ring-ink/5">
                  <p className="text-sm font-semibold text-graphite">Resume score</p>
                  <p className="mt-1 text-5xl font-extrabold tabular-nums text-ink">
                    82<span className="text-xl font-semibold text-graphite">/100</span>
                  </p>
                  <div className="relative mt-4 h-2.5 rounded-full bg-desk">
                    <div className="h-2.5 w-[82%] rounded-full bg-marker" />
                    <span className="absolute -top-1 left-[80%] h-4.5 w-0.5 rounded bg-ink/40" />
                  </div>
                  <p className="mt-6 text-sm font-bold text-ink">Fix these first</p>
                  <ul className="mt-3 space-y-2">
                    {[
                      ["Put a number in more bullets", "+6"],
                      ["Add dates to every role", "+5"],
                      ["Start bullets with action verbs", "+4"],
                    ].map(([fix, gain]) => (
                      <li key={fix} className="flex items-center justify-between rounded-xl bg-desk px-3.5 py-2.5 text-sm font-medium text-ink">
                        {fix}
                        <span className="rounded-md bg-marker px-1.5 text-xs font-bold">{gain}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              }
            />
            <FeatureRow
              title="Built for the phone in your pocket"
              body="Most people apply from their phone, so the builder was designed there first. Write, Design, Improve and Preview each get their own tab at the bottom of the screen."
              points={["Saved in your browser as you type", "Download, or save straight to Google Drive", "Sign in only if you want your resumes online"]}
              visual={<PhoneShot src="/landing/phone-write.webp" alt="The Write tab on a phone, with every section collapsed and ticked off" />}
            />
          </div>
        </section>

        <section aria-labelledby="bring" className="bg-desk">
          <div className="mx-auto grid max-w-[1200px] gap-5 px-4 py-20 sm:px-6 md:grid-cols-2">
            <div className="rounded-3xl bg-white p-8 ring-1 ring-rule">
              <Upload size={22} className="text-ink" aria-hidden />
              <h2 id="bring" className="mt-4 text-2xl font-bold tracking-tight text-ink">
                Already have a resume?
              </h2>
              <p className="mt-3 leading-relaxed text-ink-soft">
                Import a PDF, Word (DOCX), TXT or Markdown file. The builder reads it and fills in your contact
                details, experience, education, skills and projects, so you edit instead of retyping.
              </p>
            </div>
            <div className="rounded-3xl bg-white p-8 ring-1 ring-rule">
              <FileText size={22} className="text-ink" aria-hidden />
              <h2 className="mt-4 text-2xl font-bold tracking-tight text-ink">Compared with Indeed, LinkedIn and Zety</h2>
              <p className="mt-3 leading-relaxed text-ink-soft">
                There is no account to create and nothing to pay before you download. Building and downloading
                is free forever; optional AI tools are on{" "}
                <Link href="/pricing" className="font-semibold text-ink underline underline-offset-2">
                  paid plans
                </Link>
                . Export your LinkedIn profile as a PDF, import it here, and pick up where it left off.
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="ats" className="bg-white">
          <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6">
            <SectionHead
              id="ats"
              title="Why one column matters"
              intro="Most applications are read by software before a person sees them. Tracking systems scan for keywords, dates and headings, and multi-column layouts, tables and text boxes often come out scrambled. These templates are built so the preview you see is what the parser reads."
            />
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {atsPoints.map((p) => (
                <div key={p.title} className="rounded-3xl border border-rule p-6">
                  <h3 className="text-lg font-bold text-ink">{p.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{p.body}</p>
                </div>
              ))}
            </div>
            <Link
              href="/templates"
              className="mt-8 inline-block text-[15px] font-semibold text-ink underline decoration-marker decoration-[3px] underline-offset-[6px]"
            >
              See all 17 templates in detail
            </Link>
          </div>
        </section>

        <div className="border-t border-rule bg-desk px-4 py-20 sm:px-6">
          <Faq items={faqItems.map((f) => ({ q: f.question, a: f.answer }))} />
        </div>

        <section className="bg-ink">
          <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-8 px-4 py-16 sm:px-6 md:flex-row md:items-center">
            <div>
              <p className="text-[32px] font-bold leading-tight tracking-[-0.03em] text-white sm:text-[40px]">
                Your next resume, done today.
              </p>
              <p className="mt-2 text-lg text-white/70">Free, no sign-up, and it works on your phone.</p>
            </div>
            <StartButton className="bg-marker text-ink hover:bg-[#f8e97a]" />
          </div>
        </section>
      </main>
    </div>
  );
}
