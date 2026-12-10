"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, Search, SlidersHorizontal, X } from "lucide-react";
import {
  catalog,
  collections,
  type CatalogEntry,
  type CollectionId,
  type Colour,
  type TypeFace,
} from "@/lib/templateCatalog";
import { TemplateThumb } from "./TemplateThumb";
import { useApplyLayout } from "./useApplyLayout";

type Filters = {
  collection: CollectionId | "all";
  typeface: TypeFace | "any";
  colour: Colour | "any";
  query: string;
};

const EMPTY: Filters = { collection: "all", typeface: "any", colour: "any", query: "" };
const LABEL = Object.fromEntries(collections.map((c) => [c.id, c.label])) as Record<CollectionId, string>;

function matches(t: CatalogEntry, f: Filters) {
  if (f.collection !== "all" && !t.collections.includes(f.collection)) return false;
  if (f.typeface !== "any" && t.typeface !== f.typeface) return false;
  if (f.colour !== "any" && t.colour !== f.colour) return false;
  const q = f.query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    t.name,
    t.descriptor,
    t.bestFor,
    t.font,
    t.colourDetail,
    t.typeface,
    ...t.collections.map((c) => LABEL[c]),
  ]
    .join(" ")
    .toLowerCase();
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

/** How many templates an option would show, given the other filters. */
function countWith(f: Filters, patch: Partial<Filters>) {
  const next = { ...f, ...patch };
  return catalog.filter((t) => matches(t, next)).length;
}

function Option({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      disabled={count === 0 && !active}
      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        active ? "bg-marker-soft font-semibold text-ink" : "text-ink-soft hover:bg-desk"
      }`}
    >
      <span>{label}</span>
      <span
        className={`min-w-6 rounded-md px-1.5 text-center text-xs tabular-nums ${
          active ? "bg-marker text-ink" : "bg-desk text-graphite"
        }`}
      >
        {count}
      </span>
    </button>
  );
}

function FilterPanel({ f, set }: { f: Filters; set: (p: Partial<Filters>) => void }) {
  const active = f.collection !== "all" || f.typeface !== "any" || f.colour !== "any";
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-ink">Filter templates</p>
        {active && (
          <button
            type="button"
            onClick={() => set({ collection: "all", typeface: "any", colour: "any" })}
            className="text-sm font-medium text-graphite underline-offset-4 hover:text-ink hover:underline"
          >
            Clear
          </button>
        )}
      </div>
      <fieldset className="space-y-1">
        <legend className="mb-2 text-xs font-semibold text-graphite">Style</legend>
        <Option
          active={f.collection === "all"}
          label="All templates"
          count={countWith(f, { collection: "all" })}
          onClick={() => set({ collection: "all" })}
        />
        {collections.map((c) => (
          <Option
            key={c.id}
            active={f.collection === c.id}
            label={c.label}
            count={countWith(f, { collection: c.id })}
            onClick={() => set({ collection: f.collection === c.id ? "all" : c.id })}
          />
        ))}
      </fieldset>
      <fieldset className="space-y-1">
        <legend className="mb-2 text-xs font-semibold text-graphite">Type</legend>
        {(["Sans-serif", "Serif"] as TypeFace[]).map((v) => (
          <Option
            key={v}
            active={f.typeface === v}
            label={v}
            count={countWith(f, { typeface: v })}
            onClick={() => set({ typeface: f.typeface === v ? "any" : v })}
          />
        ))}
      </fieldset>
      <fieldset className="space-y-1">
        <legend className="mb-2 text-xs font-semibold text-graphite">Colour</legend>
        {(["Black and white", "Colour accent"] as Colour[]).map((v) => (
          <Option
            key={v}
            active={f.colour === v}
            label={v}
            count={countWith(f, { colour: v })}
            onClick={() => set({ colour: f.colour === v ? "any" : v })}
          />
        ))}
      </fieldset>
    </div>
  );
}

export function TemplateCard({
  t,
  busy,
  onUse,
  headingLevel = "h3",
}: {
  t: CatalogEntry;
  busy: boolean;
  onUse: () => void;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  const href = `/templates/${t.slug}`;
  return (
    <article className="group flex flex-col rounded-2xl border border-rule bg-white p-2.5 transition duration-300 hover:-translate-y-1 hover:border-ink/15 hover:shadow-[0_24px_48px_-24px_rgba(23,33,58,0.45)]">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden
        className="block overflow-hidden rounded-xl bg-desk px-5 pt-5"
      >
        <div className="rounded-t-[3px] shadow-[0_8px_24px_-8px_rgba(23,33,58,0.35)] transition duration-500 group-hover:-translate-y-1.5">
          <TemplateThumb templateId={t.id} className="rounded-t-[3px]" />
        </div>
      </Link>
      <div className="flex flex-1 flex-col px-2.5 pb-2 pt-4">
        <div className="flex flex-wrap gap-1.5">
          {t.collections.slice(0, 2).map((c) => (
            <span key={c} className="rounded-md bg-desk px-2 py-0.5 text-xs font-medium text-ink-soft">
              {LABEL[c]}
            </span>
          ))}
        </div>
        <Heading className="mt-3 text-lg font-bold tracking-tight text-ink">
          <Link href={href} className="hover:underline hover:decoration-marker hover:decoration-[3px] hover:underline-offset-4">
            {t.name}
          </Link>
        </Heading>
        <p className="mt-1 text-sm text-graphite">{t.descriptor}</p>
        <div className="mt-auto flex items-center gap-2 pt-5">
          <button
            type="button"
            onClick={onUse}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-ink-soft active:scale-[0.98] disabled:opacity-70"
          >
            {busy && <Loader2 size={15} className="animate-spin" aria-hidden />}
            Use template
          </button>
          <Link
            href={href}
            className="rounded-lg px-3 py-2 text-sm font-semibold text-ink-soft transition hover:bg-desk hover:text-ink"
          >
            Details
            <span className="sr-only"> of the {t.name} template</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export function TemplatesCatalog() {
  const [f, setF] = useState<Filters>(EMPTY);
  const set = (p: Partial<Filters>) => setF((cur) => ({ ...cur, ...p }));
  const searchRef = useRef<HTMLInputElement>(null);
  const { apply, busyId } = useApplyLayout();

  const shown = useMemo(() => catalog.filter((t) => matches(t, f)), [f]);
  const activeCount =
    (f.collection !== "all" ? 1 : 0) + (f.typeface !== "any" ? 1 : 0) + (f.colour !== "any" ? 1 : 0);

  // "/" jumps to the search box, like most catalogues.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = document.activeElement as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="grid gap-8 lg:grid-cols-[232px_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <div className="sticky top-24 rounded-2xl border border-rule bg-white p-4">
          <FilterPanel f={f} set={set} />
        </div>
      </aside>

      <div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search templates</span>
            <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-graphite" aria-hidden />
            <input
              ref={searchRef}
              type="search"
              value={f.query}
              onChange={(e) => set({ query: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Escape") set({ query: "" });
              }}
              placeholder="Search by name, style or job, e.g. engineer"
              className="h-11 w-full rounded-xl border border-rule bg-white pl-10 pr-10 text-[15px] text-ink placeholder:text-graphite/80 focus:border-ink focus:outline-none focus:ring-4 focus:ring-marker/60"
            />
            <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-rule px-1.5 text-xs text-graphite sm:block">
              /
            </kbd>
          </label>
          <details className="group rounded-xl border border-rule bg-white lg:hidden">
            <summary className="flex h-11 cursor-pointer list-none items-center gap-2 px-4 text-sm font-semibold text-ink">
              <SlidersHorizontal size={16} aria-hidden />
              Filters{activeCount > 0 && <span className="rounded bg-marker px-1.5 text-xs">{activeCount}</span>}
            </summary>
            <div className="border-t border-rule p-4">
              <FilterPanel f={f} set={set} />
            </div>
          </details>
        </div>

        <p className="mt-4 text-sm text-graphite" aria-live="polite">
          {shown.length === catalog.length
            ? `${catalog.length} templates, all one column`
            : `${shown.length} of ${catalog.length} templates`}
        </p>

        {shown.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-rule bg-white px-6 py-14 text-center">
            <p className="font-semibold text-ink">No template matches all of that.</p>
            <p className="mt-1 text-sm text-graphite">Try fewer filters or a shorter search.</p>
            <button
              type="button"
              onClick={() => setF(EMPTY)}
              className="mt-5 inline-flex items-center gap-1.5 rounded-lg border border-rule px-4 py-2 text-sm font-semibold text-ink hover:bg-desk"
            >
              <X size={15} aria-hidden /> Clear search and filters
            </button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((t) => (
              <TemplateCard
                key={t.id}
                t={t}
                busy={busyId === t.id}
                onUse={() => void apply(t.id, "gallery")}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
