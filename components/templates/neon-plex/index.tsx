"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useTenantTheme } from "@/components/tenant-theme-provider";
import { LogoutButton } from "@/components/logout-button";
import { MovieBookingFlow } from "@/components/home/MovieBookingFlow";
import { useMoviesCatalog } from "@/hooks/use-movies-catalog";
import {
  formatDashboardCurrency,
  formatPaymentAmount,
  formatShowtimeDate,
  useDashboardOverview,
} from "@/hooks/use-dashboard-overview";
import {
  getSectionTitle,
  isNavActive,
  DashboardMovieShelf,
  FeaturedFilm,
  MoviePosterArt,
  TemplateRevenueChart,
  useVisibleDashboardLinks,
} from "@/components/templates/shared/template-helpers";
import type {
  TemplateBundle,
  TemplateMovieBookingViewProps,
} from "@/components/templates/types";

function Scanlines() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 opacity-40"
      style={{
        background:
          "repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 3px)",
      }}
    />
  );
}

function StorefrontLayout({ children }: { children: ReactNode }) {
  const { cinema_name } = useTenantTheme();
  return (
    <div className="min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]">
      <Scanlines />
      <header className="sticky top-0 z-40 border-b border-[var(--t-line)] bg-[var(--t-bg)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link href="/movies" className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 rotate-45 items-center justify-center border-2 border-[var(--t-accent)]"
              style={{ boxShadow: "0 0 14px var(--t-accent)" }}
            >
              <span className="-rotate-45 text-sm text-[var(--t-accent-2)]">▲</span>
            </span>
            <span>
              <span className="block font-display text-lg font-extrabold tracking-[0.14em] text-[var(--t-accent-2)]" style={{ textShadow: "0 0 12px var(--t-accent-2)" }}>
                {cinema_name.toUpperCase()}
              </span>
              <span className="block text-[9px] uppercase tracking-[0.36em] text-[var(--t-muted)]">
                Synthwave Cinema
              </span>
            </span>
          </Link>
          <nav className="flex gap-2">
            <Link
              href="/movies"
              className="border border-[var(--t-accent)] px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--t-accent)]"
              style={{ boxShadow: "0 0 12px color-mix(in srgb, var(--t-accent) 45%, transparent)" }}
            >
              Movies
            </Link>
            <Link
              href="/login"
              className="border border-[var(--t-line-soft)] px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--t-muted)] hover:border-[var(--t-accent-2)] hover:text-[var(--t-accent-2)]"
            >
              Login
            </Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mt-16 border-t border-[var(--t-line)] px-6 py-8 text-center text-xs tracking-[0.2em] text-[var(--t-muted)]">
        {cinema_name.toUpperCase()} · SYS © {new Date().getFullYear()}
      </footer>
    </div>
  );
}

function HomeView() {
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();

  return (
    <div>
      <section className="relative overflow-hidden border-b border-[var(--t-line)] px-6 py-24 text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(to right, var(--t-line-soft) 1px, transparent 1px), linear-gradient(to bottom, var(--t-line-soft) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="relative mx-auto max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.38em] text-[var(--t-accent-2)]">
            Live Transmission · {cinema_name}
          </p>
          <h1
            className="font-display mt-5 text-4xl font-black uppercase tracking-[0.1em] sm:text-6xl"
            style={{ textShadow: "0 0 24px color-mix(in srgb, var(--t-accent) 60%, transparent)" }}
          >
            Enter The <span className="text-[var(--t-accent)]">Screen</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-[var(--t-muted)]">
            High-voltage cinema bookings with live seat locking and instant digital tickets.
          </p>
          <a
            href="#deck"
            className="font-display mt-8 inline-block border-2 border-[var(--t-accent-2)] bg-[var(--t-accent-2)] px-8 py-3 text-xs font-bold uppercase tracking-[0.22em] text-[var(--t-accent-ink)]"
            style={{ boxShadow: "0 0 22px color-mix(in srgb, var(--t-accent-2) 55%, transparent)" }}
          >
            Explore Films
          </a>
        </div>
      </section>

      <FeaturedFilm movie={movies[0]} variant="cards" />

      <section id="deck" className="mx-auto max-w-[1200px] px-6 py-16">
        <h2 className="font-display mb-8 text-2xl font-bold uppercase tracking-[0.14em] text-[var(--t-accent-2)]">
          ◈ Now Playing
        </h2>
        {error ? (
          <div className="border border-[var(--t-accent)] bg-[var(--t-surface)] p-6 text-center">
            {error} <button onClick={() => void reload()} className="ml-2 underline text-[var(--t-accent-2)]">Retry</button>
          </div>
        ) : isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-96 animate-pulse border border-[var(--t-line-soft)] bg-[var(--t-surface)]" />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {movies.map((movie, idx) => (
              <Link
                key={movie.id}
                href={`/movies/${movie.id}`}
                onClick={() => selectMovie(movie.id)}
                className="group overflow-hidden border border-[var(--t-line-soft)] bg-[var(--t-surface)] transition hover:-translate-y-1 hover:border-[var(--t-accent)]"
                style={{ boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }}
              >
                <MoviePosterArt movie={movie} index={idx} aspect="aspect-[3/4]" />
                <div className="p-4">
                  <h3 className="font-display text-base font-bold uppercase tracking-wide group-hover:text-[var(--t-accent-2)]">
                    {movie.title}
                  </h3>
                  <div className="mt-2 flex items-center justify-between text-xs text-[var(--t-muted)]">
                    <span>{movie.genres?.[0] ?? "SCI-FI"}</span>
                    <span className="font-bold text-[var(--t-accent)]">BOOK ▸</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function MovieBookingView({ movie, showtimes }: TemplateMovieBookingViewProps) {
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10">
      <div className="mb-10 grid gap-8 md:grid-cols-[300px_1fr]">
        <div className="border-2 border-[var(--t-accent)] p-1" style={{ boxShadow: "0 0 22px color-mix(in srgb, var(--t-accent) 40%, transparent)" }}>
          <MoviePosterArt movie={movie} aspect="aspect-[3/4]" priority />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[var(--t-accent-2)]">◈ Now Screening</p>
          <h1 className="font-display mt-3 text-4xl font-black uppercase tracking-wider">{movie.title}</h1>
          {movie.overview ? <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--t-muted)]">{movie.overview}</p> : null}
        </div>
      </div>
      <MovieBookingFlow movieId={movie.id} showtimes={showtimes} />
    </div>
  );
}

function AuthLayout({ children }: { children: ReactNode }) {
  const { cinema_name } = useTenantTheme();
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--t-bg)] p-6">
      <Scanlines />
      <div className="w-full max-w-md border border-[var(--t-accent)] bg-[var(--t-surface)] p-8" style={{ boxShadow: "0 0 28px color-mix(in srgb, var(--t-accent) 30%, transparent)" }}>
        <div className="font-display mb-6 text-center text-xl font-black tracking-[0.18em] text-[var(--t-accent-2)]">
          {cinema_name.toUpperCase()}
        </div>
        {children}
      </div>
    </div>
  );
}

function DashboardShell({ children }: { children: ReactNode }) {
  const { cinema_name } = useTenantTheme();
  const pathname = usePathname();
  const links = useVisibleDashboardLinks();

  return (
    <div className="min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]">
      <Scanlines />
      <div className="grid min-h-screen md:grid-cols-[240px_1fr]">
        <aside className="flex flex-col border-b border-[var(--t-line)] bg-[var(--t-bg-2)] p-5 md:border-b-0 md:border-r">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-9 w-9 rotate-45 items-center justify-center border-2 border-[var(--t-accent)]" style={{ boxShadow: "0 0 12px var(--t-accent)" }}>
              <span className="-rotate-45 text-xs text-[var(--t-accent-2)]">▲</span>
            </span>
            <div>
              <div className="font-display text-sm font-black tracking-[0.12em] text-[var(--t-accent-2)]">{cinema_name.toUpperCase()}</div>
              <div className="text-[9px] uppercase tracking-[0.3em] text-[var(--t-muted)]">Control Deck</div>
            </div>
          </div>
          <nav className="flex flex-1 flex-wrap gap-1.5 md:flex-col md:flex-nowrap">
            {links.map((item) => {
              const active = isNavActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`border px-3 py-2 text-xs font-bold uppercase tracking-[0.14em] transition ${
                    active
                      ? "border-[var(--t-accent)] bg-[var(--t-accent)]/15 text-[var(--t-accent)]"
                      : "border-transparent text-[var(--t-muted)] hover:text-[var(--t-accent-2)]"
                  }`}
                  style={active ? { boxShadow: "0 0 12px color-mix(in srgb, var(--t-accent) 40%, transparent)" } : undefined}
                >
                  ◈ {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-6 border-t border-[var(--t-line-soft)] pt-4">
            <p className="mb-3 text-[10px] tracking-[0.2em] text-[var(--t-muted)]">SYS ONLINE · RETRO</p>
            <LogoutButton />
          </div>
        </aside>
        <div className="min-w-0">
          <header className="flex items-center justify-between border-b border-[var(--t-line)] px-7 py-4">
            <span className="font-display text-sm font-bold uppercase tracking-[0.18em] text-[var(--t-accent-2)]">
              {getSectionTitle(pathname)}
            </span>
            <Link href="/movies" className="border border-[var(--t-line)] px-3 py-1.5 text-xs uppercase tracking-[0.16em] text-[var(--t-accent)]">
              Storefront ↗
            </Link>
          </header>
          <main className="px-7 py-7">{children}</main>
        </div>
      </div>
    </div>
  );
}

function DashboardOverviewView() {
  const ov = useDashboardOverview();
  return (
    <div className="space-y-6">
      <DashboardMovieShelf movies={ov.canViewMovies ? ov.data?.movies.value?.rows ?? [] : []} variant="cards" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { k: "Revenue", v: ov.canViewAnalytics && ov.data?.trends.value ? formatDashboardCurrency(ov.totalRevenue) : ov.metricDisplay(ov.canViewAnalytics, ov.data?.trends, () => "—"), c: "var(--t-accent-2)" },
          { k: "Bookings", v: ov.totalBookings !== null ? ov.totalBookings.toLocaleString() : ov.metricDisplay(ov.canViewAnalytics, ov.data?.conversion, () => "—"), c: "var(--t-accent)" },
          { k: "Showtimes", v: ov.metricDisplay(ov.canViewShowtimes, ov.data?.showtimes, (s) => s.total.toLocaleString()), c: "var(--t-warning)" },
          { k: "Films", v: ov.metricDisplay(ov.canViewMovies, ov.data?.movies, (m) => m.total.toLocaleString()), c: "var(--t-success)" },
        ].map((s) => (
          <div key={s.k} className="border bg-[var(--t-surface)] p-5" style={{ borderColor: s.c }}>
            <div className="text-[10px] uppercase tracking-[0.25em] text-[var(--t-muted)]">{s.k}</div>
            <div className="font-display mt-2 text-2xl font-black" style={{ color: s.c }}>{s.v}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="border border-[var(--t-line)] bg-[var(--t-surface)] p-5">
          <h2 className="font-display mb-4 text-sm uppercase tracking-[0.2em] text-[var(--t-accent-2)]">Weekly Revenue</h2>
          <TemplateRevenueChart data={ov.chartData} variant="bar" />
        </div>
        <div className="border border-[var(--t-line)] bg-[var(--t-surface)] p-5">
          <h2 className="font-display mb-4 text-sm uppercase tracking-[0.2em] text-[var(--t-accent)]">Upcoming</h2>
          <ul className="divide-y divide-[var(--t-line-soft)] text-xs">
            {ov.upcomingShowtimes.map((s) => (
              <li key={s.id} className="flex justify-between py-2.5">
                <span>{ov.movieTitles.get(s.movie_id) ?? `Film #${s.movie_id}`}</span>
                <span className="text-[var(--t-accent-2)]">{formatShowtimeDate(s.start_time)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border border-[var(--t-line)] bg-[var(--t-surface)] p-5">
        <h2 className="font-display mb-3 text-sm uppercase tracking-[0.2em]">Recent Payments</h2>
        {ov.data?.payments.value?.map((p) => (
          <div key={p.id} className="flex justify-between border-b border-[var(--t-line-soft)] py-2 text-xs last:border-b-0">
            <span>#{p.booking_id} · {p.booking?.customer?.name ?? "Guest"}</span>
            <span className="text-[var(--t-accent-2)]">{formatPaymentAmount(p)} · {p.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export const bundle: TemplateBundle = {
  slug: "neon-plex",
  StorefrontLayout,
  HomeView,
  MovieBookingView,
  AuthLayout,
  DashboardShell,
  DashboardOverviewView,
};
