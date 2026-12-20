
"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function GuestTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin") || pathname.startsWith("/api")) {
      return;
    }

    const trackVisitor = async () => {
      try {
        await fetch(
          `/api/guest/track?path=${encodeURIComponent(pathname)}`,
          {
            method: "POST",
            credentials: "include",
            cache: "no-store",
          }
        );
      } catch (error) {
        console.error("Guest tracking request failed:", error);
      }
    };

    // Track immediately when page opens or changes.
    trackVisitor();

    // Send heartbeat every 30 seconds.
    const interval = window.setInterval(trackVisitor, 30_000);

    return () => {
      window.clearInterval(interval);
    };
  }, [pathname]);

  return null;
}
