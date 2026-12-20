
"use client";

import { useCallback, useEffect, useState } from "react";

import { adminUsersService } from "../services/admin-users.service";
import type {
  AdminUser,
  AdminUsersPagination,
} from "../types/admin-users.types";

export function useAdminUsersViewModel() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [pagination, setPagination] =
    useState<AdminUsersPagination>({
      page: 1,
      limit: 10,
      totalUsers: 0,
      totalPages: 0,
      hasNextPage: false,
      hasPreviousPage: false,
    });

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchUsers = useCallback(
    async (page = 1, currentSearch = search, silent = false) => {
      try {
        if (silent) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await adminUsersService.getUsers({
          search: currentSearch,
          page,
          limit: pagination.limit,
        });

        setUsers(response.users);
        setPagination(response.pagination);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to fetch users."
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
      void fetchUsers(1, search);
    }, 350);

    return () => clearTimeout(timer);
  }, [search, fetchUsers]);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > pagination.totalPages) return;
    void fetchUsers(page, search);
  };

  const handleRefresh = () => {
    void fetchUsers(pagination.page, search, true);
  };

  return {
    users,
    pagination,
    search,
    setSearch,
    loading,
    refreshing,
    error,
    fetchUsers,
    handlePageChange,
    handleRefresh,
  };
}
