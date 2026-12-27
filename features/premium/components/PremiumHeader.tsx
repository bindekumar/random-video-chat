"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Crown,
  LockKeyhole,
} from "lucide-react";

interface PremiumHeaderProps {
  onBack: () => void;
  onDashboard: () => void;
}

export default function PremiumHeader({
  onBack,
  onDashboard,
}: PremiumHeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onDashboard}
          className="flex items-center"
          aria-label="Go to dashboard"
        >
          <Image
            src="/logo-header.png"
            alt="VChatz"
            width={145}
            height={45}
            priority
            className="h-9 w-auto object-contain"
          />
        </button>

        <div className="hidden items-center gap-2 rounded-full border border-amber-100 bg-amber-50 px-4 py-2 sm:flex">
          <Crown className="h-4 w-4 text-amber-600" />
          <span className="text-xs font-bold text-amber-700">
            Premium Plans
          </span>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 sm:px-4"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </button>
      </div>

      <div className="flex items-center justify-center gap-2 border-t border-slate-100 bg-slate-50 py-2 sm:hidden">
        <LockKeyhole className="h-3.5 w-3.5 text-emerald-600" />
        <span className="text-xs font-medium text-slate-500">
          Choose Your Premium Plan
        </span>
      </div>
    </header>
  );
}
