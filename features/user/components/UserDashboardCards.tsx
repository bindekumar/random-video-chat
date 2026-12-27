"use client";

import { useRouter } from "next/navigation";

import {
  Video,
  MessageSquare,
  User as UserIcon,
  ArrowRight,
  Loader2,
  XCircle,
  Zap,
  Crown,
  UserCog,
  BadgeCheck,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

import type {
  ChatMode,
  DashboardUser,
} from "../types/user-dashboard.types";

interface UserDashboardCardsProps {
  user: DashboardUser;
  searchingMode: ChatMode | null;
  onStartChat: (mode: ChatMode) => void;
  onCancelSearch: () => void;
}

export default function UserDashboardCards({
  user,
  searchingMode,
  onStartChat,
  onCancelSearch,
}: UserDashboardCardsProps) {
  const router = useRouter();

  return (
    <section className="mt-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
            Your Workspace
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Start Connecting
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Choose how you want to meet and connect with people.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          <span className="text-xs font-semibold text-emerald-700">
            Ready to connect
          </span>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {/* Text Chat */}
        <div className="group relative flex min-h-[330px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg">
          <div className="relative">
            <div className="flex items-center justify-between">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 transition-all duration-300 group-hover:bg-emerald-500 group-hover:text-white">
                <MessageSquare className="h-7 w-7" />
              </div>

              <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                Instant
              </span>
            </div>

            <h3 className="mt-7 text-xl font-bold text-slate-900">
              Text Chat
            </h3>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Meet new people worldwide through private, real-time text conversations.
            </p>

            <div className="mt-5 flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Private conversations
            </div>
          </div>

          <div className="relative mt-8">
            {searchingMode === "text" ? (
              <div className="flex gap-2">
                <button
                  disabled
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm font-semibold text-emerald-700"
                >
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Searching...
                </button>

                <button
                  onClick={onCancelSearch}
                  title="Cancel Search"
                  aria-label="Cancel text chat search"
                  className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                >
                  <XCircle className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => onStartChat("text")}
                disabled={searchingMode !== null}
                className="group/button flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Zap className="h-4 w-4 fill-current" />
                Start Text Chat
                <ArrowRight className="h-4 w-4 transition-transform group-hover/button:translate-x-1" />
              </button>
            )}
          </div>
        </div>

        {/* Video Chat */}
        <div className="group relative flex min-h-[330px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg">
          <div className="relative">
            <div className="flex items-center justify-between">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition-all duration-300 group-hover:bg-blue-600 group-hover:text-white">
                <Video className="h-7 w-7" />
              </div>

              <span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                Live
              </span>
            </div>

            <h3 className="mt-7 text-xl font-bold text-slate-900">
              Video Chat
            </h3>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Connect face-to-face with people around the world through live video.
            </p>

            <div className="mt-5 flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              Live video connection
            </div>
          </div>

          <div className="relative mt-8">
            {searchingMode === "video" ? (
              <div className="flex gap-2">
                <button
                  disabled
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3.5 text-sm font-semibold text-blue-700"
                >
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Searching...
                </button>

                <button
                  onClick={onCancelSearch}
                  title="Cancel Search"
                  aria-label="Cancel video chat search"
                  className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                >
                  <XCircle className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => onStartChat("video")}
                disabled={searchingMode !== null}
                className="group/button flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white transition hover:bg-blue-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Video className="h-4 w-4" />
                Start Video Chat
                <ArrowRight className="h-4 w-4 transition-transform group-hover/button:translate-x-1" />
              </button>
            )}
          </div>
        </div>

        {/* Premium Card */}
        <div className="group relative flex min-h-[330px] flex-col justify-between overflow-hidden rounded-2xl border border-amber-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-lg">
          <div className="relative">
            <div className="flex items-center justify-between">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 transition-all duration-300 group-hover:bg-amber-500 group-hover:text-white">
                <Crown className="h-7 w-7" />
              </div>

              <span
                className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                  user.isPremium
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {user.isPremium ? "Active Plan" : "Free Plan"}
              </span>
            </div>

            <h3 className="mt-7 text-xl font-bold text-slate-900">
              {user.isPremium
                ? `${user.planType?.toUpperCase() || "PRO"} Plan`
                : "Premium Pass"}
            </h3>

            {user.isPremium ? (
              <div className="mt-3 space-y-3">
                <p className="flex items-center gap-2 text-xs font-medium text-emerald-700">
                  <BadgeCheck className="h-4 w-4 shrink-0" />
                  Premium membership active
                </p>

                {user.planExpiresAt && (
                  <p className="text-xs text-slate-500">
                    Expires:{" "}
                    <span className="font-semibold text-slate-800">
                      {new Date(user.planExpiresAt).toLocaleDateString("en-IN")}
                    </span>
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-4 space-y-3 text-xs text-slate-600">
                <p className="leading-6">
                  Explore premium membership to discover the additional features included in available plans.
                </p>
                <p className="flex items-center gap-2 text-amber-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Explore available benefits
                </p>
              </div>
            )}
          </div>

          <button
            onClick={() => router.push("/premium")}
            className="relative mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-amber-600 active:scale-[0.98]"
          >
            <Crown className="h-4 w-4" />
            {user.isPremium ? "Manage Subscription" : "Explore Premium"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Profile Card */}
        <div className="group relative flex min-h-[330px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-purple-300 hover:shadow-lg">
          <div className="relative">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-purple-600 transition-all duration-300 group-hover:bg-purple-600 group-hover:text-white">
              <UserIcon className="h-7 w-7" />
            </div>

            <h3 className="mt-7 text-xl font-bold text-slate-900">
              Your Account
            </h3>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              View your account information and membership status.
            </p>

            <div className="mt-5 space-y-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <UserCog className="h-4 w-4 text-purple-600" />
                <span className="truncate">{user.username}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Account protected
              </div>
            </div>
          </div>

          <button
            onClick={() => router.push("/premium")}
            className="relative mt-8 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-purple-200 hover:bg-purple-50 hover:text-purple-700 active:scale-[0.98]"
          >
            <Crown className="h-4 w-4 text-purple-600" />
            View Membership
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

      </div>
    </section>
  );
}
