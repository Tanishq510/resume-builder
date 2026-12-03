"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, FileText, LogOut } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { AuthTransitionOverlay } from "@/components/auth/AuthTransitionOverlay";
import { useResumeStore } from "@/store/resumeStore";
import { createClient } from "@/lib/supabase/client";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0][0]!.toUpperCase();
  return (parts[0][0]! + parts[parts.length - 1][0]!).toUpperCase();
}

export function UserMenu() {
  const { user, loading } = useAuth();
  const exitCloudResume = useResumeStore((s) => s.exitCloudResume);
  const [open, setOpen] = useState(false);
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
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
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
        className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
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
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-full py-0.5 pl-0.5 pr-2 hover:bg-slate-100"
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
        <ChevronDown size={14} className="text-slate-400" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-20 mt-2 w-48 overflow-hidden rounded-md border border-slate-200 bg-white py-1 shadow-lg"
        >
          <div className="truncate border-b border-slate-100 px-3 py-2 text-xs text-slate-500">
            {user.email}
          </div>
          <Link
            href="/dashboard"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
          >
            <FileText size={14} /> My Resumes
          </Link>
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
