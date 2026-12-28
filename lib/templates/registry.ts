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
  starlite: () => import("@/components/templates/starlite").then((m) => m.bundle),
  sprocket: () => import("@/components/templates/sprocket").then((m) => m.bundle),
  giallo: () => import("@/components/templates/giallo").then((m) => m.bundle),
  "nouvelle-vague": () => import("@/components/templates/nouvelle-vague").then((m) => m.bundle),
  masala: () => import("@/components/templates/masala").then((m) => m.bundle),
  kowloon: () => import("@/components/templates/kowloon").then((m) => m.bundle),
  han: () => import("@/components/templates/han").then((m) => m.bundle),
  frontier: () => import("@/components/templates/frontier").then((m) => m.bundle),
  hardboiled: () => import("@/components/templates/hardboiled").then((m) => m.bundle),
  orbital: () => import("@/components/templates/orbital").then((m) => m.bundle),
  grindhouse: () => import("@/components/templates/grindhouse").then((m) => m.bundle),
  toonhouse: () => import("@/components/templates/toonhouse").then((m) => m.bundle),
  nordlys: () => import("@/components/templates/nordlys").then((m) => m.bundle),
  "cinema-misr": () => import("@/components/templates/cinema-misr").then((m) => m.bundle),
  rewind: () => import("@/components/templates/rewind").then((m) => m.bundle),
  pavilion: () => import("@/components/templates/pavilion").then((m) => m.bundle),
  kaiju: () => import("@/components/templates/kaiju").then((m) => m.bundle),
  lucha: () => import("@/components/templates/lucha").then((m) => m.bundle),
  lagos: () => import("@/components/templates/lagos").then((m) => m.bundle),
  caligari: () => import("@/components/templates/caligari").then((m) => m.bundle),
  zine: () => import("@/components/templates/zine").then((m) => m.bundle),
  proscenium: () => import("@/components/templates/proscenium").then((m) => m.bundle),
  teletext: () => import("@/components/templates/teletext").then((m) => m.bundle),
  archive: () => import("@/components/templates/archive").then((m) => m.bundle),
  tropicalia: () => import("@/components/templates/tropicalia").then((m) => m.bundle),
  rooftop: () => import("@/components/templates/rooftop").then((m) => m.bundle),
  subtitles: () => import("@/components/templates/subtitles").then((m) => m.bundle),
  bergfilm: () => import("@/components/templates/bergfilm").then((m) => m.bundle),
  polski: () => import("@/components/templates/polski").then((m) => m.bundle),
  inflight: () => import("@/components/templates/inflight").then((m) => m.bundle),
  "insert-coin": () => import("@/components/templates/insert-coin").then((m) => m.bundle),
  "dot-matrix": () => import("@/components/templates/dot-matrix").then((m) => m.bundle),
  "party-menu": () => import("@/components/templates/party-menu").then((m) => m.bundle),
  versus: () => import("@/components/templates/versus").then((m) => m.bundle),
  "split-time": () => import("@/components/templates/split-time").then((m) => m.bundle),
  "beat-lane": () => import("@/components/templates/beat-lane").then((m) => m.bundle),
  "dungeon-grid": () => import("@/components/templates/dungeon-grid").then((m) => m.bundle),
  "hex-command": () => import("@/components/templates/hex-command").then((m) => m.bundle),
  deckbound: () => import("@/components/templates/deckbound").then((m) => m.bundle),
  "combo-pop": () => import("@/components/templates/combo-pop").then((m) => m.bundle),
  blueprint: () => import("@/components/templates/blueprint").then((m) => m.bundle),
  herbarium: () => import("@/components/templates/herbarium").then((m) => m.bundle),
  "contact-sheet": () => import("@/components/templates/contact-sheet").then((m) => m.bundle),
  "metro-map": () => import("@/components/templates/metro-map").then((m) => m.bundle),
  "front-page": () => import("@/components/templates/front-page").then((m) => m.bundle),
  "long-player": () => import("@/components/templates/long-player").then((m) => m.bundle),
  "weather-desk": () => import("@/components/templates/weather-desk").then((m) => m.bundle),
  sonar: () => import("@/components/templates/sonar").then((m) => m.bundle),
  "pattern-cut": () => import("@/components/templates/pattern-cut").then((m) => m.bundle),
  "big-top": () => import("@/components/templates/big-top").then((m) => m.bundle),
  clockwork: () => import("@/components/templates/clockwork").then((m) => m.bundle),
  "star-atlas": () => import("@/components/templates/star-atlas").then((m) => m.bundle),
  "red-diagonal": () => import("@/components/templates/red-diagonal").then((m) => m.bundle),
  bauhaus: () => import("@/components/templates/bauhaus").then((m) => m.bundle),
  airmail: () => import("@/components/templates/airmail").then((m) => m.bundle),
  "radio-log": () => import("@/components/templates/radio-log").then((m) => m.bundle),
  "flash-sheet": () => import("@/components/templates/flash-sheet").then((m) => m.bundle),
  "motor-court": () => import("@/components/templates/motor-court").then((m) => m.bundle),
  "blue-note": () => import("@/components/templates/blue-note").then((m) => m.bundle),
  chalkboard: () => import("@/components/templates/chalkboard").then((m) => m.bundle),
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
