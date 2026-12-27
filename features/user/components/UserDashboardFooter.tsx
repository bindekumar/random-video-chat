
import Link from "next/link";
import Image from "next/image";
import {
  ShieldCheck,
  Globe2,
  ArrowUpRight,
  Heart,
  Sparkles,
} from "lucide-react";

export default function UserDashboardFooter() {
  return (
    <footer className="mt-12 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* Footer Top */}
        <div className="grid gap-8 border-b border-slate-100 pb-8 md:grid-cols-2 lg:grid-cols-3">

          {/* Brand Section */}
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/logo-header.png"
                alt="VChatz Logo"
                width={150}
                height={45}
                className="h-10 w-auto object-contain"
                priority
              />
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-500">
              Connect with people around the world through simple,
              secure and instant text and video conversations.
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              <span className="text-xs font-semibold text-emerald-700">
                Community is active
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Quick Links
            </h3>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link
                href="/dashboard"
                className="group flex items-center gap-2 text-sm text-slate-500 transition hover:text-blue-600"
              >
                Dashboard
                <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
              </Link>

              <Link
                href="/"
                className="group flex items-center gap-2 text-sm text-slate-500 transition hover:text-blue-600"
              >
                Start Chat
                <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
              </Link>

              <Link
                href="/premium"
                className="group flex items-center gap-2 text-sm text-slate-500 transition hover:text-blue-600"
              >
                Premium Plans
                <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
              </Link>
            </div>
          </div>

          {/* Trust Section */}
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Your Experience Matters
            </h3>

            <div className="mt-4 space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <ShieldCheck className="h-5 w-5" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Privacy First
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Enjoy conversations with privacy in mind.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Globe2 className="h-5 w-5" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Global Community
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Meet and connect with people worldwide.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="flex flex-col items-center justify-between gap-4 pt-6 text-center sm:flex-row sm:text-left">

          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} VChatz. All rights reserved.
          </p>

          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            Made for meaningful connections
            <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
          </div>

          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Sparkles className="h-3.5 w-3.5 text-blue-500" />
            Connect. Chat. Discover.
          </div>
        </div>
      </div>
    </footer>
  );
}
