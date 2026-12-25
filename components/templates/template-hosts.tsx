"use client";

import type { ReactNode } from "react";
import { useTenantTheme } from "@/components/tenant-theme-provider";
import { getTemplateSlots } from "@/lib/templates/registry";
import type { TemplateMovieBookingViewProps } from "@/components/templates/types";

export function StorefrontLayoutHost({ children }: { children: ReactNode }) {
  const { template } = useTenantTheme();
  const { StorefrontLayout } = getTemplateSlots(template.slug);
  return <StorefrontLayout>{children}</StorefrontLayout>;
}

export function HomeViewHost() {
  const { template } = useTenantTheme();
  const { HomeView } = getTemplateSlots(template.slug);
  return <HomeView />;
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
