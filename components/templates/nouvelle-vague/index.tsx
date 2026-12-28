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
  "eyebrow": "Ciné-club · Thursday 19:30",
  "title": "The film begins when you arrive",
  "sub": "Six pictures, one small room, and no wrong way to talk about them afterwards.",
  "filmsLabel": "This week's notes",
  "filmsTitle": "Six films, six arguments",
  "tagline": "Ciné-Club Paris",
  "sectionCaption": "Cahier · semaine 12"
} as const;

function StorefrontLayout({ children }: { children: ReactNode }) {
  const copy = useTemplateContent(COPY);
  const { cinema_name } = useTenantTheme();
  return (
    <div className="min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]">
      <header className="border-b border-[var(--t-line)] bg-[var(--t-bg)]">
        <div className="mx-auto grid max-w-[1200px] gap-4 px-6 py-5 md:grid-cols-[1fr_auto] md:items-end">
          <Link href="/movies" className="flex flex-col">
            <span className="font-display text-3xl font-normal leading-none">{cinema_name}</span>
            <span className="mt-2 text-[11px] uppercase tracking-[0.16em] text-[var(--t-accent-2)]">{copy.tagline}</span>
          </Link>
          <nav className="flex flex-wrap items-center gap-5 text-[13px] font-semibold">
            <Link href="/movies" className="border-b border-[var(--t-accent)] pb-1 text-[var(--t-ink)]">Now Showing</Link>
            <Link href="/login" className="border-b border-transparent pb-1 text-[var(--t-muted)] hover:border-[var(--t-line)] hover:text-[var(--t-ink)]">Sign in</Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mt-14 border-t border-[var(--t-line)] px-6 py-8 text-xs text-[var(--t-muted)]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3">
          <span className="font-display text-base text-[var(--t-ink)]">{cinema_name}</span>
          <span>{copy.tagline} · © {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}
function HomeView() {
  const copy = useTemplateContent(COPY);
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();
  const sigCard = "group block bg-transparent";
  const sigBody = "px-1 pt-4";
  const sigTitle = "font-display text-2xl font-normal leading-tight tracking-[-0.01em] group-hover:text-[var(--t-accent)]";
  const sigMeta = "mt-1.5 flex items-center justify-between text-[12px] text-[var(--t-muted)]";
  const introWrap = "border-b border-dashed border-[var(--t-line)]";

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
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4 border-b border-dashed border-[var(--t-line)] pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--t-accent-2)]">{copy.filmsLabel}</p>
            <h2 className="font-display mt-1 text-2xl font-semibold sm:text-3xl">{COPY.filmsTitle}</h2>
          </div>
          <span className="font-display text-sm italic text-[var(--t-muted)]">{COPY.sectionCaption}</span>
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
                <div className={"relative border border-dashed border-[var(--t-line)] bg-[var(--t-surface)] p-3" + (idx % 2 === 0 ? " -rotate-[0.6deg]" : " rotate-[0.8deg]")}>
                  <MoviePosterArt movie={movie} index={idx} aspect="aspect-[3/4]" />
                  <span className="absolute -left-1.5 -top-1.5 h-5 w-5 bg-[var(--t-bg)] [clip-path:polygon(0_0,100%_0,100%_38%,38%_38%,38%_100%,0_100%)]" /><span className="absolute -right-1.5 -top-1.5 h-5 w-5 bg-[var(--t-bg)] [clip-path:polygon(0_0,100%_0,100%_100%,62%_100%,62%_38%,0_38%)]" /><span className="absolute -bottom-1.5 -left-1.5 h-5 w-5 bg-[var(--t-bg)] [clip-path:polygon(0_0,38%_0,38%_62%,100%_62%,100%_100%,0_100%)]" /><span className="absolute -bottom-1.5 -right-1.5 h-5 w-5 bg-[var(--t-bg)] [clip-path:polygon(62%_0,100%_0,100%_100%,0_100%,0_62%,62%_62%)]" />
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
      <div className="mb-10 grid gap-8 border border-dashed border-[var(--t-line)] bg-[var(--t-surface)] p-6 md:grid-cols-[280px_1fr] md:items-center">
        <div className="relative border border-dashed border-[var(--t-line)] bg-[var(--t-surface)] p-3"><MoviePosterArt movie={movie} aspect="aspect-[3/4]" priority /></div>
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
      <aside className="hidden w-[42%] flex-col justify-between border-r border-[var(--t-line)] bg-[var(--t-accent)] text-[var(--t-accent-ink)] p-10 lg:flex">
        <div>
          <span className="font-display text-2xl font-semibold">{cinema_name}</span>
          <p className="mt-2 text-[10px] uppercase tracking-[0.24em]">{COPY.tagline}</p>
        </div>
        <div>
          <p className="font-display text-4xl leading-tight">The film begins when you arrive.</p>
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
    <div className="min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]">
      <header className="border-b border-[var(--t-line)]">
        <div className="mx-auto grid max-w-[1320px] md:grid-cols-[300px_1fr]">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--t-line)] px-6 py-5 md:border-b-0 md:border-r">
            <Link href="/movies" className="font-display text-2xl font-semibold leading-none">{cinema_name}</Link>
            <span className="text-[10px] uppercase tracking-[0.18em] text-[var(--t-muted)] md:hidden">{getSectionTitle(pathname)}</span>
          </div>
          <div>
            <div className="flex items-center justify-between gap-3 border-b border-[var(--t-line-soft)] px-6 py-3">
              <span className="font-display text-lg">{getSectionTitle(pathname)}</span>
              <div className="flex items-center gap-3">
                <Link href="/movies" className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--t-accent)]">Storefront ↗</Link>
                <LogoutButton />
              </div>
            </div>
            <nav className="flex flex-wrap gap-1 px-6 py-2">
              {links.map((item) => {
                const active = isNavActive(pathname, item.href);
                return (
                  <Link key={item.href} href={item.href} className={"border-b-2 px-2.5 py-1.5 text-[11px] font-semibold transition-colors " + (active ? "border-[var(--t-accent)] text-[var(--t-ink)]" : "border-transparent text-[var(--t-muted)] hover:text-[var(--t-ink)]")}>
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1320px] px-6 py-7">{children}</main>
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
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--t-accent)]">Carnet du ciné-club</p>
          <h1 className="font-display mt-1 text-3xl font-semibold leading-tight">Carnet de Séance</h1>
          <p className="mt-1 text-sm text-[var(--t-muted)]">{cinema_name} — the week at a glance.</p>
        </div>
        {ov.canViewShowtimes ? (
          <Link href="/dashboard/showtimes" className="rounded-[var(--t-radius-btn)] border-[length:var(--t-border-w)] border-[var(--t-accent)] bg-[var(--t-accent)] px-4 py-2 text-xs font-semibold text-[var(--t-accent-ink)]">New showtime</Link>
        ) : null}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--t-muted)]">{m.label}</div>
            <div className="font-display mt-2 text-3xl font-semibold text-[var(--t-ink)]">{m.value}</div>
            <div className="mt-1 text-[10px] uppercase tracking-[0.12em] text-[var(--t-accent)]">7 DAYS</div>
          </div>
        ))}
      </div>
      <div className="rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
        <h2 className="font-display mb-4 text-lg font-semibold">Weekly revenue</h2>
        <TemplateRevenueChart data={ov.chartData} variant="bar" radius={0} />
      </div>
        </div>
        <div className="space-y-5">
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
      <div className="rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
        <h2 className="font-display mb-3 text-lg font-semibold">Recent payments</h2>
        <div className="divide-y divide-[var(--t-line-soft)]">
          {ov.data?.payments.value?.length ? (
            ov.data.payments.value.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                <div className="min-w-0">
                  <p className="truncate text-[var(--t-ink)]">#{p.booking_id} · {p.booking?.customer?.name ?? "Guest"}</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.1em] text-[var(--t-muted)]">{p.status}</p>
                </div>
                <span className="shrink-0 text-[var(--t-accent)]">{formatPaymentAmount(p)}</span>
              </div>
            ))
          ) : (
            <p className="py-5 text-center text-xs text-[var(--t-muted)]">No recent payments.</p>
          )}
        </div>
      </div>
        </div>
      </div>
    </div>
  );
}
export const bundle: TemplateBundle = {
  slug: "nouvelle-vague",
  StorefrontLayout,
  HomeView,
  MovieBookingView,
  AuthLayout,
  DashboardShell,
  DashboardOverviewView,
};
