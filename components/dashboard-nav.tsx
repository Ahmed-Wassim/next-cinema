"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  isNavActive,
  useVisibleDashboardLinks,
} from "@/components/templates/shared/template-helpers";

export function DashboardNav({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const visibleLinks = useVisibleDashboardLinks();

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
      {visibleLinks.map(({ href, label, icon: Icon }) => {
        const active = isNavActive(pathname, href);
        return (
          <Link
            key={href}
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
        );
      })}
    </nav>
  );
}
