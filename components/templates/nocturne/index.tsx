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
    <div
      className="min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 700px 300px at 20% -5%, var(--t-effect-1), transparent 70%)",
      }}
    >
      <header className="sticky top-0 z-30 border-b border-[var(--t-line)] bg-[var(--t-bg)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-7 py-4">
          <Link href="/movies" className="flex items-baseline gap-3">
            <span className="font-display text-3xl font-semibold tracking-[0.08em] text-[var(--t-accent-2)]">
              {cinema_name}
            </span>
            <span className="text-[10px] uppercase tracking-[0.32em] text-[var(--t-muted)]">After Dark</span>
          </Link>
          <nav className="flex gap-6">
            <Link href="/movies" className="border-b border-[var(--t-accent)] pb-1 text-xs uppercase tracking-[0.2em] text-[var(--t-accent-2)]">Programme</Link>
            <Link href="/login" className="text-xs uppercase tracking-[0.2em] text-[var(--t-muted)] hover:text-[var(--t-ink)]">Sign in</Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mt-16 border-t border-[var(--t-line)] px-7 py-10 text-center text-xs text-[var(--t-muted)]">
        <span className="font-display text-lg text-[var(--t-accent-2)]">{cinema_name}</span> · © {new Date().getFullYear()}
      </footer>
    </div>
  );
}

function HomeView() {
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();

  return (
    <div className="mx-auto max-w-[1200px] px-7">
      <section className="relative overflow-hidden border-b border-[var(--t-line)] py-20">
        <span aria-hidden="true" className="pointer-events-none absolute right-[8%] top-8 h-64 w-64 rounded-full border border-[var(--t-accent)]/20" />
        <span aria-hidden="true" className="pointer-events-none absolute right-[10.5%] top-14 h-52 w-52 rounded-full border border-[var(--t-accent)]/12" />
        <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[var(--t-accent)]">
          Late Evening · {cinema_name}
        </p>
        <h1 className="font-display mt-5 max-w-3xl text-5xl font-medium leading-[0.95] sm:text-7xl">
          Intimate cinema <em className="italic text-[var(--t-accent-2)]">after midnight</em>.
        </h1>
        <p className="mt-5 max-w-lg text-sm leading-7 text-[var(--t-muted)]">
          Smoky velvet acoustics, curated screenings, and quiet reservation flows.
        </p>
        <a href="#nocturne-films" className="mt-8 inline-block border border-[var(--t-accent)] bg-[var(--t-accent)] px-7 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--t-accent-ink)]">
          Explore Screenings
        </a>
      </section>

      <FeaturedFilm movie={movies[0]} variant="wide" />

      <section id="nocturne-films" className="py-16">
        <h2 className="font-display mb-9 text-3xl font-medium">Tonight&apos;s Selection</h2>
        {error ? (
          <p>{error} <button onClick={() => void reload()} className="underline text-[var(--t-accent)]">Retry</button></p>
        ) : isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-96 animate-pulse border border-[var(--t-line)] bg-[var(--t-surface)]" />)}
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {movies.map((movie, idx) => (
              <Link key={movie.id} href={`/movies/${movie.id}`} onClick={() => selectMovie(movie.id)} className="group border border-[var(--t-line)] bg-[var(--t-surface)] transition hover:border-[var(--t-accent)]">
                <MoviePosterArt movie={movie} index={idx} aspect="aspect-[3/4]" />
                <div className="p-5">
                  <h3 className="font-display text-2xl font-medium group-hover:text-[var(--t-accent-2)]">{movie.title}</h3>
                  <p className="mt-1 text-xs uppercase tracking-[0.18em] text-[var(--t-muted)]">{(movie.genres ?? []).slice(0, 2).join(" · ") || "Noir"}</p>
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
      <div className="mb-10 grid gap-8 border-b border-[var(--t-line)] pb-10 md:grid-cols-[280px_1fr]">
        <MoviePosterArt movie={movie} aspect="aspect-[3/4]" priority />
        <div>
          <h1 className="font-display text-5xl font-medium text-[var(--t-accent-2)]">{movie.title}</h1>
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
    <div className="flex min-h-screen items-center justify-center bg-[var(--t-bg)] p-6">
      <div className="w-full max-w-md border border-[var(--t-line)] bg-[var(--t-surface)] p-8">
        <div className="font-display mb-6 text-center text-3xl text-[var(--t-accent-2)]">{cinema_name}</div>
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
      <header className="border-b border-[var(--t-line)] bg-[var(--t-bg-2)] px-7 py-4">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4">
          <Link href="/dashboard" className="font-display text-2xl tracking-[0.06em] text-[var(--t-accent-2)]">{cinema_name}</Link>
          <div className="flex items-center gap-3">
            <Link href="/movies" className="border border-[var(--t-line)] px-3 py-1.5 text-xs uppercase tracking-[0.16em] text-[var(--t-accent)]">Storefront ↗</Link>
            <LogoutButton />
          </div>
        </div>
        <nav className="mx-auto mt-3 flex max-w-[1320px] gap-5 overflow-x-auto">
          {links.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <Link key={item.href} href={item.href} className={`shrink-0 border-b pb-1 text-xs uppercase tracking-[0.16em] ${active ? "border-[var(--t-accent)] text-[var(--t-accent-2)]" : "border-transparent text-[var(--t-muted)] hover:text-[var(--t-ink)]"}`}>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-[1320px] px-7 py-8">
        <h1 className="font-display mb-5 text-3xl font-medium">{getSectionTitle(pathname)}</h1>
        {children}
      </main>
    </div>
  );
}

function DashboardOverviewView() {
  const ov = useDashboardOverview();
  return (
    <div className="space-y-6">
      <DashboardMovieShelf movies={ov.canViewMovies ? ov.data?.movies.value?.rows ?? [] : []} variant="wide" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { k: "Revenue", v: ov.canViewAnalytics && ov.data?.trends.value ? formatDashboardCurrency(ov.totalRevenue) : ov.metricDisplay(ov.canViewAnalytics, ov.data?.trends, () => "—") },
          { k: "Bookings", v: ov.totalBookings !== null ? ov.totalBookings.toLocaleString() : ov.metricDisplay(ov.canViewAnalytics, ov.data?.conversion, () => "—") },
          { k: "Showtimes", v: ov.metricDisplay(ov.canViewShowtimes, ov.data?.showtimes, (s) => s.total.toLocaleString()) },
          { k: "Films", v: ov.metricDisplay(ov.canViewMovies, ov.data?.movies, (m) => m.total.toLocaleString()) },
        ].map((s) => (
          <div key={s.k} className="border border-[var(--t-line)] bg-[var(--t-surface)] p-5">
            <div className="text-[10px] uppercase tracking-[0.28em] text-[var(--t-muted)]">{s.k}</div>
            <div className="font-display mt-2 text-3xl text-[var(--t-accent-2)]">{s.v}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="border border-[var(--t-line)] bg-[var(--t-surface)] p-6">
          <h2 className="font-display mb-3 text-xl">Evening Revenue</h2>
          <TemplateRevenueChart data={ov.chartData} variant="area" />
        </div>
        <div className="border border-[var(--t-line)] bg-[var(--t-surface)] p-6">
          <h2 className="font-display mb-3 text-xl">Late Screenings</h2>
          {ov.upcomingShowtimes.map((s) => (
            <div key={s.id} className="flex justify-between border-b border-[var(--t-line-soft)] py-2 text-xs last:border-b-0">
              <span>{ov.movieTitles.get(s.movie_id) ?? `Film #${s.movie_id}`}</span>
              <span className="text-[var(--t-accent)]">{formatShowtimeDate(s.start_time)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="border border-[var(--t-line)] bg-[var(--t-surface)] p-6">
        <h2 className="font-display mb-3 text-xl">Recent Payments</h2>
        {ov.data?.payments.value?.map((p) => (
          <div key={p.id} className="flex justify-between py-2 text-xs">
            <span>#{p.booking_id} · {p.booking?.customer?.name ?? "Guest"}</span>
            <span className="text-[var(--t-accent-2)]">{formatPaymentAmount(p)} · {p.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export const bundle: TemplateBundle = {
  slug: "nocturne",
  StorefrontLayout,
  HomeView,
  MovieBookingView,
  AuthLayout,
  DashboardShell,
  DashboardOverviewView,
};
