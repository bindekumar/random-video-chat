
"use client";

import { useState } from "react";
import {
  Activity,
  Users,
  Video,
  MessageSquare,
  Clock,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  Wifi,
  UserRound,
  Monitor,
  Radio,
  UserCheck,
  UserPlus,
} from "lucide-react";

import AdminSidebar from "./AdminSidebar";
import { useAdminActivityViewModel } from "../viewmodels/admin-activity.viewmodel";

function formatDateTime(date?: string) {
  if (!date) return "Not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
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
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-500">
            {title}
          </p>
          <p className={`mt-2 text-3xl font-extrabold ${color}`}>
            {value.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {description}
          </p>
        </div>

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-50">
          <Icon className={`h-6 w-6 ${color}`} />
        </div>
      </div>
    </div>
  );
}

export default function AdminActivity() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const {
    stats,
    registeredUsers,
    waitingUsers,
    loading,
    refreshing,
    error,
    handleRefresh,
  } = useAdminActivityViewModel();

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <AdminSidebar onCollapsedChange={setSidebarCollapsed} />

      <div
        className={`min-h-screen transition-[padding] duration-300 ${
          sidebarCollapsed ? "lg:pl-20" : "lg:pl-72"
        }`}
      >
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-xl">
          <div className="flex min-h-20 flex-wrap items-center justify-between gap-3 py-4 pl-16 pr-4 sm:px-6 lg:px-8">
            <div>
              <p className="text-sm font-extrabold text-slate-800">
                Live Activity
              </p>
              <p className="text-xs text-slate-400">
                Monitor active users and live chat sessions
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 sm:inline-flex">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                Auto refresh · 3 sec
              </span>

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

                <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Live Platform Activity
                </h1>

                <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">
                  Monitor connected members, anonymous visitors,
                  waiting queues and active random chat sessions
                  in real time.
                </p>

                <p className="mt-4 text-xs text-blue-100">
                  Last updated: {formatDateTime(stats.updatedAt)}
                </p>
              </div>

              <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md sm:min-w-44">
                <Wifi className="h-6 w-6 text-blue-100" />
                <p className="mt-3 text-3xl font-extrabold">
                  {stats.totalMembers.toLocaleString("en-IN")}
                </p>
                <p className="mt-1 text-xs font-medium text-blue-100">
                  Connected Sockets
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
                  Unable to load live activity
                </p>
                <p className="mt-1">{error}</p>
              </div>
            </div>
          )}

          <section className="mb-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              title="Connected Members"
              value={stats.totalMembers}
              description="All connected Socket.IO clients"
              icon={Users}
              color="text-blue-600"
            />

            <StatCard
              title="Active Chat Sessions"
              value={stats.activeSessions}
              description="Currently matched pairs"
              icon={Video}
              color="text-emerald-600"
            />

            <StatCard
              title="Active Participants"
              value={stats.activeMembers}
              description="Members inside active chats"
              icon={Activity}
              color="text-indigo-600"
            />

            <StatCard
              title="Online Registered Users"
              value={stats.onlineRegisteredUsers}
              description="Identified registered users"
              icon={UserCheck}
              color="text-violet-600"
            />

            <StatCard
              title="Waiting in Queue"
              value={stats.inQueue}
              description="Total users waiting for a match"
              icon={Clock}
              color="text-amber-600"
            />

            <StatCard
              title="Waiting Guests"
              value={stats.waitingGuests}
              description="Anonymous users in queue"
              icon={UserPlus}
              color="text-cyan-600"
            />
          </section>

          <section className="mb-7 grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Video className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    Video Queue
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-900">
                    {stats.videoQueue}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    Text Queue
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-900">
                    {stats.textQueue}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="mb-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5 sm:px-6">
              <div className="flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-blue-600" />
                <h2 className="font-extrabold text-slate-900">
                  Online Registered Users
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Users currently identified as online through Socket.IO.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-slate-50">
                  <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">User ID</th>
                    <th className="px-6 py-4">Socket ID</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-10 text-center text-sm text-slate-400">
                        Loading registered users...
                      </td>
                    </tr>
                  ) : registeredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center">
                        <Users className="mx-auto h-9 w-9 text-slate-300" />
                        <p className="mt-2 text-sm font-bold text-slate-700">
                          No registered users online
                        </p>
                      </td>
                    </tr>
                  ) : (
                    registeredUsers.map((user) => (
                      <tr key={user.socketId} className="hover:bg-slate-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                              <UserRound className="h-4 w-4" />
                            </div>
                            <span className="text-sm font-bold text-slate-800">
                              {user.username}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 font-mono text-xs text-slate-500">
                          {user.userId}
                        </td>

                        <td className="px-6 py-4 font-mono text-xs text-slate-500">
                          {user.socketId}
                        </td>

                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Online
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5 sm:px-6">
              <div className="flex items-center gap-2">
                <Radio className="h-5 w-5 text-amber-600" />
                <h2 className="font-extrabold text-slate-900">
                  Matching Waiting Queue
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Guests and registered users currently waiting for a match.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left">
                <thead className="bg-slate-50">
                  <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">User Type</th>
                    <th className="px-6 py-4">Chat Mode</th>
                    <th className="px-6 py-4">Socket ID</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-sm text-slate-400">
                        Loading waiting queue...
                      </td>
                    </tr>
                  ) : waitingUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center">
                        <Clock className="mx-auto h-9 w-9 text-slate-300" />
                        <p className="mt-2 text-sm font-bold text-slate-700">
                          No users waiting in queue
                        </p>
                      </td>
                    </tr>
                  ) : (
                    waitingUsers.map((user) => (
                      <tr key={user.socketId} className="hover:bg-slate-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                              <UserRound className="h-4 w-4" />
                            </div>
                            <span className="text-sm font-bold text-slate-800">
                              {user.username}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                            user.userType === "Guest"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-blue-50 text-blue-700"
                          }`}>
                            {user.userType}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-600">
                            {user.chatMode === "video" ? (
                              <Video className="h-4 w-4 text-blue-600" />
                            ) : (
                              <MessageSquare className="h-4 w-4 text-violet-600" />
                            )}
                            {user.chatMode.toUpperCase()}
                          </span>
                        </td>

                        <td className="px-6 py-4 font-mono text-xs text-slate-500">
                          {user.socketId}
                        </td>

                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-100 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                            <Clock className="h-3.5 w-3.5" />
                            Waiting
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 sm:flex-row">
            <p>© {new Date().getFullYear()} VChatz Admin Panel</p>
            <p>Live Platform Monitoring</p>
          </footer>
        </div>
      </div>
    </main>
  );
}
