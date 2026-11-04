"use client";

import { useEffect } from "react";
import { useOnboardingStore } from "@/store/onboardingStore";
import { FirstRunChoice } from "@/components/onboarding/FirstRunChoice";
import { OverviewModal } from "@/components/onboarding/OverviewModal";
import { WalkthroughTour } from "@/components/onboarding/WalkthroughTour";

const SEEN_KEY = "ats-resume-builder-onboarding-seen";

export function Onboarding() {
  const stage = useOnboardingStore((s) => s.stage);
  const openFirstRun = useOnboardingStore((s) => s.openFirstRun);
  const openTour = useOnboardingStore((s) => s.openTour);
  const close = useOnboardingStore((s) => s.close);

  useEffect(() => {
    if (!window.localStorage.getItem(SEEN_KEY)) {
      window.localStorage.setItem(SEEN_KEY, "1");
      openFirstRun();
    }
    // Runs once on mount to check first-visit state only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (stage === "firstRun") {
    return <FirstRunChoice onClose={close} />;
  }
  // Reachable later from the "More" menu's "About & tour" entry, not on first visit.
  if (stage === "overview") {
    return <OverviewModal onClose={close} onStartTour={openTour} />;
  }
  if (stage === "tour") {
    return <WalkthroughTour onClose={close} />;
  }
  return null;
}
