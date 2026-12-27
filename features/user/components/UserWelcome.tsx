"use client";

import {
  Sparkles,
  Users,
  ShieldCheck,
  MessageCircle,
  ArrowUpRight,
  Globe2,
} from "lucide-react";

interface UserWelcomeProps {
  username: string;
  activeUsersCount: number;
}

export default function UserWelcome({
  username,
  activeUsersCount,
}: UserWelcomeProps) {
  return (
    <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-6 text-white shadow-xl shadow-blue-900/10 sm:p-8 lg:p-10">
      <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-white/10 blur-[90px]" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-indigo-300/20 blur-[100px]" />

      <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.15em] text-blue-50">
            <Sparkles className="h-4 w-4" />
            Your Social Space
          </div>

          <h1 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            Welcome back,
            <span className="mt-1 block text-blue-100">
              {username}
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-blue-100/90 sm:text-base">
            Your next great conversation is just one click away.
            Meet new people, discover different perspectives, and
            build connections around the world.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-medium text-blue-100">
            <span className="inline-flex items-center gap-2">
              <MessageCircle className="h-4 w-4" />
              Instant messaging
            </span>

            <span className="hidden h-1 w-1 rounded-full bg-blue-200/70 sm:block" />

            <span className="inline-flex items-center gap-2">
              <Globe2 className="h-4 w-4" />
              Global connections
            </span>
          </div>
        </div>

        <div className="grid w-full max-w-md grid-cols-2 gap-3 lg:w-auto lg:min-w-[310px]">
          <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm sm:p-5">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white">
                <Users className="h-5 w-5" />
              </div>

              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-300" />
              </span>
            </div>

            <p className="mt-5 text-3xl font-extrabold tabular-nums text-white">
              {activeUsersCount}
            </p>

            <p className="mt-1 text-xs font-semibold text-blue-100">
              Users Online
            </p>
          </div>

          <div className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm sm:p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>

            <p className="mt-5 text-base font-bold text-white">
              Protected
            </p>

            <p className="mt-1 text-xs font-semibold text-blue-100">
              Secure Connection
            </p>
          </div>

          <div className="col-span-2 flex items-center justify-between gap-3 rounded-2xl border border-white/20 bg-blue-950/20 px-4 py-3 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white">
                <ArrowUpRight className="h-4 w-4" />
              </div>

              <div>
                <p className="text-xs font-semibold text-white">
                  Ready for your next connection?
                </p>
                <p className="mt-0.5 text-[10px] text-blue-100">
                  Choose text or video chat below.
                </p>
              </div>
            </div>

            <Sparkles className="h-5 w-5 shrink-0 text-blue-100" />
          </div>
        </div>
      </div>
    </section>
  );
}
