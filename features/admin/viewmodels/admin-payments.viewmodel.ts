
"use client";

import { useCallback, useEffect, useState } from "react";

import { adminPaymentsListService } from "@/features/admin/services/admin-payments-list.service";

import type {
  AdminPaymentFilters,
  AdminPaymentRecord,
  AdminPaymentPagination,
} from "@/features/admin/types/admin-payments.types";

const initialFilters: AdminPaymentFilters = {
  search: "",
  status: "",
  gateway: "",
  from: "",
  to: "",
};

const initialPagination: AdminPaymentPagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
};

export function useAdminPaymentsViewModel() {
  const [records, setRecords] = useState<AdminPaymentRecord[]>([]);

  const [filters, setFilters] =
    useState<AdminPaymentFilters>(initialFilters);

  const [pagination, setPagination] =
    useState<AdminPaymentPagination>(initialPagination);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchPayments = useCallback(
    async (page: number, silent = false) => {
      try {
        if (silent) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response =
          await adminPaymentsListService.getPayments({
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
            : "Failed to fetch payments."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [filters, pagination.limit]
  );

  useEffect(() => {
    fetchPayments(1);
  }, [filters, fetchPayments]);

  const updateFilter = (
    key: keyof AdminPaymentFilters,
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
    fetchPayments(pagination.page, true);
  };

  const handlePageChange = (page: number) => {
    if (
      page < 1 ||
      page > pagination.totalPages ||
      page === pagination.page
    ) {
      return;
    }

    fetchPayments(page);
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
