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
      <header className="border-b border-[var(--t-line)] bg-gradient-to-b from-[var(--t-bg-2)] to-[var(--t-bg)]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-7 py-5">
          <Link href="/movies" className="flex flex-col items-center leading-tight">
            <span className="font-display text-2xl tracking-[0.22em] text-[var(--t-accent)]">
              {cinema_name.toUpperCase()}
            </span>
            <span className="mt-0.5 text-[10px] uppercase tracking-[0.45em] text-[var(--t-muted)]">
              Cinema Palace
            </span>
            <span className="relative mt-2 block h-px w-36 bg-[var(--t-line)]">
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-[var(--t-bg)] px-1.5 text-[9px] text-[var(--t-accent)]">
                ◆
              </span>
            </span>
          </Link>
          <nav className="flex flex-wrap gap-1.5">
            <Link
              href="/movies"
              className="border border-[var(--t-line)] px-4 py-2 text-xs uppercase tracking-[0.26em] text-[var(--t-accent)] transition hover:bg-[var(--t-accent)] hover:text-[var(--t-accent-ink)]"
            >
              Now Showing
            </Link>
            <Link
              href="/login"
              className="border border-transparent px-4 py-2 text-xs uppercase tracking-[0.26em] text-[var(--t-muted)] transition hover:border-[var(--t-line)] hover:text-[var(--t-accent)]"
            >
              Staff Login
            </Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mt-16 border-t border-[var(--t-line)] px-7 py-12 text-center text-xs tracking-[0.12em] text-[var(--t-muted)]">
        <div className="font-display text-sm tracking-[0.25em] text-[var(--t-accent)]">
          {cinema_name.toUpperCase()}
        </div>
        <div className="mx-auto my-3 h-px w-44 bg-[var(--t-line-soft)]" />
        <p>© {new Date().getFullYear()} {cinema_name} · All Rights Reserved</p>
      </footer>
    </div>
  );
}

function HomeView() {
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();

  return (
    <div>
      <section className="relative overflow-hidden border-b border-[var(--t-line)] px-7 py-24 text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 border border-[var(--t-line-soft)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-80 opacity-40"
          style={{
            background:
              "radial-gradient(ellipse at 50% 0%, var(--t-effect-1), transparent 62%)",
          }}
        />
        <div className="relative mx-auto max-w-3xl">
          <p className="text-[11px] uppercase tracking-[0.52em] text-[var(--t-accent-2)]">
            Grand Presentation
          </p>
          <h1 className="font-display mt-5 text-4xl font-medium tracking-[0.1em] text-[var(--t-ink)] sm:text-6xl">
            {cinema_name.toUpperCase()} <em className="not-italic text-[var(--t-accent)]">THEATRE</em>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-[var(--t-muted)]">
            Experience timeless cinema inside an Art Deco sanctuary. Select tonight&apos;s feature and reserve your seats in the stalls or balcony.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <a
              href="#programme"
              className="font-display border border-[var(--t-accent)] bg-[var(--t-accent)] px-8 py-3.5 text-xs uppercase tracking-[0.28em] text-[var(--t-accent-ink)] transition hover:opacity-90"
            >
              Reserve Seats
            </a>
            {movies[0] ? (
              <Link
                href={`/movies/${movies[0].id}`}
                onClick={() => selectMovie(movies[0].id)}
                className="font-display border border-[var(--t-accent)] px-8 py-3.5 text-xs uppercase tracking-[0.28em] text-[var(--t-accent)] transition hover:bg-[var(--t-accent)] hover:text-[var(--t-accent-ink)]"
              >
                Featured Film
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      <FeaturedFilm movie={movies[0]} variant="editorial" />

      <section id="programme" className="mx-auto max-w-[1200px] px-7 py-16">
        <div className="mb-12 text-center">
          <p className="text-[11px] uppercase tracking-[0.48em] text-[var(--t-accent-2)]">
            On The Marquee
          </p>
          <h2 className="font-display mt-3 text-3xl tracking-[0.12em] sm:text-4xl">
            NOW SHOWING
          </h2>
          <div className="mt-3 flex items-center justify-center gap-4 text-[var(--t-accent)]">
            <span className="h-px w-20 bg-[var(--t-line)]" />
            <span>◆ ◇ ◆</span>
            <span className="h-px w-20 bg-[var(--t-line)]" />
          </div>
        </div>

        {error ? (
          <div className="border border-[var(--t-danger)]/50 bg-[var(--t-surface)] p-6 text-center">
            <p className="text-sm">{error}</p>
            <button onClick={() => void reload()} className="mt-3 text-xs uppercase tracking-widest text-[var(--t-accent)] underline">
              Try Again
            </button>
          </div>
        ) : isLoading ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-[460px] animate-pulse border border-[var(--t-line-soft)] bg-[var(--t-surface)]" />
            ))}
          </div>
        ) : movies.length === 0 ? (
          <p className="border border-[var(--t-line-soft)] bg-[var(--t-surface)] p-12 text-center text-[var(--t-muted)]">
            No films are currently on the marquee.
          </p>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {movies.map((movie, idx) => (
              <Link
                key={movie.id}
                href={`/movies/${movie.id}`}
                onClick={() => selectMovie(movie.id)}
                className="group border border-[var(--t-line-soft)] bg-[var(--t-surface)] transition duration-200 hover:-translate-y-1 hover:border-[var(--t-accent)]"
              >
                <div className="relative p-2.5">
                  <MoviePosterArt movie={movie} index={idx} aspect="aspect-[3/4]" />
                  <div className="pointer-events-none absolute inset-4 border border-[var(--t-ink)]/15" />
                </div>
                <div className="px-5 pb-6 pt-2 text-center">
                  <h3 className="font-display text-lg tracking-[0.08em] text-[var(--t-ink)] group-hover:text-[var(--t-accent)]">
                    {movie.title}
                  </h3>
                  <div className="mt-2 flex items-center justify-center gap-2 text-xs text-[var(--t-muted)]">
                    {getReleaseYear(movie.release_date) ? <span>{getReleaseYear(movie.release_date)}</span> : null}
                    {movie.genres?.[0] ? (
                      <>
                        <span className="text-[var(--t-accent)]">◆</span>
                        <span>{movie.genres[0]}</span>
                      </>
                    ) : null}
                    {movie.rating != null ? (
                      <>
                        <span className="text-[var(--t-accent)]">◆</span>
                        <span>{movie.rating.toFixed(1)}</span>
                      </>
                    ) : null}
                  </div>
                  <span className="mt-4 inline-block border border-[var(--t-line)] px-4 py-1.5 text-[11px] uppercase tracking-[0.22em] text-[var(--t-accent)] transition group-hover:bg-[var(--t-accent)] group-hover:text-[var(--t-accent-ink)]">
                    Select Seats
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
    <div className="mx-auto max-w-[1200px] px-7 pb-20 pt-8">
      <div className="mb-8 text-xs uppercase tracking-[0.24em] text-[var(--t-muted)]">
        <Link href="/movies" className="hover:text-[var(--t-accent)]">
          Programme
        </Link>{" "}
        <span className="mx-2 text-[var(--t-accent)]">◆</span> {movie.title}
      </div>

      <section className="grid gap-10 border-b border-[var(--t-line)] pb-12 lg:grid-cols-[320px_1fr] lg:items-center">
        <div className="border border-[var(--t-line)] bg-[var(--t-surface)] p-3">
          <MoviePosterArt movie={movie} aspect="aspect-[3/4]" priority />
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.45em] text-[var(--t-accent-2)]">
            Feature Presentation
          </p>
          <h1 className="font-display mt-3 text-4xl tracking-[0.06em] sm:text-5xl">
            {movie.title}
          </h1>
          <div className="mt-4 flex flex-wrap gap-3 text-xs uppercase tracking-[0.2em] text-[var(--t-muted)]">
            {movie.genres?.map((g) => (
              <span key={g} className="border border-[var(--t-line)] px-3 py-1 text-[var(--t-accent)]">
                {g}
              </span>
            ))}
            {movie.runtime ? <span className="border border-[var(--t-line-soft)] px-3 py-1">{movie.runtime} min</span> : null}
            {movie.rating != null ? <span className="border border-[var(--t-line-soft)] px-3 py-1">★ {movie.rating.toFixed(1)}</span> : null}
          </div>
          {movie.overview ? (
            <p className="mt-5 max-w-2xl text-sm leading-7 text-[var(--t-muted)]">{movie.overview}</p>
          ) : null}
        </div>
      </section>

      <section className="pt-10">
        <MovieBookingFlow movieId={movie.id} showtimes={showtimes} />
      </section>
    </div>
  );
}

function AuthLayout({ children }: { children: ReactNode }) {
  const { cinema_name } = useTenantTheme();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--t-bg)] px-6 py-12 text-[var(--t-ink)]">
      <div className="w-full max-w-md border border-[var(--t-line)] bg-[var(--t-surface)] p-8">
        <div className="mb-6 text-center">
          <p className="font-display text-2xl tracking-[0.2em] text-[var(--t-accent)]">
            {cinema_name.toUpperCase()}
          </p>
          <div className="mx-auto mt-2 h-px w-24 bg-[var(--t-line)]" />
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
      <header className="border-b border-[var(--t-line)] bg-gradient-to-b from-[var(--t-bg-2)] to-[var(--t-bg)]">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link href="/dashboard" className="flex flex-col leading-tight">
            <span className="font-display text-xl tracking-[0.2em] text-[var(--t-accent)]">
              {cinema_name.toUpperCase()}
            </span>
            <span className="text-[10px] uppercase tracking-[0.38em] text-[var(--t-muted)]">
              Management Office
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/movies"
              className="border border-[var(--t-line)] px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] text-[var(--t-accent)]"
            >
              Storefront ↗
            </Link>
            <LogoutButton />
          </div>
        </div>
        <nav className="mx-auto flex max-w-[1320px] gap-1 overflow-x-auto border-t border-[var(--t-line-soft)] px-6 py-2">
          {links.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 border px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] transition ${
                  active
                    ? "border-[var(--t-accent)] bg-[var(--t-accent)] text-[var(--t-accent-ink)]"
                    : "border-transparent text-[var(--t-muted)] hover:border-[var(--t-line)] hover:text-[var(--t-accent)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-[1320px] px-6 py-8">
        <div className="mb-4 text-[10px] uppercase tracking-[0.4em] text-[var(--t-accent-2)]">
          {getSectionTitle(pathname)}
        </div>
        {children}
      </main>
    </div>
  );
}

function DashboardOverviewView() {
  const { cinema_name } = useTenantTheme();
  const ov = useDashboardOverview();

  return (
    <div className="space-y-8">
      <DashboardMovieShelf movies={ov.canViewMovies ? ov.data?.movies.value?.rows ?? [] : []} variant="editorial" />
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--t-line)] pb-6">
        <div>
          <h1 className="font-display text-3xl tracking-[0.12em]">OVERVIEW</h1>
          <p className="mt-1 text-sm text-[var(--t-muted)]">
            {cinema_name} — the house ledger at a glance.
          </p>
        </div>
        {ov.canViewShowtimes ? (
          <Link
            href="/dashboard/showtimes"
            className="font-display border border-[var(--t-accent)] bg-[var(--t-accent)] px-5 py-2.5 text-xs uppercase tracking-[0.22em] text-[var(--t-accent-ink)]"
          >
            New Showtime
          </Link>
        ) : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Revenue", val: ov.canViewAnalytics && ov.data?.trends.value ? formatDashboardCurrency(ov.totalRevenue) : ov.metricDisplay(ov.canViewAnalytics, ov.data?.trends, () => "—") },
          { label: "Bookings", val: ov.totalBookings !== null ? ov.totalBookings.toLocaleString() : ov.metricDisplay(ov.canViewAnalytics, ov.data?.conversion, () => "—") },
          { label: "Showtimes", val: ov.metricDisplay(ov.canViewShowtimes, ov.data?.showtimes, (s) => s.total.toLocaleString()) },
          { label: "Films", val: ov.metricDisplay(ov.canViewMovies, ov.data?.movies, (m) => m.total.toLocaleString()) },
        ].map((card) => (
          <div key={card.label} className="border border-[var(--t-line)] bg-[var(--t-surface)] p-5 text-center">
            <div className="text-[10px] uppercase tracking-[0.35em] text-[var(--t-muted)]">{card.label}</div>
            <div className="font-display mt-3 text-3xl text-[var(--t-accent)]">{card.val}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="border border-[var(--t-line)] bg-[var(--t-surface)] p-6">
          <h2 className="font-display mb-4 text-lg tracking-[0.14em]">WEEKLY REVENUE</h2>
          <TemplateRevenueChart data={ov.chartData} variant="bar" />
        </div>
        <div className="border border-[var(--t-line)] bg-[var(--t-surface)] p-6">
          <h2 className="font-display mb-4 text-lg tracking-[0.14em]">UPCOMING SHOWS</h2>
          <ul className="divide-y divide-[var(--t-line-soft)]">
            {ov.upcomingShowtimes.length ? (
              ov.upcomingShowtimes.map((s) => (
                <li key={s.id} className="flex justify-between gap-3 py-3 text-sm">
                  <span>{ov.movieTitles.get(s.movie_id) ?? `Film #${s.movie_id}`}</span>
                  <span className="text-xs text-[var(--t-accent)]">{formatShowtimeDate(s.start_time)}</span>
                </li>
              ))
            ) : (
              <li className="py-6 text-center text-sm text-[var(--t-muted)]">No upcoming showtimes.</li>
            )}
          </ul>
        </div>
      </div>

      <div className="border border-[var(--t-line)] bg-[var(--t-surface)] p-6">
        <h2 className="font-display mb-4 text-lg tracking-[0.14em]">BOX OFFICE LEDGER</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--t-line)] text-[10px] uppercase tracking-[0.28em] text-[var(--t-muted)]">
              <tr>
                <th className="py-2">Booking</th>
                <th className="py-2">Customer</th>
                <th className="py-2">Amount</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--t-line-soft)]">
              {ov.data?.payments.value?.length ? (
                ov.data.payments.value.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 text-[var(--t-accent)]">#{p.booking_id}</td>
                    <td className="py-3">{p.booking?.customer?.name ?? "Guest"}</td>
                    <td className="py-3">{formatPaymentAmount(p)}</td>
                    <td className="py-3 uppercase text-xs tracking-wider">{p.status}</td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={4} className="py-6 text-center text-[var(--t-muted)]">No recent payments.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export const bundle: TemplateBundle = {
  slug: "gilded-reel",
  StorefrontLayout,
  HomeView,
  MovieBookingView,
  AuthLayout,
  DashboardShell,
  DashboardOverviewView,
};
