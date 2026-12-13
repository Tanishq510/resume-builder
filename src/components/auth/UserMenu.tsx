"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link, { useLinkStatus } from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, CreditCard, FileText, Loader2, LogOut } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { AuthTransitionOverlay } from "@/components/auth/AuthTransitionOverlay";
import { useResumeStore } from "@/store/resumeStore";
import { createClient } from "@/lib/supabase/client";
import { isPaidFeaturesLive } from "@/lib/billing/plans";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0][0]!.toUpperCase();
  return (parts[0][0]! + parts[parts.length - 1][0]!).toUpperCase();
}

// Must render inside the <Link>: useLinkStatus reports that link's pending
// navigation. Covers the gap between the tap and dashboard/loading.tsx
// appearing (e.g. when the tap lands before the route's prefetch finished).
// Same-size icon swap so the row doesn't shift.
function MyResumesLabel() {
  const { pending } = useLinkStatus();
  return pending ? (
    <>
      <Loader2 size={14} className="animate-spin" aria-hidden /> Opening…
    </>
  ) : (
    <>
      <FileText size={14} aria-hidden /> My Resumes
    </>
  );
}

export function UserMenu() {
  const { user, loading } = useAuth();
  const exitCloudResume = useResumeStore((s) => s.exitCloudResume);
  const pathname = usePathname();
  // The menu remembers the page it was opened on, so it counts as closed as
  // soon as a navigation started from it lands, with no effect needed. It's
  // deliberately NOT closed on tapping "My Resumes": closing would unmount
  // the link and hide its pending state, leaving the page looking frozen.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn !== null && openOn === pathname;
  const setOpen = (next: boolean) => setOpenOn(next ? pathname : null);
  // On phones the editor toolbar wraps and puts the avatar near the LEFT
  // edge, where a right-aligned 12rem menu ran off-screen (items cut off).
  // Decide the side when opening, from where the button actually is.
  const [alignLeft, setAlignLeft] = useState(false);
  const router = useRouter();

  // Warm the dashboard's loading shell as soon as we know who's signed in,
  // instead of when the menu opens. Every prefetch waits on the middleware's
  // Supabase session check, so starting it on open left phones (tap ~0.3s
  // after opening) waiting seconds for the skeleton on slow networks.
  const signedIn = Boolean(user);
  useEffect(() => {
    if (signedIn && pathname !== "/dashboard") router.prefetch("/dashboard");
  }, [signedIn, pathname, router]);
  const [signingOut, setSigningOut] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Signing out via the browser Supabase client (not a server action) is
  // deliberate: AuthProvider's `user` state only updates through this same
  // client's onAuthStateChange listener. A server action clears the cookie
  // correctly, but never notifies this listener, so the UI would keep
  // showing the user as signed in even though the session is gone server-side.
  //
  // The final navigation is a hard `window.location.href` reload, not
  // `router.push` — this is called from both the editor ("/") and the
  // dashboard ("/dashboard"), and a client-side push to a route you're
  // already on doesn't remount anything. That left `signingOut` stuck at
  // true forever (no further render ever ran to reset it), freezing the
  // whole page behind the "Signing out…" overlay. A full reload always
  // gets a fresh mount regardless of which page sign-out was triggered from.
  async function handleSignOut() {
    setOpen(false);
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    exitCloudResume();
    window.location.href = "/";
  }

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpenOn(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenOn(null);
    };
    window.addEventListener("mousedown", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (signingOut) {
    return <AuthTransitionOverlay message="Signing out…" />;
  }

  if (loading) {
    return (
      <div
        aria-hidden
        className="h-8 w-8 animate-pulse rounded-full bg-slate-200"
      />
    );
  }

  if (!user) {
    return (
      <Link
        href="/login"
        className="flex h-11 items-center rounded-lg border border-rule bg-white px-3 text-sm font-semibold text-ink hover:bg-slate-50"
      >
        Sign in
      </Link>
    );
  }

  const name =
    (user.user_metadata?.full_name as string | undefined) ??
    (user.user_metadata?.name as string | undefined) ??
    user.email ??
    "Account";
  const avatarUrl = user.user_metadata?.avatar_url as string | undefined;

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={(e) => {
          if (!open) {
            const MENU_WIDTH = 192; // w-48
            setAlignLeft(e.currentTarget.getBoundingClientRect().right < MENU_WIDTH + 8);
          }
          setOpen(!open);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex h-11 items-center gap-1.5 rounded-full pl-1 pr-1 hover:bg-slate-100 sm:pr-2"
      >
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt=""
            width={28}
            height={28}
            className="h-7 w-7 rounded-full"
            unoptimized
          />
        ) : (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-700 text-xs font-semibold text-white">
            {initials(name)}
          </span>
        )}
        <span className="hidden max-w-[10rem] truncate text-sm font-medium text-slate-700 sm:inline">
          {name}
        </span>
        <ChevronDown size={14} className="hidden text-slate-400 sm:block" />
      </button>
      {open && (
        <div
          role="menu"
          className={`absolute ${alignLeft ? "left-0" : "right-0"} top-full z-20 mt-2 w-48 overflow-hidden rounded-md border border-slate-200 bg-white py-1 shadow-lg`}
        >
          <div className="truncate border-b border-slate-100 px-3 py-2 text-xs text-slate-500">
            {user.email}
          </div>
          <Link
            href="/dashboard"
            role="menuitem"
            onClick={() => {
              // Already on the dashboard: nothing will load, just close.
              if (pathname === "/dashboard") setOpen(false);
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
          >
            <MyResumesLabel />
          </Link>
          {isPaidFeaturesLive() && (
            <Link
              href="/pricing"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
            >
              <CreditCard size={14} aria-hidden /> Plans &amp; billing
            </Link>
          )}
          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            disabled={signingOut}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <LogOut size={14} /> {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      )}
    </div>
  );
}
