
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  fetchAdminStats,
  AdminDashboardServiceError,
} from "../services/admin-dashboard.service";

import type {
  LiveStats,
} from "../types/admin-dashboard.types";

const INITIAL_STATS: LiveStats = {
  activeMembers: 0,
  inQueue: 0,
  totalMembers: 0,
  updatedAt: "",
};

export function useAdminDashboardViewModel() {
  const router = useRouter();

  const [stats, setStats] = useState<LiveStats>(INITIAL_STATS);
  const [adminName, setAdminName] = useState("admin");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(
    async (isManual = false) => {
      if (isManual) {
        setRefreshing(true);
      }

      try {
        const token = localStorage.getItem("token");
        const data = await fetchAdminStats(token);

        setStats(data.stats!);

        if (data.admin?.username) {
          setAdminName(data.admin.username);
        }

        setError(null);
      } catch (err) {
        if (
          err instanceof AdminDashboardServiceError &&
          (err.statusCode === 401 || err.statusCode === 403)
        ) {
          localStorage.removeItem("token");
          router.replace("/admin/login");
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load live statistics."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [router]
  );

  useEffect(() => {
    void fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    if (!autoRefresh) return;

    const timer = setInterval(() => {
      void fetchStats();
    }, 3000);

    return () => clearInterval(timer);
  }, [autoRefresh, fetchStats]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("token");
    router.replace("/admin/login");
  }, [router]);

  const idleMembers = Math.max(
    0,
    stats.totalMembers - stats.activeMembers - stats.inQueue
  );

  return {
    stats,
    adminName,
    loading,
    refreshing,
    autoRefresh,
    setAutoRefresh,
    error,
    idleMembers,
    fetchStats,
    handleLogout,
  };
}
