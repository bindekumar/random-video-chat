
"use client";

import { useCallback, useEffect, useState } from "react";

import { adminActivityService } from "../services/admin-activity.service";

import type {
  AdminActivityStats,
  AdminActivityUser,
  AdminWaitingUser,
} from "../types/admin-activity.types";

const initialStats: AdminActivityStats = {
  activeMembers: 0,
  activeSessions: 0,
  inQueue: 0,
  totalMembers: 0,
  onlineRegisteredUsers: 0,
  waitingGuests: 0,
  waitingRegisteredUsers: 0,
  videoQueue: 0,
  textQueue: 0,
  updatedAt: "",
};

export function useAdminActivityViewModel() {
  const [stats, setStats] =
    useState<AdminActivityStats>(initialStats);

  const [registeredUsers, setRegisteredUsers] =
    useState<AdminActivityUser[]>([]);

  const [waitingUsers, setWaitingUsers] =
    useState<AdminWaitingUser[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchActivity = useCallback(async (silent = false) => {
    try {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await adminActivityService.getActivity();

      setStats(response.stats);
      setRegisteredUsers(response.registeredUsers);
      setWaitingUsers(response.waitingUsers);

      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to fetch live activity."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchActivity();

    const interval = window.setInterval(() => {
      void fetchActivity(true);
    }, 3000);

    return () => {
      window.clearInterval(interval);
    };
  }, [fetchActivity]);

  const handleRefresh = () => {
    void fetchActivity(true);
  };

  return {
    stats,
    registeredUsers,
    waitingUsers,
    loading,
    refreshing,
    error,
    fetchActivity,
    handleRefresh,
  };
}
