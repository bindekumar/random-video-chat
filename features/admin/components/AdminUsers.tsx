
"use client";

import { useState } from "react";
import {
  Users,
  Search,
  RefreshCw,
  CalendarDays,
  Clock,
  Mail,
  UserRound,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  ShieldCheck,
  UserPlus,
} from "lucide-react";

import AdminSidebar from "./AdminSidebar";
import { useAdminUsersViewModel } from "../viewmodels/admin-users.viewmodel";

function formatDate(date?: string | null) {
  if (!date) return "Never";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(date?: string | null) {
  if (!date) return "Never";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminUsers() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const {
    users,
    pagination,
    search,
    setSearch,
    loading,
    refreshing,
    error,
    handlePageChange,
    handleRefresh,
  } = useAdminUsersViewModel();

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <AdminSidebar onCollapsedChange={setSidebarCollapsed} />

      <div
        className={`min-h-screen transition-[padding] duration-300 ${
          sidebarCollapsed ? "lg:pl-20" : "lg:pl-72"
        }`}
      >
        {/* HEADER */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-xl">
          <div className="flex min-h-20 flex-wrap items-center justify-between gap-3 py-4 pl-16 pr-4 sm:px-6 lg:px-8">
            <div>
              <p className="text-sm font-extrabold text-slate-800">
                User Management
              </p>
              <p className="text-xs text-slate-400">
                Manage and monitor registered platform users
              </p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing || loading}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${
                  refreshing ? "animate-spin" : ""
                }`}
              />
              Refresh
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* WELCOME */}
          <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-6 text-white shadow-xl shadow-blue-900/10 sm:p-8">
            <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

            <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold">
                  <ShieldCheck className="h-4 w-4" />
                  Administration
                </div>

                <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Registered Users
                </h1>

                <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">
                  View registered members, monitor account activity and
                  manage your VChatz community.
                </p>
              </div>

              <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md sm:min-w-44">
                <Users className="h-6 w-6 text-blue-100" />
                <p className="mt-3 text-3xl font-extrabold">
                  {pagination.totalUsers.toLocaleString("en-IN")}
                </p>
                <p className="mt-1 text-xs font-medium text-blue-100">
                  Total Registered Users
                </p>
              </div>
            </div>
          </section>

          {/* ERROR */}
          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-bold">Unable to load users</p>
                <p className="mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* SUMMARY CARDS */}
          <section className="mb-7 grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    Total Members
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-blue-600">
                    {pagination.totalUsers.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Users className="h-6 w-6" />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    Current Page
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-emerald-600">
                    {pagination.page}
                    <span className="ml-1 text-base text-slate-400">
                      / {pagination.totalPages}
                    </span>
                  </p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <UserPlus className="h-6 w-6" />
                </div>
              </div>
            </div>
          </section>

          {/* TABLE */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:px-6">
              <div>
                <h2 className="font-extrabold text-slate-900">
                  All Registered Users
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Search and view member information.
                </p>
              </div>

              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search username or email..."
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50">
                  <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Email Address</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Registered</th>
                    <th className="px-6 py-4">Last Active</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    Array.from({ length: 5 }).map((_, index) => (
                      <tr key={index}>
                        {Array.from({ length: 5 }).map((__, cell) => (
                          <td key={cell} className="px-6 py-5">
                            <div className="h-4 animate-pulse rounded-lg bg-slate-100" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : users.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-16 text-center">
                        <Users className="mx-auto h-10 w-10 text-slate-300" />
                        <p className="mt-3 font-bold text-slate-700">
                          No users found
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Try another username or email.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    users.map((user) => (
                      <tr
                        key={user._id}
                        className="transition hover:bg-slate-50/80"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-extrabold uppercase text-blue-600">
                              {user.username.charAt(0)}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-800">
                                {user.username}
                              </p>
                              <p className="mt-0.5 text-[11px] text-slate-400">
                                ID: {user._id.slice(-8)}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Mail className="h-4 w-4 text-slate-400" />
                            {user.email}
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                            <UserRound className="h-3.5 w-3.5" />
                            {user.role}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                            <CalendarDays className="h-4 w-4 text-slate-400" />
                            {formatDate(user.createdAt)}
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2 text-xs text-slate-600">
                            <Clock className="h-4 w-4 text-slate-400" />
                            {formatDateTime(user.lastSeen)}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}
            <div className="flex flex-col justify-between gap-4 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
              <p className="text-xs font-medium text-slate-500">
                Showing{" "}
                <span className="font-bold text-slate-800">
                  {users.length === 0
                    ? 0
                    : (pagination.page - 1) * pagination.limit + 1}
                  {" - "}
                  {(pagination.page - 1) * pagination.limit + users.length}
                </span>{" "}
                of{" "}
                <span className="font-bold text-slate-800">
                  {pagination.totalUsers}
                </span>{" "}
                users
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={!pagination.hasPreviousPage || loading}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>

                <span className="px-2 text-xs font-bold text-slate-600">
                  {pagination.page} / {pagination.totalPages || 1}
                </span>

                <button
                  type="button"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={!pagination.hasNextPage || loading}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>

          {/* FOOTER */}
          <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 sm:flex-row">
            <p>© {new Date().getFullYear()} VChatz Admin Panel</p>
            <p>Secure User Management</p>
          </footer>
        </div>
      </div>
    </main>
  );
}
