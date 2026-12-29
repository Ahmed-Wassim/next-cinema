"use client";

import type { TemplateBundle } from "@/components/templates/types";
import Link from "next/link";
import type { ReactNode } from "react";
import { useTenantTheme } from "@/components/tenant-theme-provider";
import { useTemplateContent } from "@/components/templates/shared/template-content";
import { useMoviesCatalog } from "@/hooks/use-movies-catalog";
import { FeaturedFilm, MoviePosterArt } from "@/components/templates/shared/template-helpers";
import { TEMPLATE_CONFIG } from "@/components/templates/shared/template-config";
import { MovieBookingViewV3 } from "@/components/templates/shared/movie-booking-views";
import { AuthLayoutV2 } from "@/components/templates/shared/auth-layouts";
import { DashboardShellV4 } from "@/components/templates/shared/dashboard-shells";
import { DashboardOverviewViewV1 } from "@/components/templates/shared/dashboard-overviews";

const COPY = TEMPLATE_CONFIG["masala"]!.copy;

function StorefrontLayout({ children }: { children: ReactNode }) {
  const copy = useTemplateContent(COPY);
  const { cinema_name } = useTenantTheme();
  return (
    <div className="min-h-screen bg-[var(--t-bg)] text-[var(--t-ink)]">
      <header className="border-b border-[var(--t-line)] px-6 py-7 text-center">
        <Link href="/movies" className="inline-flex flex-col items-center">
          <span className="font-display text-3xl font-normal leading-none">{cinema_name} ◆</span>
          <span className="mt-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--t-accent-2)]">{copy.tagline}</span>
        </Link>
        <nav className="mt-5 flex flex-wrap justify-center gap-5 text-[11px] font-semibold uppercase tracking-[0.18em]">
          <Link href="/movies" className="border-b-2 border-[var(--t-accent)] pb-1 text-[var(--t-ink)]">Now Showing</Link>
          <Link href="/login" className="border-b-2 border-transparent pb-1 text-[var(--t-muted)] hover:text-[var(--t-ink)]">Sign in</Link>
        </nav>
      </header>
      <main>{children}</main>
      <footer className="border-t border-[var(--t-line)] px-6 py-8 text-center text-[11px] uppercase tracking-[0.2em] text-[var(--t-muted)]">
        <span className="font-display text-sm normal-case tracking-normal text-[var(--t-accent-2)]">{cinema_name}</span>
        <span className="mx-2">·</span>
        {copy.tagline} · {new Date().getFullYear()}
      </footer>
    </div>
  );
}

function HomeView() {
  const copy = useTemplateContent(COPY);
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();
  const sigCard = "group block border-2 border-[var(--t-accent)] bg-[var(--t-surface)] p-2.5 transition hover:border-[var(--t-accent-2)]";
  const sigBody = "px-2 pb-2 pt-4 text-center";
  const sigTitle = "font-display text-xl font-normal text-[var(--t-accent)]";
  const sigMeta = "mt-2 flex items-center justify-center gap-3 text-[12px] text-[var(--t-muted)]";
  const introWrap = "text-center";

  return (
    <div className="mx-auto max-w-[1200px] px-6 pb-4">
      <section className={introWrap + " pt-10 pb-8"}>
        <div className="mx-auto max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--t-accent-2)]">{COPY.eyebrow}</p>
          <h2 className="font-display mt-3 text-3xl font-semibold leading-tight tracking-[var(--t-heading-tracking)] sm:text-[2.6rem]">{copy.title}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--t-muted)]">{copy.sub}</p>
        </div>
      </section>

      <FeaturedFilm movie={movies[0]} cinemaName={cinema_name} variant="frame" onSelect={selectMovie} isLoading={isLoading} hasError={Boolean(error)} />

      <section className="py-12">
        <div className="mb-8 text-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--t-accent-2)]">{copy.filmsLabel}</p>
            <h2 className="font-display mt-1 text-2xl font-semibold sm:text-3xl">{COPY.filmsTitle}</h2>
          </div>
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
                <div className="relative border border-[var(--t-accent-2)] p-1">
                  <MoviePosterArt movie={movie} index={idx} aspect="aspect-[3/4]" />
                  <span className="absolute -left-2 top-1/2 -translate-y-1/2 text-[10px] text-[var(--t-accent-2)]">◆</span><span className="absolute -right-2 top-1/2 -translate-y-1/2 text-[10px] text-[var(--t-accent-2)]">◆</span>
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

export const bundle: TemplateBundle = {
  slug: "masala",
  StorefrontLayout: StorefrontLayout,
  HomeView: HomeView,
  MovieBookingView: MovieBookingViewV3,
  AuthLayout: AuthLayoutV2,
  DashboardShell: DashboardShellV4,
  DashboardOverviewView: DashboardOverviewViewV1,
};
