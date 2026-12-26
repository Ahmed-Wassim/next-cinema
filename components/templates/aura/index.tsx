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

function AuraOrbs() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -left-32 -top-44 h-[520px] w-[520px] rounded-full opacity-45 blur-[95px]" style={{ background: "var(--t-effect-1)" }} />
      <div className="absolute -bottom-36 -right-28 h-[430px] w-[430px] rounded-full opacity-45 blur-[95px]" style={{ background: "var(--t-effect-2)" }} />
      <div className="absolute right-[24%] top-[34%] h-[340px] w-[340px] rounded-full opacity-25 blur-[95px]" style={{ background: "var(--t-accent)" }} />
    </div>
  );
}

function StorefrontLayout({ children }: { children: ReactNode }) {
  const { cinema_name } = useTenantTheme();
  return (
    <div className="relative min-h-screen text-[var(--t-ink)]">
      <AuraOrbs />
      <header className="sticky top-0 z-40 px-5 pt-4">
        <div
          className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 rounded-full border border-[var(--t-line)] px-4 py-2.5 backdrop-blur-xl"
          style={{ background: "color-mix(in srgb, var(--t-bg) 68%, transparent)" }}
        >
          <Link href="/movies" className="flex items-center gap-3 pl-2">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl text-sm font-bold text-[var(--t-accent-ink)]"
              style={{ background: "linear-gradient(135deg, var(--t-accent), var(--t-accent-2))" }}
            >
              {cinema_name.slice(0, 1).toUpperCase()}
            </span>
            <span className="font-display text-base font-semibold">{cinema_name}</span>
          </Link>
          <nav className="flex gap-1.5">
            <Link
              href="/movies"
              className="rounded-full px-4 py-2 text-xs font-semibold text-[var(--t-accent-ink)]"
              style={{ background: "linear-gradient(135deg, var(--t-accent), var(--t-accent-2))" }}
            >
              Now Showing
            </Link>
            <Link
              href="/login"
              className="rounded-full px-4 py-2 text-xs font-medium text-[var(--t-muted)] hover:bg-[var(--t-surface)] hover:text-[var(--t-ink)]"
            >
              Sign in
            </Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mx-auto mt-16 max-w-[1200px] border-t border-[var(--t-line-soft)] px-6 py-8 text-xs text-[var(--t-muted)]">
        <div className="flex flex-wrap justify-between gap-3">
          <span className="font-display font-semibold text-[var(--t-ink)]">{cinema_name}</span>
          <span>© {new Date().getFullYear()} · Modern Cinema Experience</span>
        </div>
      </footer>
    </div>
  );
}

function HomeView() {
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();

  return (
    <div className="mx-auto max-w-[1200px] px-6">
      <section className="py-20 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--t-accent-2)]/40 bg-[var(--t-accent-2)]/10 px-4 py-1.5 text-xs font-medium text-[var(--t-accent-2)]">
          <span className="animate-aura-pulse h-2 w-2 rounded-full bg-[var(--t-accent-2)]" />
          Now showing at {cinema_name}
        </span>
        <h1 className="font-display mx-auto mt-6 max-w-4xl text-4xl font-semibold leading-[1.06] tracking-tight sm:text-6xl">
          Cinema designed for{" "}
          <span
            className="bg-clip-text text-transparent"
            style={{ backgroundImage: "linear-gradient(135deg, var(--t-accent), var(--t-accent-2))" }}
          >
            unforgettable nights
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base text-[var(--t-muted)]">
          Browse current releases, explore interactive seat maps, and reserve your spot in seconds.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <a
            href="#films"
            className="rounded-full px-7 py-3 text-sm font-semibold text-[var(--t-accent-ink)]"
            style={{ background: "linear-gradient(135deg, var(--t-accent), var(--t-accent-2))" }}
          >
            Browse Films
          </a>
        </div>
      </section>

      <FeaturedFilm movie={movies[0]} variant="frame" />

      <section id="films" className="pb-16">
        <h2 className="font-display mb-7 text-2xl font-semibold">Featured Programme</h2>
        {error ? (
          <div className="rounded-3xl border border-[var(--t-line)] bg-[var(--t-surface)] p-6 backdrop-blur-xl">
            {error} <button onClick={() => void reload()} className="ml-2 text-[var(--t-accent-2)] underline">Retry</button>
          </div>
        ) : isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-3xl border border-[var(--t-line-soft)] bg-[var(--t-surface)]" />
            ))}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {movies.map((movie, idx) => (
              <Link
                key={movie.id}
                href={`/movies/${movie.id}`}
                onClick={() => selectMovie(movie.id)}
                className="group overflow-hidden rounded-3xl border border-[var(--t-line-soft)] bg-[var(--t-surface)] backdrop-blur-xl transition hover:-translate-y-1 hover:border-[var(--t-line)]"
              >
                <MoviePosterArt movie={movie} index={idx} aspect="aspect-[16/10]" />
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display truncate text-base font-semibold">{movie.title}</h3>
                    {movie.rating != null ? (
                      <span className="text-xs font-semibold text-[var(--t-accent-3)]">★ {movie.rating.toFixed(1)}</span>
                    ) : null}
                  </div>
                  <p className="mt-1.5 text-xs text-[var(--t-muted)]">{(movie.genres ?? []).slice(0, 2).join(" · ") || "Cinema"}</p>
                  <span className="mt-4 inline-block rounded-full border border-[var(--t-line)] px-4 py-1.5 text-xs font-medium text-[var(--t-ink)] transition group-hover:bg-[var(--t-accent)] group-hover:text-[var(--t-accent-ink)]">
                    Book Seats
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
    <div className="mx-auto max-w-[1200px] px-6 py-10">
      <div className="mb-10 grid gap-8 rounded-3xl border border-[var(--t-line)] bg-[var(--t-surface)] p-7 backdrop-blur-xl md:grid-cols-[280px_1fr]">
        <MoviePosterArt movie={movie} aspect="aspect-[3/4]" className="rounded-2xl" priority />
        <div>
          <h1 className="font-display text-4xl font-semibold">{movie.title}</h1>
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
    <div className="relative flex min-h-screen items-center justify-center p-6">
      <AuraOrbs />
      <div className="w-full max-w-md rounded-3xl border border-[var(--t-line)] bg-[var(--t-surface)] p-8 backdrop-blur-2xl">
        <div className="font-display mb-6 text-center text-xl font-semibold">{cinema_name}</div>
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
    <div className="relative min-h-screen p-4 text-[var(--t-ink)]">
      <AuraOrbs />
      <div className="mx-auto grid max-w-[1440px] gap-4 md:grid-cols-[250px_1fr]">
        <aside className="flex flex-col rounded-3xl border border-[var(--t-line)] bg-[var(--t-surface)] p-4 backdrop-blur-xl md:sticky md:top-4 md:h-[calc(100vh-2rem)]">
          <div className="mb-5 flex items-center gap-3 px-2 pt-1">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl text-sm font-bold text-[var(--t-accent-ink)]" style={{ background: "linear-gradient(135deg, var(--t-accent), var(--t-accent-2))" }}>
              {cinema_name.slice(0, 1).toUpperCase()}
            </span>
            <span className="font-display truncate text-sm font-semibold">{cinema_name}</span>
          </div>
          <nav className="flex flex-1 flex-wrap gap-1 overflow-y-auto md:flex-col md:flex-nowrap">
            {links.map((item) => {
              const active = isNavActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-2xl px-3.5 py-2.5 text-xs font-medium transition ${
                    active ? "text-[var(--t-accent-ink)]" : "text-[var(--t-muted)] hover:bg-[var(--t-surface-2)] hover:text-[var(--t-ink)]"
                  }`}
                  style={active ? { background: "linear-gradient(135deg, var(--t-accent), var(--t-accent-2))" } : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 border-t border-[var(--t-line-soft)] pt-4">
            <LogoutButton />
          </div>
        </aside>
        <div className="min-w-0 space-y-4">
          <header className="flex items-center justify-between rounded-3xl border border-[var(--t-line)] bg-[var(--t-surface)] px-6 py-4 backdrop-blur-xl">
            <span className="font-display text-lg font-semibold">{getSectionTitle(pathname)}</span>
            <Link href="/movies" className="rounded-full border border-[var(--t-line)] px-4 py-1.5 text-xs font-medium text-[var(--t-accent-2)]">
              Storefront ↗
            </Link>
          </header>
          <main className="px-2 pb-6">{children}</main>
        </div>
      </div>
    </div>
  );
}

function DashboardOverviewView() {
  const ov = useDashboardOverview();
  return (
    <div className="space-y-5">
      <DashboardMovieShelf movies={ov.canViewMovies ? ov.data?.movies.value?.rows ?? [] : []} variant="frame" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { k: "Revenue", v: ov.canViewAnalytics && ov.data?.trends.value ? formatDashboardCurrency(ov.totalRevenue) : ov.metricDisplay(ov.canViewAnalytics, ov.data?.trends, () => "—") },
          { k: "Bookings", v: ov.totalBookings !== null ? ov.totalBookings.toLocaleString() : ov.metricDisplay(ov.canViewAnalytics, ov.data?.conversion, () => "—") },
          { k: "Showtimes", v: ov.metricDisplay(ov.canViewShowtimes, ov.data?.showtimes, (s) => s.total.toLocaleString()) },
          { k: "Films", v: ov.metricDisplay(ov.canViewMovies, ov.data?.movies, (m) => m.total.toLocaleString()) },
        ].map((s) => (
          <div key={s.k} className="rounded-3xl border border-[var(--t-line)] bg-[var(--t-surface)] p-5 backdrop-blur-xl">
            <div className="text-xs text-[var(--t-muted)]">{s.k}</div>
            <div className="font-display mt-2 text-3xl font-semibold">{s.v}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-3xl border border-[var(--t-line)] bg-[var(--t-surface)] p-6 backdrop-blur-xl">
          <h2 className="font-display mb-4 text-base font-semibold">Revenue Trend</h2>
          <TemplateRevenueChart data={ov.chartData} variant="area" radius={8} />
        </div>
        <div className="rounded-3xl border border-[var(--t-line)] bg-[var(--t-surface)] p-6 backdrop-blur-xl">
          <h2 className="font-display mb-4 text-base font-semibold">Upcoming Showtimes</h2>
          <div className="space-y-2.5 text-xs">
            {ov.upcomingShowtimes.map((s) => (
              <div key={s.id} className="flex justify-between rounded-2xl border border-[var(--t-line-soft)] px-3 py-2.5">
                <span>{ov.movieTitles.get(s.movie_id) ?? `Film #${s.movie_id}`}</span>
                <span className="text-[var(--t-accent-2)]">{formatShowtimeDate(s.start_time)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="rounded-3xl border border-[var(--t-line)] bg-[var(--t-surface)] p-6 backdrop-blur-xl">
        <h2 className="font-display mb-3 text-base font-semibold">Recent Payments</h2>
        {ov.data?.payments.value?.map((p) => (
          <div key={p.id} className="flex justify-between border-b border-[var(--t-line-soft)] py-2.5 text-xs last:border-b-0">
            <span>#{p.booking_id} · {p.booking?.customer?.name ?? "Guest"}</span>
            <span className="text-[var(--t-accent-2)]">{formatPaymentAmount(p)} · {p.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export const bundle: TemplateBundle = {
  slug: "aura",
  StorefrontLayout,
  HomeView,
  MovieBookingView,
  AuthLayout,
  DashboardShell,
  DashboardOverviewView,
};
