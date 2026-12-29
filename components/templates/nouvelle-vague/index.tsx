"use client";

import type { TemplateBundle } from "@/components/templates/types";
import Link from "next/link";
import { useTenantTheme } from "@/components/tenant-theme-provider";
import { useTemplateContent } from "@/components/templates/shared/template-content";
import { useMoviesCatalog } from "@/hooks/use-movies-catalog";
import { FeaturedFilm, MoviePosterArt } from "@/components/templates/shared/template-helpers";
import { TEMPLATE_CONFIG } from "@/components/templates/shared/template-config";
import { StorefrontLayoutV1 } from "@/components/templates/shared/storefront-layouts";
import { MovieBookingViewV3 } from "@/components/templates/shared/movie-booking-views";
import { AuthLayoutV1 } from "@/components/templates/shared/auth-layouts";
import { DashboardShellV1 } from "@/components/templates/shared/dashboard-shells";
import { DashboardOverviewViewV2 } from "@/components/templates/shared/dashboard-overviews";

const COPY = TEMPLATE_CONFIG["nouvelle-vague"]!.copy;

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

export const bundle: TemplateBundle = {
  slug: "nouvelle-vague",
  StorefrontLayout: StorefrontLayoutV1,
  HomeView: HomeView,
  MovieBookingView: MovieBookingViewV3,
  AuthLayout: AuthLayoutV1,
  DashboardShell: DashboardShellV1,
  DashboardOverviewView: DashboardOverviewViewV2,
};
