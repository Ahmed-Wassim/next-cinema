"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Armchair,
  Building2,
  Clapperboard,
  BarChart3,
  Percent,
  MapPinned,
  ReceiptText,
  Tags,
  Ticket,
  Users,
  ShieldCheck,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Can } from "@/components/can";

const links = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, permission: "movie-view" },
  { href: "/dashboard/users", label: "Users", icon: Users, permission: "user-view" },
  { href: "/dashboard/roles", label: "Roles", icon: ShieldCheck, permission: "role-view" },
  { href: "/dashboard/branches", label: "Branches", icon: MapPinned, permission: "branch-view" },
  { href: "/dashboard/halls", label: "Halls", icon: Building2, permission: "hall-view" },
  { href: "/dashboard/price-tiers", label: "Price tiers", icon: Tags, permission: "price-tier-view" },
  { href: "/dashboard/seats", label: "Seats", icon: Armchair, permission: "seat-view" },
  { href: "/dashboard/movies", label: "Movies", icon: Clapperboard, permission: "movie-view" },
  { href: "/dashboard/showtimes", label: "Showtimes", icon: Ticket, permission: "showtime-view" },
  { href: "/dashboard/discounts", label: "Discounts", icon: Percent, permission: "discount-view" },
  { href: "/dashboard/payments", label: "Payments", icon: ReceiptText, permission: "payment-view" },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3, permission: "analytics-view" },
];

export function DashboardNav({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      <p
        className={cn(
          "mb-2 px-3 text-xs font-semibold uppercase tracking-[0.24em] text-[var(--text-muted)]",
          collapsed && "text-center",
        )}
      >
        Tenant
      </p>
      {links.map(({ href, label, icon: Icon, permission }) => {
        const active =
          href === "/dashboard"
            ? pathname === href
            : href === "/dashboard/seats"
              ? pathname === href || pathname.startsWith(`${href}/`)
              : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Can key={href} permission={permission}>
            <Link
              href={href}
              onClick={onNavigate}
              title={collapsed ? label : undefined}
              className={cn(
                "group relative flex items-center gap-3 overflow-hidden rounded-md px-3 py-2.5 text-sm font-medium transition-colors duration-200",
                active
                  ? "bg-[var(--accent-soft)] text-[var(--text-primary)] ring-1 ring-inset ring-[var(--accent)]/30"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]",
                collapsed && "justify-center px-2",
              )}
            >
              {active ? (
                <motion.span
                  layoutId="dashboard-nav-active"
                  className="absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-full bg-[color:var(--accent)] shadow-[0_0_16px_var(--accent-shadow)]"
                />
              ) : null}
              <span
                className={cn(
                  "relative z-10 rounded-md p-2",
                  active
                    ? "bg-[color:var(--accent)]/15 text-[color:var(--accent)]"
                    : "bg-transparent text-[var(--text-muted)] group-hover:text-[var(--text-primary)]",
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              {!collapsed ? <span className="relative z-10">{label}</span> : null}
            </Link>
          </Can>
        );
      })}
    </nav>
  );
}
