"use client";

import Image from "next/image";
import Link from "next/link";
import type { HomeMovie } from "@/types/home";

interface MovieCardProps {
  movie: HomeMovie;
}

function enhanceImage(url?: string | null) {
  if (!url) return url;
  return url.replace('/t/p/w500/', '/t/p/w780/').replace('/t/p/w342/', '/t/p/w780/');
}

export function MovieCard({ movie }: MovieCardProps) {
  const poster = enhanceImage(movie.poster) || "/placeholder-poster.svg";

  return (
    <Link
      href={`/movies/${movie.id}`}
      onClick={() => {
        if (typeof window !== "undefined") {
          localStorage.setItem("cinema.lastSelectedMovie", String(movie.id));
        }
      }}
      className="group relative block overflow-hidden rounded-sm border border-[var(--panel-border)] bg-[var(--bg-secondary)] shadow-[var(--card-shadow)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_0_1px_var(--accent),0_22px_50px_var(--theme-glow)]"
    >
      {/* Poster */}
      <div className="relative aspect-[2/3] w-full">
        <Image
          src={poster}
          alt={movie.title}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          className="object-cover transition-opacity duration-300 group-hover:opacity-80"
          unoptimized
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)] via-[var(--bg-secondary)]/70 to-transparent" />
      </div>

      {/* Info */}
      <div className="absolute bottom-0 left-0 right-0 p-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)] mb-1">
          Now Playing
        </p>
        <h3 className="text-base font-bold text-[var(--text-primary)] leading-tight line-clamp-2">
          {movie.title}
        </h3>
        {movie.genres && movie.genres.length > 0 && (
          <p className="mt-1 text-xs text-[var(--text-secondary)] line-clamp-1">
            {movie.genres.join(" · ")}
          </p>
        )}
      </div>
      <span className="sr-only">Click to open {movie.title}</span>

      {/* Hover glow border */}
      <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/5 group-hover:ring-[var(--accent)]/40 transition-all duration-300" />
    </Link>
  );
}
