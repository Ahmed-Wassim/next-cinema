"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CircleDollarSign,
  Clapperboard,
  Clock3,
  Film,
  TicketCheck,
} from "lucide-react";

import { useAuthStore } from "@/stores/auth-store";
import { extractPaginated } from "@/lib/extract-paginated";
import {
  fetchConversion,
  fetchTrends,
  type AnalyticsConversion,
  type AnalyticsTrend,
} from "@/lib/analytics-api";
import { getMovies } from "@/services/movieService";
import { getPayments } from "@/services/paymentService";
import { getShowtimes } from "@/services/showtimeService";
import type { Movie } from "@/types/movie";
import type { Payment } from "@/types/payment";
import type { Showtime } from "@/types/showtime";

type SectionResult<T> = {
  value: T | null;
  error: string | null;
};

type PaginatedSection<T> = {
  rows: T[];
  total: number;
};

type DashboardData = {
  movies: SectionResult<PaginatedSection<Movie>>;
  showtimes: SectionResult<PaginatedSection<Showtime>>;
  payments: SectionResult<Payment[]>;
  trends: SectionResult<AnalyticsTrend[]>;
  conversion: SectionResult<AnalyticsConversion>;
};

async function loadSection<T>(
  request: (() => Promise<T>) | null,
  label: string,
): Promise<SectionResult<T>> {
  if (!request) return { value: null, error: null };

  try {
    return { value: await request(), error: null };
  } catch (error) {
    const reason =
      error instanceof Error ? error.message : "An unexpected error occurred.";
    return { value: null, error: `${label}: ${reason}` };
  }
}

function readMetric(value?: number | string | null) {
  if (value === undefined || value === null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatPaymentAmount(payment: Payment) {
  const amount = readMetric(payment.amount);
  if (amount === null) return "Amount unavailable";
  return `${amount.toFixed(2)} ${payment.currency}`;
}

function formatShowtimeDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Time to be confirmed";
  return new Intl.DateTimeFormat("en", {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default function DashboardOverviewPage() {
  const abilities = useAuthStore((state) => state.abilities);
  const canViewMovies = abilities.includes("movie-view");
  const canViewShowtimes = abilities.includes("showtime-view");
  const canViewPayments = abilities.includes("payment-view");
  const canViewAnalytics = abilities.includes("analytics-view");
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isCurrent = true;

    async function loadDashboard() {
      setIsLoading(true);

      const [movies, showtimes, payments, trends, conversion] =
        await Promise.all([
          loadSection(
            canViewMovies
              ? async () => {
                  const response = await getMovies({ page: 1, per_page: 100 });
                  const result = extractPaginated<Movie>(response);
                  return {
                    rows: result.data,
                    total: result.meta.total ?? result.data.length,
                  };
                }
              : null,
            "Film catalog",
          ),
          loadSection(
            canViewShowtimes
              ? async () => {
                  const response = await getShowtimes({
                    page: 1,
                    per_page: 100,
                  });
                  const result = extractPaginated<Showtime>(response);
                  return {
                    rows: result.data,
                    total: result.meta.total ?? result.data.length,
                  };
                }
              : null,
            "Showtime schedule",
          ),
          loadSection(
            canViewPayments
              ? async () => {
                  const response = await getPayments({
                    page: 1,
                    per_page: 5,
                  });
                  return extractPaginated<Payment>(response).data;
                }
              : null,
            "Recent payments",
          ),
          loadSection(
            canViewAnalytics ? fetchTrends : null,
            "Revenue trends",
          ),
          loadSection(
            canViewAnalytics ? fetchConversion : null,
            "Booking metrics",
          ),
        ]);

      if (isCurrent) {
        setData({ movies, showtimes, payments, trends, conversion });
        setIsLoading(false);
      }
    }

    void loadDashboard();
    return () => {
      isCurrent = false;
    };
  }, [canViewAnalytics, canViewMovies, canViewPayments, canViewShowtimes]);

  const chartData = useMemo(() => {
    const revenueByDate = new Map<string, number>();

    for (const trend of data?.trends.value ?? []) {
      const date = trend._id?.date;
      const revenue = readMetric(trend.total_revenue);
      if (!date || revenue === null) continue;
      revenueByDate.set(date, (revenueByDate.get(date) ?? 0) + revenue);
    }

    return [...revenueByDate.entries()]
      .sort(([first], [second]) => Date.parse(first) - Date.parse(second))
      .map(([date, revenue]) => ({
        date: new Intl.DateTimeFormat("en", {
          month: "short",
          day: "numeric",
        }).format(new Date(date)),
        revenue,
      }));
  }, [data?.trends.value]);

  const upcomingShowtimes = useMemo(() => {
    return (data?.showtimes.value?.rows ?? [])
      .filter((showtime) => Number.isFinite(Date.parse(showtime.start_time)))
      .sort(
        (first, second) =>
          Date.parse(first.start_time) - Date.parse(second.start_time),
      )
      .slice(0, 4);
  }, [data?.showtimes.value]);

  const movieTitles = useMemo(
    () =>
      new Map(
        (data?.movies.value?.rows ?? []).map((movie) => [
          movie.id,
          movie.title,
        ]),
      ),
    [data?.movies.value],
  );

  const totalRevenue = (data?.trends.value ?? []).reduce(
    (total, trend) => total + (readMetric(trend.total_revenue) ?? 0),
    0,
  );
  const errors = [
    data?.movies.error,
    data?.showtimes.error,
    data?.payments.error,
    data?.trends.error,
    data?.conversion.error,
  ].filter((message): message is string => Boolean(message));

  function metricValue<T>(
    allowed: boolean,
    result: SectionResult<T> | undefined,
    format: (value: T) => string,
  ) {
    if (!allowed) return "No access";
    if (isLoading || !result) return "Loading";
    if (result.error) return "Unavailable";
    if (result.value === null) return "No data";
    return format(result.value);
  }

  return (
    <div className="space-y-7">
      <section className="flex flex-col gap-5 border-b border-[var(--border)] pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-[var(--text-muted)]">
            Lumière · Cinema operations
          </p>
          <h1 className="font-display mt-2 text-3xl tracking-tight text-[var(--text-primary)] sm:text-4xl">
            The house, in focus.
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            A clear view of films, screenings, and the day&apos;s business.
          </p>
        </div>
        {canViewShowtimes ? (
          <Link
            href="/dashboard/showtimes"
            className="inline-flex min-h-11 items-center justify-center gap-3 bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            Schedule a show
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : null}
      </section>

      {errors.length > 0 ? (
        <section
          role="alert"
          className="border border-[var(--danger)]/35 bg-[var(--danger)]/10 px-5 py-4"
        >
          <p className="text-sm font-medium text-[var(--text-primary)]">
            Some dashboard information could not be loaded.
          </p>
          <ul className="mt-2 space-y-1 text-xs text-[var(--text-secondary)]">
            {errors.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section
        aria-label="Cinema performance"
        className="grid border-y border-[var(--border)] sm:grid-cols-2 xl:grid-cols-4"
      >
        <article className="border-b border-[var(--border)] px-5 py-5 sm:border-r xl:border-b-0">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-[var(--text-secondary)]">
              Revenue tracked
            </p>
            <CircleDollarSign
              className="h-4 w-4 text-[var(--accent)]"
              aria-hidden="true"
            />
          </div>
          <p className="font-display mt-4 text-3xl text-[var(--text-primary)]">
            {canViewAnalytics && data?.trends.value
              ? formatCurrency(totalRevenue)
              : metricValue(canViewAnalytics, data?.trends, () => "—")}
          </p>
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            From available revenue trend data
          </p>
        </article>
        <article className="border-b border-[var(--border)] px-5 py-5 xl:border-b-0 xl:border-r">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-[var(--text-secondary)]">
              Bookings tracked
            </p>
            <TicketCheck
              className="h-4 w-4 text-[var(--accent)]"
              aria-hidden="true"
            />
          </div>
          <p className="font-display mt-4 text-3xl text-[var(--text-primary)]">
            {metricValue(canViewAnalytics, data?.conversion, (conversion) => {
              const total = readMetric(conversion.total_bookings);
              return total === null ? "—" : total.toLocaleString("en");
            })}
          </p>
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            {data?.conversion.value &&
            readMetric(data.conversion.value.conversion_rate) !== null
              ? `${readMetric(data.conversion.value.conversion_rate)?.toFixed(1)}% conversion`
              : "Based on analytics data"}
          </p>
        </article>
        <article className="border-b border-[var(--border)] px-5 py-5 sm:border-r sm:border-b-0 xl:border-r">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-[var(--text-secondary)]">
              Scheduled shows
            </p>
            <Clock3
              className="h-4 w-4 text-[var(--accent)]"
              aria-hidden="true"
            />
          </div>
          <p className="font-display mt-4 text-3xl text-[var(--text-primary)]">
            {metricValue(
              canViewShowtimes,
              data?.showtimes,
              (showtimes) => showtimes.total.toLocaleString("en"),
            )}
          </p>
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            In the cinema schedule
          </p>
        </article>
        <article className="px-5 py-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-[var(--text-secondary)]">
              Film catalog
            </p>
            <Clapperboard
              className="h-4 w-4 text-[var(--accent)]"
              aria-hidden="true"
            />
          </div>
          <p className="font-display mt-4 text-3xl text-[var(--text-primary)]">
            {metricValue(
              canViewMovies,
              data?.movies,
              (movies) => movies.total.toLocaleString("en"),
            )}
          </p>
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            Titles in your collection
          </p>
        </article>
      </section>

      <section className="grid gap-7 xl:grid-cols-[1.4fr_0.9fr]">
        <article className="min-w-0 border border-[var(--border)] bg-[var(--card)] p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl text-[var(--text-primary)]">
                Revenue through the week
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                A daily view from your analytics service
              </p>
            </div>
            <Link
              href="/dashboard/analytics"
              className="inline-flex items-center gap-2 text-xs font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]"
            >
              Open analytics
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-6 h-[260px] w-full">
            {isLoading ? (
              <div
                aria-label="Loading revenue chart"
                className="h-full animate-pulse bg-[var(--bg-tertiary)]/60"
              />
            ) : !canViewAnalytics ? (
              <div className="flex h-full items-center justify-center text-sm text-[var(--text-muted)]">
                You don&apos;t have access to revenue analytics.
              </div>
            ) : data?.trends.error ? (
              <div className="flex h-full items-center justify-center text-sm text-[var(--text-muted)]">
                Revenue trends could not be loaded.
              </div>
            ) : chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="dashboardRevenueFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="var(--accent)"
                        stopOpacity={0.25}
                      />
                      <stop
                        offset="100%"
                        stopColor="var(--accent)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke="var(--border)"
                    strokeDasharray="3 5"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "var(--text-muted)", fontSize: 12 }}
                  />
                  <YAxis
                    width={52}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                    tickFormatter={(value: number) =>
                      value >= 1000
                        ? `$${(value / 1000).toFixed(0)}k`
                        : `$${value}`
                    }
                  />
                  <Tooltip
                    formatter={(value) => [
                      formatCurrency(Number(value)),
                      "Revenue",
                    ]}
                    contentStyle={{
                      backgroundColor: "var(--bg-secondary)",
                      borderColor: "var(--border)",
                      borderRadius: 0,
                      color: "var(--text-primary)",
                    }}
                    labelStyle={{ color: "var(--text-secondary)" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="var(--accent)"
                    strokeWidth={2}
                    fill="url(#dashboardRevenueFill)"
                    activeDot={{ r: 4, fill: "var(--accent)" }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center border border-dashed border-[var(--border)] px-5 text-center text-sm text-[var(--text-muted)]">
                No dated revenue points are available yet.
              </div>
            )}
          </div>
        </article>

        <article className="border border-[var(--border)] bg-[var(--card)] p-5 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl text-[var(--text-primary)]">
                Showtime schedule
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Screenings listed for this cinema
              </p>
            </div>
            <CalendarDays
              className="mt-1 h-4 w-4 text-[var(--accent)]"
              aria-hidden="true"
            />
          </div>

          {!canViewShowtimes ? (
            <p className="mt-8 text-sm text-[var(--text-muted)]">
              You don&apos;t have access to the showtime schedule.
            </p>
          ) : isLoading ? (
            <div
              aria-label="Loading screenings"
              className="mt-6 h-48 animate-pulse bg-[var(--bg-tertiary)]/60"
            />
          ) : data?.showtimes.error ? (
            <p className="mt-8 text-sm text-[var(--text-muted)]">
              The screening schedule could not be loaded.
            </p>
          ) : upcomingShowtimes.length > 0 ? (
            <ul className="mt-5 divide-y divide-[var(--border)]">
              {upcomingShowtimes.map((showtime) => (
                <li
                  key={showtime.id}
                  className="flex items-center gap-3 py-4 first:pt-1 last:pb-1"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center border border-[var(--panel-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
                    <Film className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-[var(--text-primary)]">
                      {movieTitles.get(showtime.movie_id) ??
                        `Film ${showtime.movie_id}`}
                    </span>
                    <span className="mt-1 block text-xs text-[var(--text-muted)]">
                      {formatShowtimeDate(showtime.start_time)}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-[var(--text-secondary)]">
                    Hall {showtime.hall_id}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-8 border border-dashed border-[var(--border)] px-4 py-6 text-sm text-[var(--text-muted)]">
              No upcoming screenings are listed.
            </p>
          )}

          {canViewShowtimes ? (
            <Link
              href="/dashboard/showtimes"
              className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]"
            >
              View full schedule
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : null}
        </article>
      </section>

      <section className="grid gap-7 xl:grid-cols-[1.4fr_0.9fr]">
        <article className="border border-[var(--border)] bg-[var(--card)] p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl text-[var(--text-primary)]">
                Recent payments
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Latest orders across your cinema
              </p>
            </div>
            {canViewPayments ? (
              <Link
                href="/dashboard/payments"
                className="inline-flex items-center gap-2 text-xs font-medium text-[var(--accent)] hover:text-[var(--accent-hover)]"
              >
                All payments
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ) : null}
          </div>

          {!canViewPayments ? (
            <p className="mt-8 text-sm text-[var(--text-muted)]">
              You don&apos;t have access to payment details.
            </p>
          ) : isLoading ? (
            <div
              aria-label="Loading payments"
              className="mt-6 h-36 animate-pulse bg-[var(--bg-tertiary)]/60"
            />
          ) : data?.payments.error ? (
            <p className="mt-8 text-sm text-[var(--text-muted)]">
              Recent payments could not be loaded.
            </p>
          ) : data?.payments.value?.length ? (
            <ul className="mt-5 divide-y divide-[var(--border)]">
              {data.payments.value.map((payment) => {
                const customer =
                  payment.booking?.customer?.name ??
                  payment.booking?.user?.name ??
                  "Guest";
                const movie =
                  payment.booking?.showtime?.movie?.title ??
                  "Film not listed";

                return (
                  <li
                    key={payment.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-1 last:pb-1"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-[var(--text-primary)]">
                        {customer}
                      </span>
                      <span className="mt-1 block truncate text-xs text-[var(--text-muted)]">
                        {movie} · #{payment.booking_id}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-3">
                      <span className="text-sm text-[var(--text-primary)]">
                        {formatPaymentAmount(payment)}
                      </span>
                      <span
                        className="border border-[var(--border)] px-2 py-1 text-[10px] text-[var(--text-secondary)]"
                        data-status={payment.status}
                      >
                        {payment.status}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-8 border border-dashed border-[var(--border)] px-4 py-6 text-sm text-[var(--text-muted)]">
              No recent payments are available.
            </p>
          )}
        </article>

        <article className="border border-[var(--border)] bg-[var(--bg-secondary)] p-5 sm:p-7">
          <p className="text-xs text-[var(--text-muted)]">Quick access</p>
          <h2 className="font-display mt-2 text-2xl text-[var(--text-primary)]">
            Keep the house in order.
          </h2>
          <div className="mt-6 divide-y divide-[var(--border)] border-y border-[var(--border)]">
            {canViewMovies ? (
              <Link
                href="/dashboard/movies"
                className="group flex items-center justify-between gap-3 py-4 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
              >
                Manage films
                <ArrowUpRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            ) : null}
            {canViewShowtimes ? (
              <Link
                href="/dashboard/showtimes"
                className="group flex items-center justify-between gap-3 py-4 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
              >
                Edit showtimes
                <ArrowUpRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            ) : null}
            {canViewPayments ? (
              <Link
                href="/dashboard/payments"
                className="group flex items-center justify-between gap-3 py-4 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
              >
                Review payments
                <ArrowUpRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            ) : null}
            {canViewAnalytics ? (
              <Link
                href="/dashboard/analytics"
                className="group flex items-center justify-between gap-3 py-4 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
              >
                Explore analytics
                <ArrowUpRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            ) : null}
          </div>
        </article>
      </section>
    </div>
  );
}
