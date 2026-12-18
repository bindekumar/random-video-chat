"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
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

interface LiveStats {
  activeMembers: number;
  inQueue: number;
  totalMembers: number;
  updatedAt: string;
}

export default function AdminDashboardPage() {
  const router = useRouter();

  const [stats, setStats] = useState<LiveStats>({
    activeMembers: 0,
    inQueue: 0,
    totalMembers: 0,
    updatedAt: "",
  });
  const [adminName, setAdminName] = useState("admin");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);

      try {
        const token =
          typeof window !== "undefined" ? localStorage.getItem("token") : null;

        const headers: Record<string, string> = {};
        if (token) {
          headers["Authorization"] = `Bearer ${token}`;
        }

        const res = await fetch("/api/admin/stats", {
          headers,
          cache: "no-store",
        });

        const data = await res.json();

        if (res.status === 401 || res.status === 403) {
          if (typeof window !== "undefined") {
            localStorage.removeItem("token");
          }
          router.replace("/admin/login");
          return;
        }

        if (!res.ok || !data.success) {
          setError(data.message || "Failed to load live statistics.");
          setLoading(false);
          setRefreshing(false);
          return;
        }

        setError(null);
        setStats(data.stats);
        if (data.admin?.username) {
          setAdminName(data.admin.username);
        }
        setLoading(false);
        setRefreshing(false);
      } catch {
        setError("Network error while fetching live stats.");
        setLoading(false);
        setRefreshing(false);
      }
    },
    [router]
  );

  useEffect(() => {
    fetchStats(false);
  }, [fetchStats]);

  useEffect(() => {
    if (!autoRefresh) return;
    const timer = setInterval(() => {
      fetchStats(false);
    }, 3000);
    return () => clearInterval(timer);
  }, [autoRefresh, fetchStats]);

  function handleLogout() {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
    }
    router.replace("/admin/login");
  }

  const idleMembers = Math.max(
    0,
    stats.totalMembers - stats.activeMembers - stats.inQueue
  );

  const statCards = [
    {
      label: "Active (In Call)",
      sublabel: "Matched pairs currently connected",
      value: stats.activeMembers,
      icon: Video,
      badgeClass: "bg-emerald-50 text-emerald-600 border-emerald-100",
      valueClass: "text-emerald-600",
      ringClass: "hover:border-emerald-200",
    },
    {
      label: "In Queue",
      sublabel: "Waiting for a random match",
      value: stats.inQueue,
      icon: Clock,
      badgeClass: "bg-amber-50 text-amber-600 border-amber-100",
      valueClass: "text-amber-600",
      ringClass: "hover:border-amber-200",
    },
    {
      label: "Total Members",
      sublabel: "All live sockets (including guests)",
      value: stats.totalMembers,
      icon: Users,
      badgeClass: "bg-blue-50 text-[#1455e8] border-blue-100",
      valueClass: "text-[#1455e8]",
      ringClass: "hover:border-blue-200",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/logo-header.png"
                alt="VChatz"
                width={140}
                height={44}
                priority
                className="h-auto w-[112px]"
              />
            </Link>
            <span className="hidden h-5 w-px bg-slate-200 sm:inline-block" />
            <div className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 sm:inline-flex">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              Live Telemetry
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setAutoRefresh((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                autoRefresh
                  ? "border-blue-200 bg-blue-50 text-[#1455e8] hover:bg-blue-100/70"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {autoRefresh ? (
                <>
                  <PauseCircle className="h-3.5 w-3.5" />
                  <span>Auto: 3s</span>
                </>
              ) : (
                <>
                  <PlayCircle className="h-3.5 w-3.5" />
                  <span>Paused</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => fetchStats(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-2xs transition hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-2xs transition hover:bg-slate-50"
            >
              <span>Open App</span>
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-rose-700"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Welcome & Admin Pill */}
        <div className="mb-7 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:p-6">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1455e8]">
              <ShieldCheck className="h-4 w-4" />
              <span>Control Center</span>
            </div>
            <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              Real-Time Video Chat Overview
            </h1>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Signed in as{" "}
              <span className="font-bold text-slate-800">{adminName}</span>{" "}
              (role: <span className="font-semibold text-[#1455e8]">admin</span>)
            </p>
          </div>

          <div className="flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-600 sm:self-center">
            <Activity className="h-4 w-4 text-emerald-600" />
            <span>
              Last sync:{" "}
              <strong className="font-bold text-slate-800">
                {stats.updatedAt
                  ? new Date(stats.updatedAt).toLocaleTimeString()
                  : "—"}
              </strong>
            </span>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Primary Stats Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className={`group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs transition-all hover:shadow-md ${card.ringClass}`}
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    {card.label}
                  </span>
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border ${card.badgeClass}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>

                <div className={`text-4xl font-black tracking-tight ${card.valueClass}`}>
                  {loading ? (
                    <span className="inline-block h-10 w-16 animate-pulse rounded-lg bg-slate-100" />
                  ) : (
                    card.value
                  )}
                </div>

                <p className="mt-2 text-xs font-medium text-slate-400">
                  {card.sublabel}
                </p>
              </div>
            );
          })}
        </div>

        {/* Breakdown Strip */}
        <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <span className="text-slate-400">Idle / Connected: </span>
                <span className="font-bold text-slate-800">{idleMembers}</span>
              </div>
              <div>
                <span className="text-slate-400">In Call: </span>
                <span className="font-bold text-emerald-600">
                  {stats.activeMembers}
                </span>
              </div>
              <div>
                <span className="text-slate-400">Waiting in Queue: </span>
                <span className="font-bold text-amber-600">{stats.inQueue}</span>
              </div>
            </div>

            <span className="text-slate-400">
              Polling every 3 seconds when active
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}