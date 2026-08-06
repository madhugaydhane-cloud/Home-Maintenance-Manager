"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  CalendarDays,
  FileText,
  Home,
  LayoutDashboard,
  LogOut,
  Package,
  Receipt,
  Settings,
  Wrench,
  Users,
} from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { signOut } from "@/lib/actions/auth";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/home", label: "My Home", icon: Home },
  { href: "/appliances", label: "Appliances", icon: Package },
  { href: "/tasks", label: "Tasks", icon: CalendarDays },
  { href: "/repairs", label: "Repairs", icon: Wrench },
  { href: "/providers", label: "Providers", icon: Users },
  { href: "/documents", label: "Documents", icon: FileText },
  { href: "/expenses", label: "Expenses", icon: Receipt },
  { href: "/notifications", label: "Reminders", icon: Bell },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({
  children,
  homeName,
  userName,
}: {
  children: React.ReactNode;
  homeName?: string | null;
  userName?: string | null;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="relative overflow-hidden border-b border-white/10 text-white lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r lg:border-white/10">
        <div className="pointer-events-none absolute inset-0 bg-[var(--navy)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_0%_0%,rgba(107,163,232,0.45),transparent_55%),radial-gradient(ellipse_70%_50%_at_100%_100%,rgba(107,120,196,0.5),transparent_50%)]" />
        <div className="relative flex h-full flex-col px-4 py-5">
          <div className="px-2">
            <p className="font-display text-2xl leading-none tracking-tight">
              {APP_NAME}
            </p>
            <p className="mt-2 text-xs text-white/70">
              {homeName || "Your home, organised"}
            </p>
          </div>

          <nav className="mt-8 flex gap-1 overflow-x-auto pb-2 lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0">
            {nav.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                    active
                      ? "bg-white/18 text-white shadow-sm"
                      : "text-white/75 hover:bg-white/10 hover:text-white",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 hidden border-t border-white/15 pt-4 lg:block">
            <p className="px-2 text-sm text-white/85">{userName || "Account"}</p>
            <form action={signOut} className="mt-2">
              <button
                type="submit"
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/75 hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>

      <main className="relative min-w-0">
        <div className="pointer-events-none absolute inset-0 mesh-soft opacity-90" />
        <div className="relative mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
