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

const HARD_SHADOW = { boxShadow: "6px 6px 0 var(--t-line)" };

function StorefrontLayout({ children }: { children: ReactNode }) {
  const { cinema_name } = useTenantTheme();
  return (
    <div className="min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]">
      <header className="border-b-4 border-[var(--t-line)] bg-[var(--t-accent)]">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 px-5 py-4">
          <Link
            href="/movies"
            className="font-display -rotate-1 border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] px-4 py-2 text-2xl uppercase tracking-tight text-[var(--t-ink)]"
            style={HARD_SHADOW}
          >
            {cinema_name}!
          </Link>
          <nav className="flex flex-wrap gap-2.5">
            <Link
              href="/movies"
              className="border-[3px] border-[var(--t-line)] bg-[var(--t-ink)] px-4 py-2 text-xs font-bold uppercase text-[var(--t-accent)]"
              style={{ boxShadow: "4px 4px 0 var(--t-line)" }}
            >
              Movies
            </Link>
            <Link
              href="/login"
              className="border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] px-4 py-2 text-xs font-bold uppercase text-[var(--t-ink)] transition hover:-translate-x-0.5 hover:-translate-y-0.5"
              style={{ boxShadow: "4px 4px 0 var(--t-line)" }}
            >
              Login
            </Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mt-16 border-t-4 border-[var(--t-line)] bg-[var(--t-accent)] px-5 py-8">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-3 text-sm font-bold uppercase text-[var(--t-accent-ink)]">
          <span>{cinema_name}! © {new Date().getFullYear()}</span>
          <span>Grab Popcorn · Book Loud</span>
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
      <section className="border-b-4 border-[var(--t-line)]">
        <div className="mx-auto grid max-w-[1180px] lg:grid-cols-[1.25fr_0.75fr]">
          <div className="px-6 py-16 lg:border-r-4 lg:border-[var(--t-line)]">
            <span className="inline-block border-[3px] border-[var(--t-line)] bg-[var(--t-danger)] px-3 py-1 text-xs font-bold uppercase tracking-widest text-white">
              Now Playing
            </span>
            <h1 className="font-display mt-5 text-5xl uppercase leading-[0.94] sm:text-7xl">
              BIG{" "}
              <span className="inline-block border-[3px] border-[var(--t-line)] bg-[var(--t-accent-2)] px-3">
                SCREEN
              </span>{" "}
              ENERGY.
            </h1>
            <p className="mt-4 max-w-lg text-lg font-medium">
              Zero fluff, all thrills at {cinema_name}. Tap a movie poster and claim your seats before they sell out!
            </p>
            <a
              href="#grid"
              className="font-display mt-7 inline-block border-[3px] border-[var(--t-line)] bg-[var(--t-success)] px-7 py-3.5 text-sm uppercase text-[var(--t-ink)] transition hover:-translate-x-0.5 hover:-translate-y-0.5"
              style={HARD_SHADOW}
            >
              Pick A Movie →
            </a>
          </div>
          <div className="relative flex min-h-[280px] items-center justify-center bg-[var(--t-accent-3)] p-8">
            <div className="absolute left-5 top-5 flex h-24 w-24 -rotate-12 items-center justify-center rounded-full border-[3px] border-[var(--t-line)] bg-[var(--t-accent)] text-center font-display text-xs uppercase leading-tight text-[var(--t-ink)]">
              LIVE
              <br />
              SEATS
            </div>
            <div
              className="flex h-64 w-48 rotate-3 flex-col items-center justify-center border-[3px] border-[var(--t-line)] bg-[var(--t-accent-2)] p-4 text-center"
              style={{ boxShadow: "10px 10px 0 var(--t-line)" }}
            >
              <span className="font-display text-6xl text-[var(--t-ink)]">{movies.length || "6"}</span>
              <span className="mt-2 border-2 border-[var(--t-line)] bg-[var(--t-surface)] px-2 py-0.5 text-xs font-bold uppercase">
                Films Live
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="overflow-hidden border-b-4 border-[var(--t-line)] bg-[var(--t-ink)] py-2.5 text-[var(--t-bg)]">
        <div className="animate-marquee inline-flex whitespace-nowrap font-display text-sm uppercase tracking-wider">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="mx-6">★ {cinema_name} · NOW SHOWING · BOOK ONLINE</span>
          ))}
        </div>
      </div>

      <FeaturedFilm movie={movies[0]} variant="cards" />

      <section id="grid" className="mx-auto max-w-[1180px] px-5 py-14">
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <h2 className="font-display text-3xl uppercase sm:text-4xl">Showtime Drop</h2>
          <span className="border-[3px] border-[var(--t-line)] bg-[var(--t-accent-2)] px-3 py-1 text-xs font-bold uppercase">
            {movies.length} Titles
          </span>
        </div>

        {error ? (
          <div className="border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] p-6" style={HARD_SHADOW}>
            <p className="font-bold">{error}</p>
            <button onClick={() => void reload()} className="mt-2 underline">Retry</button>
          </div>
        ) : isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse border-[3px] border-[var(--t-line)] bg-[var(--t-surface)]" />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {movies.map((movie, idx) => (
              <Link
                key={movie.id}
                href={`/movies/${movie.id}`}
                onClick={() => selectMovie(movie.id)}
                className={`flex flex-col border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] transition hover:rotate-0 hover:-translate-x-1 hover:-translate-y-1 ${idx % 2 === 0 ? "-rotate-[0.6deg]" : "rotate-[0.6deg]"}`}
                style={HARD_SHADOW}
              >
                <div className="border-b-[3px] border-[var(--t-line)]">
                  <MoviePosterArt movie={movie} index={idx} aspect="aspect-[4/3]" />
                </div>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <h3 className="font-display text-lg uppercase leading-tight">{movie.title}</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {movie.genres?.slice(0, 2).map((g) => (
                      <span key={g} className="border-2 border-[var(--t-line)] bg-[var(--t-accent)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--t-accent-ink)]">
                        {g}
                      </span>
                    ))}
                    {movie.rating != null ? (
                      <span className="border-2 border-[var(--t-line)] bg-[var(--t-success)] px-2 py-0.5 text-[10px] font-bold uppercase">
                        ★ {movie.rating.toFixed(1)}
                      </span>
                    ) : null}
                  </div>
                  <span className="mt-auto pt-2 text-xs font-bold uppercase underline">Book Seats →</span>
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
    <div className="mx-auto max-w-[1180px] px-5 py-10">
      <Link href="/movies" className="mb-6 inline-block border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] px-3 py-1 text-xs font-bold uppercase" style={{ boxShadow: "4px 4px 0 var(--t-line)" }}>
        ← Back
      </Link>
      <div className="mb-10 grid gap-8 md:grid-cols-[300px_1fr]">
        <div className="-rotate-1 border-[3px] border-[var(--t-line)] bg-[var(--t-surface)]" style={HARD_SHADOW}>
          <MoviePosterArt movie={movie} aspect="aspect-[4/5]" priority />
        </div>
        <div>
          <h1 className="font-display text-4xl uppercase leading-none sm:text-6xl">{movie.title}</h1>
          {movie.overview ? (
            <p className="mt-5 max-w-xl border-l-[6px] border-[var(--t-accent)] pl-4 font-medium">{movie.overview}</p>
          ) : null}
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
      <div className="w-full max-w-md border-4 border-[var(--t-line)] bg-[var(--t-surface)] p-7" style={{ boxShadow: "10px 10px 0 var(--t-line)" }}>
        <div className="font-display mb-5 inline-block border-[3px] border-[var(--t-line)] bg-[var(--t-accent)] px-3 py-1 text-xl uppercase text-[var(--t-accent-ink)]">
          {cinema_name}!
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
      <header className="border-b-4 border-[var(--t-line)] bg-[var(--t-accent)] px-5 py-3">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3">
          <Link href="/dashboard" className="font-display border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] px-3 py-1 text-lg uppercase" style={{ boxShadow: "4px 4px 0 var(--t-line)" }}>
            {cinema_name}! OPS
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/movies" className="border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] px-3 py-1.5 text-xs font-bold uppercase">
              Storefront ↗
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>
      <div className="mx-auto flex max-w-[1320px] flex-wrap gap-2 border-b-4 border-[var(--t-line)] bg-[var(--t-bg-2)] px-5 py-3">
        {links.map((item) => {
          const active = isNavActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`border-2 border-[var(--t-line)] px-3 py-1 text-xs font-bold uppercase ${active ? "bg-[var(--t-ink)] text-[var(--t-accent)]" : "bg-[var(--t-surface)] text-[var(--t-ink)]"}`}
              style={active ? { boxShadow: "3px 3px 0 var(--t-line)" } : undefined}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
      <main className="mx-auto max-w-[1320px] px-5 py-8">
        <span className="mb-4 inline-block border-2 border-[var(--t-line)] bg-[var(--t-accent-2)] px-2.5 py-0.5 text-xs font-bold uppercase">
          {getSectionTitle(pathname)}
        </span>
        {children}
      </main>
    </div>
  );
}

function DashboardOverviewView() {
  const ov = useDashboardOverview();
  const colors = ["var(--t-accent)", "var(--t-accent-2)", "var(--t-accent-3)", "var(--t-success)"];

  return (
    <div className="space-y-6">
      <DashboardMovieShelf movies={ov.canViewMovies ? ov.data?.movies.value?.rows ?? [] : []} variant="cards" />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl uppercase">Dashboard Bento</h1>
        {ov.canViewShowtimes ? (
          <Link href="/dashboard/showtimes" className="font-display border-[3px] border-[var(--t-line)] bg-[var(--t-success)] px-5 py-2.5 text-xs uppercase" style={HARD_SHADOW}>
            + Showtime
          </Link>
        ) : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Revenue", val: ov.canViewAnalytics && ov.data?.trends.value ? formatDashboardCurrency(ov.totalRevenue) : ov.metricDisplay(ov.canViewAnalytics, ov.data?.trends, () => "—") },
          { label: "Bookings", val: ov.totalBookings !== null ? ov.totalBookings.toLocaleString() : ov.metricDisplay(ov.canViewAnalytics, ov.data?.conversion, () => "—") },
          { label: "Showtimes", val: ov.metricDisplay(ov.canViewShowtimes, ov.data?.showtimes, (s) => s.total.toLocaleString()) },
          { label: "Films", val: ov.metricDisplay(ov.canViewMovies, ov.data?.movies, (m) => m.total.toLocaleString()) },
        ].map((card, i) => (
          <div key={card.label} className="border-[3px] border-[var(--t-line)] p-5" style={{ background: colors[i], boxShadow: "6px 6px 0 var(--t-line)" }}>
            <div className="text-xs font-bold uppercase tracking-wider">{card.label}</div>
            <div className="font-display mt-2 text-3xl">{card.val}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] p-5" style={HARD_SHADOW}>
          <h2 className="font-display mb-4 text-lg uppercase">Weekly Revenue</h2>
          <TemplateRevenueChart data={ov.chartData} variant="bar" />
        </div>
        <div className="border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] p-5" style={HARD_SHADOW}>
          <h2 className="font-display mb-4 text-lg uppercase">Next Screenings</h2>
          <ul className="space-y-2">
            {ov.upcomingShowtimes.map((s) => (
              <li key={s.id} className="flex justify-between border-2 border-[var(--t-line)] bg-[var(--t-bg-2)] px-3 py-2 text-xs font-bold">
                <span>{ov.movieTitles.get(s.movie_id) ?? `Film #${s.movie_id}`}</span>
                <span>{formatShowtimeDate(s.start_time)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] p-5" style={HARD_SHADOW}>
        <h2 className="font-display mb-3 text-lg uppercase">Recent Payments</h2>
        <div className="space-y-2">
          {ov.data?.payments.value?.map((p) => (
            <div key={p.id} className="flex flex-wrap justify-between gap-2 border-2 border-[var(--t-line)] px-3 py-2 text-xs font-bold">
              <span>#{p.booking_id} · {p.booking?.customer?.name ?? "Guest"}</span>
              <span>{formatPaymentAmount(p)} · {p.status.toUpperCase()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export const bundle: TemplateBundle = {
  slug: "popcut",
  StorefrontLayout,
  HomeView,
  MovieBookingView,
  AuthLayout,
  DashboardShell,
  DashboardOverviewView,
};
