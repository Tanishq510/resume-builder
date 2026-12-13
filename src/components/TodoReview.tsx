/**
 * A decision the site owner still has to make (search the code for
 * TODO-REVIEW). On staging it shows as a dashed yellow box so it can't be
 * missed. In a Vercel production build it throws, so the build fails and a
 * placeholder can never reach the live site.
 */
export function TodoReview({ title, children }: { title: string; children: React.ReactNode }) {
  if (process.env.VERCEL_ENV === "production") {
    throw new Error(`TODO-REVIEW still on a page: ${title}`);
  }
  return (
    <aside
      data-todo-review={title}
      className="rounded-xl border-2 border-dashed border-amber-400 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950"
    >
      <p className="font-bold">TODO-REVIEW: {title}</p>
      <div className="mt-1.5 space-y-1.5">{children}</div>
    </aside>
  );
}
