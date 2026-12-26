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

function StorefrontLayout({ children }: { children: ReactNode }) {
  const { cinema_name } = useTenantTheme();
  return (
    <div className="min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]">
      <header className="sticky top-0 z-30 border-b border-[var(--t-line)] bg-[var(--t-bg)]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-7 py-4">
          <Link href="/movies" className="flex items-center gap-3">
            <span className="font-display flex h-11 w-11 items-center justify-center rounded-b-md rounded-t-full bg-[var(--t-accent)] text-xl font-bold text-[var(--t-accent-ink)]">
              {cinema_name.slice(0, 1).toUpperCase()}
            </span>
            <span className="font-display text-2xl font-bold">{cinema_name}</span>
          </Link>
          <nav className="flex gap-2">
            <Link href="/movies" className="rounded-full bg-[var(--t-accent)] px-5 py-2 text-xs font-bold text-[var(--t-accent-ink)]">Now Showing</Link>
            <Link href="/login" className="rounded-full px-5 py-2 text-xs font-bold text-[var(--t-muted)] hover:bg-[var(--t-surface)] hover:text-[var(--t-ink)]">Sign in</Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mt-16 border-t border-[var(--t-line)] px-7 py-9 text-center text-xs text-[var(--t-muted)]">
        <span className="font-display text-lg font-bold text-[var(--t-ink)]">{cinema_name}</span> · © {new Date().getFullYear()}
      </footer>
    </div>
  );
}

function HomeView() {
  const { cinema_name } = useTenantTheme();
  const { featuredMovie, movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();

  return (
    <div className="mx-auto max-w-[1200px] px-7 py-14">
      <section className="mb-16 grid items-end gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[var(--t-accent)]">Sunlit Cinema · {cinema_name}</p>
          <h1 className="font-display mt-4 text-5xl font-bold leading-[0.95] tracking-tight sm:text-7xl">
            Warm evenings, <em className="italic font-medium text-[var(--t-accent-2)]">timeless film</em>.
          </h1>
          <p className="mt-5 max-w-lg text-base text-[var(--t-muted)]">
            Settle into terracotta warmth and reserve seats for tonight&apos;s curated screenings.
          </p>
          <a href="#solara-grid" className="mt-7 inline-block rounded-full bg-[var(--t-accent)] px-7 py-3 text-sm font-bold text-[var(--t-accent-ink)]">
            Explore Films
          </a>
        </div>
        <div className="mx-auto w-full max-w-[320px] overflow-hidden rounded-b-2xl rounded-t-full border border-[var(--t-line)] bg-[var(--t-surface)] p-3">
          {featuredMovie ? (
            <MoviePosterArt movie={featuredMovie} aspect="aspect-[3/4]" className="rounded-b-xl rounded-t-full" priority />
          ) : (
            <div className="aspect-[3/4] rounded-b-xl rounded-t-full bg-[var(--t-bg-2)]" />
          )}
        </div>
      </section>

      <FeaturedFilm movie={movies[0]} variant="frame" />

      <section id="solara-grid">
        <h2 className="font-display mb-8 text-3xl font-bold">On Screen This Week</h2>
        {error ? (
          <p>{error} <button onClick={() => void reload()} className="underline text-[var(--t-accent)]">Retry</button></p>
        ) : isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-96 animate-pulse rounded-t-full bg-[var(--t-surface)]" />)}
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {movies.map((movie, idx) => (
              <Link key={movie.id} href={`/movies/${movie.id}`} onClick={() => selectMovie(movie.id)} className="group overflow-hidden rounded-2xl border border-[var(--t-line)] bg-[var(--t-surface)] p-3 transition hover:-translate-y-1">
                <MoviePosterArt movie={movie} index={idx} aspect="aspect-[3/4]" className="rounded-b-lg rounded-t-full" />
                <div className="px-2 pb-2 pt-4 text-center">
                  <h3 className="font-display text-xl font-bold group-hover:text-[var(--t-accent)]">{movie.title}</h3>
                  <p className="mt-1 text-xs text-[var(--t-accent-2)]">{(movie.genres ?? []).slice(0, 2).join(" · ") || "Cinema"}</p>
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
    <div className="mx-auto max-w-[1200px] px-7 py-10">
      <div className="mb-10 grid gap-8 rounded-3xl border border-[var(--t-line)] bg-[var(--t-surface)] p-7 md:grid-cols-[280px_1fr]">
        <MoviePosterArt movie={movie} aspect="aspect-[3/4]" className="rounded-b-xl rounded-t-full" priority />
        <div>
          <h1 className="font-display text-4xl font-bold">{movie.title}</h1>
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
      <div className="w-full max-w-md rounded-3xl border border-[var(--t-line)] bg-[var(--t-surface)] p-8">
        <div className="font-display mb-6 text-center text-3xl font-bold text-[var(--t-accent)]">{cinema_name}</div>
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
      <header className="border-b border-[var(--t-line)] bg-[var(--t-surface)] px-7 py-4">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3">
          <Link href="/dashboard" className="font-display text-2xl font-bold">{cinema_name}</Link>
          <div className="flex items-center gap-3">
            <Link href="/movies" className="rounded-full bg-[var(--t-accent)] px-4 py-1.5 text-xs font-bold text-[var(--t-accent-ink)]">Storefront ↗</Link>
            <LogoutButton />
          </div>
        </div>
        <nav className="mx-auto mt-3 flex max-w-[1320px] gap-1.5 overflow-x-auto">
          {links.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <Link key={item.href} href={item.href} className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold ${active ? "bg-[var(--t-accent-2)] text-white" : "text-[var(--t-muted)] hover:bg-[var(--t-bg-2)]"}`}>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-[1320px] px-7 py-8">
        <h1 className="font-display mb-5 text-3xl font-bold">{getSectionTitle(pathname)}</h1>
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
          <div key={s.k} className="rounded-2xl border border-[var(--t-line)] bg-[var(--t-surface)] p-5">
            <div className="text-xs font-semibold text-[var(--t-accent)]">{s.k}</div>
            <div className="font-display mt-2 text-3xl font-bold">{s.v}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-[var(--t-line)] bg-[var(--t-surface)] p-5">
          <h2 className="font-display mb-3 text-lg font-bold">Weekly Revenue</h2>
          <TemplateRevenueChart data={ov.chartData} variant="area" radius={8} />
        </div>
        <div className="rounded-2xl border border-[var(--t-line)] bg-[var(--t-surface)] p-5">
          <h2 className="font-display mb-3 text-lg font-bold">Screenings</h2>
          {ov.upcomingShowtimes.map((s) => (
            <div key={s.id} className="flex justify-between border-b border-[var(--t-line-soft)] py-2 text-xs last:border-b-0">
              <span className="font-semibold">{ov.movieTitles.get(s.movie_id) ?? `Film #${s.movie_id}`}</span>
              <span className="text-[var(--t-accent-2)]">{formatShowtimeDate(s.start_time)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-[var(--t-line)] bg-[var(--t-surface)] p-5">
        <h2 className="font-display mb-3 text-lg font-bold">Recent Payments</h2>
        {ov.data?.payments.value?.map((p) => (
          <div key={p.id} className="flex justify-between py-2 text-xs">
            <span>#{p.booking_id} · {p.booking?.customer?.name ?? "Guest"}</span>
            <span>{formatPaymentAmount(p)} · {p.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export const bundle: TemplateBundle = {
  slug: "solara",
  StorefrontLayout,
  HomeView,
  MovieBookingView,
  AuthLayout,
  DashboardShell,
  DashboardOverviewView,
};
