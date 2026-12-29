"use client";

import type { TemplateBundle } from "@/components/templates/types";
import Link from "next/link";
import { useTenantTheme } from "@/components/tenant-theme-provider";
import { useTemplateContent } from "@/components/templates/shared/template-content";
import { useMoviesCatalog } from "@/hooks/use-movies-catalog";
import { FeaturedFilm, MoviePosterArt } from "@/components/templates/shared/template-helpers";
import { TEMPLATE_CONFIG } from "@/components/templates/shared/template-config";
import { StorefrontLayoutV5 } from "@/components/templates/shared/storefront-layouts";
import { MovieBookingViewV2 } from "@/components/templates/shared/movie-booking-views";
import { AuthLayoutV2 } from "@/components/templates/shared/auth-layouts";
import { DashboardShellV6 } from "@/components/templates/shared/dashboard-shells";
import { DashboardOverviewViewV4 } from "@/components/templates/shared/dashboard-overviews";

const COPY = TEMPLATE_CONFIG["sprocket"]!.copy;

function HomeView() {
  const copy = useTemplateContent(COPY);
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();
  const sigCard = "group block border border-[var(--t-line)] bg-[var(--t-surface)]";
  const sigPoster = "border-y-[14px] border-[#1a1d21]";
  const sigBody = "px-4 pb-4 pt-5";
  const sigTitle = "font-display text-lg font-semibold tracking-[-0.01em]";
  const sigMeta = "mt-1.5 flex items-center justify-between font-mono text-[11px] text-[var(--t-muted)]";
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
          <span className="font-mono text-[11px] text-[var(--t-muted)]">{COPY.sectionCaption}</span>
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
                <div className="relative">
                  <MoviePosterArt movie={movie} index={idx} aspect="aspect-[3/4]" className={sigPoster} />
                  <span className="pointer-events-none absolute inset-x-0 top-0 h-[14px] bg-[#1a1d21] bg-[radial-gradient(circle,var(--t-bg)_0_2.5px,transparent_3px)] [background-size:12px_8px] [background-position:center]" /><span className="pointer-events-none absolute inset-x-0 bottom-0 h-[14px] bg-[#1a1d21] bg-[radial-gradient(circle,var(--t-bg)_0_2.5px,transparent_3px)] [background-size:12px_8px] [background-position:center]" /><span className="absolute left-2 top-1/2 z-10 -translate-y-1/2 bg-[var(--t-surface)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--t-accent)]">{["12A", "13", "13A"][idx % 3]}</span>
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
  slug: "sprocket",
  StorefrontLayout: StorefrontLayoutV5,
  HomeView: HomeView,
  MovieBookingView: MovieBookingViewV2,
  AuthLayout: AuthLayoutV2,
  DashboardShell: DashboardShellV6,
  DashboardOverviewView: DashboardOverviewViewV4,
};
