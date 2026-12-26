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
  getReleaseYear,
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
      <header className="border-b border-[var(--t-line)]">
        <div className="mx-auto flex max-w-[1240px] items-stretch justify-between px-8">
          <Link href="/movies" className="flex items-center gap-3 border-r border-[var(--t-line-soft)] py-5 pr-8">
            <span className="h-9 w-9 bg-[var(--t-accent)]" />
            <span>
              <span className="block font-display text-lg font-extrabold tracking-tight">
                {cinema_name}<span className="text-[var(--t-accent)]">.</span>
              </span>
              <span className="block text-[9px] uppercase tracking-[0.28em] text-[var(--t-muted)]">
                Programme Index
              </span>
            </span>
          </Link>
          <nav className="flex items-stretch">
            <Link href="/movies" className="flex items-center border-l border-[var(--t-line-soft)] bg-[var(--t-ink)] px-6 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--t-bg)]">
              Movies
            </Link>
            <Link href="/login" className="flex items-center border-l border-[var(--t-line-soft)] px-6 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--t-muted)] hover:text-[var(--t-ink)]">
              Sign in
            </Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mt-20 border-t border-[var(--t-line)] px-8 py-6">
        <div className="mx-auto flex max-w-[1240px] flex-wrap justify-between gap-4 text-xs text-[var(--t-muted)]">
          <span><strong className="text-[var(--t-ink)]">{cinema_name}</strong> · Editorial Cinema</span>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}

function HomeView() {
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();

  return (
    <div>
      <section className="border-b border-[var(--t-line)]">
        <div className="mx-auto grid max-w-[1240px] lg:grid-cols-[1.4fr_0.6fr]">
          <div className="px-8 py-16 lg:py-20">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--t-accent)]">
              Issue 03 · {cinema_name}
            </p>
            <h1 className="font-display mt-4 text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-7xl">
              Now <em className="not-italic text-[var(--t-accent)]">Showing</em>
            </h1>
            <p className="mt-5 max-w-md text-sm text-[var(--t-muted)]">
              A disciplined, grid-first programme index. Browse screenings by row and select your seats directly.
            </p>
            <a
              href="#index"
              className="mt-8 inline-block border border-[var(--t-accent)] bg-[var(--t-accent)] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[var(--t-accent-ink)] transition hover:bg-[var(--t-ink)] hover:border-[var(--t-ink)]"
            >
              Browse Index
            </a>
          </div>
          <div className="flex flex-col border-t border-[var(--t-line)] bg-[var(--t-bg-2)] lg:border-l lg:border-t-0">
            <div className="flex-1 border-b border-[var(--t-line-soft)] p-7">
              <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--t-muted)]">Films Active</div>
              <div className="font-display mt-2 text-4xl font-extrabold">{String(movies.length).padStart(2, "0")}</div>
            </div>
            <div className="flex-1 p-7">
              <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--t-muted)]">Booking Mode</div>
              <div className="font-display mt-2 text-2xl font-extrabold">Live Seat Map</div>
            </div>
          </div>
        </div>
      </section>

      <FeaturedFilm movie={movies[0]} variant="wide" />

      <section id="index" className="mx-auto max-w-[1240px] px-8 py-16">
        <div className="flex items-baseline justify-between border-b border-[var(--t-line)] pb-3">
          <h2 className="font-display text-2xl font-extrabold">01 / Film Index</h2>
          <span className="text-xs uppercase tracking-[0.14em] text-[var(--t-muted)]">{movies.length} Entries</span>
        </div>

        {error ? (
          <div className="border-b border-[var(--t-line-soft)] py-8 text-sm">
            {error} <button onClick={() => void reload()} className="ml-2 underline text-[var(--t-accent)]">Retry</button>
          </div>
        ) : isLoading ? (
          <div className="divide-y divide-[var(--t-line-soft)]">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-28 animate-pulse bg-[var(--t-bg-2)]/50 my-2" />
            ))}
          </div>
        ) : (
          <div>
            {movies.map((movie, idx) => (
              <Link
                key={movie.id}
                href={`/movies/${movie.id}`}
                onClick={() => selectMovie(movie.id)}
                className="grid grid-cols-[44px_78px_1fr_auto] items-center gap-6 border-b border-[var(--t-line-soft)] py-5 transition hover:bg-[var(--t-bg-2)]"
              >
                <span className="text-xs text-[var(--t-muted)]">{String(idx + 1).padStart(2, "0")}</span>
                <MoviePosterArt movie={movie} index={idx} aspect="aspect-[3/4]" className="w-[78px]" />
                <div>
                  <h3 className="font-display text-lg font-bold">{movie.title}</h3>
                  <p className="mt-1 text-xs text-[var(--t-muted)]">
                    {(movie.genres ?? []).slice(0, 2).join(" / ") || "Feature Film"}
                    {getReleaseYear(movie.release_date) ? ` · ${getReleaseYear(movie.release_date)}` : ""}
                  </p>
                </div>
                <span className="border border-[var(--t-line)] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] hover:bg-[var(--t-ink)] hover:text-[var(--t-bg)]">
                  Book →
                </span>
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
    <div className="mx-auto max-w-[1240px] px-8 py-8">
      <div className="border-b border-[var(--t-line-soft)] pb-4 text-xs uppercase tracking-[0.16em] text-[var(--t-muted)]">
        <Link href="/movies" className="hover:text-[var(--t-accent)]">Index</Link> / {movie.title}
      </div>
      <div className="grid gap-12 border-b border-[var(--t-line)] py-12 md:grid-cols-[260px_1fr]">
        <MoviePosterArt movie={movie} aspect="aspect-[3/4]" priority />
        <div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{movie.title}</h1>
          {movie.overview ? <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--t-muted)]">{movie.overview}</p> : null}
        </div>
      </div>
      <div className="pt-10">
        <MovieBookingFlow movieId={movie.id} showtimes={showtimes} />
      </div>
    </div>
  );
}

function AuthLayout({ children }: { children: ReactNode }) {
  const { cinema_name } = useTenantTheme();
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--t-bg-2)] p-6">
      <div className="w-full max-w-md border border-[var(--t-line)] bg-[var(--t-surface)] p-8">
        <div className="mb-6 flex items-center gap-3 border-b border-[var(--t-line)] pb-4">
          <span className="h-5 w-5 bg-[var(--t-accent)]" />
          <span className="font-display font-extrabold tracking-tight">{cinema_name}</span>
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
      <div className="grid min-h-screen md:grid-cols-[220px_1fr]">
        <aside className="flex flex-col border-b border-[var(--t-line)] bg-[var(--t-bg-2)] md:border-b-0 md:border-r">
          <div className="border-b border-[var(--t-line)] px-5 py-5">
            <div className="font-display text-lg font-extrabold tracking-tight">
              {cinema_name}<span className="text-[var(--t-accent)]">.</span>
            </div>
            <div className="text-[10px] uppercase tracking-[0.22em] text-[var(--t-muted)]">Operations</div>
          </div>
          <nav className="flex flex-1 flex-wrap gap-px bg-[var(--t-line-soft)] md:flex-col md:flex-nowrap">
            {links.map((item) => {
              const active = isNavActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-5 py-3 text-xs uppercase tracking-[0.14em] transition ${
                    active ? "bg-[var(--t-ink)] font-bold text-[var(--t-bg)]" : "bg-[var(--t-bg-2)] text-[var(--t-muted)] hover:text-[var(--t-ink)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="border-t border-[var(--t-line)] p-4">
            <LogoutButton />
          </div>
        </aside>
        <div className="min-w-0">
          <header className="flex items-center justify-between border-b border-[var(--t-line)] px-8 py-4">
            <span className="text-xs font-bold uppercase tracking-[0.18em]">{getSectionTitle(pathname)}</span>
            <Link href="/movies" className="text-xs uppercase tracking-[0.16em] text-[var(--t-accent)] hover:underline">
              Storefront ↗
            </Link>
          </header>
          <main className="px-8 py-8">{children}</main>
        </div>
      </div>
    </div>
  );
}

function DashboardOverviewView() {
  const ov = useDashboardOverview();
  return (
    <div className="space-y-8">
      <DashboardMovieShelf movies={ov.canViewMovies ? ov.data?.movies.value?.rows ?? [] : []} variant="wide" />
      <div className="grid grid-cols-2 border border-[var(--t-line)] lg:grid-cols-4">
        {[
          { k: "01 Revenue", v: ov.canViewAnalytics && ov.data?.trends.value ? formatDashboardCurrency(ov.totalRevenue) : ov.metricDisplay(ov.canViewAnalytics, ov.data?.trends, () => "—") },
          { k: "02 Bookings", v: ov.totalBookings !== null ? ov.totalBookings.toLocaleString() : ov.metricDisplay(ov.canViewAnalytics, ov.data?.conversion, () => "—") },
          { k: "03 Showtimes", v: ov.metricDisplay(ov.canViewShowtimes, ov.data?.showtimes, (s) => s.total.toLocaleString()) },
          { k: "04 Films", v: ov.metricDisplay(ov.canViewMovies, ov.data?.movies, (m) => m.total.toLocaleString()) },
        ].map((item, i) => (
          <div key={item.k} className={`p-5 ${i < 3 ? "border-b border-[var(--t-line-soft)] lg:border-b-0 lg:border-r" : ""}`}>
            <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--t-muted)]">{item.k}</div>
            <div className="font-display mt-3 text-3xl font-extrabold">{item.v}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="mb-3 border-b border-[var(--t-line)] pb-2 text-xs font-bold uppercase tracking-[0.18em]">Revenue Trend</h2>
          <TemplateRevenueChart data={ov.chartData} variant="area" />
        </div>
        <div>
          <h2 className="mb-3 border-b border-[var(--t-line)] pb-2 text-xs font-bold uppercase tracking-[0.18em]">Showtime Table</h2>
          <div className="divide-y divide-[var(--t-line-soft)] text-xs">
            {ov.upcomingShowtimes.map((s) => (
              <div key={s.id} className="flex justify-between py-2.5">
                <span className="font-semibold">{ov.movieTitles.get(s.movie_id) ?? `Film #${s.movie_id}`}</span>
                <span className="text-[var(--t-muted)]">{formatShowtimeDate(s.start_time)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div>
        <h2 className="mb-3 border-b border-[var(--t-line)] pb-2 text-xs font-bold uppercase tracking-[0.18em]">Recent Payments</h2>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--t-line-soft)] uppercase text-[var(--t-muted)]">
            <tr><th className="py-2">Ref</th><th className="py-2">Customer</th><th className="py-2">Amount</th><th className="py-2">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-[var(--t-line-soft)]">
            {ov.data?.payments.value?.map((p) => (
              <tr key={p.id}>
                <td className="py-2.5">#{p.booking_id}</td>
                <td className="py-2.5">{p.booking?.customer?.name ?? "Guest"}</td>
                <td className="py-2.5">{formatPaymentAmount(p)}</td>
                <td className="py-2.5 uppercase">{p.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export const bundle: TemplateBundle = {
  slug: "kino",
  StorefrontLayout,
  HomeView,
  MovieBookingView,
  AuthLayout,
  DashboardShell,
  DashboardOverviewView,
};
