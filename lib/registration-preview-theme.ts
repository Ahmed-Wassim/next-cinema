import type { TenantTheme } from "@/types/theme";

const templateSlugs = [
  "gilded-reel", "popcut", "kino", "neon-plex", "aura", "terminal",
  "roxy-70s", "volta-editorial", "palms", "nocturne", "cineblok",
  "solara", "silver-screen", "komorebi", "ember",
  "starlite", "sprocket", "giallo", "nouvelle-vague", "masala",
  "kowloon", "han", "frontier", "hardboiled", "orbital",
  "grindhouse", "toonhouse", "nordlys", "cinema-misr", "rewind",
  "pavilion", "kaiju", "lucha", "lagos", "caligari", "zine", "proscenium", "teletext", "archive", "tropicalia", "rooftop", "subtitles", "bergfilm", "polski", "inflight",
  "insert-coin", "dot-matrix", "party-menu", "versus", "split-time", "beat-lane", "dungeon-grid", "hex-command", "deckbound", "combo-pop", "blueprint", "herbarium", "contact-sheet", "metro-map", "front-page", "long-player", "weather-desk", "sonar", "pattern-cut", "big-top", "clockwork", "star-atlas", "red-diagonal", "bauhaus", "airmail", "radio-log", "flash-sheet", "motor-court", "blue-note", "chalkboard",
] as const;
const layoutTypes = ["topbar", "sidebar", "bento", "table", "terminal", "stage", "split"] as const;

const tokenNames = [
  "--t-bg", "--t-bg-2", "--t-surface", "--t-surface-2", "--t-ink",
  "--t-muted", "--t-line", "--t-line-soft", "--t-accent", "--t-accent-2",
  "--t-accent-3", "--t-accent-ink", "--t-danger", "--t-success",
  "--t-warning", "--t-effect-1", "--t-effect-2",
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isColor(value: unknown): value is string {
  return typeof value === "string" && (
    /^#[\da-f]{3,8}$/i.test(value) || /^rgba?\([\d.,\s%]+\)$/i.test(value)
  );
}

export function parseRegistrationPreviewTheme(value: string | null): TenantTheme | null {
  if (!value || value.length > 16000) return null;

  try {
    const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const bytes = Uint8Array.from(atob(padded), (character) => character.charCodeAt(0));
    const input: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!isRecord(input) || !isRecord(input.template) || !isRecord(input.palette)) return null;

    const template = input.template;
    const palette = input.palette;
    if (!templateSlugs.includes(template.slug as (typeof templateSlugs)[number])) return null;
    if (!layoutTypes.includes(template.layout_type as (typeof layoutTypes)[number])) return null;
    if (!isRecord(palette.tokens)) return null;

    const tokens: Record<string, string> = {};
    for (const name of tokenNames) {
      const token = palette.tokens[name];
      if (!isColor(token)) return null;
      tokens[name] = token;
    }

    const text = (candidate: unknown, fallback: string) =>
      typeof candidate === "string" && candidate.length <= 120 ? candidate : fallback;
    const colorMode = palette.color_mode === "light" ? "light" : "dark";
    const fontDisplay = text(template.font_display, "Georgia");
    const fontBody = text(template.font_body, "Arial");
    if (!/^[\w ,'-]+$/.test(fontDisplay) || !/^[\w ,'-]+$/.test(fontBody)) return null;

    return {
      tenant_id: "registration-preview",
      cinema_name: text(input.cinema_name, "Your Cinema"),
      content: {},
      template: {
        id: Number(template.id) || 0,
        slug: template.slug as TenantTheme["template"]["slug"],
        name: text(template.name, "Cinema"),
        description: text(template.description, ""),
        layout_type: template.layout_type as TenantTheme["template"]["layout_type"],
        font_display: fontDisplay,
        font_body: fontBody,
        google_fonts_url: typeof template.google_fonts_url === "string" && template.google_fonts_url.startsWith("https://fonts.googleapis.com/")
          ? template.google_fonts_url
          : "",
        color_mode: colorMode,
        is_paid: false,
        currency: "USD",
      },
      palette: {
        id: Number(palette.id) || 0,
        slug: text(palette.slug, "preview"),
        name: text(palette.name, "Preview palette"),
        color_mode: colorMode,
        swatches: Array.isArray(palette.swatches)
          ? palette.swatches.filter(isColor).slice(0, 5)
          : [],
        tokens,
      },
    };
  } catch {
    return null;
  }
}
