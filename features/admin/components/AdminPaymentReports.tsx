
"use client";

import { useState } from "react";
import {
  FileSpreadsheet,
  RefreshCw,
  IndianRupee,
  CreditCard,
  CheckCircle,
  XCircle,
  Clock,
  RotateCcw,
} from "lucide-react";

import AdminSidebar from "@/features/admin/components/AdminSidebar";
import { useAdminPaymentReportsViewModel } from "@/features/admin/viewmodels/admin-payment-reports.viewmodel";

export default function AdminPaymentReports() {
  const {
    report,
    filters,
    loading,
    error,
    fetchReport,
    updateFilter,
    resetFilters,
  } = useAdminPaymentReportsViewModel();

  const [hasGenerated, setHasGenerated] = useState(false);

  const formatAmount = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount / 100);

  const handleGenerate = async () => {
    await fetchReport(filters);
    setHasGenerated(true);
  };

  const handleReset = () => {
    resetFilters();
    setHasGenerated(true);
  };

  const exportCSV = () => {
    const rows = [
      ["Payment Report", "Value"],
      ["Total Transactions", report.total],
      ["Successful Payments", report.success],
      ["Failed Payments", report.failed],
      ["Pending Payments", report.pending],
      ["Refunded Payments", report.refunded],
      ["Total Revenue", formatAmount(report.totalRevenueInPaise)],
      ["From Date", filters.from || "All"],
      ["To Date", filters.to || "All"],
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "payment-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const cards = [
    {
      title: "Total Revenue",
      value: formatAmount(report.totalRevenueInPaise),
      icon: IndianRupee,
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      title: "Total Transactions",
      value: report.total,
      icon: CreditCard,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      title: "Successful",
      value: report.success,
      icon: CheckCircle,
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      title: "Failed",
      value: report.failed,
      icon: XCircle,
      color: "text-red-600",
      bg: "bg-red-100",
    },
    {
      title: "Pending",
      value: report.pending,
      icon: Clock,
      color: "text-yellow-600",
      bg: "bg-yellow-100",
    },
    {
      title: "Refunded",
      value: report.refunded,
      icon: RotateCcw,
      color: "text-purple-600",
      bg: "bg-purple-100",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar />

      <main className="min-h-screen p-4 pt-20 lg:ml-72 lg:p-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Payment Reports
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Payment transactions and revenue summary
              </p>
            </div>

            <button
              onClick={exportCSV}
              disabled={!hasGenerated || loading}
              className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FileSpreadsheet size={18} />
              Export CSV
            </button>
          </div>

          <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-semibold text-gray-800">
              Filter Report by Date
            </h2>

            <div className="flex flex-wrap items-end gap-4">
              <div>
                <label className="mb-1 block text-sm text-gray-600">
                  From Date
                </label>
                <input
                  type="date"
                  value={filters.from}
                  max={filters.to || undefined}
                  onChange={(e) =>
                    updateFilter("from", e.target.value)
                  }
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm text-gray-600">
                  To Date
                </label>
                <input
                  type="date"
                  value={filters.to}
                  min={filters.from || undefined}
                  onChange={(e) =>
                    updateFilter("to", e.target.value)
                  }
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </div>

              <button
                onClick={handleGenerate}
                disabled={loading}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? "Generating..." : "Generate Report"}
              </button>

              <button
                onClick={handleReset}
                disabled={loading}
                className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw size={16} />
                Reset
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.title}
                  className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">
                        {card.title}
                      </p>
                      <h3 className="mt-2 text-2xl font-bold text-gray-900">
                        {card.value}
                      </h3>
                    </div>

                    <div className={`rounded-xl p-3 ${card.bg}`}>
                      <Icon className={card.color} size={23} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-2 text-lg font-semibold text-gray-900">
              Report Summary
            </h2>

            <p className="text-sm text-gray-600">
              {loading
                ? "Generating payment report..."
                : hasGenerated
                  ? "Report generated successfully."
                  : "Select a date range and click Generate Report to view payment statistics."}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
