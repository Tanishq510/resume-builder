import type { Metadata } from "next";
import Link from "next/link";
import { StaticPageShell } from "@/components/StaticPageShell";
import { TodoReview } from "@/components/TodoReview";
import { FAIR_USE } from "@/lib/billing/plans";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms for using createfreeresume.com: the free resume builder, optional accounts, and the paid plans (7-Day Pass, Monthly and Quarterly).",
  alternates: {
    canonical: "/terms",
  },
};

const lastUpdated = "December 13, 2026";

const h2 = "text-lg font-semibold text-slate-900";
const link = "font-medium text-slate-900 underline underline-offset-2";

export default function TermsPage() {
  return (
    <StaticPageShell
      title="Terms & Conditions"
      subtitle={`Last updated: ${lastUpdated}`}
    >
      <p>
        These terms apply when you use this resume builder. By using the
        site, you&apos;re agreeing to them. If you don&apos;t agree, please
        don&apos;t use the tool.
      </p>

      <section>
        <h2 className="text-lg font-semibold text-slate-900">
          The service
        </h2>
        <p className="mt-3">
          createfreeresume.com is a tool for creating, formatting and
          downloading a resume as a PDF, including importing an existing
          resume so its contents are filled in for you. Building a resume,
          every template and PDF downloads are free, with no account needed.
        </p>
        <p className="mt-3">
          A free account (signing in with Google) adds saving resumes
          online, the resume score and saving to Google Drive. Optional paid
          plans add AI tools, described below.
        </p>
      </section>

      <section>
        <h2 className={h2}>Paid plans</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            The plans, what each includes and their prices are listed on the{" "}
            <Link href="/pricing" className={link}>
              Pricing
            </Link>{" "}
            page. Prices are in US dollars. Tax may be added at checkout
            depending on where you live, and you see the total before you
            pay.
          </li>
          <li>
            Payments are processed by Dodo Payments, the merchant of record
            for these purchases. When you buy, Dodo Payments&apos;{" "}
            <a
              href="https://dodopayments.com/buyer-terms"
              className={link}
              target="_blank"
              rel="noopener noreferrer"
            >
              buyer terms
            </a>{" "}
            also apply.
          </li>
          <li>
            <span className="font-medium text-slate-900">7-Day Pass:</span>{" "}
            one payment that gives you the paid AI tools for 7 days from
            purchase. It doesn&apos;t renew. Buying another pass adds 7 more
            days.
          </li>
          <li>
            <span className="font-medium text-slate-900">
              Monthly and Quarterly:
            </span>{" "}
            subscriptions that renew automatically, every month or every 3
            months, and are charged to your payment method until you cancel.
            You can cancel at any time from Manage billing in the account
            menu; you keep access until the end of the period you&apos;ve
            paid for.
          </li>
          <li>
            <span className="font-medium text-slate-900">Fair use:</span>{" "}
            each plan includes a set number of AI uses. The 7-Day Pass
            includes {FAIR_USE.weekly.tailoredResumesPerWeek} tailored
            resumes and {FAIR_USE.weekly.roastsPerWeek} roasts; Monthly and
            Quarterly include up to{" "}
            {FAIR_USE.monthly.tailoredResumesPerMonth} tailored resumes and{" "}
            {FAIR_USE.monthly.roastsPerMonth} roasts every 30 days. There is
            also a short per-minute limit. We may limit or suspend paid
            features if a plan is used for automated requests, resold, or
            otherwise abused.
          </li>
          <li>
            Refunds and cancellations are covered by the{" "}
            <Link href="/refund" className={link}>
              Refund and Cancellation Policy
            </Link>
            .
          </li>
        </ul>
        <div className="mt-3">
          {/* TODO-REVIEW: price-change notice for subscribers. */}
          <TodoReview title="Price changes for subscribers">
            <p>
              If you raise a subscription price, how much notice will
              existing subscribers get (for example 30 days by email), and
              does the new price apply from their next renewal?
            </p>
          </TodoReview>
        </div>
      </section>

      <section>
        <h2 className={h2}>AI results</h2>
        <p className="mt-3">
          Resume Roast and job-description tailoring are generated by AI and
          can be wrong or incomplete. Review every suggestion before you use
          it; you decide what goes on your resume. The Hell Fire roast tone
          uses strong language, including swearing, and is only used when
          you choose it.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-slate-900">
          Your data and content
        </h2>
        <p className="mt-3">
          Anything you type into the resume builder, or import, remains
          yours. Without an account it&apos;s stored only in your browser,
          so clearing your browser data or switching browser or device
          removes it and we have no copy to recover. If you sign in, the
          resumes you save are stored with your account. The{" "}
          <Link href="/privacy" className={link}>
            Privacy Policy
          </Link>{" "}
          explains what is stored and where. Keep a PDF of anything you
          don&apos;t want to lose.
        </p>
        <p className="mt-3">
          You&apos;re responsible for the accuracy of the information on
          any resume you create with this tool, including anything
          extracted automatically from an uploaded file. Automatic parsing
          of uploaded resumes is best-effort and may not be perfectly
          accurate — always review the results before downloading or
          submitting your resume anywhere.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-slate-900">
          Acceptable use
        </h2>
        <p className="mt-3">
          Please use this tool for its intended purpose — building your own
          resume. Don&apos;t use it to create fraudulent documents, to
          misrepresent someone else&apos;s identity or qualifications, or
          to attempt to disrupt, reverse engineer, or abuse the service.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-slate-900">
          No warranty
        </h2>
        <p className="mt-3">
          This tool is provided &ldquo;as is,&rdquo; without warranties of
          any kind, express or implied. We don&apos;t guarantee that any
          particular resume format or content will pass a specific
          applicant tracking system or result in a job offer — we build
          toward broadly ATS-safe formatting, but ATS software varies
          across employers and vendors, and outcomes depend on many
          factors outside this tool&apos;s control.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-slate-900">
          Limitation of liability
        </h2>
        <p className="mt-3">
          To the fullest extent permitted by law, this site and its
          creator are not liable for any indirect, incidental, or
          consequential damages arising from your use of the tool,
          including loss of data stored in your browser.
        </p>
      </section>

      <section>
        <h2 className={h2}>Who provides this service</h2>
        <div className="mt-3">
          {/* TODO-REVIEW: legal identity and law. Needed before launch. */}
          <TodoReview title="Seller identity, governing law and minimum age">
            <ul className="list-disc space-y-1 pl-5">
              <li>
                The legal name that runs the site (your full name as an
                individual, or your business name). It should match what you
                gave Dodo Payments.
              </li>
              <li>The country and state whose law governs these terms, and where disputes are heard.</li>
              <li>The minimum age to buy a paid plan (for example 18, or younger with a parent&apos;s permission).</li>
            </ul>
          </TodoReview>
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-slate-900">
          Changes to these terms
        </h2>
        <p className="mt-3">
          These terms may be updated from time to time. Continued use of
          the tool after a change means you accept the updated terms. The
          &ldquo;last updated&rdquo; date above reflects the most recent
          revision.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-semibold text-slate-900">Questions?</h2>
        <p className="mt-3">
          Email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className={link}>
            {CONTACT_EMAIL}
          </a>{" "}
          or see the{" "}
          <Link href="/contact" className={link}>
            Contact
          </Link>{" "}
          page.
        </p>
      </section>
    </StaticPageShell>
  );
}
