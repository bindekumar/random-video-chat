
"use client";

import { useMemo } from "react";
import {
  CreditCard,
  IndianRupee,
  CheckCircle2,
  Clock,
  XCircle,
  RefreshCw,
  Search,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Calendar,
  User,
} from "lucide-react";

import AdminSidebar from "@/features/admin/components/AdminSidebar";
import { useAdminPaymentsViewModel } from "@/features/admin/viewmodels/admin-payments.viewmodel";

function formatAmount(amountInPaise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amountInPaise / 100);
}

function formatDate(date: string | null) {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    success: "bg-green-100 text-green-700",
    pending: "bg-yellow-100 text-yellow-700",
    failed: "bg-red-100 text-red-700",
    refunded: "bg-purple-100 text-purple-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        styles[status] || "bg-gray-100 text-gray-600"
      }`}
    >
      {status}
    </span>
  );
}

export default function AdminPayments() {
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
  } = useAdminPaymentsViewModel();

  const stats = useMemo(() => {
    return {
      total: pagination.total,
      success: records.filter((item) => item.status === "success").length,
      pending: records.filter((item) => item.status === "pending").length,
      failed: records.filter((item) => item.status === "failed").length,
      revenue: records
        .filter((item) => item.status === "success")
        .reduce((sum, item) => sum + item.amountInPaise, 0),
    };
  }, [records, pagination.total]);

  const statCards = [
    {
      title: "Total Payments",
      value: stats.total.toLocaleString("en-IN"),
      icon: CreditCard,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Revenue on This Page",
      value: formatAmount(stats.revenue),
      icon: IndianRupee,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Successful",
      value: stats.success,
      icon: CheckCircle2,
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      title: "Pending",
      value: stats.pending,
      icon: Clock,
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      title: "Failed",
      value: stats.failed,
      icon: XCircle,
      color: "bg-red-100 text-red-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar />

      <main className="min-h-screen p-4 pt-20 transition-all duration-300 lg:ml-72 lg:p-8 lg:pt-8">
        <div className="mx-auto max-w-7xl space-y-6">

          {/* Header */}
          <div className="rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-600 p-6 text-white shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-blue-100">
                  ADMINISTRATION
                </p>
                <h1 className="mt-1 text-3xl font-bold">
                  Payments Management
                </h1>
                <p className="mt-2 text-sm text-blue-100">
                  Monitor transactions, revenue and payment activity.
                </p>
              </div>

              <button
                onClick={handleRefresh}
                disabled={refreshing || loading}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 shadow hover:bg-blue-50 disabled:opacity-60"
              >
                <RefreshCw
                  size={17}
                  className={refreshing ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {statCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">
                        {card.title}
                      </p>
                      <h2 className="mt-2 text-xl font-bold text-gray-900">
                        {card.value}
                      </h2>
                    </div>

                    <div className={`rounded-xl p-3 ${card.color}`}>
                      <Icon size={22} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Filters */}
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Payment Records
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Search and filter payment transactions.
                </p>
              </div>

              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                <RotateCcw size={15} />
                Reset Filters
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-3 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="Search user / transaction"
                  value={filters.search}
                  onChange={(e) =>
                    updateFilter("search", e.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-3 text-sm text-gray-900 outline-none focus:border-blue-500"
                />
              </div>

              <select
                value={filters.status}
                onChange={(e) =>
                  updateFilter("status", e.target.value)
                }
                className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500"
              >
                <option value="">All Status</option>
                <option value="success">Success</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>

              <select
                value={filters.gateway}
                onChange={(e) =>
                  updateFilter("gateway", e.target.value)
                }
                className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500"
              >
                <option value="">All Gateways</option>
                <option value="razorpay">Razorpay</option>
                <option value="stripe">Stripe</option>
                <option value="manual">Manual</option>
              </select>

              <input
                type="date"
                value={filters.from}
                onChange={(e) =>
                  updateFilter("from", e.target.value)
                }
                className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500"
                aria-label="From date"
              />

              <input
                type="date"
                value={filters.to}
                onChange={(e) =>
                  updateFilter("to", e.target.value)
                }
                className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500"
                aria-label="To date"
              />
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Table */}
          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] text-left">
                <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-5 py-4">User</th>
                    <th className="px-5 py-4">Plan</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Gateway</th>
                    <th className="px-5 py-4">Transaction ID</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Payment Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-5 py-12 text-center text-gray-500"
                      >
                        Loading payments...
                      </td>
                    </tr>
                  ) : records.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-5 py-12 text-center"
                      >
                        <CreditCard
                          size={38}
                          className="mx-auto mb-3 text-gray-300"
                        />
                        <p className="font-semibold text-gray-700">
                          No payments found
                        </p>
                        <p className="mt-1 text-sm text-gray-400">
                          Payment records will appear here.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    records.map((payment) => (
                      <tr
                        key={payment._id}
                        className="transition hover:bg-gray-50"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <div className="rounded-full bg-blue-50 p-2 text-blue-600">
                              <User size={16} />
                            </div>
                            <div>
                              <p className="font-semibold text-gray-800">
                                {payment.userId?.username || "Unknown User"}
                              </p>
                              <p className="text-xs text-gray-500">
                                {payment.userId?.email || "—"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-medium text-gray-800">
                            {payment.planId?.name || "Unknown Plan"}
                          </p>
                          <p className="text-xs capitalize text-gray-500">
                            {payment.planId?.billingCycle || "—"}
                          </p>
                        </td>

                        <td className="px-5 py-4 font-semibold text-gray-900">
                          {formatAmount(payment.amountInPaise)}
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-medium capitalize text-gray-700">
                            {payment.gateway}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <p className="max-w-[170px] truncate text-xs text-gray-600">
                            {payment.gatewayPaymentId ||
                              payment.paymentReference ||
                              payment.gatewayOrderId ||
                              "—"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <div>
                            <StatusBadge status={payment.status} />
                            {payment.failureReason && (
                              <p className="mt-1 max-w-[150px] truncate text-xs text-red-500">
                                {payment.failureReason}
                              </p>
                            )}
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <Calendar
                              size={15}
                              className="text-gray-400"
                            />
                            {formatDate(
                              payment.paidAt || payment.createdAt
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-4">
              <p className="text-sm text-gray-500">
                Total {pagination.total} payments
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    handlePageChange(pagination.page - 1)
                  }
                  disabled={
                    pagination.page <= 1 || loading
                  }
                  className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="px-2 text-sm font-medium text-gray-700">
                  Page {pagination.page} of{" "}
                  {Math.max(1, pagination.totalPages)}
                </span>

                <button
                  onClick={() =>
                    handlePageChange(pagination.page + 1)
                  }
                  disabled={
                    pagination.page >= pagination.totalPages ||
                    loading
                  }
                  className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
