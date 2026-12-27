"use client";

import {
  ArrowRight,
  Crown,
  Sparkles,
  MessageCircle,
} from "lucide-react";

interface PremiumCTAProps {
  onDashboard: () => void;
}

export default function PremiumCTA({
  onDashboard,
}: PremiumCTAProps) {
  return (
    <section className="px-4 pb-20 sm:px-6">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 px-6 py-14 text-center shadow-xl shadow-blue-200 sm:px-12 sm:py-16">
        <div className="absolute -left-16 -top-20 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-24 -right-10 h-64 w-64 rounded-full bg-violet-300/20 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white">
            <Sparkles className="h-4 w-4" />
            Your Next Conversation Starts Here
          </div>

          <h2 className="text-3xl font-black text-white sm:text-4xl">
            Ready to Explore VChatz?
          </h2>

          <p className="mt-4 text-sm leading-7 text-blue-100 sm:text-base">
            Return to your dashboard and discover new ways to connect
            with people around the world.
          </p>

          <button
            type="button"
            onClick={onDashboard}
            className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-4 text-sm font-black text-blue-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
          >
            <Crown className="h-4 w-4" />
            Go to Dashboard
            <ArrowRight className="h-4 w-4" />
          </button>

          <div className="mt-7 flex items-center justify-center gap-2 text-xs font-medium text-blue-100">
            <MessageCircle className="h-4 w-4" />
            Connect. Chat. Discover.
          </div>
        </div>
      </div>
    </section>
  );
}
