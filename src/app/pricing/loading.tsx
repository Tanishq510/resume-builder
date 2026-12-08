import { FullPageLoader } from "@/components/ui/FullPageLoader";

// /pricing is rendered on the server per visit (it looks up your current
// plan), so without this the previous page sat frozen until that finished.
// Prefetched with the link, so it shows the moment "Plans" is tapped.
export default function PricingLoading() {
  return <FullPageLoader message="Loading plans…" />;
}
