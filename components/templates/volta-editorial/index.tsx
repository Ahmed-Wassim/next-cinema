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
      <header className="mx-auto max-w-[1220px] px-7 pt-5">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--t-line)] border-t-[3px] pb-4 pt-3">
          <Link href="/movies">
            <span className="font-display text-4xl font-extrabold tracking-tight">{cinema_name}<em className="italic text-[var(--t-accent)]">.</em></span>
            <span className="ml-3 text-[10px] uppercase tracking-[0.42em] text-[var(--t-muted)]">Cinema Issue</span>
          </Link>
          <nav className="flex gap-6">
            <Link href="/movies" className="border-b-2 border-[var(--t-accent)] pb-0.5 text-xs font-semibold uppercase tracking-[0.18em]">Programme</Link>
            <Link href="/login" className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--t-muted)] hover:text-[var(--t-ink)]">Sign in</Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mx-auto mt-16 max-w-[1220px] border-t-[3px] border-[var(--t-line)] px-7 py-8 text-xs text-[var(--t-muted)]">
        <div className="flex justify-between">
          <span className="font-display text-base font-bold text-[var(--t-ink)]">{cinema_name}.</span>
          <span>Editorial Cinema · © {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}

function HomeView() {
  const { cinema_name } = useTenantTheme();
  const { featuredMovie, supportingMovies, movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();

  return (
    <div className="mx-auto max-w-[1220px] px-7">
      <section className="grid border-b border-[var(--t-line)] lg:grid-cols-[1.15fr_0.85fr]">
        <div className="py-16 pr-8 lg:border-r lg:border-[var(--t-line-soft)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[var(--t-accent)]">
            Cover Story · {cinema_name}
          </p>
          <h1 className="font-display mt-4 text-5xl font-bold leading-[0.98] sm:text-6xl">
            {featuredMovie ? featuredMovie.title : "Cinema as an editorial affair."}
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-[var(--t-muted)]">
            {featuredMovie?.overview ?? "Curated films, crisp typography, and effortless seat reservation."}
          </p>
          <Link
            href={featuredMovie ? `/movies/${featuredMovie.id}` : "#edition"}
            onClick={() => featuredMovie && selectMovie(featuredMovie.id)}
            className="mt-8 inline-block border border-[var(--t-ink)] bg-[var(--t-ink)] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--t-bg)] transition hover:bg-[var(--t-accent)] hover:border-[var(--t-accent)]"
          >
            {featuredMovie ? "Read & Reserve" : "View Edition"}
          </Link>
        </div>
        <div className="flex items-center justify-center py-12 lg:pl-10">
          {featuredMovie ? (
            <MoviePosterArt movie={featuredMovie} aspect="aspect-[3/4]" className="w-full max-w-[320px]" priority />
          ) : (
            <div className="aspect-[3/4] w-full max-w-[320px] border border-[var(--t-line)] bg-[var(--t-bg-2)]" />
          )}
        </div>
      </section>

      <FeaturedFilm movie={movies[0]} variant="editorial" />

      <section id="edition" className="py-16">
        <div className="mb-10 flex items-baseline justify-between border-b border-[var(--t-line)] pb-3">
          <h2 className="font-display text-3xl font-bold">This Issue&apos;s Films</h2>
          <span className="text-xs uppercase tracking-[0.2em] text-[var(--t-muted)]">{movies.length} Features</span>
        </div>
        {error ? (
          <p className="text-sm">{error} <button onClick={() => void reload()} className="underline text-[var(--t-accent)]">Retry</button></p>
        ) : isLoading ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-96 animate-pulse bg-[var(--t-bg-2)]" />)}
          </div>
        ) : (
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {(supportingMovies.length ? supportingMovies : movies).map((movie, idx) => (
              <Link key={movie.id} href={`/movies/${movie.id}`} onClick={() => selectMovie(movie.id)} className="group">
                <MoviePosterArt movie={movie} index={idx} aspect="aspect-[3/4]" />
                <div className="mt-4 border-t border-[var(--t-line-soft)] pt-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--t-accent)]">{movie.genres?.[0] ?? "Feature"}</p>
                  <h3 className="font-display mt-1 text-2xl font-bold group-hover:italic">{movie.title}</h3>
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
    <div className="mx-auto max-w-[1220px] px-7 py-10">
      <div className="mb-12 grid gap-10 border-b border-[var(--t-line)] pb-12 md:grid-cols-[300px_1fr]">
        <MoviePosterArt movie={movie} aspect="aspect-[3/4]" priority />
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--t-accent)]">Feature Dossier</p>
          <h1 className="font-display mt-3 text-5xl font-bold">{movie.title}</h1>
          {movie.overview ? <p className="mt-5 max-w-2xl text-base leading-8 text-[var(--t-muted)]">{movie.overview}</p> : null}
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
      <div className="w-full max-w-md border-b border-t-[3px] border-[var(--t-line)] bg-[var(--t-surface)] p-9">
        <div className="font-display mb-6 text-center text-3xl font-extrabold">{cinema_name}<em className="italic text-[var(--t-accent)]">.</em></div>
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
      <header className="mx-auto max-w-[1320px] px-7 pt-5">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-t-[3px] border-[var(--t-line)] py-3">
          <Link href="/dashboard" className="font-display text-2xl font-extrabold">{cinema_name}<em className="italic text-[var(--t-accent)]">.</em></Link>
          <div className="flex items-center gap-4">
            <Link href="/movies" className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--t-accent)]">Storefront ↗</Link>
            <LogoutButton />
          </div>
        </div>
        <nav className="flex gap-5 overflow-x-auto border-b border-[var(--t-line-soft)] py-3">
          {links.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <Link key={item.href} href={item.href} className={`shrink-0 border-b-2 pb-1 text-xs font-semibold uppercase tracking-[0.16em] ${active ? "border-[var(--t-accent)] text-[var(--t-ink)]" : "border-transparent text-[var(--t-muted)] hover:text-[var(--t-ink)]"}`}>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-[1320px] px-7 py-8">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--t-accent)]">Desk</p>
        <h1 className="font-display mb-6 text-3xl font-bold">{getSectionTitle(pathname)}</h1>
        {children}
      </main>
    </div>
  );
}

function DashboardOverviewView() {
  const ov = useDashboardOverview();
  return (
    <div className="space-y-8">
      <DashboardMovieShelf movies={ov.canViewMovies ? ov.data?.movies.value?.rows ?? [] : []} variant="editorial" />
      <div className="grid grid-cols-2 gap-6 border-y border-[var(--t-line)] py-6 lg:grid-cols-4">
        {[
          { k: "Revenue", v: ov.canViewAnalytics && ov.data?.trends.value ? formatDashboardCurrency(ov.totalRevenue) : ov.metricDisplay(ov.canViewAnalytics, ov.data?.trends, () => "—") },
          { k: "Bookings", v: ov.totalBookings !== null ? ov.totalBookings.toLocaleString() : ov.metricDisplay(ov.canViewAnalytics, ov.data?.conversion, () => "—") },
          { k: "Showtimes", v: ov.metricDisplay(ov.canViewShowtimes, ov.data?.showtimes, (s) => s.total.toLocaleString()) },
          { k: "Films", v: ov.metricDisplay(ov.canViewMovies, ov.data?.movies, (m) => m.total.toLocaleString()) },
        ].map((s) => (
          <div key={s.k}>
            <div className="text-[10px] uppercase tracking-[0.26em] text-[var(--t-muted)]">{s.k}</div>
            <div className="font-display mt-2 text-4xl font-bold">{s.v}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="font-display mb-3 text-xl font-bold">Weekly Ledger</h2>
          <TemplateRevenueChart data={ov.chartData} variant="area" />
        </div>
        <div>
          <h2 className="font-display mb-3 text-xl font-bold">Upcoming Screenings</h2>
          <div className="divide-y divide-[var(--t-line-soft)]">
            {ov.upcomingShowtimes.map((s) => (
              <div key={s.id} className="flex justify-between py-2.5 text-sm">
                <span className="font-medium">{ov.movieTitles.get(s.movie_id) ?? `Film #${s.movie_id}`}</span>
                <span className="text-xs italic text-[var(--t-muted)]">{formatShowtimeDate(s.start_time)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div>
        <h2 className="font-display mb-3 text-xl font-bold">Recent Payments</h2>
        {ov.data?.payments.value?.map((p) => (
          <div key={p.id} className="flex justify-between border-b border-[var(--t-line-soft)] py-2.5 text-sm">
            <span>#{p.booking_id} · {p.booking?.customer?.name ?? "Guest"}</span>
            <span>{formatPaymentAmount(p)} · <em className="italic text-[var(--t-accent)]">{p.status}</em></span>
          </div>
        ))}
      </div>
    </div>
  );
}

export const bundle: TemplateBundle = {
  slug: "volta-editorial",
  StorefrontLayout,
  HomeView,
  MovieBookingView,
  AuthLayout,
  DashboardShell,
  DashboardOverviewView,
};
