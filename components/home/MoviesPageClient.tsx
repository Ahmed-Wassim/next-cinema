"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Film, RotateCcw, Star } from "lucide-react";

import { browseMovies } from "@/services/homeService";
import type { HomeMovie } from "@/types/home";

const STORAGE_KEY = "cinema.lastSelectedMovie";

function rememberMovie(movieId: number) {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(movieId));
  } catch (error) {
    console.error("Could not save the last selected movie.", error);
  }
}

function getLastSelectedMovieId() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;

    const id = Number(stored);
    return Number.isInteger(id) && id > 0 ? id : null;
  } catch (error) {
    console.error("Could not restore the last selected movie.", error);
    return null;
  }
}

function getReleaseYear(releaseDate?: string | null) {
  if (!releaseDate) return null;
  const timestamp = Date.parse(releaseDate);
  return Number.isNaN(timestamp) ? null : new Date(timestamp).getFullYear();
}

export function MoviesPageClient() {
  const [movies, setMovies] = useState<HomeMovie[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastMovieId, setLastMovieId] = useState<number | null>(null);

  const loadMovies = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await browseMovies();
      setMovies(response.data?.data ?? []);
    } catch {
      setError("We couldn't load the film listings. Try again in a moment.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    setLastMovieId(getLastSelectedMovieId());
    void loadMovies();
  }, [loadMovies]);

  const featuredMovie = movies[0];
  const featuredArtwork = featuredMovie?.backdrop || featuredMovie?.poster;
  const supportingMovies = featuredMovie ? movies.slice(1) : movies;
  const lastMovie = useMemo(
    () => movies.find((movie) => movie.id === lastMovieId),
    [movies, lastMovieId],
  );

  return (
    <div className="min-h-screen overflow-hidden">
      <main className="mx-auto max-w-[1480px] px-5 pb-20 pt-7 sm:px-8 sm:pt-10">
        <section aria-labelledby="feature-title" className="home-feature">
          <div className="home-feature-copy">
            <p className="home-kicker">
              {featuredMovie ? "Now showing at Lumière" : "Lumière Picture House"}
            </p>
            {featuredMovie ? (
              <div className="mt-7 flex flex-wrap gap-2">
                {getReleaseYear(featuredMovie.release_date) ? (
                  <span className="border border-[var(--border)] px-2.5 py-1 text-xs text-[var(--text-secondary)]">
                    {getReleaseYear(featuredMovie.release_date)}
                  </span>
                ) : null}
                {(featuredMovie.genres ?? []).slice(0, 2).map((genre) => (
                  <span
                    key={genre}
                    className="border border-[var(--border)] px-2.5 py-1 text-xs text-[var(--text-secondary)]"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-7 text-sm text-[var(--text-secondary)]">
                A little escape, a story worth sharing.
              </p>
            )}
            <h1
              id="feature-title"
              className="font-display home-feature-title text-[var(--text-primary)]"
            >
              {featuredMovie?.title ?? (
                <>
                  A good film.
                  <br />
                  A better night.
                </>
              )}
            </h1>
            <p className="home-feature-description">
              {featuredMovie?.overview ??
                (isLoading
                  ? "Finding the films showing at your cinema."
                  : error
                    ? "The film listings are taking a little longer than expected."
                    : "Take your seat, settle in, and find a story that makes tonight feel different.")}
            </p>

            <div className="home-feature-actions">
              {featuredMovie ? (
                <Link
                  href={`/movies/${featuredMovie.id}`}
                  onClick={() => {
                    rememberMovie(featuredMovie.id);
                    setLastMovieId(featuredMovie.id);
                  }}
                  className="home-primary-action"
                >
                  Find a screening
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <Link href="#now-showing" className="home-primary-action">
                  Explore now showing
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
              {featuredMovie?.rating != null ? (
                <span className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                  <Star
                    className="h-4 w-4 fill-[var(--accent)] text-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <span>{featuredMovie.rating.toFixed(1)}</span>
                  <span className="text-[var(--text-muted)]">audience score</span>
                </span>
              ) : null}
            </div>
          </div>

          <div className="home-feature-art" aria-hidden="true">
            {featuredArtwork ? (
              <Image
                src={featuredArtwork}
                alt=""
                fill
                priority
                sizes="(max-width: 760px) 100vw, 44vw"
                className="home-feature-image"
                unoptimized
              />
            ) : null}
            <span className="home-art-orbit" />
            <span className="home-art-moon" />
            {featuredMovie?.poster ? (
              <div className="home-feature-poster">
                <Image
                  src={featuredMovie.poster}
                  alt=""
                  fill
                  sizes="250px"
                  unoptimized
                />
              </div>
            ) : (
              <div className="home-art-poster">
                <span className="home-art-label">LUMIÈRE PICTURE HOUSE</span>
                <span className="home-art-title">
                  STORIES
                  <br />
                  WORTH
                  <br />
                  SEEING.
                </span>
                <span className="home-art-credit">FILM · TIME · COMPANY</span>
              </div>
            )}
            <span className="home-feature-art-caption">
              {featuredMovie
                ? "A Lumière feature presentation"
                : "The lights are low. The story is yours."}
            </span>
          </div>
        </section>

        {lastMovie ? (
          <aside className="mt-7 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] py-4">
            <p className="text-sm text-[var(--text-secondary)]">
              Pick up where you left off:{" "}
              <span className="font-medium text-[var(--text-primary)]">
                {lastMovie.title}
              </span>
            </p>
            <Link
              href={`/movies/${lastMovie.id}`}
              onClick={() => rememberMovie(lastMovie.id)}
              className="inline-flex items-center gap-2 text-sm font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]"
            >
              Resume booking
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </aside>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="mt-8 flex flex-wrap items-center justify-between gap-4 border border-[var(--danger)]/35 bg-[var(--danger)]/10 px-5 py-4 text-sm text-[var(--text-primary)]"
          >
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void loadMovies()}
              className="font-semibold text-[var(--accent)] underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        ) : null}

        <section id="now-showing" aria-labelledby="now-showing-title" className="pt-14 sm:pt-20">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
            <div>
              <p className="text-sm text-[var(--text-muted)]">The Lumière programme</p>
              <h2
                id="now-showing-title"
                className="font-display mt-2 text-3xl tracking-tight text-[var(--text-primary)] sm:text-4xl"
              >
                Now showing
              </h2>
            </div>
            {!isLoading && movies.length > 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">
                {movies.length} {movies.length === 1 ? "film" : "films"}
              </p>
            ) : null}
          </div>

          {isLoading ? (
            <div
              aria-label="Loading films"
              className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 xl:grid-cols-5"
            >
              {Array.from({ length: 5 }, (_, index) => (
                <div key={index} className="animate-pulse">
                  <div className="home-movie-poster bg-[var(--bg-tertiary)]" />
                  <div className="mt-4 h-4 w-3/4 bg-[var(--bg-tertiary)]" />
                  <div className="mt-2 h-3 w-1/2 bg-[var(--bg-tertiary)]" />
                </div>
              ))}
            </div>
          ) : supportingMovies.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 xl:grid-cols-5">
              {supportingMovies.map((movie) => (
                <Link
                  key={movie.id}
                  href={`/movies/${movie.id}`}
                  onClick={() => {
                    rememberMovie(movie.id);
                    setLastMovieId(movie.id);
                  }}
                  className="group min-w-0 rounded-[7px] focus-visible:outline-offset-4"
                >
                  <motion.article
                    className="home-movie-card"
                    whileHover={{ y: -4 }}
                    transition={{ type: "spring", stiffness: 280, damping: 24 }}
                  >
                    <div className="home-movie-poster">
                      {movie.poster || movie.backdrop ? (
                        <Image
                          src={movie.poster || movie.backdrop || ""}
                          alt={movie.title}
                          fill
                          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 220px"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
                          unoptimized
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center p-5">
                          <span className="font-display text-center text-2xl text-[var(--text-muted)]">
                            {movie.title}
                          </span>
                        </div>
                      )}
                      <span className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                      {movie.rating != null ? (
                        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 text-xs font-medium text-white">
                          <Star
                            className="h-3.5 w-3.5 fill-[var(--accent)] text-[var(--accent)]"
                            aria-hidden="true"
                          />
                          {movie.rating.toFixed(1)}
                        </span>
                      ) : null}
                      <span className="absolute bottom-3 right-3 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                        Film details
                      </span>
                    </div>
                    <div className="home-movie-copy">
                      <h3 className="font-display truncate text-lg text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
                        {movie.title}
                      </h3>
                      {movie.genres?.length ? (
                        <p className="mt-1 truncate text-xs text-[var(--text-muted)]">
                          {movie.genres.slice(0, 2).join("  /  ")}
                        </p>
                      ) : null}
                    </div>
                  </motion.article>
                </Link>
              ))}
            </div>
          ) : !error && !featuredMovie ? (
            <div className="home-empty-state">
              <div className="home-empty-reel" aria-hidden="true">
                <Film />
              </div>
              <div>
                <p className="home-kicker">Between screenings</p>
                <h3 className="home-empty-title text-[var(--text-primary)]">
                  It&apos;s quiet on screen for now.
                </h3>
                <p className="home-empty-copy">
                  There are no films in the current programme yet. Check back
                  soon for the next story.
                </p>
              </div>
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
}
