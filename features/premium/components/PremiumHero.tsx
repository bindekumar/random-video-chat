import {
  Sparkles,
  ShieldCheck,
  Zap,
  Globe2,
} from "lucide-react";

export default function PremiumHero() {
  return (
    <section className="mx-auto max-w-5xl px-4 pb-8 pt-14 text-center sm:px-6 md:pt-20">
      <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700">
        <Sparkles className="h-4 w-4" />
        Upgrade Your VChatz Experience
      </div>

      <h1 className="mt-7 text-4xl font-black tracking-tight text-slate-900 sm:text-5xl md:text-6xl">
        Choose Your Perfect
        <span className="block bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
          Premium Plan
        </span>
      </h1>

      <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base">
        Discover the subscription that matches your needs.
        Explore available plans, compare features and choose
        the right experience for your conversations.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-slate-500">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          Secure Experience
        </div>
        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-blue-600" />
          Flexible Plans
        </div>
        <div className="flex items-center gap-2">
          <Globe2 className="h-4 w-4 text-indigo-600" />
          Global Community
        </div>
      </div>
    </section>
  );
}
