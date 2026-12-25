import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--t-radius-btn)] text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--t-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--t-bg)] disabled:pointer-events-none disabled:opacity-50 hover:-translate-y-0.5 active:translate-y-0 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border-[length:var(--t-border-w)] border-[var(--t-accent)] bg-[var(--t-accent)] text-[var(--t-accent-ink)] shadow-[var(--t-shadow-btn)] hover:opacity-90",
        destructive:
          "border-[length:var(--t-border-w)] border-[var(--t-danger)] bg-[var(--t-danger)] text-white shadow-[var(--t-shadow-btn)] hover:opacity-90",
        outline:
          "border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-ink)] hover:border-[var(--t-accent)] hover:text-[var(--t-accent)]",
        secondary:
          "border-[length:var(--t-border-w)] border-[var(--t-line-soft)] bg-[var(--t-surface-2)] text-[var(--t-ink)] hover:border-[var(--t-line)]",
        ghost:
          "bg-transparent text-[var(--t-muted)] hover:bg-[var(--t-surface-2)] hover:text-[var(--t-ink)]",
        link: "text-[var(--t-accent)] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5",
        sm: "h-8 px-3.5 text-xs",
        lg: "h-12 px-8 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
