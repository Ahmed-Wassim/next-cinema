import type { TenantTheme } from "@/types/theme";

export function buildThemeVarsCss(theme: TenantTheme): string {
  const t = theme.palette.tokens;
  const isDark = theme.palette.color_mode === "dark";

  const entries = Object.entries(t)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join("\n");

  return `:root {
  color-scheme: ${isDark ? "dark" : "light"};
${entries}
  --t-font-display: "${theme.template.font_display}", Georgia, serif;
  --t-font-body: "${theme.template.font_body}", system-ui, sans-serif;

  /* Aliases used by shared UI & CRUD components */
  --bg-primary: ${t["--t-bg"]};
  --bg-secondary: ${t["--t-surface"]};
  --bg-tertiary: ${t["--t-surface-2"]};
  --card: ${t["--t-surface"]};
  --card-elevated: ${t["--t-surface-2"]};
  --accent: ${t["--t-accent"]};
  --image-accent: ${t["--t-accent"]};
  --accent-hover: ${t["--t-accent-2"]};
  --accent-soft: color-mix(in srgb, ${t["--t-accent"]} 16%, transparent);
  --accent-ink: ${t["--t-accent-ink"]};
  --primary: ${t["--t-accent"]};
  --secondary: ${t["--t-accent-2"]};
  --danger: ${t["--t-danger"]};
  --danger-soft: color-mix(in srgb, ${t["--t-danger"]} 14%, transparent);
  --danger-ink: ${isDark ? "#ffd6d2" : "#7f1d1d"};
  --success: ${t["--t-success"]};
  --success-soft: color-mix(in srgb, ${t["--t-success"]} 14%, transparent);
  --success-ink: ${isDark ? "#c8f0d9" : "#14532d"};
  --warning: ${t["--t-warning"]};
  --info: ${t["--t-accent-3"]};
  --text-primary: ${t["--t-ink"]};
  --text-secondary: color-mix(in srgb, ${t["--t-ink"]} 78%, ${t["--t-muted"]});
  --text-muted: ${t["--t-muted"]};
  --border: ${t["--t-line"]};
  --panel-border: ${t["--t-line"]};
  --panel-bg: ${t["--t-surface"]};
  --accent-shadow: color-mix(in srgb, ${t["--t-accent"]} 22%, transparent);
  --theme-glow: color-mix(in srgb, ${t["--t-accent"]} 12%, transparent);
  --card-shadow: ${isDark ? "0 18px 45px rgba(0, 0, 0, 0.34)" : "0 14px 34px rgba(15, 23, 42, 0.08)"};
  --background: ${t["--t-bg"]};
  --foreground: ${t["--t-ink"]};
  --surface: ${t["--t-surface"]};
  --surface-soft: ${t["--t-bg-2"]};
  --accent-2: ${t["--t-accent-2"]};
  --accent-3: ${t["--t-accent-3"]};
}`;
}
