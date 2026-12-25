"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { browseMovies } from "@/services/homeService";
import type { HomeMovie } from "@/types/home";

const STORAGE_KEY = "cinema.lastSelectedMovie";

export function rememberMovie(movieId: number) {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(movieId));
  } catch {
    // ignore storage errors
  }
}

function getLastSelectedMovieId(): number | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    const id = Number(stored);
    return Number.isInteger(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
}

export function useMoviesCatalog() {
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

  const featuredMovie = movies[0] ?? null;
  const supportingMovies = featuredMovie ? movies.slice(1) : movies;
  const lastMovie = useMemo(
    () => movies.find((movie) => movie.id === lastMovieId) ?? null,
    [movies, lastMovieId],
  );

  const selectMovie = useCallback((movieId: number) => {
    rememberMovie(movieId);
    setLastMovieId(movieId);
  }, []);

  return {
    movies,
    featuredMovie,
    supportingMovies,
    lastMovie,
    isLoading,
    error,
    reload: loadMovies,
    selectMovie,
  };
}
