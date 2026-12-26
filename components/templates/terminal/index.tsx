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

function CrtOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 opacity-35"
      style={{
        background:
          "repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0 1px, transparent 1px 3px)",
      }}
    />
  );
}

function StorefrontLayout({ children }: { children: ReactNode }) {
  const { cinema_name } = useTenantTheme();
  const slug = cinema_name.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="min-h-screen bg-[var(--t-bg)] font-mono text-sm text-[var(--t-ink)]">
      <CrtOverlay />
      <header className="border-b border-[var(--t-line)] bg-[var(--t-bg-2)]">
        <div className="mx-auto flex max-w-[1140px] flex-wrap items-center justify-between gap-4 px-6 py-3.5">
          <Link href="/movies" className="flex items-center gap-2">
            <span className="font-bold text-[var(--t-accent)]">guest@{slug}:~$</span>
            <span>cinema</span>
            <span className="animate-cursor-blink inline-block h-4 w-2 bg-[var(--t-accent)]" />
          </Link>
          <nav className="flex gap-2 text-xs">
            <Link href="/movies" className="border border-[var(--t-accent)] px-3 py-1.5 text-[var(--t-accent)]">
              [ ls ./movies ]
            </Link>
            <Link href="/login" className="border border-[var(--t-line-soft)] px-3 py-1.5 text-[var(--t-muted)] hover:border-[var(--t-accent)] hover:text-[var(--t-accent)]">
              [ su login ]
            </Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mt-16 border-t border-[var(--t-line)] px-6 py-6 text-xs text-[var(--t-muted)]">
        <div className="mx-auto flex max-w-[1140px] justify-between">
          <span>[ EOF · {cinema_name} ]</span>
          <span>UPTIME 99.9% · © {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}

function HomeView() {
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();

  return (
    <div className="mx-auto max-w-[1140px] px-6 py-12">
      <section className="mb-12 border border-[var(--t-line)] bg-[var(--t-surface)] p-6">
        <p className="text-xs text-[var(--t-muted)]">// BOOT SEQUENCE COMPLETE</p>
        <h1 className="mt-2 text-3xl font-bold text-[var(--t-accent)] sm:text-5xl">
          &gt; {cinema_name.toUpperCase()}
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[var(--t-ink)]">
          Select a screening below to inspect live hall availability, reserve seats, and issue QR tickets.
        </p>
        <a href="#catalog" className="mt-5 inline-block border border-[var(--t-accent)] bg-[var(--t-accent)] px-5 py-2 text-xs font-bold text-[var(--t-accent-ink)]">
          ./browse --now-playing
        </a>
      </section>

      <FeaturedFilm movie={movies[0]} variant="wide" />

      <section id="catalog">
        <div className="mb-5 border-b border-[var(--t-line)] pb-2 text-xs text-[var(--t-accent)]">
          drwxr-xr-x {movies.length} films/
        </div>
        {error ? (
          <div className="border border-[var(--t-danger)] p-4 text-xs">
            ERR: {error} <button onClick={() => void reload()} className="ml-2 underline text-[var(--t-accent)]">[retry]</button>
          </div>
        ) : isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-64 animate-pulse border border-[var(--t-line-soft)] bg-[var(--t-surface)]" />
            ))}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {movies.map((movie, idx) => (
              <Link
                key={movie.id}
                href={`/movies/${movie.id}`}
                onClick={() => selectMovie(movie.id)}
                className="group border border-[var(--t-line)] bg-[var(--t-surface)] p-3 transition hover:border-[var(--t-accent)]"
              >
                <div className="mb-2 flex justify-between text-[10px] text-[var(--t-muted)]">
                  <span>PID:{String(movie.id).padStart(4, "0")}</span>
                  <span>{movie.rating != null ? `SCORE:${movie.rating.toFixed(1)}` : "READY"}</span>
                </div>
                <MoviePosterArt movie={movie} index={idx} aspect="aspect-[4/3]" className="border border-[var(--t-line-soft)]" />
                <h3 className="mt-3 text-sm font-bold text-[var(--t-accent)]">&gt; {movie.title}</h3>
                <p className="mt-1 text-[11px] text-[var(--t-muted)]">[{(movie.genres ?? ["FILM"]).slice(0, 2).join(", ")}]</p>
                <div className="mt-3 text-xs text-[var(--t-ink)] group-hover:text-[var(--t-accent)]">[ BOOK_SEATS ]</div>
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
    <div className="mx-auto max-w-[1140px] px-6 py-10">
      <div className="mb-8 grid gap-6 border border-[var(--t-line)] bg-[var(--t-surface)] p-5 md:grid-cols-[240px_1fr]">
        <MoviePosterArt movie={movie} aspect="aspect-[3/4]" className="border border-[var(--t-line-soft)]" priority />
        <div>
          <p className="text-xs text-[var(--t-muted)]">$ cat ./movies/{movie.id}/info.txt</p>
          <h1 className="mt-2 text-3xl font-bold text-[var(--t-accent)]">{movie.title}</h1>
          {movie.overview ? <p className="mt-4 max-w-2xl text-xs leading-6 text-[var(--t-ink)]">{movie.overview}</p> : null}
        </div>
      </div>
      <MovieBookingFlow movieId={movie.id} showtimes={showtimes} />
    </div>
  );
}

function AuthLayout({ children }: { children: ReactNode }) {
  const { cinema_name } = useTenantTheme();
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--t-bg)] p-6 font-mono">
      <CrtOverlay />
      <div className="w-full max-w-md border border-[var(--t-accent)] bg-[var(--t-surface)] p-7">
        <div className="mb-5 text-xs text-[var(--t-accent)]">$ auth --cinema=&quot;{cinema_name}&quot;</div>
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
    <div className="min-h-screen bg-[var(--t-bg)] font-mono text-sm text-[var(--t-ink)]">
      <CrtOverlay />
      <div className="grid min-h-screen md:grid-cols-[220px_1fr]">
        <aside className="flex flex-col border-b border-[var(--t-line)] bg-[var(--t-bg-2)] p-4 md:border-b-0 md:border-r">
          <div className="mb-5 border-b border-[var(--t-line)] pb-3 text-xs font-bold text-[var(--t-accent)]">
            &gt; {cinema_name.toUpperCase()}
          </div>
          <nav className="flex flex-1 flex-wrap gap-1 md:flex-col md:flex-nowrap">
            {links.map((item) => {
              const active = isNavActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-2.5 py-1.5 text-xs ${
                    active ? "bg-[var(--t-accent)] font-bold text-[var(--t-accent-ink)]" : "text-[var(--t-muted)] hover:text-[var(--t-accent)]"
                  }`}
                >
                  {active ? ">" : "$"} {item.label.toLowerCase()}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 border-t border-[var(--t-line)] pt-3">
            <LogoutButton />
          </div>
        </aside>
        <div className="min-w-0">
          <header className="flex items-center justify-between border-b border-[var(--t-line)] px-6 py-3 text-xs">
            <span className="text-[var(--t-accent)]">~/dashboard/{getSectionTitle(pathname).toLowerCase()}</span>
            <Link href="/movies" className="border border-[var(--t-line)] px-2.5 py-1 hover:border-[var(--t-accent)] hover:text-[var(--t-accent)]">
              [ storefront ]
            </Link>
          </header>
          <main className="px-6 py-6">{children}</main>
        </div>
      </div>
    </div>
  );
}

function DashboardOverviewView() {
  const ov = useDashboardOverview();
  return (
    <div className="space-y-6 font-mono">
      <DashboardMovieShelf movies={ov.canViewMovies ? ov.data?.movies.value?.rows ?? [] : []} variant="wide" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { k: "REVENUE", v: ov.canViewAnalytics && ov.data?.trends.value ? formatDashboardCurrency(ov.totalRevenue) : ov.metricDisplay(ov.canViewAnalytics, ov.data?.trends, () => "—") },
          { k: "BOOKINGS", v: ov.totalBookings !== null ? ov.totalBookings.toLocaleString() : ov.metricDisplay(ov.canViewAnalytics, ov.data?.conversion, () => "—") },
          { k: "SHOWTIMES", v: ov.metricDisplay(ov.canViewShowtimes, ov.data?.showtimes, (s) => s.total.toLocaleString()) },
          { k: "FILMS", v: ov.metricDisplay(ov.canViewMovies, ov.data?.movies, (m) => m.total.toLocaleString()) },
        ].map((s) => (
          <div key={s.k} className="border border-[var(--t-line)] bg-[var(--t-surface)] p-4">
            <div className="text-[10px] text-[var(--t-muted)]">[{s.k}]</div>
            <div className="mt-2 text-2xl font-bold text-[var(--t-accent)]">{s.v}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="border border-[var(--t-line)] bg-[var(--t-surface)] p-4">
          <div className="mb-3 text-xs text-[var(--t-accent)]">// revenue_series.chart</div>
          <TemplateRevenueChart data={ov.chartData} variant="bar" />
        </div>
        <div className="border border-[var(--t-line)] bg-[var(--t-surface)] p-4 text-xs">
          <div className="mb-3 text-[var(--t-accent)]">// next_screenings.log</div>
          {ov.upcomingShowtimes.map((s) => (
            <div key={s.id} className="flex justify-between border-b border-[var(--t-line-soft)] py-2 last:border-b-0">
              <span>{ov.movieTitles.get(s.movie_id) ?? `film_${s.movie_id}`}</span>
              <span className="text-[var(--t-muted)]">{formatShowtimeDate(s.start_time)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="border border-[var(--t-line)] bg-[var(--t-surface)] p-4 text-xs">
        <div className="mb-3 text-[var(--t-accent)]">// recent_payments.log</div>
        {ov.data?.payments.value?.map((p) => (
          <div key={p.id} className="flex justify-between py-1.5">
            <span>#{p.booking_id} {p.booking?.customer?.name ?? "guest"}</span>
            <span className="text-[var(--t-accent)]">{formatPaymentAmount(p)} [{p.status.toUpperCase()}]</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export const bundle: TemplateBundle = {
  slug: "terminal",
  StorefrontLayout,
  HomeView,
  MovieBookingView,
  AuthLayout,
  DashboardShell,
  DashboardOverviewView,
};
