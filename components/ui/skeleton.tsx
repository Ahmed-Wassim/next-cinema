"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[var(--t-radius-sm)] bg-[var(--t-bg-2)]",
        "before:absolute before:inset-y-0 before:w-1/2 before:-translate-x-[140%] before:animate-shimmer-slide before:bg-gradient-to-r before:from-transparent before:via-[var(--t-line-soft)] before:to-transparent",
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
