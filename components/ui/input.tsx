import * as React from "react";

import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-10 w-full rounded-[var(--t-radius-sm)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-bg)] px-3.5 py-2 text-base text-[var(--t-ink)] transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-[var(--t-ink)] placeholder:text-[var(--t-muted)] focus-visible:border-[var(--t-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--t-accent)]/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
