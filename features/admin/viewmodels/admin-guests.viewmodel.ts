
"use client";

import { useCallback, useEffect, useState } from "react";

import { adminGuestsService } from "../services/admin-guests.service";
import type {
  AdminGuestVisitor,
  AdminGuestPagination,
  AdminGuestStats,
} from "../types/admin-guests.types";

export type GuestDateFilter =
  | "all"
  | "today"
  | "yesterday"
  | "last7"
  | "last30"
  | "custom";

export type GuestVisitorType = "all" | "new" | "active";

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getDateRange(
  filter: GuestDateFilter,
  customFrom: string,
  customTo: string
) {
  const today = new Date();
  const end = new Date(today);
  const start = new Date(today);

  switch (filter) {
    case "today":
      break;

    case "yesterday":
      start.setDate(start.getDate() - 1);
      end.setDate(end.getDate() - 1);
      break;

    case "last7":
      start.setDate(start.getDate() - 6);
      break;

    case "last30":
      start.setDate(start.getDate() - 29);
      break;

    case "custom":
      return {
        fromDate: customFrom,
        toDate: customTo,
      };

    default:
      return {
        fromDate: "",
        toDate: "",
      };
  }

  return {
    fromDate: formatDate(start),
    toDate: formatDate(end),
  };
}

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
  const [dateFilter, setDateFilter] =
    useState<GuestDateFilter>("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [visitorType, setVisitorType] =
    useState<GuestVisitorType>("all");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchGuests = useCallback(
    async (
      page = 1,
      currentSearch = search,
      silent = false
    ) => {
      try {
        if (silent) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const dateRange = getDateRange(
          dateFilter,
          fromDate,
          toDate
        );

        const response = await adminGuestsService.getGuests({
          search: currentSearch,
          page,
          limit: pagination.limit,
          fromDate: dateRange.fromDate,
          toDate: dateRange.toDate,
          visitorType,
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
    [
      search,
      pagination.limit,
      dateFilter,
      fromDate,
      toDate,
      visitorType,
    ]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchGuests(1, search);
    }, 350);

    return () => clearTimeout(timer);
  }, [search, dateFilter, fromDate, toDate, visitorType, fetchGuests]);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > pagination.totalPages) return;
    void fetchGuests(page, search);
  };

  const handleRefresh = () => {
    void fetchGuests(pagination.page, search, true);
  };

  const handleDateFilterChange = (value: GuestDateFilter) => {
    setDateFilter(value);
    if (value !== "custom") {
      setFromDate("");
      setToDate("");
    }
  };

  return {
    visitors,
    stats,
    pagination,
    search,
    setSearch,

    dateFilter,
    setDateFilter: handleDateFilterChange,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    visitorType,
    setVisitorType,

    loading,
    refreshing,
    error,
    fetchGuests,
    handlePageChange,
    handleRefresh,
  };
}
