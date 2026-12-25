"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface StepperProps {
  steps: string[];
  currentStepIndex: number;
}

export function Stepper({ steps, currentStepIndex }: StepperProps) {
  return (
    <motion.div
      className="relative overflow-hidden rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-4 sm:p-5"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <div className="flex items-center justify-between gap-2">
        {steps.map((label, index) => {
          const isDone = index < currentStepIndex;
          const isCurrent = index === currentStepIndex;
          return (
            <div key={label} className="min-w-0 flex-1">
              <div
                className={cn(
                  "mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-[var(--t-radius-badge)] border-[length:var(--t-border-w)] text-xs font-bold transition-colors",
                  isDone
                    ? "border-[var(--t-success)] bg-[var(--success-soft)] text-[var(--success-ink)]"
                    : isCurrent
                      ? "border-[var(--t-accent)] bg-[var(--t-accent)] text-[var(--t-accent-ink)]"
                      : "border-[var(--t-line-soft)] bg-[var(--t-bg-2)] text-[var(--t-muted)]",
                )}
              >
                {index + 1}
              </div>
              <p
                className={cn(
                  "text-center text-[11px] font-medium leading-tight",
                  isDone || isCurrent ? "text-[var(--t-ink)]" : "text-[var(--t-muted)]",
                )}
              >
                {label}
              </p>
            </div>
          );
        })}
      </div>
      <div className="relative mt-3 h-1.5 w-full overflow-hidden rounded-[var(--t-radius-badge)] bg-[var(--t-bg-2)]">
        <motion.div
          className="h-full bg-[var(--t-accent)]"
          initial={false}
          animate={{ width: `${((currentStepIndex + 1) / steps.length) * 100}%` }}
          transition={{ type: "spring", stiffness: 180, damping: 24 }}
        />
      </div>
    </motion.div>
  );
}
