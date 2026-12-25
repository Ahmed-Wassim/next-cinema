import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-[var(--t-radius-badge)] border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--t-accent)]/50",
  {
    variants: {
      variant: {
        default:
          "border-[var(--t-accent)] bg-[var(--t-accent)] text-[var(--t-accent-ink)]",
        secondary:
          "border-[var(--t-line-soft)] bg-[var(--t-surface-2)] text-[var(--t-ink)]",
        outline: "border-[var(--t-line)] text-[var(--t-ink)]",
        gold:
          "border-[var(--t-accent)]/40 bg-[var(--accent-soft)] text-[var(--t-accent)]",
        success:
          "border-[var(--t-success)]/40 bg-[var(--success-soft)] text-[var(--success-ink)]",
        destructive:
          "border-[var(--t-danger)]/40 bg-[var(--danger-soft)] text-[var(--danger-ink)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
