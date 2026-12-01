"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/components/auth/AuthProvider";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace("/dashboard");
    }
  }, [loading, user, router]);

  async function handleGoogleSignIn() {
    setSigningIn(true);
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        // No query string here deliberately: Supabase's redirect URL
        // allow-list does an exact match including query params for
        // non-wildcard entries, and the allow-list only has the bare
        // "/auth/callback" path. The callback route already defaults to
        // /dashboard when no "next" param is present.
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  }

  return (
    <main className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-xl border border-gray-200 p-8 text-center">
        <h1 className="text-xl font-semibold text-gray-900">
          Sign in to save your resumes
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          Keep multiple resumes in your account and pick up editing from any
          device.
        </p>
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={signingIn}
          className="mt-6 w-full rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-50 disabled:opacity-50"
        >
          {signingIn ? "Redirecting…" : "Continue with Google"}
        </button>
        <Link
          href="/"
          className="mt-4 block text-sm text-gray-500 underline-offset-2 hover:underline"
        >
          Continue without an account
        </Link>
      </div>
    </main>
  );
}
