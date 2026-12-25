"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Table2 } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  {
    href: "/dashboard/seats",
    label: "Studio",
    icon: LayoutGrid,
    isActive: (p: string) => p === "/dashboard/seats",
  },
  {
    href: "/dashboard/seats/list",
    label: "Table",
    icon: Table2,
    isActive: (p: string) => p.startsWith("/dashboard/seats/list"),
  },
];

export function SeatTabs() {
  const pathname = usePathname();

  return (
    <div
      className="inline-flex items-center gap-1 rounded-[var(--t-radius-sm)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-bg-2)] p-1"
      role="tablist"
      aria-label="Seats views"
    >
      {TABS.map(({ href, label, icon: Icon, isActive }) => {
        const active = isActive(pathname);
        return (
          <Link
            key={href}
            href={href}
            role="tab"
            aria-selected={active}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-[var(--t-radius-btn)] px-3 py-1.5 text-xs font-semibold transition-colors",
              active
                ? "bg-[var(--t-accent)] text-[var(--t-accent-ink)]"
                : "text-[var(--t-muted)] hover:text-[var(--t-ink)]",
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </Link>
        );
      })}
    </div>
  );
}
