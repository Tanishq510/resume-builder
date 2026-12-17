import { FAIR_USE } from "@/lib/billing/plans";

// Plain strings so the same answers feed the page and its FAQ structured data.
export function pricingFaq(live: boolean): { q: string; a: string }[] {
  const items = [
    {
      q: "Is the resume builder still free?",
      a: "Yes. Building a resume, every template and PDF downloads are free forever, with no watermark and no account needed. The paid plans only add the AI tools: Resume Roast and job-description tailoring.",
    },
    {
      q: "What's the difference between the 7-Day Pass and a subscription?",
      a: "The 7-Day Pass is one payment of $9 for 7 days of the AI tools. It doesn't renew, so there's nothing to cancel. Monthly ($20 a month) and Quarterly ($49 every 3 months) renew automatically until you cancel.",
    },
    {
      q: "How do I cancel a subscription?",
      a: "Open the account menu and choose Manage billing. You can cancel there at any time; to avoid the next charge, cancel at least 48 hours before your plan renews. You keep the AI tools until the end of the period you've already paid for.",
    },
    {
      q: "Can I get a refund?",
      a: "All sales are final, so there are no refunds for changing your mind or for unused time. We do refund a duplicate charge, a charge made by mistake, or a plan whose AI tools didn't work if we couldn't fix the problem. The Refund and Cancellation Policy has the details.",
    },
    {
      q: "What does fair use mean here?",
      a: `Each plan includes a set number of AI uses. 7-Day Pass: ${FAIR_USE.weekly.tailoredResumesPerWeek} tailored resumes and ${FAIR_USE.weekly.roastsPerWeek} roasts in your 7 days. Monthly and Quarterly: up to ${FAIR_USE.monthly.tailoredResumesPerMonth} tailored resumes and ${FAIR_USE.monthly.roastsPerMonth} roasts every 30 days. There's also a short per-minute limit to stop automated abuse.`,
    },
    {
      q: "What is Hell Fire?",
      a: "It's the strongest of the four Resume Roast tones: Soft, Hard, Brutal and Hell Fire. Hell Fire uses strong language, including swearing. The other three keep the language clean. Every roast comes with fixes.",
    },
    {
      q: "Who processes payments?",
      a: "Dodo Payments. They're the merchant of record, so the charge and receipt come from Dodo and they handle any sales tax. Your card details go straight to Dodo. createfreeresume.com never sees or stores your card number.",
    },
    {
      q: "Are prices in US dollars?",
      a: "Yes. Depending on where you live, tax such as GST or VAT may be added at checkout, and you'll see the total before you pay.",
    },
  ];
  if (!live) {
    items.unshift({
      q: "Can I buy a plan today?",
      a: "Not yet. Paid plans are launching soon and nothing can be charged until then. Everything in the Free plan works today.",
    });
  }
  return items;
}
