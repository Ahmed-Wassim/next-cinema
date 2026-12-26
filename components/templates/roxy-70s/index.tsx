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

function WaveDivider() {
  return (
    <svg viewBox="0 0 1440 42" className="block h-8 w-full" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0,20 C240,42 480,0 720,22 C960,42 1200,4 1440,22 L1440,42 L0,42 Z" fill="var(--t-bg)" />
    </svg>
  );
}

function StorefrontLayout({ children }: { children: ReactNode }) {
  const { cinema_name } = useTenantTheme();
  return (
    <div className="min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]">
      <header className="border-b-[6px] border-[var(--t-line)] bg-[var(--t-accent)]">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link href="/movies" className="flex items-center gap-3.5">
            <span className="font-display flex h-12 w-12 -rotate-6 items-center justify-center rounded-b-lg rounded-t-full border-4 border-[var(--t-line)] bg-[var(--t-bg)] text-xl text-[var(--t-accent)]">
              {cinema_name.slice(0, 1).toUpperCase()}
            </span>
            <span className="font-display text-2xl text-[var(--t-bg)]" style={{ textShadow: "3px 3px 0 var(--t-line)" }}>
              {cinema_name}
            </span>
          </Link>
          <nav className="flex gap-2">
            <Link href="/movies" className="rounded-full border-[3px] border-[var(--t-line)] bg-[var(--t-ink)] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[var(--t-accent-3)]">
              Now Playing
            </Link>
            <Link href="/login" className="rounded-full border-[3px] border-[var(--t-bg)] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[var(--t-bg)]">
              Login
            </Link>
          </nav>
        </div>
        <WaveDivider />
      </header>
      <main>{children}</main>
      <footer className="mt-16 border-t-[6px] border-[var(--t-line)] bg-[var(--t-bg-2)] px-6 py-8 text-center text-sm font-bold">
        <span className="font-display text-xl text-[var(--t-accent)]">{cinema_name}</span>
        <p className="mt-1 text-xs text-[var(--t-muted)]">© {new Date().getFullYear()} · Good vibes, great reels.</p>
      </footer>
    </div>
  );
}

function HomeView() {
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();

  return (
    <div className="mx-auto max-w-[1160px] px-6 py-14">
      <section className="relative mb-14 overflow-hidden rounded-[28px] border-4 border-[var(--t-line)] bg-[var(--t-surface)] p-10 text-center">
        <span aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[var(--t-accent-3)]/50" />
        <p className="text-xs font-bold uppercase tracking-[0.28em] text-[var(--t-accent-2)]">Tonight&apos;s Feature Lineup</p>
        <h1 className="font-display mt-3 text-4xl text-[var(--t-accent)] sm:text-6xl" style={{ textShadow: "2px 2px 0 var(--t-line)" }}>
          See You at {cinema_name}
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-base text-[var(--t-muted)]">
          Warm seats, retro charm, and instant online booking for every screening.
        </p>
        <a href="#reels" className="mt-7 inline-block rounded-full border-[3px] border-[var(--t-line)] bg-[var(--t-accent)] px-8 py-3 text-sm font-bold uppercase text-[var(--t-accent-ink)]">
          Grab Tickets
        </a>
      </section>

      <FeaturedFilm movie={movies[0]} variant="frame" />

      <section id="reels">
        <h2 className="font-display mb-8 text-3xl text-[var(--t-ink)]">On The Marquee</h2>
        {error ? (
          <div className="rounded-3xl border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] p-6">
            {error} <button onClick={() => void reload()} className="ml-2 underline text-[var(--t-accent)]">Retry</button>
          </div>
        ) : isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-96 animate-pulse rounded-[26px] border-4 border-[var(--t-line)] bg-[var(--t-surface)]" />
            ))}
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {movies.map((movie, idx) => (
              <Link
                key={movie.id}
                href={`/movies/${movie.id}`}
                onClick={() => selectMovie(movie.id)}
                className="group overflow-hidden rounded-[26px] border-4 border-[var(--t-line)] bg-[var(--t-surface)] transition hover:-translate-y-1"
              >
                <div className="border-b-4 border-[var(--t-line)]">
                  <MoviePosterArt movie={movie} index={idx} aspect="aspect-[3/4]" />
                </div>
                <div className="p-5">
                  <h3 className="font-display text-xl text-[var(--t-ink)] group-hover:text-[var(--t-accent)]">{movie.title}</h3>
                  <p className="mt-1 text-xs font-bold text-[var(--t-accent-2)]">{(movie.genres ?? []).slice(0, 2).join(" · ") || "Classic"}</p>
                  <span className="mt-4 inline-block rounded-full border-2 border-[var(--t-line)] bg-[var(--t-accent-3)] px-4 py-1.5 text-xs font-bold text-[var(--t-ink)]">
                    Book Seats →
                  </span>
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
    <div className="mx-auto max-w-[1160px] px-6 py-10">
      <div className="mb-10 grid gap-8 rounded-[28px] border-4 border-[var(--t-line)] bg-[var(--t-surface)] p-7 md:grid-cols-[280px_1fr]">
        <MoviePosterArt movie={movie} aspect="aspect-[3/4]" className="rounded-2xl border-4 border-[var(--t-line)]" priority />
        <div>
          <h1 className="font-display text-4xl text-[var(--t-accent)]">{movie.title}</h1>
          {movie.overview ? <p className="mt-4 max-w-xl text-sm leading-7 text-[var(--t-muted)]">{movie.overview}</p> : null}
        </div>
      </div>
      <MovieBookingFlow movieId={movie.id} showtimes={showtimes} />
    </div>
  );
}

function AuthLayout({ children }: { children: ReactNode }) {
  const { cinema_name } = useTenantTheme();
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--t-bg-2)] p-6">
      <div className="w-full max-w-md rounded-[28px] border-4 border-[var(--t-line)] bg-[var(--t-surface)] p-8">
        <div className="font-display mb-6 text-center text-3xl text-[var(--t-accent)]">{cinema_name}</div>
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
      <header className="border-b-[5px] border-[var(--t-line)] bg-[var(--t-accent)] px-6 py-3">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3">
          <Link href="/dashboard" className="font-display text-2xl text-[var(--t-bg)]" style={{ textShadow: "2px 2px 0 var(--t-line)" }}>
            {cinema_name}
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/movies" className="rounded-full border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] px-4 py-1.5 text-xs font-bold">Storefront ↗</Link>
            <LogoutButton />
          </div>
        </div>
      </header>
      <div className="mx-auto flex max-w-[1320px] flex-wrap gap-2 px-6 pt-5">
        {links.map((item) => {
          const active = isNavActive(pathname, item.href);
          return (
            <Link key={item.href} href={item.href} className={`rounded-full border-2 border-[var(--t-line)] px-4 py-1.5 text-xs font-bold ${active ? "bg-[var(--t-ink)] text-[var(--t-accent-3)]" : "bg-[var(--t-surface)] text-[var(--t-ink)]"}`}>
              {item.label}
            </Link>
          );
        })}
      </div>
      <main className="mx-auto max-w-[1320px] px-6 py-7">
        <div className="font-display mb-4 text-2xl text-[var(--t-accent)]">{getSectionTitle(pathname)}</div>
        {children}
      </main>
    </div>
  );
}

function DashboardOverviewView() {
  const ov = useDashboardOverview();
  return (
    <div className="space-y-6">
      <DashboardMovieShelf movies={ov.canViewMovies ? ov.data?.movies.value?.rows ?? [] : []} variant="frame" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { k: "Revenue", v: ov.canViewAnalytics && ov.data?.trends.value ? formatDashboardCurrency(ov.totalRevenue) : ov.metricDisplay(ov.canViewAnalytics, ov.data?.trends, () => "—") },
          { k: "Bookings", v: ov.totalBookings !== null ? ov.totalBookings.toLocaleString() : ov.metricDisplay(ov.canViewAnalytics, ov.data?.conversion, () => "—") },
          { k: "Showtimes", v: ov.metricDisplay(ov.canViewShowtimes, ov.data?.showtimes, (s) => s.total.toLocaleString()) },
          { k: "Films", v: ov.metricDisplay(ov.canViewMovies, ov.data?.movies, (m) => m.total.toLocaleString()) },
        ].map((s) => (
          <div key={s.k} className="rounded-[24px] border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
            <div className="text-xs font-bold uppercase text-[var(--t-accent-2)]">{s.k}</div>
            <div className="font-display mt-2 text-3xl">{s.v}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-[24px] border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
          <h2 className="font-display mb-3 text-xl">Box Office Groove</h2>
          <TemplateRevenueChart data={ov.chartData} variant="bar" radius={10} />
        </div>
        <div className="rounded-[24px] border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
          <h2 className="font-display mb-3 text-xl">Coming Up</h2>
          {ov.upcomingShowtimes.map((s) => (
            <div key={s.id} className="flex justify-between border-b border-[var(--t-line-soft)] py-2 text-xs font-bold last:border-b-0">
              <span>{ov.movieTitles.get(s.movie_id) ?? `Film #${s.movie_id}`}</span>
              <span className="text-[var(--t-accent)]">{formatShowtimeDate(s.start_time)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export const bundle: TemplateBundle = {
  slug: "roxy-70s",
  StorefrontLayout,
  HomeView,
  MovieBookingView,
  AuthLayout,
  DashboardShell,
  DashboardOverviewView,
};
