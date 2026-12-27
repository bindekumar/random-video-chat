"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  House,
  LayoutDashboard,
  Crown,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Video,
  Activity,
} from "lucide-react";

interface UserSidebarProps {
  onCollapsedChange?: (collapsed: boolean) => void;
}

const navigationItems = [
  { name: "Home", href: "/", icon: House },
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Premium Plans", href: "/premium", icon: Crown },
];

export default function UserSidebar({
  onCollapsedChange,
}: UserSidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    onCollapsedChange?.(collapsed);
  }, [collapsed, onCollapsedChange]);

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open user navigation"
        className="fixed left-4 top-4 z-[60] flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-md lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close user navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-200 bg-white transition-all duration-300 ${
          collapsed ? "w-20" : "w-72"
        } ${
          mobileOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-5">
          {!collapsed && (
            <Link
              href="/dashboard"
              onClick={() => setMobileOpen(false)}
            >
              <Image
                src="/logo-header.png"
                alt="VChatz"
                width={150}
                height={48}
                priority
                className="h-auto w-32"
              />
            </Link>
          )}

          {collapsed && (
            <Link
              href="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="text-xl font-extrabold text-blue-600"
            >
              V
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 lg:block"
          >
            {collapsed ? (
              <ChevronRight className="h-5 w-5" />
            ) : (
              <ChevronLeft className="h-5 w-5" />
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-6">
          {!collapsed && (
            <p className="mb-4 px-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-slate-400">
              Main Menu
            </p>
          )}

          <nav className="space-y-1.5">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href !== "/" &&
                  pathname.startsWith(`${item.href}/`));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  title={collapsed ? item.name : undefined}
                  className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all ${
                    active
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                      : "text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 shrink-0 ${
                      active
                        ? "text-white"
                        : "text-slate-400 group-hover:text-blue-600"
                    }`}
                  />

                  {!collapsed && (
                    <span className="truncate">{item.name}</span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-slate-100 p-4">
          {!collapsed ? (
            <div className="rounded-xl bg-blue-50 p-3">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-blue-600" />
                <span className="text-xs font-bold text-blue-700">
                  VChatz Community
                </span>
              </div>

              <p className="mt-1 text-[10px] text-slate-500">
                Connect with the world
              </p>

              <div className="mt-3 flex items-center gap-2 text-[10px] font-semibold text-slate-500">
                <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                <Video className="h-3.5 w-3.5 text-blue-600" />
                Text & Video Chat
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <Activity className="h-5 w-5 text-blue-600" />
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
