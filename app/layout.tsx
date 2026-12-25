import type { Metadata, Viewport } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ThemeSwitcher from "../components/theme-switcher";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const display = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "900"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: "Lumière — Cinema booking & tenant dashboard",
    template: "%s · Lumière",
  },
  description:
    "Discover movies, book premium seats, and manage branches, halls, and showtimes",
  applicationName: "Lumière",
  appleWebApp: {
    capable: true,
    title: "Lumière",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    title: "Lumière — Opening night, every night",
    description:
      "Discover movies, book premium seats, and manage branches, halls, and showtimes",
    siteName: "Lumière",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Lumière — Cinema booking",
    description:
      "Discover movies, book premium seats, and manage branches, halls, and showtimes",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1eee5" },
    { media: "(prefers-color-scheme: dark)", color: "#17151e" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="luxe"
      className={`${geistSans.variable} ${geistMono.variable} ${display.variable} h-full antialiased dark`}
    >
      <body className="min-h-screen flex flex-col overflow-x-hidden bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <div aria-hidden="true" className="app-backdrop" />
        {children}
        <ThemeSwitcher />
      </body>
    </html>
  );
}
