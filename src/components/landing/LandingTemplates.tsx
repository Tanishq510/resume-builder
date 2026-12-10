"use client";

import { useState } from "react";
import Link from "next/link";
import { catalog, collections, type CollectionId } from "@/lib/templateCatalog";
import { TemplateCard } from "@/components/templates/TemplatesCatalog";
import { useApplyLayout } from "@/components/templates/useApplyLayout";

const FIRST = 8;

export function LandingTemplates() {
  const [filter, setFilter] = useState<CollectionId | "all">("all");
  const [showAll, setShowAll] = useState(false);
  const { apply, busyId } = useApplyLayout();

  const list = catalog.filter((t) => filter === "all" || t.collections.includes(filter));
  const visible = showAll || filter !== "all" ? list : list.slice(0, FIRST);

  return (
    <div>
      <div role="group" aria-label="Show templates by style" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {[{ id: "all" as const, label: "All" }, ...collections].map((c) => {
          const on = filter === c.id;
          const count = c.id === "all" ? catalog.length : catalog.filter((t) => t.collections.includes(c.id)).length;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={on}
              onClick={() => setFilter(c.id)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                on ? "border-ink bg-ink text-white" : "border-rule bg-white text-ink-soft hover:border-ink/25 hover:text-ink"
              }`}
            >
              {c.label}
              <span className={`ml-2 tabular-nums ${on ? "text-white/70" : "text-graphite"}`}>{count}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visible.map((t) => (
          <TemplateCard key={t.id} t={t} busy={busyId === t.id} onUse={() => void apply(t.id, "landing_grid")} />
        ))}
      </div>

      <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        {!showAll && filter === "all" && list.length > FIRST && (
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="rounded-xl bg-ink px-6 py-3 text-[15px] font-semibold text-white transition hover:-translate-y-px hover:bg-ink-soft"
          >
            Show all {list.length} templates
          </button>
        )}
        <Link
          href="/templates"
          className="rounded-xl px-5 py-3 text-[15px] font-semibold text-ink underline decoration-marker decoration-[3px] underline-offset-[6px] transition hover:bg-white"
        >
          Compare them side by side
        </Link>
      </div>
    </div>
  );
}
