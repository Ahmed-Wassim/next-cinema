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

function SunOrb() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed -right-28 -top-28 -z-10 h-96 w-96 rounded-full opacity-40"
      style={{ background: "radial-gradient(circle at 30% 30%, var(--t-effect-1), var(--t-effect-2))" }}
    />
  );
}

function StorefrontLayout({ children }: { children: ReactNode }) {
  const { cinema_name } = useTenantTheme();
  return (
    <div className="relative min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]">
      <SunOrb />
      <header className="sticky top-0 z-30 border-b border-[var(--t-line)] bg-[var(--t-bg)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-7 py-4">
          <Link href="/movies" className="flex items-center gap-3">
            <span className="font-display flex h-11 w-11 items-center justify-center rounded-2xl text-2xl text-[var(--t-accent-ink)]" style={{ background: "linear-gradient(135deg, var(--t-accent), var(--t-accent-2))" }}>
              {cinema_name.slice(0, 1).toUpperCase()}
            </span>
            <span className="font-display text-2xl">{cinema_name}</span>
          </Link>
          <nav className="flex gap-2">
            <Link href="/movies" className="rounded-full bg-[var(--t-ink)] px-5 py-2 text-xs font-bold text-[var(--t-bg)]">Now Showing</Link>
            <Link href="/login" className="rounded-full px-5 py-2 text-xs font-bold text-[var(--t-muted)] hover:bg-[var(--t-surface)] hover:text-[var(--t-ink)]">Sign in</Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mt-16 border-t border-[var(--t-line)] px-7 py-8 text-center text-xs text-[var(--t-muted)]">
        <span className="font-display text-lg text-[var(--t-ink)]">{cinema_name}</span> · © {new Date().getFullYear()}
      </footer>
    </div>
  );
}

function HomeView() {
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();

  return (
    <div className="mx-auto max-w-[1200px] px-7 py-14">
      <section className="mb-14 rounded-[28px] border border-[var(--t-line)] bg-[var(--t-surface)] p-10">
        <span className="inline-block rounded-full bg-[var(--t-accent-2)]/20 px-4 py-1 text-xs font-bold text-[var(--t-ink)]">Sunny screenings · {cinema_name}</span>
        <h1 className="font-display mt-4 max-w-2xl text-4xl leading-tight sm:text-6xl">
          Movies under the <span className="text-[var(--t-accent)]">golden hour</span>.
        </h1>
        <p className="mt-4 max-w-lg text-base text-[var(--t-muted)]">
          Easygoing art-deco comfort with seamless seat picking for every showtime.
        </p>
        <a href="#lineup" className="mt-7 inline-block rounded-full bg-[var(--t-accent)] px-7 py-3 text-sm font-bold text-[var(--t-accent-ink)]">
          Browse Showtimes
        </a>
      </section>

      <FeaturedFilm movie={movies[0]} variant="frame" />

      <section id="lineup">
        <h2 className="font-display mb-7 text-3xl">Now Playing</h2>
        {error ? (
          <p>{error} <button onClick={() => void reload()} className="underline text-[var(--t-accent)]">Retry</button></p>
        ) : isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-96 animate-pulse rounded-[20px] bg-[var(--t-surface)]" />)}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {movies.map((movie, idx) => (
              <Link key={movie.id} href={`/movies/${movie.id}`} onClick={() => selectMovie(movie.id)} className="group overflow-hidden rounded-[20px] border border-[var(--t-line)] bg-[var(--t-surface)] transition hover:-translate-y-1">
                <MoviePosterArt movie={movie} index={idx} aspect="aspect-[3/4]" />
                <div className="p-5">
                  <h3 className="font-display text-xl group-hover:text-[var(--t-accent)]">{movie.title}</h3>
                  <p className="mt-1 text-xs text-[var(--t-muted)]">{(movie.genres ?? []).slice(0, 2).join(" · ") || "Cinema"}</p>
                  <span className="mt-4 inline-block rounded-full bg-[var(--t-accent-2)]/20 px-4 py-1.5 text-xs font-bold text-[var(--t-ink)]">Book Now</span>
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
      <div className="mb-10 grid gap-8 rounded-[24px] border border-[var(--t-line)] bg-[var(--t-surface)] p-7 md:grid-cols-[280px_1fr]">
        <MoviePosterArt movie={movie} aspect="aspect-[3/4]" className="rounded-2xl" priority />
        <div>
          <h1 className="font-display text-4xl">{movie.title}</h1>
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
    <div className="relative flex min-h-screen items-center justify-center bg-[var(--t-bg)] p-6">
      <SunOrb />
      <div className="w-full max-w-md rounded-[24px] border border-[var(--t-line)] bg-[var(--t-surface)] p-8 shadow-lg">
        <div className="font-display mb-6 text-center text-3xl">{cinema_name}</div>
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
    <div className="relative min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]">
      <SunOrb />
      <header className="border-b border-[var(--t-line)] bg-[var(--t-surface)]/90 px-6 py-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3">
          <Link href="/dashboard" className="font-display text-2xl">{cinema_name}</Link>
          <div className="flex items-center gap-3">
            <Link href="/movies" className="rounded-full bg-[var(--t-accent)] px-4 py-1.5 text-xs font-bold text-[var(--t-accent-ink)]">Storefront ↗</Link>
            <LogoutButton />
          </div>
        </div>
        <nav className="mx-auto mt-3 flex max-w-[1320px] gap-1.5 overflow-x-auto">
          {links.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <Link key={item.href} href={item.href} className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold ${active ? "bg-[var(--t-ink)] text-[var(--t-bg)]" : "text-[var(--t-muted)] hover:bg-[var(--t-bg-2)]"}`}>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-[1320px] px-6 py-8">
        <h1 className="font-display mb-5 text-2xl">{getSectionTitle(pathname)}</h1>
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
          <div key={s.k} className="rounded-[20px] border border-[var(--t-line)] bg-[var(--t-surface)] p-5">
            <div className="text-xs font-bold text-[var(--t-muted)]">{s.k}</div>
            <div className="font-display mt-2 text-3xl">{s.v}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-[20px] border border-[var(--t-line)] bg-[var(--t-surface)] p-5">
          <h2 className="font-display mb-3 text-lg">Weekly Revenue</h2>
          <TemplateRevenueChart data={ov.chartData} variant="area" radius={10} />
        </div>
        <div className="rounded-[20px] border border-[var(--t-line)] bg-[var(--t-surface)] p-5">
          <h2 className="font-display mb-3 text-lg">Upcoming Shows</h2>
          {ov.upcomingShowtimes.map((s) => (
            <div key={s.id} className="flex justify-between border-b border-[var(--t-line-soft)] py-2 text-xs last:border-b-0">
              <span className="font-semibold">{ov.movieTitles.get(s.movie_id) ?? `Film #${s.movie_id}`}</span>
              <span className="text-[var(--t-accent)]">{formatShowtimeDate(s.start_time)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-[20px] border border-[var(--t-line)] bg-[var(--t-surface)] p-5">
        <h2 className="font-display mb-3 text-lg">Recent Payments</h2>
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
  slug: "palms",
  StorefrontLayout,
  HomeView,
  MovieBookingView,
  AuthLayout,
  DashboardShell,
  DashboardOverviewView,
};
