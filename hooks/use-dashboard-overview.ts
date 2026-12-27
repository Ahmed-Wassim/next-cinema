"use client";

import { useEffect, useMemo, useState } from "react";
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
import { useRegistrationPreview } from "@/components/registration-preview-provider";
import { registrationPreviewDashboard } from "@/lib/registration-preview-data";

export type SectionResult<T> = {
  value: T | null;
  error: string | null;
};

export type PaginatedSection<T> = {
  rows: T[];
  total: number;
};

export type DashboardOverviewData = {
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

export function readMetric(value?: number | string | null): number | null {
  if (value === undefined || value === null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function formatDashboardCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPaymentAmount(payment: Payment) {
  const amount = readMetric(payment.amount);
  if (amount === null) return "—";
  return `${amount.toFixed(2)} ${payment.currency}`;
}

export function formatShowtimeDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "TBD";
  return new Intl.DateTimeFormat("en", {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function useDashboardOverview() {
  const isPreview = useRegistrationPreview();
  const abilities = useAuthStore((state) => state.abilities);
  const canViewMovies = isPreview || abilities.includes("movie-view");
  const canViewShowtimes = isPreview || abilities.includes("showtime-view");
  const canViewPayments = isPreview || abilities.includes("payment-view");
  const canViewAnalytics = isPreview || abilities.includes("analytics-view");

  const [data, setData] = useState<DashboardOverviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isCurrent = true;

    async function load() {
      setIsLoading(true);
      if (isPreview) {
        setData(registrationPreviewDashboard);
        setIsLoading(false);
        return;
      }

      const [movies, showtimes, payments, trends, conversion] =
        await Promise.all([
          loadSection(
            canViewMovies
              ? async () => {
                  const res = await getMovies({ page: 1, per_page: 100 });
                  const result = extractPaginated<Movie>(res);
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
                  const res = await getShowtimes({ page: 1, per_page: 100 });
                  const result = extractPaginated<Showtime>(res);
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
                  const res = await getPayments({ page: 1, per_page: 5 });
                  return extractPaginated<Payment>(res).data;
                }
              : null,
            "Recent payments",
          ),
          loadSection(canViewAnalytics ? fetchTrends : null, "Revenue trends"),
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

    void load();
    return () => {
      isCurrent = false;
    };
  }, [isPreview, canViewAnalytics, canViewMovies, canViewPayments, canViewShowtimes]);

  const chartData = useMemo(() => {
    const revenueByDate = new Map<string, number>();
    for (const trend of data?.trends.value ?? []) {
      const date = trend._id?.date;
      const revenue = readMetric(trend.total_revenue);
      if (!date || revenue === null) continue;
      revenueByDate.set(date, (revenueByDate.get(date) ?? 0) + revenue);
    }

    return [...revenueByDate.entries()]
      .sort(([a], [b]) => Date.parse(a) - Date.parse(b))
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
      .filter((s) => Number.isFinite(Date.parse(s.start_time)))
      .sort((a, b) => Date.parse(a.start_time) - Date.parse(b.start_time))
      .slice(0, 5);
  }, [data?.showtimes.value]);

  const movieTitles = useMemo(
    () =>
      new Map(
        (data?.movies.value?.rows ?? []).map((m) => [m.id, m.title] as const),
      ),
    [data?.movies.value],
  );

  const totalRevenue = (data?.trends.value ?? []).reduce(
    (sum, t) => sum + (readMetric(t.total_revenue) ?? 0),
    0,
  );

  const conversionRate = readMetric(data?.conversion.value?.conversion_rate);
  const totalBookings = readMetric(data?.conversion.value?.total_bookings);

  const errors = [
    data?.movies.error,
    data?.showtimes.error,
    data?.payments.error,
    data?.trends.error,
    data?.conversion.error,
  ].filter((m): m is string => Boolean(m));

  function metricDisplay<T>(
    allowed: boolean,
    result: SectionResult<T> | undefined,
    format: (v: T) => string,
  ): string {
    if (!allowed) return "No access";
    if (isLoading || !result) return "…";
    if (result.error) return "—";
    if (result.value === null) return "0";
    return format(result.value);
  }

  return {
    data,
    isLoading,
    errors,
    chartData,
    upcomingShowtimes,
    movieTitles,
    totalRevenue,
    conversionRate,
    totalBookings,
    canViewMovies,
    canViewShowtimes,
    canViewPayments,
    canViewAnalytics,
    metricDisplay,
  };
}
