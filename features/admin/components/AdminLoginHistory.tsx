
"use client";

import { useState } from "react";
import {
  Activity,
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Filter,
  History,
  Mail,
  Monitor,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  UserRound,
  Users,
  XCircle,
} from "lucide-react";

import AdminSidebar from "@/features/admin/components/AdminSidebar";
import { useAdminLoginHistoryViewModel } from "@/features/admin/viewmodels/admin-login-history.viewmodel";

function formatDateTime(value: string) {
  if (!value) return "Unknown";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Unknown";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
}: {
  title: string;
  value: number;
  description: string;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500">
            {title}
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {value.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {description}
          </p>
        </div>

        <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 ${color}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginHistory() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const {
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
  } = useAdminLoginHistoryViewModel();

  const successfulCount = records.filter(
    (record) => record.status === "success"
  ).length;

  const failedCount = records.filter(
    (record) => record.status === "failed"
  ).length;

  return (
    <main className="min-h-screen bg-slate-50">
      <AdminSidebar onCollapsedChange={setSidebarCollapsed} />

      <div
        className={`min-h-screen transition-all duration-300 ${
          sidebarCollapsed ? "lg:ml-20" : "lg:ml-72"
        }`}
      >
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex min-h-20 items-center justify-between gap-4 px-5 py-4 sm:px-8">
            <div className="pl-12 lg:pl-0">
              <h1 className="text-lg font-extrabold text-slate-900 sm:text-xl">
                Login History
              </h1>
              <p className="mt-1 text-xs text-slate-500">
                Monitor registered user and admin login attempts.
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
          <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-blue-600 to-cyan-600 p-6 text-white shadow-xl shadow-blue-900/10 sm:p-8">
            <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

            <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold">
                  <ShieldCheck className="h-4 w-4" />
                  Administration
                </div>

                <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Security & Login Monitoring
                </h2>

                <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">
                  Track successful and failed login attempts,
                  user roles, IP addresses and browser information.
                </p>
              </div>

              <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md sm:min-w-44">
                <History className="h-6 w-6 text-blue-100" />
                <p className="mt-3 text-3xl font-extrabold">
                  {pagination.total.toLocaleString("en-IN")}
                </p>
                <p className="mt-1 text-xs font-medium text-blue-100">
                  Total Login Attempts
                </p>
              </div>
            </div>
          </section>

          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-bold">
                  Unable to load login history
                </p>
                <p className="mt-1">{error}</p>
              </div>
            </div>
          )}

          <section className="mb-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              title="Total Attempts"
              value={pagination.total}
              description="All matching records"
              icon={Users}
              color="text-blue-600"
            />

            <StatCard
              title="Successful Logins"
              value={successfulCount}
              description="On this page"
              icon={CheckCircle2}
              color="text-emerald-600"
            />

            <StatCard
              title="Failed Logins"
              value={failedCount}
              description="On this page"
              icon={XCircle}
              color="text-rose-600"
            />
          </section>

          <section className="mb-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5 sm:px-6">
              <div className="flex items-center gap-2">
                <Filter className="h-5 w-5 text-blue-600" />
                <h2 className="font-extrabold text-slate-900">
                  Search & Filters
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Find login records using email, role, status and date.
              </p>
            </div>

            <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-2 block text-xs font-bold text-slate-600">
                  Search Email
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={filters.search}
                    onChange={(e) =>
                      updateFilter("search", e.target.value)
                    }
                    placeholder="Enter email address..."
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-slate-600">
                  Login Status
                </label>
                <select
                  value={filters.status}
                  onChange={(e) =>
                    updateFilter("status", e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
                >
                  <option value="">All Statuses</option>
                  <option value="success">Successful</option>
                  <option value="failed">Failed</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-slate-600">
                  User Role
                </label>
                <select
                  value={filters.role}
                  onChange={(e) =>
                    updateFilter("role", e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-blue-500"
                >
                  <option value="">All Roles</option>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                  <option value="unknown">Unknown</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-slate-600">
                  From Date
                </label>
                <div className="relative">
                  <CalendarDays className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="date"
                    value={filters.from}
                    onChange={(e) =>
                      updateFilter("from", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-700 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-slate-600">
                  To Date
                </label>
                <div className="relative">
                  <CalendarDays className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="date"
                    value={filters.to}
                    onChange={(e) =>
                      updateFilter("to", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm text-slate-700 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset Filters
                </button>
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-2 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:px-6">
              <div className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-blue-600" />
                <h2 className="font-extrabold text-slate-900">
                  Login Records
                </h2>
              </div>

              <p className="text-xs text-slate-500">
                Showing {records.length} of {pagination.total} records
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-slate-50">
                  <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-4">User</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">IP Address</th>
                    <th className="px-5 py-4">Browser / Device</th>
                    <th className="px-5 py-4">Login Time</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-sm text-slate-400">
                        Loading login history...
                      </td>
                    </tr>
                  ) : records.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-14 text-center">
                        <History className="mx-auto h-10 w-10 text-slate-300" />
                        <p className="mt-3 text-sm font-bold text-slate-700">
                          No login records found
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Try changing your search filters.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    records.map((record) => (
                      <tr
                        key={record._id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                              <UserRound className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-800">
                                {record.userId?.username || "Unknown User"}
                              </p>
                              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                                <Mail className="h-3 w-3" />
                                {record.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                            record.role === "admin"
                              ? "bg-violet-50 text-violet-700"
                              : record.role === "user"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-slate-100 text-slate-600"
                          }`}>
                            {record.role.toUpperCase()}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          {record.status === "success" ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Success
                            </span>
                          ) : (
                            <div>
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-100 bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700">
                                <XCircle className="h-3.5 w-3.5" />
                                Failed
                              </span>
                              {record.failureReason && (
                                <p className="mt-1 max-w-40 text-[10px] text-rose-500">
                                  {record.failureReason}
                                </p>
                              )}
                            </div>
                          )}
                        </td>

                        <td className="px-5 py-4 font-mono text-xs text-slate-600">
                          <span className="inline-flex items-center gap-2">
                            <GlobeIcon />
                            {record.ipAddress || "Unknown"}
                          </span>
                        </td>

                        <td className="max-w-xs px-5 py-4">
                          <div className="flex items-start gap-2 text-xs text-slate-600">
                            <Monitor className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                            <span className="break-all">
                              {record.userAgent || "Unknown"}
                            </span>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
                            <Clock className="h-4 w-4 text-slate-400" />
                            {formatDateTime(record.createdAt)}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
              <p className="text-xs text-slate-500">
                Page {pagination.page} of {Math.max(pagination.totalPages, 1)}
                {" · "}
                {pagination.total} total records
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handlePageChange(pagination.page - 1)
                  }
                  disabled={
                    loading ||
                    pagination.page <= 1
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handlePageChange(pagination.page + 1)
                  }
                  disabled={
                    loading ||
                    pagination.page >= pagination.totalPages
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>

          <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 sm:flex-row">
            <p>© {new Date().getFullYear()} VChatz Admin Panel</p>
            <p>Login Security Monitoring</p>
          </footer>
        </div>
      </div>
    </main>
  );
}

function GlobeIcon() {
  return <span className="text-slate-400">◎</span>;
}
