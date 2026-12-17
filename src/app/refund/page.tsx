import type { Metadata } from "next";
import Link from "next/link";
import { StaticPageShell } from "@/components/StaticPageShell";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Refund and Cancellation Policy",
  description:
    "All sales on createfreeresume.com are final, with refunds for duplicate or mistaken charges and AI tools that didn't work. How to cancel a Monthly or Quarterly plan.",
  alternates: { canonical: "/refund" },
};

const lastUpdated = "December 17, 2026";

const h2 = "text-lg font-semibold text-slate-900";
const link = "font-medium text-slate-900 underline underline-offset-2";

export default function RefundPage() {
  return (
    <StaticPageShell title="Refund and Cancellation Policy" subtitle={`Last updated: ${lastUpdated}`}>
      <p>
        This policy covers the paid plans on createfreeresume.com: the 7-Day Pass, Monthly and Quarterly (see{" "}
        <Link href="/pricing" className={link}>
          Pricing
        </Link>
        ). Building a resume and downloading it is free, so there&apos;s nothing to refund there.
      </p>

      <section>
        <h2 className={h2}>Who handles payments</h2>
        <p className="mt-3">
          Payments are processed by Dodo Payments, which acts as the merchant of record. The charge on your
          statement and your receipt come from Dodo Payments, and an approved refund goes back to the payment
          method you used.
        </p>
      </section>

      <section>
        <h2 className={h2}>Cancelling a subscription</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Monthly and Quarterly plans renew automatically until you cancel.</li>
          <li>
            To cancel, open the account menu and choose <span className="font-medium">Manage billing</span>. You
            can cancel at any time.
          </li>
          <li>
            Cancelling stops the next renewal. You keep the paid features until the end of the period you&apos;ve
            already paid for, and you won&apos;t be charged again.
          </li>
          <li>
            To avoid being charged for the next period, cancel at least 48 hours before your plan renews.
          </li>
          <li>The 7-Day Pass is a single payment. It doesn&apos;t renew, so there&apos;s nothing to cancel.</li>
        </ul>
      </section>

      <section>
        <h2 className={h2}>Refunds</h2>
        <p className="mt-3">
          All sales are final. We don&apos;t give refunds for changing your mind or for unused time, including
          unused days of a 7-Day Pass or the rest of a subscription period after you cancel.
        </p>
        <p className="mt-3">We do refund:</p>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          <li>a duplicate charge for the same purchase;</li>
          <li>a charge made by mistake;</li>
          <li>a plan whose AI tools didn&apos;t work, if we couldn&apos;t fix the problem.</li>
        </ul>
        <p className="mt-3">
          Refunds are issued through Dodo Payments, which as the merchant of record makes the final decision under
          its buyer terms. If a payment is refunded in full, the paid access it bought ends when the refund goes
          through.
        </p>
      </section>

      <section>
        <h2 className={h2}>How to ask for a refund</h2>
        <p className="mt-3">
          Email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className={link}>
            {CONTACT_EMAIL}
          </a>{" "}
          from the address you used at checkout. Include the order number from your Dodo Payments receipt and what
          went wrong. We reply within 3 business days.
        </p>
      </section>

      <section>
        <h2 className={h2}>Questions?</h2>
        <p className="mt-3">
          See the{" "}
          <Link href="/terms" className={link}>
            Terms
          </Link>{" "}
          or{" "}
          <Link href="/contact" className={link}>
            contact us
          </Link>
          .
        </p>
      </section>
    </StaticPageShell>
  );
}
