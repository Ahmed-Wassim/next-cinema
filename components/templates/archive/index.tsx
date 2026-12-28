"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useTenantTheme } from "@/components/tenant-theme-provider";
import { useTemplateContent } from "@/components/templates/shared/template-content";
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

const COPY = {
  "eyebrow": "Accession 2026 · Vault 3",
  "title": "Six cans, newly catalogued.",
  "sub": "Restored prints from the vault, screened in the reading room. Finding aids at the desk, pencils provided.",
  "filmsLabel": "Finding aid",
  "filmsTitle": "Recently accessioned",
  "tagline": "Film Archive Cinema",
  "sectionCaption": "Finding aid · 2026"
} as const;

function StorefrontLayout({ children }: { children: ReactNode }) {
  const copy = useTemplateContent(COPY);
  const { cinema_name } = useTenantTheme();
  return (
    <div className="grid min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)] md:grid-cols-[240px_1fr]">
      <aside className="flex flex-col gap-6 border-b border-[var(--t-line)] bg-[var(--t-bg-2)] p-6 md:border-b-0 md:border-r">
        <Link href="/movies" className="flex flex-col">
          <span className="font-display text-2xl font-bold leading-none">{cinema_name}</span>
          <span className="mt-2 text-[10px] uppercase tracking-[0.2em] text-[var(--t-muted)]">{copy.tagline}</span>
        </Link>
        <nav className="flex flex-wrap gap-1.5 md:flex-col">
          <Link href="/movies" className="border-l-2 border-[var(--t-accent)] bg-[var(--t-surface)] px-3 py-2 text-xs font-semibold text-[var(--t-ink)]">Now Showing</Link>
          <Link href="/login" className="border-l-2 border-transparent px-3 py-2 text-xs font-semibold text-[var(--t-muted)] hover:text-[var(--t-ink)]">Sign in</Link>
        </nav>
        <p className="mt-auto hidden text-[10px] uppercase tracking-[0.18em] text-[var(--t-muted)] md:block">Open daily · 10:00 — 01:00</p>
      </aside>
      <div className="min-w-0">
        <main>{children}</main>
        <footer className="border-t border-[var(--t-line)] px-6 py-8 text-xs text-[var(--t-muted)]">
          <span className="font-display text-sm font-bold text-[var(--t-ink)]">{cinema_name}</span>
          <span className="mx-2">·</span>
          {new Date().getFullYear()}
        </footer>
      </div>
    </div>
  );
}
function HomeView() {
  const copy = useTemplateContent(COPY);
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();
  const sigCard = "group relative mt-4 block border border-[var(--t-line)] bg-[var(--t-surface)] p-3 pt-7 transition hover:border-[var(--t-accent)]";
  const sigPoster = "border border-[var(--t-line)]";
  const sigBody = "px-1 pb-1 pt-4";
  const sigTitle = "font-display text-[21px] font-semibold leading-tight";
  const sigMeta = "mt-1.5 flex items-center justify-between text-[11px] text-[var(--t-muted)]";
  const introWrap = "border-b border-[var(--t-ink)]";

  return (
    <div className="mx-auto max-w-[1200px] px-6 pb-4">
      <section className={introWrap + " pt-10 pb-8"}>
        <div className="max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--t-accent-2)]">{COPY.eyebrow}</p>
          <h2 className="font-display mt-3 text-3xl font-semibold leading-tight tracking-[var(--t-heading-tracking)] sm:text-[2.6rem]">{copy.title}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--t-muted)]">{copy.sub}</p>
        </div>
      </section>

      <FeaturedFilm movie={movies[0]} cinemaName={cinema_name} variant="editorial" onSelect={selectMovie} isLoading={isLoading} hasError={Boolean(error)} />

      <section className="py-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--t-ink)] pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--t-accent-2)]">{copy.filmsLabel}</p>
            <h2 className="font-display mt-1 text-2xl font-semibold sm:text-3xl">{COPY.filmsTitle}</h2>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--t-muted)]">{COPY.sectionCaption}</span>
        </div>
        {error ? (
          <p className="text-sm text-[var(--t-muted)]">{error} <button type="button" onClick={() => void reload()} className="underline decoration-[var(--t-accent)] underline-offset-4">Retry</button></p>
        ) : isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-96 animate-pulse bg-[var(--t-bg-2)] motion-reduce:animate-none" />)}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {movies.length <= 1 ? (
              <p className="col-span-full border border-[var(--t-line)] bg-[var(--t-surface)] p-8 text-center text-sm text-[var(--t-muted)]">{movies.length === 0 ? "No films are listed right now." : "The featured film is the only one listed right now."}</p>
            ) : movies.slice(1).map((movie, idx) => (
              <Link key={movie.id} href={"/movies/" + movie.id} onClick={() => selectMovie(movie.id)} className={sigCard}>
            <span className="absolute -top-px left-5 border border-t-0 border-[var(--t-ink)] bg-[var(--t-accent)] px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-[var(--t-accent-ink)]">Box {2040 + idx}</span>
                <div className="relative">
                  <MoviePosterArt movie={movie} index={idx} aspect="aspect-[3/4]" className={sigPoster} />
                </div>
                <div className={sigBody}>
                  <h3 className={sigTitle}>{movie.title}</h3>
                  <div className={sigMeta}>
                    <span>{(movie.genres ?? []).slice(0, 2).join(" · ") || "Feature"}</span>
                    {movie.rating != null ? <span className="text-[var(--t-accent)]">★ {movie.rating.toFixed(1)}</span> : null}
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
    <div className="mx-auto max-w-[1200px] px-6 py-10">
      <div className="mb-10 grid gap-8 border border-[var(--t-line)] border-t-4 border-t-[var(--t-accent)] bg-[var(--t-surface)] p-6 md:grid-cols-[280px_1fr] md:items-center">
        <MoviePosterArt movie={movie} aspect="aspect-[3/4]" className="border border-[var(--t-line)]" priority />
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--t-accent-2)]">{COPY.eyebrow}</p>
          <h1 className="font-display mt-3 text-4xl font-semibold leading-tight">{movie.title}</h1>
          <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--t-muted)]">
            {(movie.genres ?? []).slice(0, 3).map((genre) => <span key={genre} className="border border-[var(--t-line)] px-2.5 py-1">{genre}</span>)}
            {movie.rating != null ? <span className="border border-[var(--t-line)] px-2.5 py-1">★ {movie.rating.toFixed(1)}</span> : null}
          </div>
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
    <div className="flex min-h-screen items-stretch bg-[var(--t-bg)] text-[var(--t-ink)]">
      <aside className="hidden w-[42%] flex-col justify-between border-r border-[var(--t-line)] bg-[var(--t-bg-2)] text-[var(--t-ink)] p-10 lg:flex">
        <div>
          <span className="font-display text-2xl font-semibold">{cinema_name}</span>
          <p className="mt-2 text-[10px] uppercase tracking-[0.24em]">{COPY.tagline}</p>
        </div>
        <div>
          <p className="font-display text-4xl leading-tight">Six cans, newly catalogued.</p>
          <p className="mt-3 max-w-sm text-sm leading-6">{COPY.sub}</p>
        </div>
        <p className="text-[10px] uppercase tracking-[0.2em]">Members · Ticketing · Box office</p>
      </aside>
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-8 shadow-[var(--t-shadow)]">
          <div className="font-display mb-6 text-2xl font-semibold">{cinema_name}</div>
          {children}
        </div>
      </div>
    </div>
  );
}
function DashboardShell({ children }: { children: ReactNode }) {
  const { cinema_name } = useTenantTheme();
  const pathname = usePathname();
  const links = useVisibleDashboardLinks();

  return (
    <div className="grid min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)] md:grid-cols-[250px_1fr]">
      <aside className="flex flex-col border-b border-[var(--t-line)] bg-[var(--t-bg-2)] p-5 md:border-b-0 md:border-r">
        <Link href="/movies" className="mb-6 flex flex-col px-2">
          <span className="font-display text-xl font-bold leading-none">{cinema_name}</span>
          <span className="mt-2 text-[10px] uppercase tracking-[0.2em] text-[var(--t-muted)]">{COPY.tagline}</span>
        </Link>
        <nav className="flex flex-1 flex-wrap gap-1 md:flex-col md:flex-nowrap">
          {links.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <Link key={item.href} href={item.href} className={"border-l-2 px-3 py-2 text-xs font-semibold transition-colors " + (active ? "border-[var(--t-accent)] bg-[var(--t-surface)] text-[var(--t-ink)]" : "border-transparent text-[var(--t-muted)] hover:text-[var(--t-ink)]")}>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-4 border-t border-[var(--t-line)] pt-4">
          <LogoutButton />
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flex items-center justify-between gap-4 border-b border-[var(--t-line)] px-6 py-4">
          <h1 className="font-display text-lg font-semibold">{getSectionTitle(pathname)}</h1>
          <Link href="/movies" className="border border-[var(--t-line)] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--t-accent)]">Storefront ↗</Link>
        </header>
        <main className="px-6 py-7">{children}</main>
      </div>
    </div>
  );
}
function DashboardOverviewView() {
  const { cinema_name } = useTenantTheme();
  const ov = useDashboardOverview();
  const metrics = [
    { label: "Revenue", value: ov.canViewAnalytics && ov.data?.trends.value ? formatDashboardCurrency(ov.totalRevenue) : ov.metricDisplay(ov.canViewAnalytics, ov.data?.trends, () => "—") },
    { label: "Bookings", value: ov.totalBookings !== null ? ov.totalBookings.toLocaleString() : ov.metricDisplay(ov.canViewAnalytics, ov.data?.conversion, () => "—") },
    { label: "Showtimes", value: ov.metricDisplay(ov.canViewShowtimes, ov.data?.showtimes, (s) => s.total.toLocaleString()) },
    { label: "Films", value: ov.metricDisplay(ov.canViewMovies, ov.data?.movies, (m) => m.total.toLocaleString()) },
  ];

  return (
    <div className="space-y-6">
      <DashboardMovieShelf movies={ov.canViewMovies ? ov.data?.movies.value?.rows ?? [] : []} variant="editorial" />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--t-accent)]">Archive desk · Vault 3</p>
          <h1 className="font-display mt-1 text-3xl font-semibold leading-tight">Accessions Report</h1>
          <p className="mt-1 text-sm text-[var(--t-muted)]">{cinema_name} — the week at a glance.</p>
        </div>
        {ov.canViewShowtimes ? (
          <Link href="/dashboard/showtimes" className="rounded-[var(--t-radius-btn)] border-[length:var(--t-border-w)] border-[var(--t-accent)] bg-[var(--t-accent)] px-4 py-2 text-xs font-semibold text-[var(--t-accent-ink)]">New showtime</Link>
        ) : null}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.label} className="border-l-2 border-[var(--t-accent)] rounded-[var(--t-radius)] border-y border-r border-[var(--t-line)] bg-[var(--t-surface)] p-5">
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--t-muted)]">{m.label}</div>
            <div className="font-display mt-2 text-3xl font-semibold text-[var(--t-ink)]">{m.value}</div>
            <div className="mt-1 text-[10px] uppercase tracking-[0.12em] text-[var(--t-accent)]">7 DAYS</div>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
      <div className="rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
        <h2 className="font-display mb-4 text-lg font-semibold">Weekly revenue</h2>
        <TemplateRevenueChart data={ov.chartData} variant="bar" radius={4} />
      </div>
      <div className="rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
        <h2 className="font-display mb-3 text-lg font-semibold">Upcoming shows</h2>
        <div className="divide-y divide-[var(--t-line-soft)]">
          {ov.upcomingShowtimes.length ? (
            ov.upcomingShowtimes.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                <span className="text-[var(--t-ink)]">{ov.movieTitles.get(s.movie_id) ?? "Film #" + s.movie_id}</span>
                <span className="text-[var(--t-accent)]">{formatShowtimeDate(s.start_time)}</span>
              </div>
            ))
          ) : (
            <p className="py-5 text-center text-xs text-[var(--t-muted)]">No upcoming showtimes.</p>
          )}
        </div>
      </div>
      </div>
      <div className="rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[var(--t-line)] px-5 py-4">
          <h2 className="font-display text-lg font-semibold">Recent payments</h2>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--t-muted)]">Box office</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-xs">
            <thead className="bg-[var(--t-bg-2)] text-[10px] uppercase tracking-[0.14em] text-[var(--t-muted)]">
              <tr>
                <th className="px-5 py-2.5">Booking</th>
                <th className="px-5 py-2.5">Customer</th>
                <th className="px-5 py-2.5">Amount</th>
                <th className="px-5 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--t-line-soft)]">
              {ov.data?.payments.value?.length ? (
                ov.data.payments.value.map((p) => (
                  <tr key={p.id}>
                    <td className="px-5 py-3 font-mono text-[var(--t-accent)]">#{p.booking_id}</td>
                    <td className="px-5 py-3">{p.booking?.customer?.name ?? "Guest"}</td>
                    <td className="px-5 py-3">{formatPaymentAmount(p)}</td>
                    <td className="px-5 py-3 uppercase tracking-[0.08em]">{p.status}</td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={4} className="px-5 py-8 text-center text-[var(--t-muted)]">No recent payments.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
export const bundle: TemplateBundle = {
  slug: "archive",
  StorefrontLayout,
  HomeView,
  MovieBookingView,
  AuthLayout,
  DashboardShell,
  DashboardOverviewView,
};
