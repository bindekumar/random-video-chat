
"use client";

import { useCallback, useEffect, useState } from "react";

import { adminLoginHistoryService } from "@/features/admin/services/admin-login-history.service";

import type {
  AdminLoginHistoryFilters,
  AdminLoginHistoryRecord,
  AdminLoginHistoryPagination,
} from "@/features/admin/types/login-history.types";

const initialFilters: AdminLoginHistoryFilters = {
  search: "",
  status: "",
  role: "",
  from: "",
  to: "",
};

const initialPagination: AdminLoginHistoryPagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
};

export function useAdminLoginHistoryViewModel() {
  const [records, setRecords] = useState<AdminLoginHistoryRecord[]>([]);
  const [filters, setFilters] =
    useState<AdminLoginHistoryFilters>(initialFilters);

  const [pagination, setPagination] =
    useState<AdminLoginHistoryPagination>(initialPagination);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchLoginHistory = useCallback(
    async (page = pagination.page, silent = false) => {
      try {
        if (silent) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response =
          await adminLoginHistoryService.getLoginHistory({
            filters,
            page,
            limit: pagination.limit,
          });

        setRecords(response.records);
        setPagination(response.pagination);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to fetch login history."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [filters, pagination.limit, pagination.page]
  );

  useEffect(() => {
    fetchLoginHistory(1);
  }, [filters, fetchLoginHistory]);

  const updateFilter = (
    key: keyof AdminLoginHistoryFilters,
    value: string
  ) => {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }));

    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  };

  const resetFilters = () => {
    setFilters(initialFilters);
    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  };

  const handleRefresh = () => {
    fetchLoginHistory(pagination.page, true);
  };

  const handlePageChange = (page: number) => {
    if (
      page < 1 ||
      page > pagination.totalPages ||
      page === pagination.page
    ) {
      return;
    }

    fetchLoginHistory(page);
  };

  return {
    records,
    filters,
    pagination,
    loading,
    refreshing,
    error,
    updateFilter,
    resetFilters,
    handleRefresh,
    handlePageChange,
  };
}
