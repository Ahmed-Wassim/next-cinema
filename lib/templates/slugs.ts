export const TEMPLATE_SLUGS = [
  "gilded-reel", "popcut", "kino", "neon-plex", "aura", "terminal", "roxy-70s", "volta-editorial",
  "palms", "nocturne", "cineblok", "solara", "silver-screen", "komorebi", "ember", "starlite",
  "sprocket", "giallo", "nouvelle-vague", "masala", "kowloon", "han", "frontier", "hardboiled",
  "orbital", "grindhouse", "toonhouse", "nordlys", "cinema-misr", "rewind", "pavilion", "kaiju",
  "lucha", "lagos", "caligari", "zine", "proscenium", "teletext", "archive", "tropicalia",
  "rooftop", "subtitles", "bergfilm", "polski", "inflight", "insert-coin", "dot-matrix",
  "party-menu", "versus", "split-time", "beat-lane", "dungeon-grid", "hex-command", "deckbound",
  "combo-pop", "blueprint", "herbarium", "contact-sheet", "metro-map", "front-page", "long-player",
  "weather-desk", "sonar", "pattern-cut", "big-top", "clockwork", "star-atlas", "red-diagonal",
  "bauhaus", "airmail", "radio-log", "flash-sheet", "motor-court", "blue-note", "chalkboard",
] as const;

export type TemplateSlug = (typeof TEMPLATE_SLUGS)[number];

// The first 15 templates ship with their own hero markup in HomeViewHost.
export const TEMPLATE_GENERIC_HERO_SLUGS: ReadonlySet<TemplateSlug> = new Set([
  "aura", "cineblok", "ember", "gilded-reel", "kino", "komorebi", "neon-plex",
  "nocturne", "palms", "popcut", "roxy-70s", "silver-screen", "solara", "terminal",
  "volta-editorial",
]);
