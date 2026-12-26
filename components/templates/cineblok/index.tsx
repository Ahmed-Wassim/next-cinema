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
      <header className="sticky top-0 z-30 border-b-[3px] border-[var(--t-line)] bg-[var(--t-bg)]">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-stretch justify-between px-6">
          <Link href="/movies" className="flex items-center gap-3.5 border-r-[3px] border-[var(--t-line)] py-3.5 pr-6">
            <span className="font-display flex h-11 w-11 items-center justify-center border-[3px] border-[var(--t-line)] bg-[var(--t-accent)] text-2xl text-[var(--t-accent-ink)]">
              {cinema_name.slice(0, 1).toUpperCase()}
            </span>
            <span className="font-display text-3xl uppercase leading-none">{cinema_name}</span>
          </Link>
          <nav className="flex items-stretch">
            <Link href="/movies" className="flex items-center border-l-[3px] border-[var(--t-line)] bg-[var(--t-ink)] px-5 text-xs font-bold uppercase tracking-[0.14em] text-[var(--t-bg)]">
              Films
            </Link>
            <Link href="/login" className="flex items-center border-l-[3px] border-[var(--t-line)] px-5 text-xs font-bold uppercase tracking-[0.14em] hover:bg-[var(--t-accent)] hover:text-[var(--t-accent-ink)]">
              Login
            </Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mt-16 border-t-[3px] border-[var(--t-line)] bg-[var(--t-ink)] px-6 py-8 text-[var(--t-bg)]">
        <div className="mx-auto flex max-w-[1240px] justify-between text-xs font-bold uppercase tracking-[0.16em]">
          <span>{cinema_name}</span>
          <span>© {new Date().getFullYear()} · Bauhaus Cinema</span>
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
      <section className="border-b-[3px] border-[var(--t-line)]">
        <div className="mx-auto grid max-w-[1240px] lg:grid-cols-[1.2fr_0.8fr]">
          <div className="px-6 py-16 lg:border-r-[3px] lg:border-[var(--t-line)]">
            <span className="inline-block border-2 border-[var(--t-line)] bg-[var(--t-accent)] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[var(--t-accent-ink)]">
              Now Playing
            </span>
            <h1 className="font-display mt-5 text-6xl uppercase leading-[0.88] sm:text-8xl">
              {cinema_name}
            </h1>
            <a href="#blocks" className="font-display mt-8 inline-block border-[3px] border-[var(--t-line)] bg-[var(--t-ink)] px-8 py-3.5 text-sm uppercase tracking-wider text-[var(--t-bg)] hover:bg-[var(--t-accent-2)] hover:text-white">
              Select Film →
            </a>
          </div>
          <div className="grid grid-cols-2">
            <div className="flex items-end border-b-[3px] border-r-[3px] border-[var(--t-line)] bg-[var(--t-accent)] p-6 text-[var(--t-accent-ink)]">
              <span className="font-display text-6xl">{String(movies.length).padStart(2, "0")}</span>
            </div>
            <div className="border-b-[3px] border-[var(--t-line)] bg-[var(--t-accent-2)]" />
            <div className="border-r-[3px] border-[var(--t-line)] bg-[var(--t-accent-3)]" />
            <div className="flex items-start bg-[var(--t-surface)] p-6 text-xs font-bold uppercase tracking-[0.18em]">
              Live Seats
            </div>
          </div>
        </div>
      </section>

      <FeaturedFilm movie={movies[0]} variant="cards" />

      <section id="blocks" className="mx-auto max-w-[1240px] px-6 py-14">
        <h2 className="font-display mb-8 text-4xl uppercase">Screening Blocks</h2>
        {error ? (
          <div className="border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] p-6 font-bold">
            {error} <button onClick={() => void reload()} className="ml-2 underline">Retry</button>
          </div>
        ) : isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-96 animate-pulse border-[3px] border-[var(--t-line)] bg-[var(--t-surface)]" />)}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {movies.map((movie, idx) => (
              <Link key={movie.id} href={`/movies/${movie.id}`} onClick={() => selectMovie(movie.id)} className="border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] transition hover:bg-[var(--t-accent)] hover:text-[var(--t-accent-ink)]">
                <div className="border-b-[3px] border-[var(--t-line)]">
                  <MoviePosterArt movie={movie} index={idx} aspect="aspect-[3/4]" />
                </div>
                <div className="p-4">
                  <h3 className="font-display text-2xl uppercase leading-tight">{movie.title}</h3>
                  <div className="mt-2 flex justify-between text-xs font-bold uppercase">
                    <span>{movie.genres?.[0] ?? "BLOCK"}</span>
                    <span>BOOK →</span>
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
    <div className="mx-auto max-w-[1240px] px-6 py-10">
      <div className="mb-10 grid gap-8 border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] p-6 md:grid-cols-[280px_1fr]">
        <div className="border-[3px] border-[var(--t-line)]">
          <MoviePosterArt movie={movie} aspect="aspect-[3/4]" priority />
        </div>
        <div>
          <h1 className="font-display text-5xl uppercase leading-none">{movie.title}</h1>
          {movie.overview ? <p className="mt-4 max-w-xl text-sm font-medium leading-7">{movie.overview}</p> : null}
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
      <div className="w-full max-w-md border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] p-8">
        <div className="font-display mb-6 inline-block border-[3px] border-[var(--t-line)] bg-[var(--t-accent)] px-4 py-1 text-2xl uppercase text-[var(--t-accent-ink)]">
          {cinema_name}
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
      <header className="border-b-[3px] border-[var(--t-line)] bg-[var(--t-surface)] px-6 py-3">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3">
          <Link href="/dashboard" className="font-display text-2xl uppercase">{cinema_name} // CTRL</Link>
          <div className="flex items-center gap-2">
            <Link href="/movies" className="border-[3px] border-[var(--t-line)] bg-[var(--t-accent)] px-3 py-1 text-xs font-bold uppercase text-[var(--t-accent-ink)]">Storefront ↗</Link>
            <LogoutButton />
          </div>
        </div>
      </header>
      <div className="mx-auto flex max-w-[1320px] flex-wrap border-b-[3px] border-[var(--t-line)] bg-[var(--t-bg-2)]">
        {links.map((item) => {
          const active = isNavActive(pathname, item.href);
          return (
            <Link key={item.href} href={item.href} className={`border-r-[3px] border-[var(--t-line)] px-4 py-2.5 text-xs font-bold uppercase ${active ? "bg-[var(--t-ink)] text-[var(--t-bg)]" : "hover:bg-[var(--t-accent)] hover:text-[var(--t-accent-ink)]"}`}>
              {item.label}
            </Link>
          );
        })}
      </div>
      <main className="mx-auto max-w-[1320px] px-6 py-8">
        <h1 className="font-display mb-5 text-3xl uppercase">{getSectionTitle(pathname)}</h1>
        {children}
      </main>
    </div>
  );
}

function DashboardOverviewView() {
  const ov = useDashboardOverview();
  const blocks = ["var(--t-accent)", "var(--t-accent-2)", "var(--t-accent-3)", "var(--t-surface)"];
  return (
    <div className="space-y-6">
      <DashboardMovieShelf movies={ov.canViewMovies ? ov.data?.movies.value?.rows ?? [] : []} variant="cards" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 border-[3px] border-[var(--t-line)]">
        {[
          { k: "Revenue", v: ov.canViewAnalytics && ov.data?.trends.value ? formatDashboardCurrency(ov.totalRevenue) : ov.metricDisplay(ov.canViewAnalytics, ov.data?.trends, () => "—") },
          { k: "Bookings", v: ov.totalBookings !== null ? ov.totalBookings.toLocaleString() : ov.metricDisplay(ov.canViewAnalytics, ov.data?.conversion, () => "—") },
          { k: "Showtimes", v: ov.metricDisplay(ov.canViewShowtimes, ov.data?.showtimes, (s) => s.total.toLocaleString()) },
          { k: "Films", v: ov.metricDisplay(ov.canViewMovies, ov.data?.movies, (m) => m.total.toLocaleString()) },
        ].map((s, i) => (
          <div key={s.k} className="border-b-[3px] border-r-[3px] border-[var(--t-line)] p-5 last:border-r-0 lg:border-b-0" style={{ background: blocks[i], color: i === 1 || i === 2 ? "#fff" : "var(--t-ink)" }}>
            <div className="text-xs font-bold uppercase tracking-widest">{s.k}</div>
            <div className="font-display mt-2 text-4xl">{s.v}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
          <h2 className="font-display mb-3 text-xl uppercase">Revenue Output</h2>
          <TemplateRevenueChart data={ov.chartData} variant="bar" />
        </div>
        <div className="border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
          <h2 className="font-display mb-3 text-xl uppercase">Schedule</h2>
          {ov.upcomingShowtimes.map((s) => (
            <div key={s.id} className="flex justify-between border-b-2 border-[var(--t-line)] py-2 text-xs font-bold last:border-b-0">
              <span>{ov.movieTitles.get(s.movie_id) ?? `Film #${s.movie_id}`}</span>
              <span>{formatShowtimeDate(s.start_time)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
        <h2 className="font-display mb-3 text-xl uppercase">Payments</h2>
        {ov.data?.payments.value?.map((p) => (
          <div key={p.id} className="flex justify-between py-2 text-xs font-bold">
            <span>#{p.booking_id} · {p.booking?.customer?.name ?? "Guest"}</span>
            <span>{formatPaymentAmount(p)} · {p.status.toUpperCase()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export const bundle: TemplateBundle = {
  slug: "cineblok",
  StorefrontLayout,
  HomeView,
  MovieBookingView,
  AuthLayout,
  DashboardShell,
  DashboardOverviewView,
};
