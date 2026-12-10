"use client";

import Link from "next/link";
import { catalogById } from "@/lib/templateCatalog";
import type { TemplateId } from "@/lib/templates";
import { TemplateThumb } from "./TemplateThumb";

// Three real pages fanned out like paper on a desk. They straighten and
// spread when hovered, and stay still for people who prefer less motion.
const POSES = [
  "-rotate-[6deg] -translate-x-[82%] translate-y-5 group-hover:-rotate-[8deg] group-hover:-translate-x-[96%]",
  "-translate-x-1/2 z-10 group-hover:-translate-y-2",
  "rotate-[6deg] -translate-x-[18%] translate-y-5 group-hover:rotate-[8deg] group-hover:-translate-x-[4%]",
];

export function PageFan({ ids }: { ids: [TemplateId, TemplateId, TemplateId] }) {
  return (
    <div className="group relative mx-auto h-[340px] w-full max-w-[460px] sm:h-[400px]">
      {ids.map((id, i) => {
        const t = catalogById[id];
        return (
          <Link
            key={id}
            href={`/templates/${t.slug}`}
            aria-label={`${t.name} template`}
            className={`absolute left-1/2 top-0 w-[56%] origin-bottom transition duration-500 ease-out motion-reduce:transition-none ${POSES[i]}`}
          >
            <div className="overflow-hidden rounded-[4px] shadow-[0_30px_60px_-28px_rgba(23,33,58,0.55)] ring-1 ring-ink/5">
              <TemplateThumb templateId={id} />
            </div>
          </Link>
        );
      })}
    </div>
  );
}
