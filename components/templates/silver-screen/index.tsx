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
      <header className="sticky top-0 z-20 border-b border-[var(--t-line)] bg-[var(--t-bg)]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-baseline justify-between gap-4 px-7 py-4">
          <Link href="/movies" className="flex flex-col">
            <span className="font-display text-3xl font-bold uppercase tracking-[0.12em] leading-none">{cinema_name}</span>
            <span className="mt-1 text-[9px] uppercase tracking-[0.42em] text-[var(--t-muted)]">Picture House</span>
          </Link>
          <nav className="flex gap-6">
            <Link href="/movies" className="border-b border-[var(--t-ink)] pb-0.5 text-[11px] font-semibold uppercase tracking-[0.22em]">Now Playing</Link>
            <Link href="/login" className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--t-muted)] hover:text-[var(--t-ink)]">Sign in</Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mt-16 border-t border-[var(--t-line)] px-7 py-10 text-center text-[11px] uppercase tracking-[0.26em] text-[var(--t-muted)]">
        {cinema_name} · Classic Cinema © {new Date().getFullYear()}
      </footer>
    </div>
  );
}

function HomeView() {
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();

  return (
    <div className="mx-auto max-w-[1200px] px-7">
      <section className="border-b border-[var(--t-line)] py-20 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.5em] text-[var(--t-muted)]">{cinema_name} Presents</p>
        <h1 className="font-display mt-5 text-5xl font-bold leading-[0.95] sm:text-7xl">
          The Silver <em className="italic font-normal">Screen</em>
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-base text-[var(--t-muted)]">
          Timeless cinema glamour. Hover any monochrome poster to reveal its color.
        </p>
        <a href="#repertoire" className="mt-8 inline-block border border-[var(--t-accent)] bg-[var(--t-accent)] px-8 py-3.5 text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--t-accent-ink)]">
          View Programme
        </a>
      </section>

      <FeaturedFilm movie={movies[0]} variant="editorial" />

      <section id="repertoire" className="py-16">
        <div className="mb-10 flex items-baseline justify-between border-b border-[var(--t-line)] pb-3">
          <h2 className="font-display text-3xl font-bold">Repertoire</h2>
          <span className="text-[10px] uppercase tracking-[0.35em] text-[var(--t-muted)]">{movies.length} Pictures</span>
        </div>
        {error ? (
          <p className="text-center text-sm">{error} <button onClick={() => void reload()} className="underline">Retry</button></p>
        ) : isLoading ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-[440px] animate-pulse border border-[var(--t-line-soft)] bg-[var(--t-surface)]" />)}
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {movies.map((movie, idx) => (
              <Link key={movie.id} href={`/movies/${movie.id}`} onClick={() => selectMovie(movie.id)} className="group transition hover:-translate-y-1">
                <div className="border border-[var(--t-line-soft)]">
                  <MoviePosterArt
                    movie={movie}
                    index={idx}
                    aspect="aspect-[3/4]"
                    imgClassName="grayscale transition duration-500 group-hover:grayscale-0"
                  />
                </div>
                <div className="pt-3 text-center">
                  <h3 className="font-display text-xl font-bold">{movie.title}</h3>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.28em] text-[var(--t-muted)]">{movie.genres?.[0] ?? "Classic"}</p>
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
      <div className="mb-12 grid gap-10 border-b border-[var(--t-line)] pb-12 md:grid-cols-[300px_1fr]">
        <MoviePosterArt movie={movie} aspect="aspect-[3/4]" className="border border-[var(--t-line)]" priority />
        <div>
          <h1 className="font-display text-5xl font-bold">{movie.title}</h1>
          {movie.overview ? <p className="mt-5 max-w-xl text-sm leading-7 text-[var(--t-muted)]">{movie.overview}</p> : null}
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
        <div className="font-display mb-6 border-y border-[var(--t-line)] py-3 text-center text-2xl font-bold uppercase tracking-[0.14em]">{cinema_name}</div>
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
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4">
          <Link href="/dashboard" className="font-display text-2xl font-bold uppercase tracking-[0.12em]">{cinema_name}</Link>
          <div className="flex items-center gap-3">
            <Link href="/movies" className="border border-[var(--t-line)] px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em]">Storefront ↗</Link>
            <LogoutButton />
          </div>
        </div>
        <nav className="mx-auto mt-3 flex max-w-[1320px] gap-5 overflow-x-auto">
          {links.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <Link key={item.href} href={item.href} className={`shrink-0 border-b pb-1 text-[10px] font-semibold uppercase tracking-[0.2em] ${active ? "border-[var(--t-ink)] text-[var(--t-ink)]" : "border-transparent text-[var(--t-muted)] hover:text-[var(--t-ink)]"}`}>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-[1320px] px-7 py-8">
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
          { k: "Pictures", v: ov.metricDisplay(ov.canViewMovies, ov.data?.movies, (m) => m.total.toLocaleString()) },
        ].map((s) => (
          <div key={s.k}>
            <div className="text-[10px] uppercase tracking-[0.3em] text-[var(--t-muted)]">{s.k}</div>
            <div className="font-display mt-2 text-3xl font-bold">{s.v}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="border border-[var(--t-line-soft)] bg-[var(--t-surface)] p-6">
          <h2 className="font-display mb-3 text-xl font-bold">Box Office</h2>
          <TemplateRevenueChart data={ov.chartData} variant="bar" />
        </div>
        <div className="border border-[var(--t-line-soft)] bg-[var(--t-surface)] p-6">
          <h2 className="font-display mb-3 text-xl font-bold">Screenings</h2>
          {ov.upcomingShowtimes.map((s) => (
            <div key={s.id} className="flex justify-between border-b border-[var(--t-line-soft)] py-2 text-xs last:border-b-0">
              <span>{ov.movieTitles.get(s.movie_id) ?? `Film #${s.movie_id}`}</span>
              <span className="text-[var(--t-muted)]">{formatShowtimeDate(s.start_time)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="border border-[var(--t-line-soft)] bg-[var(--t-surface)] p-6">
        <h2 className="font-display mb-3 text-xl font-bold">Ledger</h2>
        {ov.data?.payments.value?.map((p) => (
          <div key={p.id} className="flex justify-between py-2 text-xs">
            <span>#{p.booking_id} · {p.booking?.customer?.name ?? "Guest"}</span>
            <span>{formatPaymentAmount(p)} · {p.status.toUpperCase()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export const bundle: TemplateBundle = {
  slug: "silver-screen",
  StorefrontLayout,
  HomeView,
  MovieBookingView,
  AuthLayout,
  DashboardShell,
  DashboardOverviewView,
};
