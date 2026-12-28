export type TemplateSlug =
  | "gilded-reel"
  | "popcut"
  | "kino"
  | "neon-plex"
  | "aura"
  | "terminal"
  | "roxy-70s"
  | "volta-editorial"
  | "palms"
  | "nocturne"
  | "cineblok"
  | "solara"
  | "silver-screen"
  | "komorebi"
  | "ember"
  | "starlite"
  | "sprocket"
  | "giallo"
  | "nouvelle-vague"
  | "masala"
  | "kowloon"
  | "han"
  | "frontier"
  | "hardboiled"
  | "orbital"
  | "grindhouse"
  | "toonhouse"
  | "nordlys"
  | "cinema-misr"
  | "rewind"
  | "pavilion"
  | "kaiju"
  | "lucha"
  | "lagos"
  | "caligari"
  | "zine"
  | "proscenium"
  | "teletext"
  | "archive"
  | "tropicalia"
  | "rooftop"
  | "subtitles"
  | "bergfilm"
  | "polski"
  | "inflight"
  | "insert-coin"
  | "dot-matrix"
  | "party-menu"
  | "versus"
  | "split-time"
  | "beat-lane"
  | "dungeon-grid"
  | "hex-command"
  | "deckbound"
  | "combo-pop"
  | "blueprint"
  | "herbarium"
  | "contact-sheet"
  | "metro-map"
  | "front-page"
  | "long-player"
  | "weather-desk"
  | "sonar"
  | "pattern-cut"
  | "big-top"
  | "clockwork"
  | "star-atlas"
  | "red-diagonal"
  | "bauhaus"
  | "airmail"
  | "radio-log"
  | "flash-sheet"
  | "motor-court"
  | "blue-note"
  | "chalkboard";

export type TemplateLayoutType =
  | "topbar"
  | "sidebar"
  | "bento"
  | "table"
  | "terminal"
  | "stage"
  | "split";

export type ColorMode = "dark" | "light";

export interface TemplateConfig {
  id: number;
  slug: TemplateSlug;
  name: string;
  description?: string | null;
  layout_type: TemplateLayoutType;
  font_display: string;
  font_body: string;
  google_fonts_url: string;
  color_mode: ColorMode;
  is_paid: boolean;
  price?: string | null;
  currency: string;
  meta?: {
    poster_ratio?: string;
    tagline?: string;
    [key: string]: unknown;
  };
}

export interface PaletteConfig {
  id: number;
  slug: string;
  name: string;
  color_mode: ColorMode;
  swatches: string[];
  tokens: Record<string, string>;
  is_default?: boolean;
}

export interface SiteContent {
  tagline?: string;
  hero_title?: string;
  hero_description?: string;
  films_label?: string;
}

export interface TenantTheme {
  tenant_id: string;
  cinema_name: string;
  content: SiteContent;
  template: TemplateConfig;
  palette: PaletteConfig;
}

export interface ThemeCatalogTemplate extends TemplateConfig {
  is_unlocked: boolean;
  palettes: PaletteConfig[];
}

export type ThemeChangeRequestStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled";

export interface ThemeChangeRequestItem {
  id: number;
  status: ThemeChangeRequestStatus;
  tenant_note: string | null;
  admin_note: string | null;
  requested_by_name: string | null;
  reviewed_at: string | null;
  created_at: string | null;
  current_template: { id: number; slug: TemplateSlug; name: string } | null;
  current_palette: {
    id: number;
    slug: string;
    name: string;
    swatches: string[];
  } | null;
  requested_template: { id: number; slug: TemplateSlug; name: string } | null;
  requested_palette: {
    id: number;
    slug: string;
    name: string;
    swatches: string[];
  } | null;
}

export interface AppearanceOverviewResponse {
  current: TenantTheme;
  unlocked_template_ids: number[];
  pending_request: ThemeChangeRequestItem | null;
  history: ThemeChangeRequestItem[];
}
