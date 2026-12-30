
"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function GuestTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (
      !pathname ||
      pathname.startsWith("/admin") ||
      pathname.startsWith("/api")
    ) {
      return;
    }

    let isActive = true;
    let isRequestRunning = false;
    let controller: AbortController | null = null;

    const trackVisitor = async () => {
      if (!isActive || isRequestRunning) return;

      isRequestRunning = true;
      controller = new AbortController();

      const timeout = window.setTimeout(() => {
        controller?.abort();
      }, 10_000);

      try {
        const response = await fetch(
          `/api/guest/track?path=${encodeURIComponent(pathname)}`,
          {
            method: "POST",
            credentials: "include",
            cache: "no-store",
            signal: controller.signal,
            keepalive: true,
          }
        );

        if (!response.ok) {
          console.warn(
            "Guest tracking returned an error:",
            response.status
          );
        }
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          // Ignore requests cancelled during navigation or timeout.
          return;
        }

        console.warn("Guest tracking request failed:", error);
      } finally {
        window.clearTimeout(timeout);
        isRequestRunning = false;
        controller = null;
      }
    };

    // Track immediately when the page opens.
    void trackVisitor();

    // Send heartbeat every 30 seconds.
    const interval = window.setInterval(() => {
      void trackVisitor();
    }, 30_000);

    return () => {
      isActive = false;
      window.clearInterval(interval);

      // Cancel an unfinished request when the page changes.
      controller?.abort();
    };
  }, [pathname]);

  return null;
}
