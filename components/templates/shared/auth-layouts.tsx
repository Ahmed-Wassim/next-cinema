"use client";

import type { ReactNode } from "react";
import { useTenantTheme } from "@/components/tenant-theme-provider";
import { TEMPLATE_CONFIG } from "@/components/templates/shared/template-config";

export function AuthLayoutV1({ children }: { children: ReactNode }) {
  const __tpl = TEMPLATE_CONFIG[useTenantTheme().template.slug]!;
  const COPY = __tpl.copy;
  const s = __tpl.auth ?? {};
  const { cinema_name } = useTenantTheme();
  return (
    <div className="flex min-h-screen items-stretch bg-[var(--t-bg)] text-[var(--t-ink)]">
      <aside className={((s[1] as string | undefined) ?? "hidden w-[42%] flex-col justify-between border-r border-[var(--t-line)] bg-[var(--t-bg-2)] text-[var(--t-ink)] p-10 lg:flex")}>
        <div>
          <span className="font-display text-2xl font-semibold">{cinema_name}</span>
          <p className="mt-2 text-[10px] uppercase tracking-[0.24em]">{COPY.tagline}</p>
        </div>
        <div>
          <p className="font-display text-4xl leading-tight">{((s[5] as string | undefined) ?? "The film begins when you arrive.")}</p>
          <p className="mt-3 max-w-sm text-sm leading-6">{COPY.sub}</p>
        </div>
        <p className="text-[10px] uppercase tracking-[0.2em]">Members · Ticketing · Box office</p>
      </aside>
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-8 shadow-[var(--t-shadow)]">
          <div className="font-display mb-6 text-2xl font-semibold">{cinema_name}</div>
          {children}
        </div>
      </div>
    </div>
  );
}

export function AuthLayoutV2({ children }: { children: ReactNode }) {
  const COPY = TEMPLATE_CONFIG[useTenantTheme().template.slug]!.copy;
  const { cinema_name } = useTenantTheme();
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--t-bg)] p-6 text-[var(--t-ink)]">
      <div className="w-full max-w-md rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-8 shadow-[var(--t-shadow)]">
        <div className="mb-2 flex flex-col items-center text-center">
          <span className="font-display text-2xl font-semibold text-[var(--t-accent-2)]">{cinema_name}</span>
          <span className="mt-1.5 text-[10px] uppercase tracking-[0.22em] text-[var(--t-muted)]">{COPY.tagline}</span>
        </div>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
