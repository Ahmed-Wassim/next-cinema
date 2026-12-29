"use client";

import type { TemplateBundle } from "@/components/templates/types";
import Link from "next/link";
import { useTenantTheme } from "@/components/tenant-theme-provider";
import { useTemplateContent } from "@/components/templates/shared/template-content";
import { useMoviesCatalog } from "@/hooks/use-movies-catalog";
import { FeaturedFilm, MoviePosterArt } from "@/components/templates/shared/template-helpers";
import { TEMPLATE_CONFIG } from "@/components/templates/shared/template-config";
import { StorefrontLayoutV4 } from "@/components/templates/shared/storefront-layouts";
import { MovieBookingViewV2 } from "@/components/templates/shared/movie-booking-views";
import { AuthLayoutV2 } from "@/components/templates/shared/auth-layouts";
import { DashboardShellV4 } from "@/components/templates/shared/dashboard-shells";
import { DashboardOverviewViewV1 } from "@/components/templates/shared/dashboard-overviews";

const COPY = TEMPLATE_CONFIG["lucha"]!.copy;

function HomeView() {
  const copy = useTemplateContent(COPY);
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();
  const sigCard = "group relative block overflow-hidden rounded-[20px] border-[3px] border-[var(--t-ink)] bg-[var(--t-surface)] p-2.5 text-center";
  const sigPoster = "rounded-[12px]";
  const sigBody = "px-1.5 pb-1 pt-4";
  const sigTitle = "font-display text-[20px] font-normal leading-tight";
  const sigMeta = "mt-1.5 flex items-center justify-center gap-3 text-[12px] text-[var(--t-muted)]";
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
            <span className="mb-2 flex h-2 overflow-hidden" aria-hidden="true"><i className="flex-1 bg-[var(--t-accent)]" /><i className="flex-1 bg-[var(--t-accent-2)]" /><i className="flex-1 bg-[var(--t-accent-3)]" /></span>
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

export const bundle: TemplateBundle = {
  slug: "lucha",
  StorefrontLayout: StorefrontLayoutV4,
  HomeView: HomeView,
  MovieBookingView: MovieBookingViewV2,
  AuthLayout: AuthLayoutV2,
  DashboardShell: DashboardShellV4,
  DashboardOverviewView: DashboardOverviewViewV1,
};
