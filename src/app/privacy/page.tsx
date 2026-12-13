import type { Metadata } from "next";
import Link from "next/link";
import { StaticPageShell } from "@/components/StaticPageShell";
import { TodoReview } from "@/components/TodoReview";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What createfreeresume.com stores with and without an account, which services we use (Google, Supabase, Vercel, OpenAI, Dodo Payments), and how to delete your data.",
  alternates: {
    canonical: "/privacy",
  },
};

const lastUpdated = "December 13, 2026";

const h2 = "text-lg font-semibold text-slate-900";
const link = "font-medium text-slate-900 underline underline-offset-2";

// Keep this page true to what the code does. If a feature changes how data
// is handled (a new provider, new stored fields), update it in the same PR.
export default function PrivacyPage() {
  return (
    <StaticPageShell title="Privacy Policy" subtitle={`Last updated: ${lastUpdated}`}>
      <p>
        This page explains what createfreeresume.com does with your information. The short version:
      </p>
      <ul className="list-disc space-y-2 pl-5">
        <li>You can build and download a resume without an account. Your resume then stays in your browser.</li>
        <li>If you sign in with Google, we store your account details and the resumes you save, so you can open them on any device.</li>
        <li>We use Google Analytics to understand how the site is used.</li>
        <li>Payments are handled by Dodo Payments. We never see or store your card details.</li>
        <li>We don&apos;t sell your data.</li>
      </ul>

      <section>
        <h2 className={h2}>Using the builder without an account</h2>
        <p className="mt-3">
          What you type is saved in your browser&apos;s local storage on your own device. Importing an existing
          resume (PDF, Word, TXT or Markdown) and creating the PDF both happen in your browser; the file isn&apos;t
          uploaded to us. Clearing your browser data, or switching browser or device, removes this local copy, so
          keep a PDF of anything you don&apos;t want to lose.
        </p>
      </section>

      <section>
        <h2 className={h2}>If you sign in</h2>
        <p className="mt-3">
          Signing in is optional and uses your Google account. It unlocks saving resumes online, the resume score,
          and saving to Google Drive.
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            <span className="font-medium text-slate-900">From Google</span> we receive your name, email address and
            profile picture, and store them in your account.
          </li>
          <li>
            <span className="font-medium text-slate-900">Saved resumes</span> are stored in our database with
            everything they contain, including contact details and a photo if you add one. You can delete any saved
            resume from My Resumes.
          </li>
          <li>
            <span className="font-medium text-slate-900">Google Drive</span> is only used if you choose Save to
            Google Drive. We ask for access only to files this site creates, not the rest of your Drive, and store
            the access token encrypted.
          </li>
          <li>
            <span className="font-medium text-slate-900">Email:</span> after you sign up we may send you one welcome
            email.
          </li>
        </ul>
      </section>

      <section>
        <h2 className={h2}>AI tools (paid plans)</h2>
        <p className="mt-3">
          When you use Resume Roast or job-description tailoring, the work content of your resume (job titles,
          experience, education, skills and projects) and any job description you paste are sent to OpenAI to
          generate the result. Your name, email, phone number, location, links and photo are not sent. We ask
          OpenAI not to store these requests; OpenAI may still keep data for a limited time under its own policies,
          for example to monitor abuse.
        </p>
        <p className="mt-3">
          We keep a record of each AI request (the result, when it ran and which plan you were on) to count it
          against your plan&apos;s limits and to reuse the answer if you make the exact same request again.
        </p>
      </section>

      <section>
        <h2 className={h2}>Payments</h2>
        <p className="mt-3">
          Paid plans are sold through Dodo Payments, which acts as the merchant of record. You enter your card or
          other payment details on Dodo&apos;s checkout, and they go straight to Dodo. createfreeresume.com never
          sees or stores your card number. Dodo Payments handles your payment information under its own privacy
          policy.
        </p>
        <p className="mt-3">
          To give you what you paid for, we store your Dodo customer ID and email, your plan, when it renews or
          ends, and a record of each payment (amount, currency, status and any refund).
        </p>
      </section>

      <section>
        <h2 className={h2}>Analytics and cookies</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            <span className="font-medium text-slate-900">Google Analytics</span> records which pages are visited,
            general device and browser details, approximate location, and actions such as starting a resume or
            downloading a PDF. It uses cookies to tell visits apart. It doesn&apos;t receive the content of your
            resume.
          </li>
          <li>
            <span className="font-medium text-slate-900">Sign-in cookies</span> keep you signed in. They&apos;re
            only set when you sign in.
          </li>
          <li>
            <span className="font-medium text-slate-900">Local storage</span> in your browser keeps your draft and
            settings, as described above.
          </li>
        </ul>
        <p className="mt-3">We don&apos;t run advertising or ad-tracking scripts.</p>
      </section>

      <section>
        <h2 className={h2}>Services we use</h2>
        <p className="mt-3">
          We don&apos;t sell or rent your data. We share it only with the services that run the site, and only
          what each one needs:
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Vercel: hosts the site and keeps standard server logs, such as IP address, browser and time of request.</li>
          <li>Supabase: our database and sign-in system.</li>
          <li>Google: sign-in, Google Drive (if you use it) and Google Analytics.</li>
          <li>OpenAI: generates the AI tools&apos; results.</li>
          <li>Dodo Payments: takes payments, issues receipts and handles sales tax.</li>
        </ul>
        <p className="mt-3">Fonts are bundled with the site, so pages don&apos;t load them from a font provider.</p>
      </section>

      <section>
        <h2 className={h2}>Keeping and deleting your data</h2>
        <p className="mt-3">
          You can delete saved resumes yourself from My Resumes. To delete your whole account, email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className={link}>
            {CONTACT_EMAIL}
          </a>{" "}
          from the address you sign in with. Depending on where you live, you may also have the right to see,
          correct or get a copy of your data; email us for that too.
        </p>
        <div className="mt-3">
          {/* TODO-REVIEW: retention periods are a commitment; decide them. */}
          <TodoReview title="How long data is kept">
            <ul className="list-disc space-y-1 pl-5">
              <li>How soon will you delete an account after someone asks, for example within 30 days?</li>
              <li>How long are payment records kept after an account is deleted (tax and accounting rules may set a minimum)?</li>
              <li>How long are AI request records kept?</li>
            </ul>
          </TodoReview>
        </div>
      </section>

      <section>
        <h2 className={h2}>Children&apos;s privacy</h2>
        <p className="mt-3">
          This site isn&apos;t directed at children, and we don&apos;t knowingly collect data from them.
        </p>
      </section>

      <section>
        <h2 className={h2}>Changes to this policy</h2>
        <p className="mt-3">
          When a feature changes how data is handled, this page is updated and the &ldquo;last updated&rdquo; date
          above changes with it.
        </p>
      </section>

      <section>
        <h2 className={h2}>Questions?</h2>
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
