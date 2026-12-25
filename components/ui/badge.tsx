import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[color:var(--accent)]/50",
  {
    variants: {
      variant: {
        default:
          "border-[var(--panel-border)] bg-[var(--accent)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)]",
        secondary:
          "border-[var(--border)] bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--accent-soft)] hover:text-[var(--text-primary)]",
        outline: "border-[var(--border)] text-[var(--text-primary)]",
        gold:
          "border-[var(--panel-border)] bg-[var(--accent-soft)] text-[var(--accent)]",
        success:
          "border-[var(--success)]/25 bg-[var(--success-soft)] text-[var(--success-ink)]",
        destructive:
          "border-[var(--danger)]/25 bg-[var(--danger-soft)] text-[var(--danger-ink)]",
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
