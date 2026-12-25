import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-primary)] disabled:pointer-events-none disabled:opacity-50 hover:-translate-y-0.5 active:scale-[0.98] [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-b from-[color:var(--accent-hover)] to-[color:var(--accent)] text-[color:var(--accent-ink,#1a1405)] shadow-[0_12px_32px_var(--accent-shadow)] hover:shadow-[0_16px_40px_var(--accent-shadow)] border border-white/20",
        destructive:
          "bg-gradient-to-b from-[#ff2a2a] to-[#c40d16] text-white shadow-[0_12px_32px_rgba(229,9,20,0.35)] border border-white/10",
        outline:
          "border border-[var(--border)] bg-[var(--bg-secondary)]/60 text-[var(--text-primary)] shadow-none hover:border-[color:var(--accent)]/50 hover:bg-[var(--accent-soft)]",
        secondary:
          "bg-[#1e1e28] text-[var(--text-primary)] border border-white/10 shadow-none hover:bg-[#262633] hover:border-white/20",
        ghost:
          "bg-transparent text-[var(--text-secondary)] shadow-none hover:bg-white/5 hover:text-[var(--text-primary)]",
        link: "text-[color:var(--accent)] shadow-none underline-offset-4 hover:text-[color:var(--accent-hover)] hover:underline",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-4 text-xs",
        lg: "h-12 px-8 text-base",
        icon: "h-10 w-10 rounded-full",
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
