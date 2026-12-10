import { Plus } from "lucide-react";

/** Plain <details> accordions: no script needed, and the answers stay in the page for search engines. */
export function Faq({ items, heading = "Questions people ask" }: { items: { q: string; a: string }[]; heading?: string }) {
  return (
    <section aria-labelledby="faq" className="mx-auto max-w-3xl">
      <h2 id="faq" className="text-3xl font-bold tracking-tight text-ink">
        {heading}
      </h2>
      <div className="mt-6 divide-y divide-rule border-y border-rule">
        {items.map((f) => (
          <details key={f.q} className="group py-1">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-left text-[17px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
              {f.q}
              <Plus
                size={20}
                aria-hidden
                className="shrink-0 text-graphite transition-transform duration-300 group-open:rotate-45"
              />
            </summary>
            <p className="pb-5 pr-10 leading-relaxed text-ink-soft">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
