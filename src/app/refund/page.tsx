import type { Metadata } from "next";
import Link from "next/link";
import { StaticPageShell } from "@/components/StaticPageShell";
import { TodoReview } from "@/components/TodoReview";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Refund and Cancellation Policy",
  description:
    "How to cancel a Monthly or Quarterly plan, what happens to the 7-Day Pass, and how to ask for a refund on createfreeresume.com.",
  alternates: { canonical: "/refund" },
};

const lastUpdated = "December 13, 2026";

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
          <li>The 7-Day Pass is a single payment. It doesn&apos;t renew, so there&apos;s nothing to cancel.</li>
        </ul>
      </section>

      <section>
        <h2 className={h2}>Refunds</h2>
        <div className="mt-3">
          {/* TODO-REVIEW: final refund terms. Don't publish until decided. */}
          <TodoReview title="Refund window and eligibility">
            <p>Decide and write the final terms here. Questions to answer:</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>How many days after a payment can someone ask for a refund?</li>
              <li>Does it depend on use, for example only if no AI tools were used?</li>
              <li>Are renewal payments refundable, or only the first payment?</li>
              <li>Can a 7-Day Pass be refunded once its 7 days have started?</li>
              <li>Check that these agree with Dodo Payments&apos; buyer terms, since Dodo is the merchant of record.</li>
            </ul>
          </TodoReview>
        </div>
        <p className="mt-3">
          If a payment is refunded in full, the paid access it bought ends when the refund goes through.
        </p>
      </section>

      <section>
        <h2 className={h2}>How to ask for a refund</h2>
        <p className="mt-3">
          Email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className={link}>
            {CONTACT_EMAIL}
          </a>{" "}
          from the address you used at checkout. Include the order number from your Dodo Payments receipt and a
          line on why you&apos;re asking. If you were charged twice or something you paid for didn&apos;t work,
          tell us that too.
        </p>
        <div className="mt-3">
          {/* TODO-REVIEW: reply time you can actually keep. */}
          <TodoReview title="Reply time">
            <p>How quickly will you reply to refund emails, for example within 2 business days?</p>
          </TodoReview>
        </div>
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
