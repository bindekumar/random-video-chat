
"use client";

import { useState } from "react";

import {
  RefreshCw,
  LogOut,
  Users,
  Clock,
  Video,
  ShieldCheck,
  Activity,
  ExternalLink,
  PauseCircle,
  PlayCircle,
  AlertCircle,
} from "lucide-react";

import AdminSidebar from "./AdminSidebar";
import { useAdminDashboardViewModel } from "../viewmodels/admin-dashboard.viewmodel";

export default function AdminDashboard() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const {
    stats,
    adminName,
    loading,
    refreshing,
    autoRefresh,
    setAutoRefresh,
    error,
    idleMembers,
    fetchStats,
    handleLogout,
  } = useAdminDashboardViewModel();

  const lastSync = stats.updatedAt
    ? new Date(stats.updatedAt).toLocaleTimeString()
    : "—";

  const statCards = [
    {
      title: "Active Members",
      subtitle: "Matched pairs currently connected",
      value: stats.activeMembers,
      icon: Video,
      iconStyle: "bg-emerald-50 text-emerald-600",
      borderStyle: "border-emerald-100",
      valueStyle: "text-emerald-600",
    },
    {
      title: "In Queue",
      subtitle: "Waiting for a random match",
      value: stats.inQueue,
      icon: Clock,
      iconStyle: "bg-amber-50 text-amber-600",
      borderStyle: "border-amber-100",
      valueStyle: "text-amber-600",
    },
    {
      title: "Total Members",
      subtitle: "All live sockets including guests",
      value: stats.totalMembers,
      icon: Users,
      iconStyle: "bg-blue-50 text-blue-600",
      borderStyle: "border-blue-100",
      valueStyle: "text-blue-600",
    },
  ];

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
                Admin Dashboard
              </p>
              <p className="text-xs text-slate-400">
                System monitoring and control center
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                <span className="hidden sm:inline">Live Telemetry</span>
                <span className="sm:hidden">Live</span>
              </span>

              <button
                type="button"
                onClick={() => setAutoRefresh(!autoRefresh)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                {autoRefresh ? (
                  <>
                    <PauseCircle className="h-4 w-4" />
                    <span className="hidden sm:inline">Pause</span>
                  </>
                ) : (
                  <>
                    <PlayCircle className="h-4 w-4" />
                    <span className="hidden sm:inline">Resume</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => void fetchStats(true)}
                disabled={refreshing}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-4 w-4 ${
                    refreshing ? "animate-spin" : ""
                  }`}
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                <ExternalLink className="h-4 w-4" />
                <span className="hidden sm:inline">Open App</span>
              </a>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-100"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* WELCOME SECTION */}
          <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-6 text-white shadow-xl shadow-blue-900/10 sm:p-8">
            <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-28 right-1/3 h-64 w-64 rounded-full bg-indigo-300/20 blur-3xl" />

            <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-blue-50">
                  <ShieldCheck className="h-4 w-4" />
                  Control Center
                </div>

                <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Real-Time Video Chat Overview
                </h1>

                <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">
                  Monitor connected members, waiting queues and live platform
                  activity from your admin control panel.
                </p>
              </div>

              <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md md:min-w-52">
                <p className="text-xs font-medium text-blue-100">
                  Logged in as
                </p>

                <p className="mt-1 break-all text-lg font-bold">
                  {adminName}
                </p>

                <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-2.5 py-1 text-xs font-bold text-emerald-100">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Administrator
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/20 pt-4">
              <div className="flex items-center gap-2 text-xs text-blue-100">
                <Activity className="h-4 w-4" />
                <span>Platform monitoring active</span>
              </div>

              <p className="text-xs text-blue-100">
                Last sync:{" "}
                <span className="font-bold text-white">{lastSync}</span>
              </p>
            </div>
          </section>

          {/* ERROR MESSAGE */}
          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

              <div>
                <p className="font-bold">Unable to update dashboard</p>
                <p className="mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* SECTION TITLE */}
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                Live Analytics
              </p>

              <h2 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900">
                Platform Statistics
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Current real-time connection statistics.
              </p>
            </div>

            <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-500">
              Auto refresh: {autoRefresh ? "ON" : "OFF"}
            </span>
          </div>

          {/* LOADING SKELETON */}
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <div className="h-10 w-10 rounded-xl bg-slate-200" />
                  <div className="mt-5 h-4 w-32 rounded bg-slate-200" />
                  <div className="mt-3 h-9 w-20 rounded bg-slate-200" />
                  <div className="mt-3 h-3 w-48 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* STAT CARDS */}
              <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {statCards.map((card) => {
                  const Icon = card.icon;

                  return (
                    <div
                      key={card.title}
                      className={`rounded-2xl border ${card.borderStyle} bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-bold text-slate-700">
                            {card.title}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {card.subtitle}
                          </p>
                        </div>

                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.iconStyle}`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                      </div>

                      <div className="mt-6 flex items-end justify-between">
                        <p
                          className={`text-4xl font-extrabold tracking-tight ${card.valueStyle}`}
                        >
                          {card.value.toLocaleString()}
                        </p>

                        <span className="text-xs font-semibold text-slate-400">
                          Live
                        </span>
                      </div>
                    </div>
                  );
                })}
              </section>

              {/* BREAKDOWN */}
              <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-6 py-5">
                  <h3 className="font-extrabold text-slate-900">
                    Connection Breakdown
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Overview of current socket connections.
                  </p>
                </div>

                <div className="grid divide-y divide-slate-100 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-slate-500">
                      <Users className="h-4 w-4" />
                      <span className="text-sm font-semibold">
                        Idle / Connected
                      </span>
                    </div>

                    <p className="mt-3 text-3xl font-extrabold text-slate-800">
                      {idleMembers.toLocaleString()}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Connected but not matched or waiting
                    </p>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-2 text-emerald-600">
                      <Video className="h-4 w-4" />
                      <span className="text-sm font-semibold">In Call</span>
                    </div>

                    <p className="mt-3 text-3xl font-extrabold text-emerald-600">
                      {stats.activeMembers.toLocaleString()}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Members currently matched
                    </p>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-2 text-amber-600">
                      <Clock className="h-4 w-4" />
                      <span className="text-sm font-semibold">
                        Waiting in Queue
                      </span>
                    </div>

                    <p className="mt-3 text-3xl font-extrabold text-amber-600">
                      {stats.inQueue.toLocaleString()}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Members waiting for a match
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 bg-slate-50 px-6 py-4">
                  <p className="text-xs text-slate-500">
                    <Activity className="mr-1 inline h-3.5 w-3.5" />
                    Polling every 3 seconds when auto refresh is active.
                  </p>
                </div>
              </section>
            </>
          )}

          {/* FOOTER */}
          <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 sm:flex-row">
            <p>© {new Date().getFullYear()} VChatz Admin Panel</p>
            <p>Secure Administration Dashboard</p>
          </footer>
        </div>
      </div>
    </main>
  );
}
