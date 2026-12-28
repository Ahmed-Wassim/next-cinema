"use client";

import { useTenantTheme } from "@/components/tenant-theme-provider";

export function useTemplateContent(defaults: {
  tagline: string;
  title: string;
  sub: string;
  filmsLabel: string;
}) {
  const { content } = useTenantTheme();

  return {
    tagline: content?.tagline || defaults.tagline,
    title: content?.hero_title || defaults.title,
    sub: content?.hero_description || defaults.sub,
    filmsLabel: content?.films_label || defaults.filmsLabel,
  };
}
