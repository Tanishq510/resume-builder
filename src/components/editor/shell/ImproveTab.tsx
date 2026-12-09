"use client";

import { ResumeScoreCard } from "@/components/ResumeScoreCard";
import { TailorCard } from "@/components/ai/TailorCard";
import { RoastCard } from "@/components/ai/RoastCard";

/** Improve: the score and its fixes, then the AI tools (paid plans). */
export function ImproveTab() {
  return (
    <div className="space-y-3">
      <ResumeScoreCard />
      <TailorCard />
      <RoastCard />
    </div>
  );
}
