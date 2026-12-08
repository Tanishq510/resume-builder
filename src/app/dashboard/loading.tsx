import { ArrowLeft } from "lucide-react";

// Shown the moment someone navigates to /dashboard (from "My Resumes" or
// after sign-in), while page.tsx verifies the session and fetches the
// resume list. Without it the previous page stayed on screen with no sign
// that anything was happening until both Supabase round-trips finished.
// Mirrors DashboardClient's header and card grid so the swap doesn't jump.
export default function DashboardLoading() {
  return (
    <div data-dashboard-loading className="flex flex-1 flex-col bg-slate-50">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <ArrowLeft size={16} className="text-slate-300" aria-hidden />
            <div>
              <h1 className="text-sm font-semibold text-slate-900">
                My Resumes
              </h1>
              <p role="status" className="text-xs text-slate-500">
                Loading your resumes…
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3" aria-hidden>
            <div className="h-9 w-[7.5rem] animate-pulse rounded-md bg-slate-200" />
            <div className="h-7 w-7 animate-pulse rounded-full bg-slate-200" />
          </div>
        </div>
      </header>

      <main
        className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6"
        aria-hidden
      >
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <li
              key={i}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="h-9 w-9 animate-pulse rounded-lg bg-slate-100" />
              <div className="mt-3 h-4 w-2/3 animate-pulse rounded bg-slate-100" />
              <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-slate-100" />
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
