import Link from "next/link";
import Image from "next/image";
import { ShieldCheck } from "lucide-react";

export default function CheckoutFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
          <div className="text-center sm:text-left">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/logo-header.png"
                alt="VChatz Logo"
                width={145}
                height={45}
                className="h-10 w-auto object-contain"
              />
            </Link>

            <p className="mt-2 text-xs text-slate-500">
              Connect. Chat. Discover.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-sm text-slate-500">
            <Link href="/" className="transition hover:text-blue-600">
              Home
            </Link>

            <Link href="/premium" className="transition hover:text-blue-600">
              Premium Plans
            </Link>

            <Link href="/privacy" className="transition hover:text-blue-600">
              Privacy
            </Link>

            <Link href="/terms" className="transition hover:text-blue-600">
              Terms
            </Link>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span className="text-xs font-semibold text-emerald-700">
              Secure Checkout
            </span>
          </div>
        </div>

        <div className="mt-7 border-t border-slate-100 pt-5 text-center">
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} VChatz. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
