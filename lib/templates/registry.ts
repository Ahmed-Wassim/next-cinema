"use client";

import dynamic from "next/dynamic";
import { createElement, type ComponentType, type ReactNode } from "react";
import type { TemplateSlug } from "@/types/theme";
import type {
  TemplateBundle,
  TemplateMovieBookingViewProps,
} from "@/components/templates/types";

type Loader = () => Promise<TemplateBundle>;

const loaders: Record<TemplateSlug, Loader> = {
  "gilded-reel": () => import("@/components/templates/gilded-reel").then((m) => m.bundle),
  popcut: () => import("@/components/templates/popcut").then((m) => m.bundle),
  kino: () => import("@/components/templates/kino").then((m) => m.bundle),
  "neon-plex": () => import("@/components/templates/neon-plex").then((m) => m.bundle),
  aura: () => import("@/components/templates/aura").then((m) => m.bundle),
  terminal: () => import("@/components/templates/terminal").then((m) => m.bundle),
  "roxy-70s": () => import("@/components/templates/roxy-70s").then((m) => m.bundle),
  "volta-editorial": () => import("@/components/templates/volta-editorial").then((m) => m.bundle),
  palms: () => import("@/components/templates/palms").then((m) => m.bundle),
  nocturne: () => import("@/components/templates/nocturne").then((m) => m.bundle),
  cineblok: () => import("@/components/templates/cineblok").then((m) => m.bundle),
  solara: () => import("@/components/templates/solara").then((m) => m.bundle),
  "silver-screen": () => import("@/components/templates/silver-screen").then((m) => m.bundle),
  komorebi: () => import("@/components/templates/komorebi").then((m) => m.bundle),
  ember: () => import("@/components/templates/ember").then((m) => m.bundle),
};

interface DynamicTemplateSlots {
  StorefrontLayout: ComponentType<{ children: ReactNode }>;
  HomeView: ComponentType;
  MovieBookingView: ComponentType<TemplateMovieBookingViewProps>;
  AuthLayout: ComponentType<{ children: ReactNode }>;
  DashboardShell: ComponentType<{ children: ReactNode }>;
  DashboardOverviewView: ComponentType;
}

const slotCache = new Map<TemplateSlug, DynamicTemplateSlots>();

function makeSlots(slug: TemplateSlug): DynamicTemplateSlots {
  const load = loaders[slug];
  const loadingBox = () =>
    createElement("div", {
      className: "min-h-[40vh] w-full animate-pulse bg-[var(--t-bg)]",
    });

  return {
    StorefrontLayout: dynamic(() => load().then((b) => b.StorefrontLayout), {
      loading: loadingBox,
    }),
    HomeView: dynamic(() => load().then((b) => b.HomeView), {
      loading: loadingBox,
    }),
    MovieBookingView: dynamic(() => load().then((b) => b.MovieBookingView), {
      loading: loadingBox,
    }),
    AuthLayout: dynamic(() => load().then((b) => b.AuthLayout), {
      loading: loadingBox,
    }),
    DashboardShell: dynamic(() => load().then((b) => b.DashboardShell), {
      loading: loadingBox,
    }),
    DashboardOverviewView: dynamic(
      () => load().then((b) => b.DashboardOverviewView),
      { loading: loadingBox },
    ),
  };
}

export function getTemplateSlots(slug: TemplateSlug): DynamicTemplateSlots {
  let cached = slotCache.get(slug);
  if (!cached) {
    cached = makeSlots(slug);
    slotCache.set(slug, cached);
  }
  return cached;
}
