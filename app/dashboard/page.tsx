"use client";

import { useState } from "react";
import {
  Sparkles,
  Loader2,
  LogOut,
  Crown,
  LayoutDashboard,
} from "lucide-react";

import { useUserDashboardViewModel } from "@/features/user/viewmodels/user-dashboard.viewmodel";

import UserSidebar from "@/features/user/components/UserSidebar";
import UserWelcome from "@/features/user/components/UserWelcome";
import UserDashboardCards from "@/features/user/components/UserDashboardCards";
import UserDashboardFooter from "@/features/user/components/UserDashboardFooter";

export default function DashboardPage() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const {
    user,
    loading,
    isLoggingOut,
    activeUsersCount,
    searchingMode,
    startSearching,
    cancelSearching,
    logout,
  } = useUserDashboardViewModel();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 font-sans">
        <div className="w-full max-w-xs rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg">
          <div className="relative mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50">
            <Sparkles className="h-8 w-8 animate-pulse text-blue-600" />
          </div>

          <h3 className="text-base font-bold text-slate-900">
            Setting up your dashboard
          </h3>

          <p className="mt-2 text-xs text-slate-500">
            Loading your profile & preferences...
          </p>

          <Loader2 className="mx-auto mt-5 h-5 w-5 animate-spin text-blue-600" />
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">
      <UserSidebar onCollapsedChange={setSidebarCollapsed} />

      <div
        className={`min-h-screen transition-all duration-300 ${
          sidebarCollapsed ? "lg:pl-20" : "lg:pl-72"
        }`}
      >
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xl">
          <div className="flex min-h-20 items-center justify-between gap-4 px-4 pl-16 sm:px-6 sm:pl-20 lg:px-8 lg:pl-8">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <LayoutDashboard className="hidden h-5 w-5 text-blue-600 sm:block" />
                <h1 className="truncate text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                  User Dashboard
                </h1>
              </div>
              <p className="mt-0.5 hidden text-xs text-slate-500 sm:block">
                Manage your profile and start connecting with people.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-4">
              <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 sm:flex">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                  {user.username?.charAt(0)?.toUpperCase() || "U"}
                </span>

                <div className="max-w-36">
                  <p className="truncate text-xs font-bold text-slate-800">
                    {user.username}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {user.isPremium ? "Premium Member" : "Free Member"}
                  </p>
                </div>
              </div>

              {user.isPremium ? (
                <span className="hidden items-center gap-1 rounded-full bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700 sm:flex">
                  <Crown className="h-3.5 w-3.5" />
                  Premium
                </span>
              ) : (
                <span className="hidden rounded-full bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600 sm:inline-flex">
                  Free Plan
                </span>
              )}

              <button
                type="button"
                onClick={logout}
                disabled={isLoggingOut}
                className="flex h-10 items-center justify-center gap-2 rounded-xl border border-red-100 bg-red-50 px-3 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoggingOut ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LogOut className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <UserWelcome
            username={user.username}
            activeUsersCount={activeUsersCount}
          />

          <UserDashboardCards
            user={user}
            searchingMode={searchingMode}
            onStartChat={startSearching}
            onCancelSearch={cancelSearching}
          />
        </main>

        <UserDashboardFooter />
      </div>
    </div>
  );
}
