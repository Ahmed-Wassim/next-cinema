"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useTenantTheme } from "@/components/tenant-theme-provider";
import { getTemplateSlots } from "@/lib/templates/registry";
import type { TemplateMovieBookingViewProps } from "@/components/templates/types";
import { TEMPLATE_GENERIC_HERO_SLUGS } from "@/lib/templates/slugs";


export function StorefrontLayoutHost({ children }: { children: ReactNode }) {
  const { template } = useTenantTheme();
  const { StorefrontLayout } = getTemplateSlots(template.slug);
  return <StorefrontLayout>{children}</StorefrontLayout>;
}

export function HomeViewHost() {
  const { template, cinema_name, content } = useTenantTheme();
  const { HomeView } = getTemplateSlots(template.slug);
  const hasGenericHero = TEMPLATE_GENERIC_HERO_SLUGS.has(template.slug);

  return (
    <>
      {hasGenericHero ? (
        <section className="mx-auto max-w-[1200px] px-7 pb-10 pt-12 sm:pb-14 sm:pt-16">
          <div className="max-w-3xl">
            <p className="text-sm text-[var(--t-muted)]">{content?.tagline || `Welcome to ${cinema_name}`}</p>
            <h1 className="font-display mt-3 text-4xl font-semibold leading-tight sm:text-6xl">
              {content?.hero_title || "Find your next film."}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-[var(--t-muted)] sm:text-base">
              {content?.hero_description || "Browse what is showing and choose a showtime."}
            </p>
            <Link
              href="#featured-film"
              className="mt-6 inline-flex min-h-11 items-center border border-[var(--t-line)] px-5 py-2 text-sm font-semibold text-[var(--t-accent)] transition-colors hover:bg-[var(--t-accent)] hover:text-[var(--t-accent-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--t-accent)]"
            >
              Explore films
            </Link>
          </div>
        </section>
      ) : null}
      <div id="featured-film"><HomeView /></div>
    </>
  );
}

export function MovieBookingViewHost(props: TemplateMovieBookingViewProps) {
  const { template } = useTenantTheme();
  const { MovieBookingView } = getTemplateSlots(template.slug);
  return <MovieBookingView {...props} />;
}

export function AuthLayoutHost({ children }: { children: ReactNode }) {
  const { template } = useTenantTheme();
  const { AuthLayout } = getTemplateSlots(template.slug);
  return <AuthLayout>{children}</AuthLayout>;
}

export function DashboardShellHost({ children }: { children: ReactNode }) {
  const { template } = useTenantTheme();
  const { DashboardShell } = getTemplateSlots(template.slug);
  return <DashboardShell>{children}</DashboardShell>;
}

export function DashboardOverviewHost() {
  const { template } = useTenantTheme();
  const { DashboardOverviewView } = getTemplateSlots(template.slug);
  return <DashboardOverviewView />;
}
