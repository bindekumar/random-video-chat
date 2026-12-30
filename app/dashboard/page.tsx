"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { getCurrentUser } from "@/lib/auth";
import { VideoCallExperience } from "@/features/video-call/components/VideoCallPage";

export default function DashboardPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let mounted = true;

    const verifyAccount = async () => {
      const currentUser = getCurrentUser();

      // Dashboard sirf logged-in users ke liye hai.
      if (!currentUser.token || currentUser.isGuest) {
        router.replace("/login");
        return;
      }

      try {
        const response = await fetch("/api/auth/me", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${currentUser.token}`,
          },
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          router.replace("/login");
          return;
        }

        if (mounted) {
          setAuthorized(true);
        }
      } catch (error) {
        console.error("Dashboard authentication error:", error);
        router.replace("/login");
      }
    };

    void verifyAccount();

    return () => {
      mounted = false;
    };
  }, [router]);

  if (!authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-500" />

          <p className="mt-3 text-sm font-semibold">
            Loading VChatz Video Calling...
          </p>
        </div>
      </div>
    );
  }

  // Logged-in user ka Dashboard hi Video Calling page hai.
  return <VideoCallExperience initialRoomId="" />;
}