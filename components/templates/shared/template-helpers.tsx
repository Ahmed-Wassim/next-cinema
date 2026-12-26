"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Armchair,
  BarChart3,
  Building2,
  Clapperboard,
  CreditCard,
  LayoutDashboard,
  MapPinned,
  Palette,
  Percent,
  ReceiptText,
  ShieldCheck,
  Tags,
  Ticket,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuthStore } from "@/stores/auth-store";
import { formatDashboardCurrency } from "@/hooks/use-dashboard-overview";
import type { HomeMovie } from "@/types/home";

export interface NavItemDef {
  href: string;
  label: string;
  icon: LucideIcon;
  permission?: string;
}

export const DASHBOARD_NAV_ITEMS: NavItemDef[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, permission: "movie-view" },
  { href: "/dashboard/users", label: "Users", icon: Users, permission: "user-view" },
  { href: "/dashboard/roles", label: "Roles", icon: ShieldCheck, permission: "role-view" },
  { href: "/dashboard/branches", label: "Branches", icon: MapPinned, permission: "branch-view" },
  { href: "/dashboard/halls", label: "Halls", icon: Building2, permission: "hall-view" },
  { href: "/dashboard/price-tiers", label: "Price tiers", icon: Tags, permission: "price-tier-view" },
  { href: "/dashboard/seats", label: "Seats", icon: Armchair, permission: "seat-view" },
  { href: "/dashboard/movies", label: "Movies", icon: Clapperboard, permission: "movie-view" },
  { href: "/dashboard/showtimes", label: "Showtimes", icon: Ticket, permission: "showtime-view" },
  { href: "/dashboard/discounts", label: "Discounts", icon: Percent, permission: "discount-view" },
  { href: "/dashboard/payments", label: "Payments", icon: ReceiptText, permission: "payment-view" },
  { href: "/dashboard/payment-settings", label: "Payment settings", icon: CreditCard, permission: "payment-settings-manage" },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3, permission: "analytics-view" },
  { href: "/dashboard/appearance", label: "Appearance", icon: Palette },
];

export const SECTION_LABELS: Record<string, string> = {
  dashboard: "Overview",
  users: "Users",
  roles: "Roles",
  branches: "Branches",
  halls: "Halls",
  "price-tiers": "Price Tiers",
  seats: "Seats",
  movies: "Movies",
  showtimes: "Showtimes",
  discounts: "Discounts",
  payments: "Payments",
  "payment-settings": "Payment settings",
  analytics: "Analytics",
  appearance: "Appearance",
};

export function useVisibleDashboardLinks(): NavItemDef[] {
  const abilities = useAuthStore((state) => state.abilities);
  return DASHBOARD_NAV_ITEMS.filter(
    (item) => !item.permission || abilities.includes(item.permission),
  );
}

export function getSectionTitle(pathname: string): string {
  const parts = pathname.split("/").filter(Boolean);
  const section = parts[1];
  return SECTION_LABELS[section ?? ""] ?? "Overview";
}

export function isNavActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function getReleaseYear(releaseDate?: string | null): number | null {
  if (!releaseDate) return null;
  const ts = Date.parse(releaseDate);
  return Number.isNaN(ts) ? null : new Date(ts).getFullYear();
}

export function getMovieInitials(title: string): string {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "FM";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function MoviePosterArt({
  movie,
  index = 0,
  className = "",
  imgClassName = "",
  aspect = "aspect-[3/4]",
  priority = false,
  preferBackdrop = false,
}: {
  movie: HomeMovie;
  index?: number;
  className?: string;
  imgClassName?: string;
  aspect?: string;
  priority?: boolean;
  preferBackdrop?: boolean;
}) {
  const src = preferBackdrop ? movie.backdrop || movie.poster : movie.poster || movie.backdrop;
  const gradients = [
    "linear-gradient(155deg,#1c3a4d,#0b1924)",
    "linear-gradient(155deg,#5c2a22,#240c0a)",
    "linear-gradient(155deg,#4b3670,#180e2b)",
    "linear-gradient(155deg,#70502e,#291b0f)",
    "linear-gradient(155deg,#2a5240,#0c1f16)",
    "linear-gradient(155deg,#3d4a63,#131826)",
  ];

  return (
    <div
      className={`relative overflow-hidden ${aspect} ${className}`}
      style={!src ? { background: gradients[index % gradients.length] } : undefined}
    >
      {src ? (
        <Image
          src={src}
          alt={movie.title}
          fill
          priority={priority}
          sizes="(max-width: 640px) 80vw, (max-width: 1024px) 40vw, 320px"
          className={`object-cover ${imgClassName}`}
          unoptimized
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-white/90">
          <span className="font-display text-4xl font-semibold tracking-wider">
            {getMovieInitials(movie.title)}
          </span>
          {movie.genres?.[0] ? (
            <span className="text-[10px] uppercase tracking-[0.26em] text-white/75">
              {movie.genres[0]}
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
}

export function FeaturedFilm({
  movie,
  cinemaName,
  variant = "wide",
  isLoading = false,
  hasError = false,
  onSelect,
}: {
  movie?: HomeMovie;
  cinemaName: string;
  variant?: "wide" | "editorial" | "frame" | "cards";
  isLoading?: boolean;
  hasError?: boolean;
  onSelect?: (movieId: number) => void;
}) {
  if (!movie) {
    if (hasError) return null;

    return (
      <section
        className={`mx-auto my-6 max-w-[1200px] overflow-hidden ${variant === "editorial"
          ? "border-y border-[var(--t-line)]"
          : variant === "frame"
            ? "rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-3"
            : variant === "cards"
              ? "border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] p-4"
              : "rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-4"}`}
        aria-busy={isLoading}
        aria-label={isLoading ? "Loading featured film" : "Film catalog"}
      >
        {isLoading ? (
          <div className="grid items-center gap-6 p-4 sm:p-6 md:grid-cols-[minmax(220px,320px)_1fr]">
            <div className="mx-auto aspect-[2/3] w-full max-w-[320px] animate-pulse bg-[var(--t-bg-2)] motion-reduce:animate-none" />
            <div className="flex flex-col justify-center py-4">
              <div className="h-3 w-40 animate-pulse bg-[var(--t-line)] motion-reduce:animate-none" />
              <div className="mt-4 h-10 w-3/4 animate-pulse bg-[var(--t-line-soft)] motion-reduce:animate-none sm:h-14" />
              <div className="mt-4 flex gap-2">
                <div className="h-6 w-20 animate-pulse bg-[var(--t-line-soft)] motion-reduce:animate-none" />
                <div className="h-6 w-16 animate-pulse bg-[var(--t-line-soft)] motion-reduce:animate-none" />
                <div className="h-6 w-24 animate-pulse bg-[var(--t-line-soft)] motion-reduce:animate-none" />
              </div>
              <div className="mt-5 space-y-2">
                <div className="h-3 w-full animate-pulse bg-[var(--t-line-soft)] motion-reduce:animate-none" />
                <div className="h-3 w-5/6 animate-pulse bg-[var(--t-line-soft)] motion-reduce:animate-none" />
                <div className="h-3 w-2/3 animate-pulse bg-[var(--t-line-soft)] motion-reduce:animate-none" />
              </div>
              <div className="mt-6 h-11 w-36 animate-pulse bg-[var(--t-accent)]/50 motion-reduce:animate-none" />
            </div>
          </div>
        ) : (
          <div className="p-8 sm:p-12">
            <p className="text-sm text-[var(--t-muted)]">No films are listed right now.</p>
          </div>
        )}
      </section>
    );
  }

  const releaseYear = getReleaseYear(movie.release_date);
  const details = [
    ...(movie.genres ?? []).slice(0, 2),
    ...(releaseYear ? [String(releaseYear)] : []),
    ...(movie.runtime ? [`${movie.runtime} min`] : []),
    ...(movie.language ? [movie.language.toUpperCase()] : []),
    ...(movie.rating != null ? [`Rated ${movie.rating.toFixed(1)}`] : []),
  ];
  const isWide = variant === "wide";
  const hasBackdrop = Boolean(movie.backdrop);
  const useBackdrop = isWide && hasBackdrop;
  const layout = !hasBackdrop
    ? `mx-auto grid max-w-[1200px] items-center gap-6 overflow-hidden ${variant === "editorial"
      ? "border-y border-[var(--t-line)] px-6 py-8"
      : variant === "frame"
        ? "rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-3"
        : variant === "cards"
          ? "border-[3px] border-[var(--t-line)] bg-[var(--t-surface)] p-4"
          : "rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-4"} md:grid-cols-[minmax(220px,320px)_1fr]`
    : variant === "editorial"
      ? "grid gap-6 border-y border-[var(--t-line)] py-5 md:grid-cols-[1.2fr_0.8fr]"
      : variant === "cards"
        ? "overflow-hidden border-[3px] border-[var(--t-line)] bg-[var(--t-surface)]"
        : variant === "frame"
          ? "grid gap-4 overflow-hidden rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-3 md:grid-cols-[1.35fr_0.65fr]"
          : "relative isolate overflow-hidden rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-black text-white";
  const imageWrap = hasBackdrop
    ? "relative w-full"
    : "relative mx-auto w-full max-w-[320px]";

  return (
    <section
      aria-labelledby="featured-film-title"
      className={`film-feature-enter my-6 ${layout}`}
    >
      <div className={useBackdrop ? "pointer-events-none absolute inset-0" : imageWrap}>
        <MoviePosterArt
          movie={movie}
          preferBackdrop
          aspect={useBackdrop ? "h-full min-h-[500px]" : hasBackdrop ? variant === "cards" ? "aspect-[16/8]" : "aspect-[16/9]" : "aspect-[2/3]"}
          className={variant === "frame" ? "rounded-[calc(var(--t-radius)-0.4rem)]" : ""}
          imgClassName={useBackdrop ? "object-center" : ""}
          priority
        />
        {useBackdrop ? (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-black/10"
          />
        ) : null}
      </div>
      <div
        className={useBackdrop
          ? "relative z-10 flex min-h-[500px] max-w-3xl flex-col justify-end px-6 py-9 sm:px-10 sm:py-12 md:px-14"
          : variant === "cards"
            ? "p-5 sm:p-8"
            : "flex flex-col justify-center px-4 py-6 sm:px-7"}
      >
        <p className={`text-xs font-semibold ${useBackdrop ? "text-white/75" : "text-[var(--t-muted)]"}`}>
          Now showing at {cinemaName}
        </p>
        <h2
          id="featured-film-title"
          className={`font-display mt-2 text-3xl font-semibold leading-[1.02] sm:text-5xl ${useBackdrop ? "text-white" : "text-[var(--t-ink)]"}`}
        >
          {movie.title}
        </h2>
        {details.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {details.map((detail) => (
              <span
                key={detail}
                className={`border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${useBackdrop ? "border-white/30 text-white/85" : "border-[var(--t-line)] text-[var(--t-muted)]"}`}
              >
                {detail}
              </span>
            ))}
          </div>
        ) : null}
        {movie.overview ? (
          <p className={`mt-4 line-clamp-4 max-w-2xl text-sm leading-6 ${useBackdrop ? "text-white/85" : "text-[var(--t-muted)]"}`}>
            {movie.overview}
          </p>
        ) : null}
        <Link
          href={`/movies/${movie.id}`}
          onClick={() => onSelect?.(movie.id)}
          className={`mt-6 inline-flex min-h-11 w-fit items-center justify-center border px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--t-accent)] motion-reduce:transition-none ${useBackdrop
            ? "border-[var(--t-accent)] bg-[var(--t-accent)] text-[var(--t-accent-ink)] hover:brightness-110"
            : "border-[var(--t-accent)] bg-[var(--t-accent)] text-[var(--t-accent-ink)] hover:opacity-85"}`}
        >
          View showtimes
        </Link>
      </div>
    </section>
  );
}

export function DashboardMovieShelf({
  movies,
  variant = "strip",
}: {
  movies: Array<{ id: number; title: string; poster_url: string }>;
  variant?: "strip" | "cards" | "editorial" | "frame" | "wide";
}) {
  const available = movies.filter((movie) => movie.poster_url).slice(0, 5);
  if (available.length === 0) return null;

  return (
    <section className={`border border-[var(--t-line)] bg-[var(--t-surface)] p-4 sm:p-5 ${variant === "cards" ? "rounded-3xl" : variant === "editorial" ? "border-x-0 px-0" : variant === "frame" ? "rounded-3xl" : "rounded-xl"}`}>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--t-accent)]">Your catalogue</p>
          <h2 className="font-display mt-1 text-lg font-semibold">Films on screen</h2>
        </div>
        <Link href="/dashboard/movies" className="text-xs font-medium text-[var(--t-accent)] hover:underline">Manage films</Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {available.map((movie) => (
          <Link key={movie.id} href={`/dashboard/movies/${movie.id}`} className="group min-w-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--t-accent)]">
            <div className="relative aspect-[3/4] overflow-hidden bg-[var(--t-bg-2)]">
              <Image src={movie.poster_url} alt={movie.title} fill sizes="(max-width: 640px) 45vw, 18vw" unoptimized className="object-cover transition duration-300 group-hover:scale-[1.03] motion-reduce:transition-none" />
            </div>
            <p className="mt-2 truncate text-xs font-medium group-hover:text-[var(--t-accent)]">{movie.title}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function TemplateRevenueChart({
  data,
  variant = "area",
  radius = 0,
  height = 240,
}: {
  data: Array<{ date: string; revenue: number }>;
  variant?: "area" | "bar";
  radius?: number;
  height?: number;
}) {
  if (data.length === 0) {
    return (
      <div
        className="flex items-center justify-center border border-dashed border-[var(--t-line)] text-sm text-[var(--t-muted)]"
        style={{ height }}
      >
        No dated revenue points yet.
      </div>
    );
  }

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        {variant === "bar" ? (
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="var(--t-line-soft)" vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--t-muted)", fontSize: 11 }}
            />
            <YAxis
              width={48}
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--t-muted)", fontSize: 11 }}
              tickFormatter={(v: number) => (v >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`)}
            />
            <Tooltip
              formatter={(v) => [formatDashboardCurrency(Number(v)), "Revenue"]}
              contentStyle={{
                backgroundColor: "var(--t-surface)",
                borderColor: "var(--t-line)",
                borderRadius: radius,
                color: "var(--t-ink)",
              }}
            />
            <Bar dataKey="revenue" fill="var(--t-accent)" radius={[radius, radius, 0, 0]} />
          </BarChart>
        ) : (
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="tplRevFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--t-accent)" stopOpacity={0.28} />
                <stop offset="100%" stopColor="var(--t-accent)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--t-line-soft)" strokeDasharray="3 4" vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--t-muted)", fontSize: 11 }}
            />
            <YAxis
              width={48}
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--t-muted)", fontSize: 11 }}
              tickFormatter={(v: number) => (v >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`)}
            />
            <Tooltip
              formatter={(v) => [formatDashboardCurrency(Number(v)), "Revenue"]}
              contentStyle={{
                backgroundColor: "var(--t-surface)",
                borderColor: "var(--t-line)",
                borderRadius: radius,
                color: "var(--t-ink)",
              }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="var(--t-accent)"
              strokeWidth={2}
              fill="url(#tplRevFill)"
              activeDot={{ r: 4, fill: "var(--t-accent)" }}
            />
          </AreaChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
