"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cloud, X } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";

const STORAGE_KEY = "account-awareness-dismissed";

// A one-time, dismissible nudge for anonymous visitors: the app works fully
// without an account, so there's otherwise no obvious signal that signing in
// unlocks saving multiple resumes to the cloud — most people would just
// never find out.
export function AccountAwarenessBanner() {
  const { user, loading } = useAuth();
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    // Deferred rather than called directly in the effect body: this is
    // reading an external store (localStorage) to decide initial UI, not
    // synchronizing render output.
    queueMicrotask(() => {
      setDismissed(window.localStorage.getItem(STORAGE_KEY) === "1");
    });
  }, []);

  if (loading || user || dismissed) return null;

  function handleDismiss() {
    window.localStorage.setItem(STORAGE_KEY, "1");
    setDismissed(true);
  }

  return (
    <div className="flex items-start gap-2.5 border-b border-indigo-200 bg-indigo-50 px-4 py-2.5 text-indigo-800 sm:px-6">
      <Cloud size={16} className="mt-0.5 shrink-0" />
      <p className="flex-1 text-xs leading-relaxed">
        Working on more than one version? Sign in with Google to save
        multiple resumes to your account and pick up editing from any
        device.{" "}
        <Link href="/login" className="font-medium underline underline-offset-2">
          Sign in
        </Link>
      </p>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss"
        className="shrink-0 rounded p-0.5 text-indigo-500 hover:bg-indigo-100 hover:text-indigo-800"
      >
        <X size={15} />
      </button>
    </div>
  );
}
