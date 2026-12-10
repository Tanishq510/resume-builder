"use client";

import type { CatalogEntry } from "@/lib/templateCatalog";
import { TemplateCard } from "./TemplatesCatalog";
import { useApplyLayout } from "./useApplyLayout";

export function SimilarTemplates({ items }: { items: CatalogEntry[] }) {
  const { apply, busyId } = useApplyLayout();
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((t) => (
        <TemplateCard key={t.id} t={t} busy={busyId === t.id} onUse={() => void apply(t.id, "similar")} />
      ))}
    </div>
  );
}
