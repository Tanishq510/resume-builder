import { notFound } from "next/navigation";
import { isPricingEnabled } from "@/lib/billing/plans";

// The pricing switch lives here, not only in page.tsx: loading.tsx sits
// between this layout and the page, so by the time the page runs the
// response has already started (status 200). Checked here, a disabled
// /pricing is a real 404.
export default function PricingLayout({ children }: { children: React.ReactNode }) {
  if (!isPricingEnabled()) notFound();
  return children;
}
