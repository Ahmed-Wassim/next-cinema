"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useTenantTheme } from "@/components/tenant-theme-provider";
import { useTemplateContent } from "@/components/templates/shared/template-content";
import { TEMPLATE_CONFIG } from "@/components/templates/shared/template-config";

export function StorefrontLayoutV1({ children }: { children: ReactNode }) {
  const __tpl = TEMPLATE_CONFIG[useTenantTheme().template.slug]!;
  const COPY = __tpl.copy;
  const s = __tpl.storefront ?? {};
  const copy = useTemplateContent(COPY);
  const { cinema_name } = useTenantTheme();
  return (
    <div className="min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]">
      <header className={((s[1] as string | undefined) ?? "border-b border-[var(--t-line)] bg-[var(--t-bg)]")}>
        <div className={((s[2] as string | undefined) ?? "mx-auto grid max-w-[1200px] gap-4 px-6 py-5 md:grid-cols-[1fr_auto] md:items-end")}>
          <Link href="/movies" className={((s[4] as string | undefined) ?? "flex flex-col")}>
            <span className={((s[5] as string | undefined) ?? "font-display text-3xl font-normal leading-none")}>{cinema_name}</span>
            <span className={((s[6] as string | undefined) ?? "mt-2 text-[11px] uppercase tracking-[0.16em] text-[var(--t-accent-2)]")}>{copy.tagline}</span>
          </Link>
          <nav className={((s[7] as string | undefined) ?? "flex flex-wrap items-center gap-5 text-[13px] font-semibold")}>
            <Link href="/movies" className={((s[9] as string | undefined) ?? "border-b border-[var(--t-accent)] pb-1 text-[var(--t-ink)]")}>Now Showing</Link>
            <Link href="/login" className={((s[12] as string | undefined) ?? "border-b border-transparent pb-1 text-[var(--t-muted)] hover:border-[var(--t-line)] hover:text-[var(--t-ink)]")}>Sign in</Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className={((s[14] as string | undefined) ?? "mt-14 border-t border-[var(--t-line)] px-6 py-8 text-xs text-[var(--t-muted)]")}>
        <div className={((s[15] as string | undefined) ?? "mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3")}>
          <span className={((s[16] as string | undefined) ?? "font-display text-base text-[var(--t-ink)]")}>{cinema_name}</span>
          <span>{copy.tagline} · © {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}

export function StorefrontLayoutV2({ children }: { children: ReactNode }) {
  const COPY = TEMPLATE_CONFIG[useTenantTheme().template.slug]!.copy;
  const copy = useTemplateContent(COPY);
  const { cinema_name } = useTenantTheme();
  return (
    <div className="min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]">
      <header className="sticky top-0 z-20 border-b border-[var(--t-line)] bg-[var(--t-bg)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link href="/movies" className="flex flex-col leading-none">
            <span className="font-display text-2xl font-bold">{cinema_name}</span>
            <span className="mt-1.5 text-[10px] uppercase tracking-[0.2em] text-[var(--t-accent-2)]">{copy.tagline}</span>
          </Link>
          <nav className="flex items-center gap-1.5 text-xs font-semibold">
            <Link href="/movies" className="border border-[var(--t-accent)] bg-[var(--t-accent)] px-4 py-2 text-[var(--t-accent-ink)]">Now Showing</Link>
            <Link href="/login" className="px-4 py-2 text-[var(--t-muted)] hover:text-[var(--t-ink)]">Sign in</Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mt-14 border-t border-[var(--t-line)] px-6 py-8 text-center text-xs text-[var(--t-muted)]">
        <span className="font-display text-sm font-bold text-[var(--t-ink)]">{cinema_name}</span>
        <span className="mx-2">·</span>
        {copy.tagline} · {new Date().getFullYear()}
      </footer>
    </div>
  );
}

export function StorefrontLayoutV3({ children }: { children: ReactNode }) {
  const COPY = TEMPLATE_CONFIG[useTenantTheme().template.slug]!.copy;
  const copy = useTemplateContent(COPY);
  const { cinema_name } = useTenantTheme();
  return (
    <div className="grid min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)] md:grid-cols-[240px_1fr]">
      <aside className="flex flex-col gap-6 border-b border-[var(--t-line)] bg-[var(--t-bg-2)] p-6 md:border-b-0 md:border-r">
        <Link href="/movies" className="flex flex-col">
          <span className="font-display text-2xl font-bold leading-none">{cinema_name}</span>
          <span className="mt-2 text-[10px] uppercase tracking-[0.2em] text-[var(--t-muted)]">{copy.tagline}</span>
        </Link>
        <nav className="flex flex-wrap gap-1.5 md:flex-col">
          <Link href="/movies" className="border-l-2 border-[var(--t-accent)] bg-[var(--t-surface)] px-3 py-2 text-xs font-semibold text-[var(--t-ink)]">Now Showing</Link>
          <Link href="/login" className="border-l-2 border-transparent px-3 py-2 text-xs font-semibold text-[var(--t-muted)] hover:text-[var(--t-ink)]">Sign in</Link>
        </nav>
        <p className="mt-auto hidden text-[10px] uppercase tracking-[0.18em] text-[var(--t-muted)] md:block">Open daily · 10:00 — 01:00</p>
      </aside>
      <div className="min-w-0">
        <main>{children}</main>
        <footer className="border-t border-[var(--t-line)] px-6 py-8 text-xs text-[var(--t-muted)]">
          <span className="font-display text-sm font-bold text-[var(--t-ink)]">{cinema_name}</span>
          <span className="mx-2">·</span>
          {new Date().getFullYear()}
        </footer>
      </div>
    </div>
  );
}

export function StorefrontLayoutV4({ children }: { children: ReactNode }) {
  const __tpl = TEMPLATE_CONFIG[useTenantTheme().template.slug]!;
  const COPY = __tpl.copy;
  const s = __tpl.storefront ?? {};
  const copy = useTemplateContent(COPY);
  const { cinema_name } = useTenantTheme();
  return (
    <div className="min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]">
      <header className={((s[1] as string | undefined) ?? "border-b border-[var(--t-line)] px-6 py-7 text-center")}>
        <Link href="/movies" className="inline-flex flex-col items-center">
          <span className="font-display text-3xl font-normal leading-none">{cinema_name}</span>
          <span className="mt-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--t-accent-2)]">{copy.tagline}</span>
        </Link>
        <nav className="mt-5 flex flex-wrap justify-center gap-5 text-[11px] font-semibold uppercase tracking-[0.18em]">
          <Link href="/movies" className="border-b-2 border-[var(--t-accent)] pb-1 text-[var(--t-ink)]">Now Showing</Link>
          <Link href="/login" className="border-b-2 border-transparent pb-1 text-[var(--t-muted)] hover:text-[var(--t-ink)]">Sign in</Link>
        </nav>
      </header>
      <main>{children}</main>
      <footer className="border-t border-[var(--t-line)] px-6 py-8 text-center text-[11px] uppercase tracking-[0.2em] text-[var(--t-muted)]">
        <span className="font-display text-sm normal-case tracking-normal text-[var(--t-accent-2)]">{cinema_name}</span>
        <span className="mx-2">·</span>
        {copy.tagline} · {new Date().getFullYear()}
      </footer>
    </div>
  );
}

export function StorefrontLayoutV5({ children }: { children: ReactNode }) {
  const COPY = TEMPLATE_CONFIG[useTenantTheme().template.slug]!.copy;
  const copy = useTemplateContent(COPY);
  const { cinema_name } = useTenantTheme();
  return (
    <div className="min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]">
      <header className="border-b border-[var(--t-ink)] bg-[var(--t-bg)]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link href="/movies" className="flex items-baseline gap-3">
            <span className="font-display text-2xl font-extrabold tracking-[-0.03em]">{cinema_name}</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--t-muted)]">Roll 42 · {copy.tagline}</span>
          </Link>
          <nav className="flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.1em]">
            <Link href="/movies" className="border-b-2 border-[var(--t-accent)] px-3 py-1.5 text-[var(--t-ink)]">Now Showing</Link>
            <Link href="/login" className="border-b-2 border-transparent px-3 py-1.5 text-[var(--t-muted)] hover:text-[var(--t-ink)]">Sign in</Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="border-t border-[var(--t-ink)] px-6 py-7 font-mono text-[11px] text-[var(--t-muted)]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3">
          <span className="font-display text-sm font-extrabold text-[var(--t-ink)]">{cinema_name}</span>
          <span>Contact sheet · {copy.tagline} · © {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}

export function StorefrontLayoutV6({ children }: { children: ReactNode }) {
  const COPY = TEMPLATE_CONFIG[useTenantTheme().template.slug]!.copy;
  const copy = useTemplateContent(COPY);
  const { cinema_name } = useTenantTheme();
  return (
    <div className="min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]">
      <header className="border-b border-[var(--t-line)] bg-[var(--t-bg-2)]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link href="/movies" className="flex flex-wrap items-baseline gap-x-2 gap-y-1 font-mono">
            <span className="text-[11px] font-semibold text-[var(--t-accent-2)]">cc@desk:~$</span>
            <span className="font-display text-lg font-semibold text-[var(--t-accent)]">{cinema_name}</span>
            <span className="text-[10px] uppercase tracking-[0.1em] text-[var(--t-muted)]">{"// "}{copy.tagline}</span>
          </Link>
          <nav className="flex items-center gap-2 font-mono text-[11px]">
            <Link href="/movies" className="rounded-[var(--t-radius-btn)] border border-[var(--t-accent-2)] bg-[var(--t-accent-2)] px-3 py-1.5 font-semibold text-[var(--t-bg)]">[01] Now Showing</Link>
            <Link href="/login" className="rounded-[var(--t-radius-btn)] border border-[var(--t-line)] px-3 py-1.5 text-[var(--t-muted)] hover:text-[var(--t-ink)]">[02] Sign in</Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="border-t border-[var(--t-line)] px-6 py-6 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--t-muted)]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2">
          <span className="text-[var(--t-accent)]">{cinema_name}{" // "}{copy.tagline}</span>
          <span>EOF · {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}
