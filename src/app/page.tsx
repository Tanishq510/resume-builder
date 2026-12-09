"use client";

import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { useEditorUi } from "@/store/editorUiStore";
import { CloudResumeLoader } from "@/components/cloud/CloudResumeLoader";
import { AccountAwarenessBanner } from "@/components/AccountAwarenessBanner";
import { EditorHeader } from "@/components/editor/shell/EditorHeader";
import { DesktopTabs, MobileTabBar } from "@/components/editor/shell/EditorTabs";
import { WriteTab } from "@/components/editor/shell/WriteTab";
import { DesignTab } from "@/components/editor/shell/DesignTab";
import { ImproveTab } from "@/components/editor/shell/ImproveTab";
import { PreviewPane } from "@/components/editor/shell/PreviewPane";
import { FaqAccordion } from "@/components/FaqAccordion";
import { Onboarding } from "@/components/onboarding/Onboarding";
import { faqItems } from "@/lib/faq";

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqItems.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

export default function Home() {
  const tab = useEditorUi((s) => s.tab);
  // Preview is a phone-only tab; desktop always shows the preview beside
  // the panel, so there it means Write.
  const panel = tab === "preview" ? "write" : tab;

  return (
    <div className="flex min-h-screen flex-col bg-desk">
      {/* Static cover for full page loads of /?resumeId=… (revealed by the
          inline script in layout.tsx before first paint). Same look as
          CloudResumeLoader's own loading screen, which replaces it. No
          "flex" class here: the stylesheet decides whether it displays. */}
      <div
        aria-hidden
        className="resume-boot-loader fixed inset-0 z-[60] flex-col items-center justify-center gap-3 bg-white"
      >
        <Loader2 size={28} className="animate-spin text-slate-400" />
        <p className="text-sm text-slate-500">Loading your resume…</p>
      </div>
      <Suspense fallback={null}>
        <CloudResumeLoader />
      </Suspense>
      <Onboarding />
      <AccountAwarenessBanner />
      <EditorHeader />
      <main id="editor-main" className="mx-auto w-full max-w-[1440px] flex-1 bg-desk px-3 pb-28 pt-3 sm:px-6 lg:grid lg:grid-cols-[minmax(380px,480px)_minmax(0,1fr)] lg:items-start lg:gap-8 lg:bg-transparent lg:pb-12 lg:pt-6">
        <div className={tab === "preview" ? "hidden lg:block" : ""}>
          <DesktopTabs />
          {panel === "write" && <WriteTab />}
          {panel === "design" && <DesignTab />}
          {panel === "improve" && <ImproveTab />}
        </div>
        <div
          className={`${
            tab === "preview" ? "" : "hidden"
          } lg:sticky lg:top-[88px] lg:block lg:max-h-[calc(100vh-104px)] lg:overflow-y-auto lg:pb-4`}
        >
          <PreviewPane />
        </div>
      </main>
      <MobileTabBar />

      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-[900px] px-4 py-16 sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900">
            The Free Resume Builder That Gets Past ATS Software
          </h2>
          <p className="mt-4 text-slate-700 leading-relaxed">
            Most job applications are read by software before they&apos;re
            ever read by a human. That&apos;s the problem this free resume
            builder is built to solve. Instead of chasing colored sidebars,
            icon-heavy layouts, or multi-column graphics that confuse
            applicant tracking systems, this tool focuses on clean,
            single-column formatting, standard section headings, and
            structured data that parses correctly — so your resume actually
            reaches a recruiter&apos;s desk.
          </p>
          <p className="mt-4 text-slate-700 leading-relaxed">
            As a resume builder, it covers the full workflow: fill in your
            personal details, work experience, education, skills, and
            projects; reorder sections with drag and drop to match what each
            job expects; and preview exactly what a hiring manager — and an
            ATS — will see, side by side, as you type. When you&apos;re
            done, download a polished PDF. No account, no email, no
            paywall.
          </p>

          <h3 className="mt-10 text-lg font-semibold text-slate-900">
            Why an ATS-Friendly Resume Builder Matters
          </h3>
          <p className="mt-3 text-slate-700 leading-relaxed">
            Applicant tracking systems scan resumes for keywords, dates, and
            section structure before a recruiter ever opens the file.
            Multi-column layouts, tables, text boxes, and image-based
            headers — common in many &ldquo;pretty&rdquo; resume templates —
            are often mangled or dropped entirely by this software, silently
            costing candidates interviews. That&apos;s why every template in
            this resume builder uses standard fonts, plain headings, and a
            predictable reading order: what you see in the live preview is
            what the parser sees too.
          </p>

          <h3 className="mt-10 text-lg font-semibold text-slate-900">
            Everything You Need in a Free Resume Builder
          </h3>
          <ul className="mt-3 space-y-2 text-slate-700 leading-relaxed list-disc pl-5">
            <li>
              <span className="font-medium text-slate-900">
                Live preview
              </span>{" "}
              — edit on the left, see the formatted resume update instantly
              on the right.
            </li>
            <li>
              <span className="font-medium text-slate-900">
                Drag-and-drop section reordering
              </span>{" "}
              — move Experience, Education, Skills, and Projects into
              whatever order suits the role.
            </li>
            <li>
              <span className="font-medium text-slate-900">
                Multiple ATS-safe templates
              </span>{" "}
              — modern, classic, minimal, and compact layouts, all
              single-column.
            </li>
            <li>
              <span className="font-medium text-slate-900">
                One-click PDF download
              </span>{" "}
              — export a clean, print-ready resume with no watermark and no
              signup wall.
            </li>
            <li>
              <span className="font-medium text-slate-900">
                Upload and import
              </span>{" "}
              — already have an old resume? Upload a PDF, DOCX, TXT, or MD file
              and this free resume builder will parse it and prefill your
              contact details, experience, education, skills, and projects
              automatically, so you&apos;re not starting from a blank page.
            </li>
            <li>
              <span className="font-medium text-slate-900">
                Sample data on load
              </span>{" "}
              — see a fully filled-out example resume the moment you open
              the tool, so you know what &ldquo;done&rdquo; looks like
              before you write a word.
            </li>
            <li>
              <span className="font-medium text-slate-900">
                Autosave in your browser
              </span>{" "}
              — your work is saved locally as you go; nothing is uploaded to
              a server unless you choose to export it.
            </li>
          </ul>

          <h3 className="mt-10 text-lg font-semibold text-slate-900">
            How This Compares to Indeed, LinkedIn, and Zety Resume Builders
          </h3>
          <p className="mt-3 text-slate-700 leading-relaxed">
            If you&apos;ve used the Indeed resume builder, the LinkedIn
            resume builder, or Zety before, you&apos;ll notice the biggest
            difference here right away: there&apos;s no account to create
            and no premium tier blocking your download. You can also bring
            your existing work with you — export your resume from LinkedIn
            as a PDF (or use any resume you already have from Indeed, Zety,
            or elsewhere) and upload it directly into this tool to pick up
            editing where you left off, instead of retyping everything from
            scratch.
          </p>

          <h3 className="mt-10 text-lg font-semibold text-slate-900">
            Frequently Asked Questions
          </h3>
          <FaqAccordion items={faqItems} />
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
    </div>
  );
}
