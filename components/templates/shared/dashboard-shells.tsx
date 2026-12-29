"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useTenantTheme } from "@/components/tenant-theme-provider";
import { LogoutButton } from "@/components/logout-button";
import { getSectionTitle, isNavActive, useVisibleDashboardLinks } from "@/components/templates/shared/template-helpers";
import { TEMPLATE_CONFIG } from "@/components/templates/shared/template-config";

export function DashboardShellV1({ children }: { children: ReactNode }) {
  const { cinema_name } = useTenantTheme();
  const pathname = usePathname();
  const links = useVisibleDashboardLinks();

  return (
    <div className="min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]">
      <header className="border-b border-[var(--t-line)]">
        <div className="mx-auto grid max-w-[1320px] md:grid-cols-[300px_1fr]">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--t-line)] px-6 py-5 md:border-b-0 md:border-r">
            <Link href="/movies" className="font-display text-2xl font-semibold leading-none">{cinema_name}</Link>
            <span className="text-[10px] uppercase tracking-[0.18em] text-[var(--t-muted)] md:hidden">{getSectionTitle(pathname)}</span>
          </div>
          <div>
            <div className="flex items-center justify-between gap-3 border-b border-[var(--t-line-soft)] px-6 py-3">
              <span className="font-display text-lg">{getSectionTitle(pathname)}</span>
              <div className="flex items-center gap-3">
                <Link href="/movies" className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--t-accent)]">Storefront ↗</Link>
                <LogoutButton />
              </div>
            </div>
            <nav className="flex flex-wrap gap-1 px-6 py-2">
              {links.map((item) => {
                const active = isNavActive(pathname, item.href);
                return (
                  <Link key={item.href} href={item.href} className={"border-b-2 px-2.5 py-1.5 text-[11px] font-semibold transition-colors " + (active ? "border-[var(--t-accent)] text-[var(--t-ink)]" : "border-transparent text-[var(--t-muted)] hover:text-[var(--t-ink)]")}>
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1320px] px-6 py-7">{children}</main>
    </div>
  );
}

export function DashboardShellV2({ children }: { children: ReactNode }) {
  const COPY = TEMPLATE_CONFIG[useTenantTheme().template.slug]!.copy;
  const { cinema_name } = useTenantTheme();
  const pathname = usePathname();
  const links = useVisibleDashboardLinks();

  return (
    <div className="min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]">
      <header className="border-b border-[var(--t-line)] bg-[var(--t-bg)]">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link href="/movies" className="flex flex-col">
            <span className="font-display text-xl font-bold leading-none">{cinema_name}</span>
            <span className="mt-1.5 text-[10px] uppercase tracking-[0.2em] text-[var(--t-accent-2)]">{COPY.tagline} · {getSectionTitle(pathname)}</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/movies" className="border border-[var(--t-line)] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--t-accent)]">Storefront ↗</Link>
            <LogoutButton />
          </div>
        </div>
        <nav className="mx-auto flex max-w-[1320px] gap-1 overflow-x-auto border-t border-[var(--t-line-soft)] px-6 py-2">
          {links.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <Link key={item.href} href={item.href} className={"shrink-0 border-b-2 px-3 py-1.5 text-[11px] font-semibold transition-colors " + (active ? "border-[var(--t-accent)] text-[var(--t-ink)]" : "border-transparent text-[var(--t-muted)] hover:text-[var(--t-ink)]")}>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-[1320px] px-6 py-8">{children}</main>
    </div>
  );
}

export function DashboardShellV3({ children }: { children: ReactNode }) {
  const { cinema_name } = useTenantTheme();
  const pathname = usePathname();
  const links = useVisibleDashboardLinks();

  return (
    <div className="min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]">
      <header className="mx-auto max-w-[1320px] px-6 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] px-5 py-3 shadow-[var(--t-shadow)]">
          <Link href="/movies" className="font-display text-xl font-semibold leading-none">{cinema_name}</Link>
          <div className="flex items-center gap-2">
            <Link href="/movies" className="rounded-[var(--t-radius-badge)] border-[length:var(--t-border-w)] border-[var(--t-line)] px-3 py-1.5 text-[11px] font-semibold text-[var(--t-accent)]">Storefront ↗</Link>
            <LogoutButton />
          </div>
        </div>
        <nav className="mt-4 flex flex-wrap gap-2">
          {links.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <Link key={item.href} href={item.href} className={"rounded-[var(--t-radius-badge)] border px-3 py-1.5 text-[11px] font-semibold transition-colors " + (active ? "border-[var(--t-accent)] bg-[var(--t-accent)] text-[var(--t-accent-ink)]" : "border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-muted)] hover:text-[var(--t-ink)]")}>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-[1320px] px-6 py-7">
        <div className="mb-4 font-display text-xs font-semibold uppercase tracking-[0.2em] text-[var(--t-accent)]">{getSectionTitle(pathname)}</div>
        {children}
      </main>
    </div>
  );
}

export function DashboardShellV4({ children }: { children: ReactNode }) {
  const __tpl = TEMPLATE_CONFIG[useTenantTheme().template.slug]!;
  const COPY = __tpl.copy;
  const s = __tpl.shell ?? {};
  const { cinema_name } = useTenantTheme();
  const pathname = usePathname();
  const links = useVisibleDashboardLinks();

  return (
    <div className="min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]">
      <header className={((s[1] as string | undefined) ?? "border-b border-[var(--t-line)] bg-[var(--t-surface)] px-6 py-5 text-center")}>
        <Link href="/movies" className="font-display text-2xl font-normal">{cinema_name}</Link>
        <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--t-accent)]">{COPY.tagline} · {getSectionTitle(pathname)}</p>
        <nav className="mt-4 flex flex-wrap justify-center gap-1">
          {links.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <Link key={item.href} href={item.href} className={"border-b-2 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] " + (active ? "border-[var(--t-accent)] text-[var(--t-ink)]" : "border-transparent text-[var(--t-muted)] hover:text-[var(--t-ink)]")}>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-4 flex items-center justify-center gap-3">
          <Link href="/movies" className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--t-accent-2)]">Storefront ↗</Link>
          <LogoutButton />
        </div>
      </header>
      <main className="mx-auto max-w-[1200px] px-6 py-8">{children}</main>
    </div>
  );
}

export function DashboardShellV5({ children }: { children: ReactNode }) {
  const COPY = TEMPLATE_CONFIG[useTenantTheme().template.slug]!.copy;
  const { cinema_name } = useTenantTheme();
  const pathname = usePathname();
  const links = useVisibleDashboardLinks();

  return (
    <div className="grid min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)] md:grid-cols-[250px_1fr]">
      <aside className="flex flex-col border-b border-[var(--t-line)] bg-[var(--t-bg-2)] p-5 md:border-b-0 md:border-r">
        <Link href="/movies" className="mb-6 flex flex-col px-2">
          <span className="font-display text-xl font-bold leading-none">{cinema_name}</span>
          <span className="mt-2 text-[10px] uppercase tracking-[0.2em] text-[var(--t-muted)]">{COPY.tagline}</span>
        </Link>
        <nav className="flex flex-1 flex-wrap gap-1 md:flex-col md:flex-nowrap">
          {links.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <Link key={item.href} href={item.href} className={"border-l-2 px-3 py-2 text-xs font-semibold transition-colors " + (active ? "border-[var(--t-accent)] bg-[var(--t-surface)] text-[var(--t-ink)]" : "border-transparent text-[var(--t-muted)] hover:text-[var(--t-ink)]")}>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-4 border-t border-[var(--t-line)] pt-4">
          <LogoutButton />
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flex items-center justify-between gap-4 border-b border-[var(--t-line)] px-6 py-4">
          <h1 className="font-display text-lg font-semibold">{getSectionTitle(pathname)}</h1>
          <Link href="/movies" className="border border-[var(--t-line)] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--t-accent)]">Storefront ↗</Link>
        </header>
        <main className="px-6 py-7">{children}</main>
      </div>
    </div>
  );
}

export function DashboardShellV6({ children }: { children: ReactNode }) {
  const { cinema_name } = useTenantTheme();
  const pathname = usePathname();
  const links = useVisibleDashboardLinks();

  return (
    <div className="min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]">
      <header className="border-b border-[var(--t-ink)] bg-[var(--t-bg)]">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-baseline gap-3">
            <Link href="/movies" className="font-display text-xl font-extrabold tracking-[-0.02em]">{cinema_name}</Link>
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--t-accent)]">{getSectionTitle(pathname)}</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/movies" className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--t-accent)]">Storefront ↗</Link>
            <LogoutButton />
          </div>
        </div>
        <nav className="mx-auto flex max-w-[1320px] flex-wrap gap-0 overflow-x-auto border-t border-[var(--t-line)] px-6">
          {links.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <Link key={item.href} href={item.href} className={"border-b-2 px-3 py-2.5 text-[11px] font-semibold " + (active ? "border-[var(--t-accent)] text-[var(--t-ink)]" : "border-transparent text-[var(--t-muted)] hover:text-[var(--t-ink)]")}>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-[1320px] px-6 py-8">{children}</main>
    </div>
  );
}

export function DashboardShellV7({ children }: { children: ReactNode }) {
  const { cinema_name } = useTenantTheme();
  const pathname = usePathname();
  const links = useVisibleDashboardLinks();

  return (
    <div className="min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]">
      <header className="border-b border-[var(--t-line)] bg-[var(--t-bg-2)]">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-6 py-4 font-mono">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <Link href="/movies" className="font-display text-lg font-semibold text-[var(--t-accent)]">{cinema_name}</Link>
            <span className="text-[10px] uppercase tracking-[0.1em] text-[var(--t-muted)]">:: {getSectionTitle(pathname)}</span>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <Link href="/movies" className="text-[var(--t-accent-2)]">storefront ↗</Link>
            <LogoutButton />
          </div>
        </div>
        <nav className="mx-auto flex max-w-[1320px] flex-wrap gap-1 overflow-x-auto border-t border-[var(--t-line-soft)] px-6 py-2 font-mono">
          {links.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <Link key={item.href} href={item.href} className={"shrink-0 rounded-[var(--t-radius-btn)] border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] " + (active ? "border-[var(--t-accent-2)] bg-[var(--t-accent-2)] text-[var(--t-bg)]" : "border-transparent text-[var(--t-muted)] hover:border-[var(--t-line)] hover:text-[var(--t-ink)]")}>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-[1320px] px-6 py-8">{children}</main>
    </div>
  );
}
