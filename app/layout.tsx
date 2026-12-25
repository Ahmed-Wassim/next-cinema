import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getServerTenantTheme } from "@/lib/theme-server";
import { buildThemeVarsCss } from "@/lib/templates/css-vars";
import { TenantThemeProvider } from "@/components/tenant-theme-provider";

export async function generateMetadata(): Promise<Metadata> {
  const theme = await getServerTenantTheme();
  const brand = theme.cinema_name;

  return {
    title: {
      default: `${brand} — Cinema booking & management`,
      template: `%s · ${brand}`,
    },
    description: `Discover movies, book seats, and manage ${brand}.`,
    applicationName: brand,
    appleWebApp: {
      capable: true,
      title: brand,
      statusBarStyle:
        theme.palette.color_mode === "dark" ? "black-translucent" : "default",
    },
    icons: {
      icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
      apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
    },
    openGraph: {
      title: `${brand} — Now showing`,
      description: `Discover movies and book seats at ${brand}.`,
      siteName: brand,
      type: "website",
    },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const theme = await getServerTenantTheme();
  return {
    themeColor: theme.palette.tokens?.["--t-bg"] ?? "#081510",
    width: "device-width",
    initialScale: 1,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const theme = await getServerTenantTheme();
  const isDark = theme.palette.color_mode === "dark";
  const themeCss = buildThemeVarsCss(theme);

  return (
    <html
      lang="en"
      data-template={theme.template.slug}
      data-palette={theme.palette.slug}
      className={isDark ? "h-full antialiased dark" : "h-full antialiased"}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href={theme.template.google_fonts_url} />
        <style
          id="tenant-theme-vars"
          dangerouslySetInnerHTML={{ __html: themeCss }}
        />
      </head>
      <body className="min-h-screen flex flex-col overflow-x-hidden bg-[var(--t-bg)] text-[var(--t-ink)]">
        <div aria-hidden="true" className="app-backdrop" />
        <TenantThemeProvider theme={theme}>{children}</TenantThemeProvider>
      </body>
    </html>
  );
}
