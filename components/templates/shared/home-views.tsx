"use client";

import Link from "next/link";
import { useTenantTheme } from "@/components/tenant-theme-provider";
import { useTemplateContent } from "@/components/templates/shared/template-content";
import { useMoviesCatalog } from "@/hooks/use-movies-catalog";
import { FeaturedFilm, MoviePosterArt } from "@/components/templates/shared/template-helpers";
import { TEMPLATE_CONFIG } from "@/components/templates/shared/template-config";

export function HomeViewV1() {
  const __tpl = TEMPLATE_CONFIG[useTenantTheme().template.slug]!;
  const COPY = __tpl.copy;
  const s = __tpl.home ?? {};
  const copy = useTemplateContent(COPY);
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();
  const sigCard = ((s[0] as string | undefined) ?? "group block border border-[var(--t-line)] bg-[var(--t-surface)] p-3 transition hover:border-[var(--t-accent)]");
  const sigBody = ((s[1] as string | undefined) ?? "px-1 pb-1 pt-4");
  const sigTitle = ((s[2] as string | undefined) ?? "font-display text-lg font-semibold text-[var(--t-ink)] group-hover:text-[var(--t-accent)]");
  const sigMeta = ((s[3] as string | undefined) ?? "mt-2 flex items-center justify-between text-[11px] text-[var(--t-muted)]");
  const introWrap = ((s[4] as string | undefined) ?? "border-b border-dashed border-[var(--t-line)]");

  return (
    <div className="mx-auto max-w-[1200px] px-6 pb-4">
      <section className={introWrap + " pt-10 pb-8"}>
        <div className="max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--t-accent-2)]">{COPY.eyebrow}</p>
          <h2 className="font-display mt-3 text-3xl font-semibold leading-tight tracking-[var(--t-heading-tracking)] sm:text-[2.6rem]">{copy.title}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--t-muted)]">{copy.sub}</p>
        </div>
      </section>

      <FeaturedFilm movie={movies[0]} cinemaName={cinema_name} variant={((s[12] as "wide" | "editorial" | "frame" | "cards" | undefined) ?? "wide")} onSelect={selectMovie} isLoading={isLoading} hasError={Boolean(error)} />

      <section className="py-12">
        <div className={((s[14] as string | undefined) ?? "mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-dashed border-[var(--t-line)] pb-4")}>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--t-accent-2)]">{copy.filmsLabel}</p>
            <h2 className="font-display mt-1 text-2xl font-semibold sm:text-3xl">{COPY.filmsTitle}</h2>
          </div>
          <span className={((s[17] as string | undefined) ?? "text-[10px] uppercase tracking-[0.2em] text-[var(--t-accent-2)]")}>{COPY.sectionCaption}</span>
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
                <div className={((s[33] as string | undefined) ?? "relative")}>
                  <MoviePosterArt movie={movie} index={idx} aspect="aspect-[3/4]" />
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

export function HomeViewV2() {
  const __tpl = TEMPLATE_CONFIG[useTenantTheme().template.slug]!;
  const COPY = __tpl.copy;
  const s = __tpl.home ?? {};
  const copy = useTemplateContent(COPY);
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();
  const sigCard = ((s[0] as string | undefined) ?? "group block border border-[var(--t-line)] bg-[var(--t-surface)] p-2.5 shadow-[5px_5px_0_color-mix(in_srgb,var(--t-accent-2)_14%,transparent)] odd:-rotate-[0.4deg] even:rotate-[0.5deg]");
  const sigPoster = ((s[1] as string | undefined) ?? "[clip-path:polygon(0_0,100%_3%,97%_100%,3%_97%)]");
  const sigBody = ((s[2] as string | undefined) ?? "px-1 pt-4");
  const sigTitle = ((s[3] as string | undefined) ?? "font-display text-[22px] font-normal leading-none [transform:skewX(-4deg)] origin-left");
  const sigMeta = ((s[4] as string | undefined) ?? "mt-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--t-muted)]");
  const introWrap = ((s[5] as string | undefined) ?? "border-b border-[var(--t-accent-2)]");

  return (
    <div className="mx-auto max-w-[1200px] px-6 pb-4">
      <section className={introWrap + " pt-10 pb-8"}>
        <div className="max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--t-accent-2)]">{COPY.eyebrow}</p>
          <h2 className="font-display mt-3 text-3xl font-semibold leading-tight tracking-[var(--t-heading-tracking)] sm:text-[2.6rem]">{copy.title}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--t-muted)]">{copy.sub}</p>
        </div>
      </section>

      <FeaturedFilm movie={movies[0]} cinemaName={cinema_name} variant={((s[13] as "wide" | "editorial" | "frame" | "cards" | undefined) ?? "frame")} onSelect={selectMovie} isLoading={isLoading} hasError={Boolean(error)} />

      <section className="py-12">
        <div className={((s[15] as string | undefined) ?? "mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--t-accent-2)] pb-4")}>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--t-accent-2)]">{copy.filmsLabel}</p>
            <h2 className="font-display mt-1 text-2xl font-semibold sm:text-3xl">{COPY.filmsTitle}</h2>
          </div>
          <span className={((s[18] as string | undefined) ?? "font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--t-accent-2)]")}>{COPY.sectionCaption}</span>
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
                  <span className={((s[36] as string | undefined) ?? "absolute left-2 top-2 bg-[var(--t-bg)] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--t-accent-2)]")}>{((s[37] as string | undefined) ?? "Reel ")}{idx + 1}</span>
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

export function HomeViewV3() {
  const __tpl = TEMPLATE_CONFIG[useTenantTheme().template.slug]!;
  const COPY = __tpl.copy;
  const s = __tpl.home ?? {};
  const copy = useTemplateContent(COPY);
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();
  const sigCard = ((s[0] as string | undefined) ?? "group block rounded-[22px] border border-[var(--t-line)] bg-[var(--t-surface)] p-3 transition hover:-translate-y-0.5 hover:border-[var(--t-accent-2)]");
  const sigPoster = ((s[1] as string | undefined) ?? "rounded-[16px]");
  const sigBody = ((s[2] as string | undefined) ?? "px-1.5 pb-1.5 pt-4");
  const sigTitle = ((s[3] as string | undefined) ?? "font-display text-[21px] font-bold leading-tight tracking-[-0.01em]");
  const sigMeta = ((s[4] as string | undefined) ?? "mt-1.5 flex items-center justify-between text-[12px] text-[var(--t-muted)]");
  const introWrap = "border-b border-[var(--t-line)]";

  return (
    <div className="mx-auto max-w-[1200px] px-6 pb-4">
      <section className={introWrap + " pt-10 pb-8"}>
        <div className="max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--t-accent-2)]">{COPY.eyebrow}</p>
          <h2 className="font-display mt-3 text-3xl font-semibold leading-tight tracking-[var(--t-heading-tracking)] sm:text-[2.6rem]">{copy.title}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--t-muted)]">{copy.sub}</p>
        </div>
      </section>

      <FeaturedFilm movie={movies[0]} cinemaName={cinema_name} variant={((s[13] as "wide" | "editorial" | "frame" | "cards" | undefined) ?? "wide")} onSelect={selectMovie} isLoading={isLoading} hasError={Boolean(error)} />

      <section className="py-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--t-line)] pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--t-accent-2)]">{copy.filmsLabel}</p>
            <h2 className="font-display mt-1 text-2xl font-semibold sm:text-3xl">{COPY.filmsTitle}</h2>
          </div>
          <span className={((s[18] as string | undefined) ?? "text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--t-accent)]")}>{COPY.sectionCaption}</span>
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
                  <span className={((s[36] as string | undefined) ?? "absolute right-2 top-2 rounded-full border border-[var(--t-accent)] bg-[var(--t-surface)] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-[var(--t-accent)]")}>{((s[37] as string | undefined) ?? "Reel ")}{String(idx + 1).padStart(2, "0")}</span>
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

export function HomeViewV4() {
  const __tpl = TEMPLATE_CONFIG[useTenantTheme().template.slug]!;
  const COPY = __tpl.copy;
  const s = __tpl.home ?? {};
  const copy = useTemplateContent(COPY);
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();
  const sigCard = ((s[0] as string | undefined) ?? "group relative block rounded-[14px] border-2 border-[var(--t-ink)] bg-[var(--t-surface)] p-2.5 shadow-[5px_5px_0_color-mix(in_srgb,var(--t-ink)_16%,transparent)] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_color-mix(in_srgb,var(--t-ink)_18%,transparent)]");
  const sigPoster = ((s[1] as string | undefined) ?? "rounded-[8px]");
  const sigBody = ((s[2] as string | undefined) ?? "px-1 pb-1 pt-4");
  const sigTitle = ((s[3] as string | undefined) ?? "font-display text-[17px] font-bold leading-tight tracking-[-0.01em]");
  const sigMeta = "mt-1.5 flex items-center justify-between text-[12px] text-[var(--t-muted)]";
  const introWrap = ((s[5] as string | undefined) ?? "border-b-2 border-[var(--t-ink)]");

  return (
    <div className="mx-auto max-w-[1200px] px-6 pb-4">
      <section className={introWrap + " pt-10 pb-8"}>
        <div className="max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--t-accent-2)]">{COPY.eyebrow}</p>
          <h2 className="font-display mt-3 text-3xl font-semibold leading-tight tracking-[var(--t-heading-tracking)] sm:text-[2.6rem]">{copy.title}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--t-muted)]">{copy.sub}</p>
        </div>
      </section>

      <FeaturedFilm movie={movies[0]} cinemaName={cinema_name} variant={((s[13] as "wide" | "editorial" | "frame" | "cards" | undefined) ?? "cards")} onSelect={selectMovie} isLoading={isLoading} hasError={Boolean(error)} />

      <section className="py-12">
        <div className={((s[15] as string | undefined) ?? "mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-[var(--t-ink)] pb-4")}>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--t-accent-2)]">{copy.filmsLabel}</p>
            <h2 className="font-display mt-1 text-2xl font-semibold sm:text-3xl">{COPY.filmsTitle}</h2>
          </div>
          <span className={((s[18] as string | undefined) ?? "rounded-full border border-[var(--t-ink)] bg-[var(--t-surface)] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--t-ink)]")}>{COPY.sectionCaption}</span>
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
                  <span className={((s[36] as string | undefined) ?? "absolute right-2 top-2 z-10 rounded-full border border-[var(--t-ink)] bg-[var(--t-accent-2)] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--t-accent-ink)]")}>{((s[37] as string | undefined) ?? "New")}</span>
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

export function HomeViewV5() {
  const __tpl = TEMPLATE_CONFIG[useTenantTheme().template.slug]!;
  const COPY = __tpl.copy;
  const s = __tpl.home ?? {};
  const copy = useTemplateContent(COPY);
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();
  const sigCard = ((s[0] as string | undefined) ?? "group block border-2 border-[var(--t-ink)] bg-[var(--t-surface)] p-2.5 transition motion-reduce:transition-none motion-reduce:hover:translate-y-0 hover:-translate-y-0.5 [clip-path:polygon(12px_0,100%_0,100%_calc(100%-12px),calc(100%-12px)_100%,0_100%,0_12px)]");
  const sigPoster = ((s[1] as string | undefined) ?? "[clip-path:polygon(10px_0,100%_0,100%_calc(100%-10px),calc(100%-10px)_100%,0_100%,0_10px)]");
  const sigBody = ((s[2] as string | undefined) ?? "px-1.5 pb-1 pt-3.5");
  const sigTitle = ((s[3] as string | undefined) ?? "font-display text-base leading-snug");
  const sigMeta = ((s[4] as string | undefined) ?? "mt-1.5 flex items-center justify-between text-[11px] text-[var(--t-muted)]");
  const introWrap = ((s[5] as string | undefined) ?? "border-b-2 border-[var(--t-ink)]");

  return (
    <div className="mx-auto max-w-[1200px] px-6 pb-4">
      <section className={introWrap + " pt-10 pb-8"}>
        <div className="max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--t-accent-2)]">{COPY.eyebrow}</p>
          <h2 className="font-display mt-3 text-3xl font-semibold leading-tight tracking-[var(--t-heading-tracking)] sm:text-[2.6rem]">{copy.title}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--t-muted)]">{copy.sub}</p>
        </div>
      </section>

      <FeaturedFilm movie={movies[0]} cinemaName={cinema_name} variant={((s[13] as "wide" | "editorial" | "frame" | "cards" | undefined) ?? "frame")} onSelect={selectMovie} isLoading={isLoading} hasError={Boolean(error)} />

      <section className="py-12">
        <div className={((s[15] as string | undefined) ?? "mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-[var(--t-ink)] pb-4")}>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--t-accent-2)]">{copy.filmsLabel}</p>
            <h2 className="font-display mt-1 text-2xl font-semibold sm:text-3xl">{COPY.filmsTitle}</h2>
          </div>
          <span className={((s[18] as string | undefined) ?? "text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--t-accent-2)]")}>{COPY.sectionCaption}</span>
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

export function HomeViewV6() {
  const __tpl = TEMPLATE_CONFIG[useTenantTheme().template.slug]!;
  const COPY = __tpl.copy;
  const s = __tpl.home ?? {};
  const copy = useTemplateContent(COPY);
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();
  const sigCard = ((s[0] as string | undefined) ?? "group relative block overflow-hidden rounded-[6px] border border-[var(--t-line)] bg-[var(--t-surface)] p-2.5 transition hover:-translate-y-0.5 hover:border-[var(--t-accent)]");
  const sigPoster = ((s[1] as string | undefined) ?? "rounded-[4px]");
  const sigBody = "px-1 pb-1 pt-4";
  const sigTitle = ((s[3] as string | undefined) ?? "font-display text-[22px] font-bold uppercase leading-none tracking-[0.01em]");
  const sigMeta = ((s[4] as string | undefined) ?? "mt-2 flex items-center justify-between text-[11px] text-[var(--t-muted)]");
  const introWrap = "border-b-2 border-[var(--t-ink)]";

  return (
    <div className="mx-auto max-w-[1200px] px-6 pb-4">
      <section className={introWrap + " pt-10 pb-8"}>
        <div className="max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--t-accent-2)]">{COPY.eyebrow}</p>
          <h2 className="font-display mt-3 text-3xl font-semibold leading-tight tracking-[var(--t-heading-tracking)] sm:text-[2.6rem]">{copy.title}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--t-muted)]">{copy.sub}</p>
        </div>
      </section>

      <FeaturedFilm movie={movies[0]} cinemaName={cinema_name} variant="frame" onSelect={selectMovie} isLoading={isLoading} hasError={Boolean(error)} />

      <section className="py-12">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-[var(--t-ink)] pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--t-accent-2)]">{copy.filmsLabel}</p>
            <h2 className="font-display mt-1 text-2xl font-semibold sm:text-3xl">{COPY.filmsTitle}</h2>
          </div>
          <span className={((s[18] as string | undefined) ?? "font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--t-accent)]")}>{COPY.sectionCaption}</span>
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
                  <span className={((s[36] as string | undefined) ?? "absolute left-0 top-0 z-10 h-6 w-6 bg-[var(--t-accent-3)] [clip-path:polygon(0_0,100%_0,0_100%)]")} aria-hidden="true" />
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

export function HomeViewV7() {
  const __tpl = TEMPLATE_CONFIG[useTenantTheme().template.slug]!;
  const COPY = __tpl.copy;
  const s = __tpl.home ?? {};
  const copy = useTemplateContent(COPY);
  const { cinema_name } = useTenantTheme();
  const { movies, isLoading, error, reload, selectMovie } = useMoviesCatalog();
  const sigCard = ((s[0] as string | undefined) ?? "group block rounded-t-[120px] rounded-b-[4px] border border-[var(--t-line)] bg-[var(--t-surface)] p-3 pt-4 transition hover:border-[var(--t-accent-2)]");
  const sigPoster = ((s[1] as string | undefined) ?? "rounded-t-[104px] rounded-b-[2px]");
  const sigBody = ((s[2] as string | undefined) ?? "px-2 pb-1 pt-4 text-center");
  const sigTitle = ((s[3] as string | undefined) ?? "font-display text-xl font-bold text-[var(--t-accent-2)]");
  const sigMeta = ((s[4] as string | undefined) ?? "mt-1.5 flex items-center justify-center gap-3 text-[12px] text-[var(--t-muted)]");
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
        <div className={((s[15] as string | undefined) ?? "mb-8 text-center")}>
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
