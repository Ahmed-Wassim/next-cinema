"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type DashboardStatCardProps = {
  label: string;
  value: string | number;
  hint: string;
  progress?: number;
  icon: LucideIcon;
  tone?: "primary" | "secondary" | "accent";
};

const toneClasses = {
  primary:
    "from-[color:var(--accent)]/22 via-[color:var(--accent)]/8 to-transparent text-[color:var(--accent)]",
  secondary:
    "from-[color:var(--info)]/20 via-[color:var(--info)]/8 to-transparent text-[color:var(--info)]",
  accent:
    "from-[color:var(--accent-2)]/22 via-[color:var(--accent-2)]/10 to-transparent text-[color:var(--accent-2)]",
} as const;

export function DashboardStatCard({
  label,
  value,
  hint,
  progress,
  icon: Icon,
  tone = "primary",
}: DashboardStatCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 280, damping: 22 }}
      className="h-full"
    >
      <Card className="h-full overflow-hidden">
        <CardContent className="relative flex h-full flex-col gap-4 p-5">
          <div
            className={cn(
              "absolute inset-x-0 top-0 h-24 bg-gradient-to-br opacity-90",
              toneClasses[tone],
            )}
          />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
                {label}
              </p>
              <motion.p
                key={String(value)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-display mt-3 text-3xl font-semibold tracking-tight text-[var(--text-primary)]"
              >
                {value}
              </motion.p>
            </div>
            <div className="rounded-[var(--t-radius)] border border-[var(--panel-border)] bg-[var(--accent-soft)] p-3">
              <Icon className="h-5 w-5" />
            </div>
          </div>
          <p className="relative text-sm leading-6 text-[var(--text-secondary)]">
            {hint}
          </p>
          {typeof progress === "number" ? (
            <div className="relative mt-auto space-y-2">
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>Completion</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[var(--t-bg-2)]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(0, Math.min(progress, 100))}%` }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  className={cn(
                    "h-full rounded-full bg-gradient-to-r",
                    tone === "secondary"
                      ? "from-[color:var(--info)] to-[color:var(--text-secondary)]"
                      : tone === "accent"
                        ? "from-[color:var(--accent-2)] to-[color:var(--accent)]"
                        : "from-[color:var(--accent)] to-[color:var(--accent-hover)]",
                  )}
                />
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </motion.div>
  );
}
