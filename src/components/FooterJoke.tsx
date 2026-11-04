"use client";

import { useEffect, useState } from "react";
import { Coffee } from "lucide-react";
import { corporateJokes } from "@/lib/jokes";

export function FooterJoke() {
  // Picked client-side after mount (not during render) so the server-
  // rendered HTML and the client's first render always match — a random
  // pick during render would differ between server and client and trigger
  // a hydration mismatch.
  const [joke, setJoke] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setJoke(
        corporateJokes[Math.floor(Math.random() * corporateJokes.length)]
      );
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <p
      // min-h reserves the space before the joke is picked client-side (see
      // the effect above), so popping it in never shifts the footer layout.
      // line-clamp caps the content to the same reserved height no matter
      // which joke gets picked.
      className="mt-4 flex min-h-12 items-start justify-center gap-1.5 text-center text-xs text-slate-400 sm:justify-start"
    >
      {joke && (
        <>
          <Coffee size={13} className="mt-0.5 shrink-0" />
          <span className="line-clamp-3">{joke}</span>
        </>
      )}
    </p>
  );
}
