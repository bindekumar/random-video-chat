"use client";

import { useCallback, useEffect, useState } from "react";

import { adminGuestsService } from "../services/admin-guests.service";
import type {
  AdminGuestVisitor,
  AdminGuestPagination,
  AdminGuestStats,
} from "../types/admin-guests.types";

export function useAdminGuestsViewModel() {
  const [visitors, setVisitors] = useState<AdminGuestVisitor[]>([]);

  const [stats, setStats] = useState<AdminGuestStats>({
    totalVisitors: 0,
    onlineVisitors: 0,
    offlineVisitors: 0,
  });

  const [pagination, setPagination] =
    useState<AdminGuestPagination>({
      page: 1,
      limit: 10,
      totalVisitors: 0,
      totalPages: 0,
      hasNextPage: false,
      hasPreviousPage: false,
    });

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchGuests = useCallback(
    async (page = 1, currentSearch = search, silent = false) => {
      try {
        if (silent) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await adminGuestsService.getGuests({
          search: currentSearch,
          page,
          limit: pagination.limit,
        });

        setVisitors(response.visitors);
        setStats(response.stats);
        setPagination(response.pagination);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to fetch guest visitors."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, pagination.limit]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchGuests(1, search);
    }, 350);

    return () => clearTimeout(timer);
  }, [search, fetchGuests]);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > pagination.totalPages) return;
    void fetchGuests(page, search);
  };

  const handleRefresh = () => {
    void fetchGuests(pagination.page, search, true);
  };

  return {
    visitors,
    stats,
    pagination,
    search,
    setSearch,
    loading,
    refreshing,
    error,
    fetchGuests,
    handlePageChange,
    handleRefresh,
  };
}