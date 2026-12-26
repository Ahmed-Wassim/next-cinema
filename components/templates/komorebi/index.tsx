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
      <header className="border-b border-[var(--t-line-soft)] px-8 py-5">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4">
          <Link href="/movies" className="flex items-center gap-3.5">
            <span className="font-display flex h-10 w-10 items-center justify-center rounded-full border border-[var(--t-accent)] text-base text-[var(--t-accent)]">
              {cinema_name.slice(0, 1).toUpperCase()}
            </span>
            <span className="font-display text-2xl font-medium tracking-[0.08em]">{cinema_name}</span>
          </Link>
          <nav className="flex gap-6">
            <Link href="/movies" className="border-b border-[var(--t-accent)] pb-1 text-xs tracking-[0.14em] text-[var(--t-accent)]">Screenings</Link>
            <Link href="/login" className="text-xs tracking-[0.14em] text-[var(--t-muted)] hover:text-[var(--t-ink)]">Sign in</Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mt-20 border-t border-[var(--t-line-soft)] px-8 py-10 text-center text-xs tracking-[0.16em] text-[var(--t-muted)]">
        {cinema_name} · © {new Date().getFullYear()}
      </footer>
    </div>
  );
}

function HomeView() {
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();

  return (
    <div className="mx-auto max-w-[1180px] px-8">
      <section className="py-20">
        <div className="max-w-2xl">
          <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-[var(--t-accent)]">
            <span className="inline-block h-px w-7 bg-[var(--t-accent)]" />
            {cinema_name}
          </p>
          <h1 className="font-display mt-6 text-5xl font-medium leading-[1.1] sm:text-6xl">
            Quiet light, <em className="not-italic text-[var(--t-accent)]">moving pictures</em>.
          </h1>
          <p className="mt-6 max-w-md text-sm leading-8 text-[var(--t-muted)]">
            A calm screening house with unhurried booking and thoughtful presentation.
          </p>
          <a href="#zen-films" className="mt-8 inline-block rounded-[2px] border border-[var(--t-accent)] bg-[var(--t-accent)] px-7 py-3 text-xs font-semibold tracking-[0.16em] text-[var(--t-accent-ink)]">
            Browse Films
          </a>
        </div>
      </section>

      <FeaturedFilm movie={movies[0]} variant="frame" />

      <section id="zen-films" className="border-t border-[var(--t-line-soft)] py-16">
        <div className="mb-10 flex items-baseline justify-between">
          <h2 className="font-display text-3xl font-medium">Now Showing</h2>
          <span className="text-[11px] uppercase tracking-[0.24em] text-[var(--t-muted)]">{movies.length} Titles</span>
        </div>
        {error ? (
          <p className="text-sm">{error} <button onClick={() => void reload()} className="underline text-[var(--t-accent)]">Retry</button></p>
        ) : isLoading ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-[440px] animate-pulse bg-[var(--t-bg-2)]" />)}
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {movies.map((movie, idx) => (
              <Link key={movie.id} href={`/movies/${movie.id}`} onClick={() => selectMovie(movie.id)} className="group">
                <MoviePosterArt movie={movie} index={idx} aspect="aspect-[4/5]" />
                <div className="pt-4">
                  <h3 className="font-display text-xl font-medium group-hover:text-[var(--t-accent)]">{movie.title}</h3>
                  <p className="mt-1 text-xs text-[var(--t-muted)]">{(movie.genres ?? []).slice(0, 2).join(" · ") || "Film"}</p>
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
    <div className="mx-auto max-w-[1180px] px-8 py-12">
      <div className="mb-12 grid gap-12 border-b border-[var(--t-line-soft)] pb-12 md:grid-cols-[280px_1fr]">
        <MoviePosterArt movie={movie} aspect="aspect-[4/5]" priority />
        <div>
          <h1 className="font-display text-4xl font-medium">{movie.title}</h1>
          {movie.overview ? <p className="mt-5 max-w-xl text-sm leading-8 text-[var(--t-muted)]">{movie.overview}</p> : null}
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
      <div className="w-full max-w-md border border-[var(--t-line)] bg-[var(--t-surface)] p-9">
        <div className="font-display mb-6 text-center text-2xl tracking-[0.1em] text-[var(--t-accent)]">{cinema_name}</div>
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
      <header className="border-b border-[var(--t-line-soft)] bg-[var(--t-surface)] px-8 py-4">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4">
          <Link href="/dashboard" className="font-display text-xl tracking-[0.08em]">{cinema_name}</Link>
          <div className="flex items-center gap-4">
            <Link href="/movies" className="text-xs tracking-[0.14em] text-[var(--t-accent)]">Storefront ↗</Link>
            <LogoutButton />
          </div>
        </div>
        <nav className="mx-auto mt-3 flex max-w-[1320px] gap-5 overflow-x-auto">
          {links.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <Link key={item.href} href={item.href} className={`shrink-0 border-b pb-1 text-xs tracking-[0.12em] ${active ? "border-[var(--t-accent)] text-[var(--t-accent)]" : "border-transparent text-[var(--t-muted)] hover:text-[var(--t-ink)]"}`}>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-[1320px] px-8 py-9">
        <h1 className="font-display mb-6 text-3xl font-medium">{getSectionTitle(pathname)}</h1>
        {children}
      </main>
    </div>
  );
}

function DashboardOverviewView() {
  const ov = useDashboardOverview();
  return (
    <div className="space-y-8">
      <DashboardMovieShelf movies={ov.canViewMovies ? ov.data?.movies.value?.rows ?? [] : []} variant="frame" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { k: "Revenue", v: ov.canViewAnalytics && ov.data?.trends.value ? formatDashboardCurrency(ov.totalRevenue) : ov.metricDisplay(ov.canViewAnalytics, ov.data?.trends, () => "—") },
          { k: "Bookings", v: ov.totalBookings !== null ? ov.totalBookings.toLocaleString() : ov.metricDisplay(ov.canViewAnalytics, ov.data?.conversion, () => "—") },
          { k: "Showtimes", v: ov.metricDisplay(ov.canViewShowtimes, ov.data?.showtimes, (s) => s.total.toLocaleString()) },
          { k: "Films", v: ov.metricDisplay(ov.canViewMovies, ov.data?.movies, (m) => m.total.toLocaleString()) },
        ].map((s) => (
          <div key={s.k} className="border border-[var(--t-line-soft)] bg-[var(--t-surface)] p-6">
            <div className="text-[11px] tracking-[0.16em] text-[var(--t-muted)]">{s.k}</div>
            <div className="font-display mt-3 text-3xl font-medium">{s.v}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="border border-[var(--t-line-soft)] bg-[var(--t-surface)] p-6">
          <h2 className="font-display mb-4 text-lg font-medium">Revenue Flow</h2>
          <TemplateRevenueChart data={ov.chartData} variant="area" />
        </div>
        <div className="border border-[var(--t-line-soft)] bg-[var(--t-surface)] p-6">
          <h2 className="font-display mb-4 text-lg font-medium">Screenings</h2>
          {ov.upcomingShowtimes.map((s) => (
            <div key={s.id} className="flex justify-between border-b border-[var(--t-line-soft)] py-2.5 text-xs last:border-b-0">
              <span>{ov.movieTitles.get(s.movie_id) ?? `Film #${s.movie_id}`}</span>
              <span className="text-[var(--t-muted)]">{formatShowtimeDate(s.start_time)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="border border-[var(--t-line-soft)] bg-[var(--t-surface)] p-6">
        <h2 className="font-display mb-3 text-lg font-medium">Payments</h2>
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
  slug: "komorebi",
  StorefrontLayout,
  HomeView,
  MovieBookingView,
  AuthLayout,
  DashboardShell,
  DashboardOverviewView,
};
