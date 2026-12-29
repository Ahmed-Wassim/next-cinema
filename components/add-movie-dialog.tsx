"use client";

import Image from "next/image";
import {
  CalendarDays,
  Clapperboard,
  Languages,
  Search,
  Sparkles,
  Star,
} from "lucide-react";
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { extractPaginated } from "@/lib/extract-paginated";
import { addMovie, getLandlordMovies } from "@/services/movieService";
import type { PaginationMeta } from "@/types/pagination";
import type { LandlordMovie } from "@/types/movie";

interface AddMovieDialogProps {
  onAdded: () => void;
}

const PAGE_SIZE = 18;
const defaultMeta: PaginationMeta = {
  current_page: 1,
  last_page: 1,
  per_page: PAGE_SIZE,
};

function formatReleaseDate(value?: string) {
  if (!value) return "Unknown date";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function formatPopularity(value?: number | string) {
  if (value == null || value === "") return "N/A";
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed.toFixed(1) : String(value);
}

function dedupeMovies(items: LandlordMovie[]) {
  const seen = new Set<number>();
  return items.filter((movie) => {
    if (seen.has(movie.id)) return false;
    seen.add(movie.id);
    return true;
  });
}

export function AddMovieDialog({ onAdded }: AddMovieDialogProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim());
  const [movies, setMovies] = useState<LandlordMovie[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(defaultMeta);
  const [page, setPage] = useState(1);
  const [loadingInitial, setLoadingInitial] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [submittingId, setSubmittingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const loadPage = useCallback(
    async (nextPage: number, mode: "reset" | "append") => {
      if (mode === "reset") {
        setLoadingInitial(true);
      } else {
        setLoadingMore(true);
      }
      setError(null);
      try {
        const res = await getLandlordMovies({
          page: nextPage,
          per_page: PAGE_SIZE,
          search: deferredQuery || undefined,
        });
        const { data, meta: nextMeta } = extractPaginated<LandlordMovie>(res);
        setMovies((prev) =>
          mode === "reset" ? data : dedupeMovies([...prev, ...data]),
        );
        setMeta(nextMeta);
        setPage(nextPage);
      } catch {
        setError("Could not load landlord movies.");
        if (mode === "reset") {
          setMovies([]);
          setMeta(defaultMeta);
          setPage(1);
        }
      } finally {
        if (mode === "reset") {
          setLoadingInitial(false);
        } else {
          setLoadingMore(false);
        }
      }
    },
    [deferredQuery],
  );

  useEffect(() => {
    if (!open) return;
    /* eslint-disable react-hooks/set-state-in-effect -- reset the picker when it opens or the search changes */
    setMovies([]);
    setMeta(defaultMeta);
    setPage(1);
    /* eslint-enable react-hooks/set-state-in-effect */
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    void loadPage(1, "reset");
  }, [open, deferredQuery, loadPage]);

  const hasMore = meta.current_page < meta.last_page;

  useEffect(() => {
    if (!open || !hasMore || loadingInitial || loadingMore) return;
    const root = scrollRef.current;
    const target = sentinelRef.current;
    if (!root || !target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        void loadPage(page + 1, "append");
      },
      {
        root,
        rootMargin: "180px 0px",
      },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, loadPage, loadingInitial, loadingMore, open, page]);

  const visibleMovies = useMemo(() => {
    const q = deferredQuery.toLowerCase();
    if (!q) return movies;
    return movies.filter((movie) => {
      const title = movie.title.toLowerCase();
      const genres = movie.genres?.join(" ").toLowerCase() ?? "";
      return title.includes(q) || genres.includes(q);
    });
  }, [deferredQuery, movies]);

  async function handleSelect(movie: LandlordMovie) {
    setSubmittingId(movie.id);
    setError(null);
    try {
      await addMovie(movie.id);
      setOpen(false);
      setQuery("");
      onAdded();
    } catch {
      setError("Could not add this movie.");
    } finally {
      setSubmittingId(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button">Add movie</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-6xl gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b border-[var(--t-line)] bg-[radial-gradient(circle_at_top_right,_rgba(245,158,11,0.18),_transparent_30%),linear-gradient(180deg,_rgba(255,255,255,0.98),_rgba(255,255,255,0.94))] p-6 pb-5 dark:bg-[radial-gradient(circle_at_top_right,_rgba(245,158,11,0.16),_transparent_28%),linear-gradient(180deg,_rgba(24,24,27,0.98),_rgba(24,24,27,0.96))]">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-2">
              <DialogTitle className="flex items-center gap-2 text-xl">
                <Sparkles className="h-5 w-5 text-[var(--t-warning)]" />
                Add From Landlord Catalog
              </DialogTitle>
              <DialogDescription className="max-w-2xl text-sm leading-6">
                Browse the shared movie catalog, inspect the artwork and metadata,
                and attach the right title to your tenant catalog.
              </DialogDescription>
            </div>
            <div className="relative w-full lg:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--t-muted)]" />
              <Input
                placeholder="Search title or genre..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                disabled={loadingInitial}
                className="h-11 border-[var(--t-line)] bg-[var(--t-surface)] pl-9 shadow-sm"
              />
            </div>
          </div>
        </DialogHeader>

        <div
          ref={scrollRef}
          className="min-h-0 max-h-[68vh] overflow-y-auto bg-[var(--t-bg-2)] p-6"
        >
          {error ? (
            <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </p>
          ) : null}

          {loadingInitial ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-64 animate-pulse rounded-[var(--t-radius)] border border-[var(--t-line)] bg-[var(--t-surface)]"
                />
              ))}
            </div>
          ) : visibleMovies.length === 0 ? (
            <div className="rounded-[var(--t-radius)] border border-dashed border-[var(--t-line)] bg-[var(--t-surface)] px-6 py-14 text-center">
              <Clapperboard className="mx-auto mb-3 h-8 w-8 text-[var(--t-muted)]" />
              <p className="text-sm font-medium text-[var(--t-ink)]">
                No movies found.
              </p>
              <p className="mt-1 text-sm text-[var(--t-muted)]">
                Try another title or scroll to load more catalog pages.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visibleMovies.map((movie) => (
                <article
                  key={movie.id}
                  className="group overflow-hidden rounded-[var(--t-radius)] border border-[var(--t-line)] bg-[var(--t-surface)] shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="relative h-40 overflow-hidden bg-[var(--t-bg-2)]">
                    {movie.backdrop_url ? (
                      <Image
                        src={movie.backdrop_url}
                        alt={movie.title}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        sizes="(max-width: 1280px) 50vw, 33vw"
                        unoptimized
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-[var(--t-bg-2)] text-[var(--t-muted)]">
                        <Clapperboard className="h-8 w-8" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 flex items-end gap-3">
                      <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-lg border border-[var(--t-line-soft)] bg-[var(--t-bg-2)] shadow-md">
                        {movie.poster_url ? (
                          <Image
                            src={movie.poster_url}
                            alt={movie.title}
                            fill
                            className="object-cover"
                            sizes="56px"
                            unoptimized
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center bg-[var(--t-bg-2)] text-[var(--t-muted)]">
                            <Clapperboard className="h-5 w-5" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1 text-white">
                        <h3 className="line-clamp-2 text-base font-semibold leading-tight">
                          {movie.title}
                        </h3>
                        <p className="mt-1 text-xs text-white/75">
                          Landlord catalog ID: {movie.id}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 p-4">
                    <div className="flex flex-wrap gap-2">
                      {(movie.genres?.length ? movie.genres : ["Uncategorized"])
                        .slice(0, 3)
                        .map((genre) => (
                          <Badge
                            key={genre}
                            variant="secondary"
                            className="rounded-full bg-[var(--t-bg-2)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--t-ink)]"
                          >
                            {genre}
                          </Badge>
                        ))}
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs text-[var(--t-muted)]">
                      <div className="rounded-xl bg-[var(--t-bg-2)] px-3 py-2">
                        <div className="flex items-center gap-1 text-[var(--t-muted)]">
                          <CalendarDays className="h-3.5 w-3.5" />
                          Release
                        </div>
                        <p className="mt-1 font-medium text-[var(--t-ink)]">
                          {formatReleaseDate(movie.release_date)}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[var(--t-bg-2)] px-3 py-2">
                        <div className="flex items-center gap-1 text-[var(--t-muted)]">
                          <Star className="h-3.5 w-3.5" />
                          Popularity
                        </div>
                        <p className="mt-1 font-medium text-[var(--t-ink)]">
                          {formatPopularity(movie.popularity)}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[var(--t-bg-2)] px-3 py-2">
                        <div className="flex items-center gap-1 text-[var(--t-muted)]">
                          <Languages className="h-3.5 w-3.5" />
                          Lang
                        </div>
                        <p className="mt-1 font-medium uppercase text-[var(--t-ink)]">
                          {movie.language || "N/A"}
                        </p>
                      </div>
                    </div>

                    <p className="line-clamp-4 min-h-[5rem] text-sm leading-6 text-[var(--t-muted)]">
                      {movie.overview || "No overview available for this title."}
                    </p>

                    <Button
                      type="button"
                      className="w-full"
                      disabled={submittingId !== null}
                      onClick={() => void handleSelect(movie)}
                    >
                      {submittingId === movie.id ? "Adding..." : "Add movie"}
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div ref={sentinelRef} className="h-6" />

          {loadingMore ? (
            <p className="pt-2 text-center text-sm text-[var(--t-muted)]">
              Loading more movies...
            </p>
          ) : hasMore ? (
            <p className="pt-2 text-center text-sm text-[var(--t-muted)]">
              Scroll to load more movies
            </p>
          ) : visibleMovies.length > 0 ? (
            <p className="pt-2 text-center text-sm text-[var(--t-muted)]">
              End of catalog
            </p>
          ) : null}
        </div>

        <DialogFooter className="border-t border-[var(--t-line)] bg-[var(--t-surface)] px-6 py-4">
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
