"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertTriangle, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect } from "react";

export type ToastType = "success" | "error" | "info";

export interface ToastItem {
  id: string;
  title: string;
  message: string;
  type: ToastType;
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  useEffect(() => {
    if (toasts.length === 0) return;
    const timers = toasts.map((toast) =>
      window.setTimeout(() => onRemove(toast.id), 4500),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [toasts, onRemove]);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2 sm:right-6">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const icon =
            toast.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 text-[var(--t-success)]" />
            ) : toast.type === "error" ? (
              <AlertTriangle className="h-4 w-4 text-[var(--t-danger)]" />
            ) : (
              <Info className="h-4 w-4 text-[var(--t-accent)]" />
            );

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className={cn(
                "rounded-[var(--t-radius-sm)] border-[length:var(--t-border-w)] p-3.5 shadow-[var(--t-shadow)]",
                toast.type === "success"
                  ? "border-[var(--t-success)] bg-[var(--t-surface)] text-[var(--t-ink)]"
                  : toast.type === "error"
                    ? "border-[var(--t-danger)] bg-[var(--t-surface)] text-[var(--t-ink)]"
                    : "border-[var(--t-accent)] bg-[var(--t-surface)] text-[var(--t-ink)]",
              )}
            >
              <div className="flex items-center gap-2.5 text-sm">
                {icon}
                <div>
                  <p className="font-semibold">{toast.title}</p>
                  <p className="text-xs text-[var(--t-muted)]">{toast.message}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
