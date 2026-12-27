"use client";

import Image from "next/image";
import {
  ArrowUp,
  ShieldCheck,
} from "lucide-react";

interface PremiumFooterProps {
  onHome: () => void;
  onPrivacy: () => void;
  onTerms: () => void;
  onSupport: () => void;
}

export default function PremiumFooter({
  onHome,
  onPrivacy,
  onTerms,
  onSupport,
}: PremiumFooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-7 md:flex-row">
          <button
            type="button"
            onClick={onHome}
            aria-label="Go to VChatz home"
            className="flex items-center"
          >
            <Image
              src="/logo-header.png"
              alt="VChatz Logo"
              width={150}
              height={45}
              className="h-9 w-auto object-contain"
            />
          </button>

          <nav className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
            <button type="button" onClick={onPrivacy} className="text-xs font-semibold text-slate-500 transition hover:text-blue-600">
              Privacy Policy
            </button>

            <button type="button" onClick={onTerms} className="text-xs font-semibold text-slate-500 transition hover:text-blue-600">
              Terms & Conditions
            </button>

            <button type="button" onClick={onSupport} className="text-xs font-semibold text-slate-500 transition hover:text-blue-600">
              Support
            </button>
          </nav>

          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600">
            <ShieldCheck className="h-4 w-4" />
            Secure Connections
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 sm:flex-row">
          <p className="text-center text-xs text-slate-400">
            (c) {new Date().getFullYear()} VChatz. All rights reserved.
          </p>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 transition hover:text-blue-600"
          >
            Back to top
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
