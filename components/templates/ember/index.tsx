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
          "radial-gradient(ellipse 800px 400px at 50% -10%, var(--t-effect-1), transparent 70%)",
      }}
    >
      <header className="sticky top-0 z-20 border-b border-[var(--t-line-soft)] bg-[var(--t-bg)]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-7 py-4">
          <Link href="/movies" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl text-lg font-bold text-[var(--t-accent-ink)]" style={{ background: "linear-gradient(180deg, var(--t-accent-2), var(--t-accent))" }}>
              {cinema_name.slice(0, 1).toUpperCase()}
            </span>
            <span className="font-display text-2xl font-extrabold">{cinema_name}</span>
          </Link>
          <nav className="flex gap-2">
            <Link href="/movies" className="rounded-lg bg-[var(--t-accent)] px-4 py-2 text-xs font-bold text-[var(--t-accent-ink)]">Now Showing</Link>
            <Link href="/login" className="rounded-lg px-4 py-2 text-xs font-bold text-[var(--t-muted)] hover:bg-[var(--t-bg-2)] hover:text-[var(--t-ink)]">Sign in</Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mt-16 border-t border-[var(--t-line-soft)] px-7 py-8 text-center text-xs text-[var(--t-muted)]">
        <span className="font-display font-bold text-[var(--t-ink)]">{cinema_name}</span> · © {new Date().getFullYear()}
      </footer>
    </div>
  );
}

function HomeView() {
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();

  return (
    <div className="mx-auto max-w-[1200px] px-7">
      <section className="border-b border-[var(--t-line-soft)] py-16">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.24em] text-[var(--t-accent-2)]">Tonight by the screen · {cinema_name}</p>
        <h1 className="font-display mt-4 max-w-3xl text-5xl font-extrabold leading-[0.98] sm:text-7xl">
          Stories with a <span className="text-[var(--t-accent-2)]">warm glow</span>.
        </h1>
        <p className="mt-5 max-w-lg text-base text-[var(--t-muted)]">
          Settle in with cozy lodge comfort and reserve the best seats in the house.
        </p>
        <a href="#ember-films" className="mt-7 inline-block rounded-lg border-2 border-[var(--t-accent)] bg-[var(--t-accent)] px-7 py-3 text-sm font-extrabold text-[var(--t-accent-ink)]">
          Explore Films
        </a>
      </section>

      <FeaturedFilm movie={movies[0]} variant="wide" />

      <section id="ember-films" className="py-14">
        <h2 className="font-display mb-7 text-3xl font-extrabold">Now Playing</h2>
        {error ? (
          <p>{error} <button onClick={() => void reload()} className="underline text-[var(--t-accent-2)]">Retry</button></p>
        ) : isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-96 animate-pulse rounded-2xl bg-[var(--t-bg-2)]" />)}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {movies.map((movie, idx) => (
              <Link key={movie.id} href={`/movies/${movie.id}`} onClick={() => selectMovie(movie.id)} className="group overflow-hidden rounded-2xl border border-[var(--t-line-soft)] bg-[var(--t-bg-2)] transition hover:-translate-y-1 hover:border-[var(--t-line)]">
                <MoviePosterArt movie={movie} index={idx} aspect="aspect-[4/5]" />
                <div className="p-5">
                  <h3 className="font-display text-2xl font-bold group-hover:text-[var(--t-accent-2)]">{movie.title}</h3>
                  <div className="mt-2 flex items-center justify-between text-xs font-semibold text-[var(--t-muted)]">
                    <span>{(movie.genres ?? []).slice(0, 2).join(" · ") || "Feature"}</span>
                    {movie.rating != null ? <span className="text-[var(--t-accent-2)]">★ {movie.rating.toFixed(1)}</span> : null}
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
    <div className="mx-auto max-w-[1200px] px-7 py-10">
      <div className="mb-10 grid gap-8 rounded-2xl border border-[var(--t-line-soft)] bg-[var(--t-bg-2)] p-7 md:grid-cols-[280px_1fr]">
        <MoviePosterArt movie={movie} aspect="aspect-[4/5]" className="rounded-xl" priority />
        <div>
          <h1 className="font-display text-4xl font-extrabold">{movie.title}</h1>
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
      <div className="w-full max-w-md rounded-2xl border border-[var(--t-line)] bg-[var(--t-surface)] p-8">
        <div className="font-display mb-6 text-center text-2xl font-extrabold text-[var(--t-accent-2)]">{cinema_name}</div>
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
      <div className="grid min-h-screen md:grid-cols-[240px_1fr]">
        <aside className="flex flex-col border-b border-[var(--t-line-soft)] bg-[var(--t-bg-2)] p-5 md:border-b-0 md:border-r">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold text-[var(--t-accent-ink)]" style={{ background: "linear-gradient(180deg, var(--t-accent-2), var(--t-accent))" }}>
              {cinema_name.slice(0, 1).toUpperCase()}
            </span>
            <span className="font-display truncate text-base font-extrabold">{cinema_name}</span>
          </div>
          <nav className="flex flex-1 flex-wrap gap-1 md:flex-col md:flex-nowrap">
            {links.map((item) => {
              const active = isNavActive(pathname, item.href);
              return (
                <Link key={item.href} href={item.href} className={`rounded-lg px-3.5 py-2 text-xs font-bold ${active ? "bg-[var(--t-accent)] text-[var(--t-accent-ink)]" : "text-[var(--t-muted)] hover:bg-[var(--t-surface)] hover:text-[var(--t-ink)]"}`}>
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 border-t border-[var(--t-line-soft)] pt-4">
            <LogoutButton />
          </div>
        </aside>
        <div className="min-w-0">
          <header className="flex items-center justify-between border-b border-[var(--t-line-soft)] px-7 py-4">
            <h1 className="font-display text-xl font-extrabold">{getSectionTitle(pathname)}</h1>
            <Link href="/movies" className="rounded-lg border border-[var(--t-line)] px-3.5 py-1.5 text-xs font-bold text-[var(--t-accent-2)]">Storefront ↗</Link>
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
      <DashboardMovieShelf movies={ov.canViewMovies ? ov.data?.movies.value?.rows ?? [] : []} variant="wide" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { k: "Revenue", v: ov.canViewAnalytics && ov.data?.trends.value ? formatDashboardCurrency(ov.totalRevenue) : ov.metricDisplay(ov.canViewAnalytics, ov.data?.trends, () => "—") },
          { k: "Bookings", v: ov.totalBookings !== null ? ov.totalBookings.toLocaleString() : ov.metricDisplay(ov.canViewAnalytics, ov.data?.conversion, () => "—") },
          { k: "Showtimes", v: ov.metricDisplay(ov.canViewShowtimes, ov.data?.showtimes, (s) => s.total.toLocaleString()) },
          { k: "Films", v: ov.metricDisplay(ov.canViewMovies, ov.data?.movies, (m) => m.total.toLocaleString()) },
        ].map((s) => (
          <div key={s.k} className="rounded-2xl border border-[var(--t-line-soft)] bg-[var(--t-surface)] p-5">
            <div className="text-xs font-bold text-[var(--t-muted)]">{s.k}</div>
            <div className="font-display mt-2 text-3xl font-extrabold text-[var(--t-accent-2)]">{s.v}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-[var(--t-line-soft)] bg-[var(--t-surface)] p-5">
          <h2 className="font-display mb-3 text-lg font-bold">Weekly Revenue</h2>
          <TemplateRevenueChart data={ov.chartData} variant="bar" radius={6} />
        </div>
        <div className="rounded-2xl border border-[var(--t-line-soft)] bg-[var(--t-surface)] p-5">
          <h2 className="font-display mb-3 text-lg font-bold">Upcoming Shows</h2>
          {ov.upcomingShowtimes.map((s) => (
            <div key={s.id} className="flex justify-between border-b border-[var(--t-line-soft)] py-2 text-xs last:border-b-0">
              <span>{ov.movieTitles.get(s.movie_id) ?? `Film #${s.movie_id}`}</span>
              <span className="text-[var(--t-accent-2)]">{formatShowtimeDate(s.start_time)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-[var(--t-line-soft)] bg-[var(--t-surface)] p-5">
        <h2 className="font-display mb-3 text-lg font-bold">Recent Payments</h2>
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
  slug: "ember",
  StorefrontLayout,
  HomeView,
  MovieBookingView,
  AuthLayout,
  DashboardShell,
  DashboardOverviewView,
};
