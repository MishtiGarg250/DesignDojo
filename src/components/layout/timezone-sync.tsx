"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";

const STORAGE_KEY = "designdojo:tz-synced";

export function TimezoneSync() {
  const { status } = useSession();

  useEffect(() => {
    if (status !== "authenticated") return;
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (!tz) return;
      if (sessionStorage.getItem(STORAGE_KEY) === tz) return;

      void fetch("/api/me/timezone", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timezone: tz }),
      }).then((res) => {
        if (res.ok) {
          sessionStorage.setItem(STORAGE_KEY, tz);
        }
      });
    } catch {
      // Ignore if Intl or sessionStorage is unavailable.
    }
  }, [status]);

  return null;
}
