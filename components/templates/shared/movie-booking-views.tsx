"use client";

import { useTenantTheme } from "@/components/tenant-theme-provider";
import { MovieBookingFlow } from "@/components/home/MovieBookingFlow";
import { MoviePosterArt } from "@/components/templates/shared/template-helpers";
import type { TemplateMovieBookingViewProps } from "@/components/templates/types";
import { TEMPLATE_CONFIG } from "@/components/templates/shared/template-config";

export function MovieBookingViewV1({ movie, showtimes }: TemplateMovieBookingViewProps) {
  const __tpl = TEMPLATE_CONFIG[useTenantTheme().template.slug]!;
  const COPY = __tpl.copy;
  const s = __tpl.booking ?? {};
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10">
      <div className={((s[1] as string | undefined) ?? "mb-10 grid gap-8 border border-[var(--t-line)] bg-[var(--t-surface)] p-6 md:grid-cols-[280px_1fr] md:items-center")}>
        <MoviePosterArt movie={movie} aspect="aspect-[3/4]" priority />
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

export function MovieBookingViewV2({ movie, showtimes }: TemplateMovieBookingViewProps) {
  const __tpl = TEMPLATE_CONFIG[useTenantTheme().template.slug]!;
  const COPY = __tpl.copy;
  const s = __tpl.booking ?? {};
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10">
      <div className={((s[1] as string | undefined) ?? "mb-10 grid gap-8 border border-[var(--t-line)] border-t-4 border-t-[var(--t-accent)] bg-[var(--t-surface)] p-6 md:grid-cols-[280px_1fr] md:items-center")}>
        <MoviePosterArt movie={movie} aspect={((s[2] as string | undefined) ?? "aspect-[3/4]")} className={((s[3] as string | undefined) ?? "border border-[var(--t-line)]")} priority />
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

export function MovieBookingViewV3({ movie, showtimes }: TemplateMovieBookingViewProps) {
  const __tpl = TEMPLATE_CONFIG[useTenantTheme().template.slug]!;
  const COPY = __tpl.copy;
  const s = __tpl.booking ?? {};
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10">
      <div className={((s[1] as string | undefined) ?? "mb-10 grid gap-8 border-y-[10px] border-[var(--t-ink)] bg-[var(--t-surface)] p-7 md:grid-cols-[280px_1fr] md:items-center")}>
        <div className={((s[2] as string | undefined) ?? "relative relative")}><MoviePosterArt movie={movie} aspect="aspect-[3/4]" priority /></div>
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
