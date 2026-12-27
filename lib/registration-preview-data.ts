import type { HomeMovie } from "@/types/home";
import type { DashboardOverviewData } from "@/hooks/use-dashboard-overview";

export const registrationPreviewMovies: HomeMovie[] = [
  {
    id: 101,
    title: "The Last Light",
    runtime: 118,
    overview: "A quiet journey through a city on the edge of change.",
    release_date: "2026-11-14",
    language: "EN",
    genres: ["Drama"],
    rating: 8.4,
  },
  {
    id: 102,
    title: "Velvet Skies",
    runtime: 104,
    overview: "Two strangers find their way home beneath a changing sky.",
    release_date: "2026-10-02",
    language: "EN",
    genres: ["Romance"],
    rating: 7.9,
  },
  {
    id: 103,
    title: "Signal North",
    runtime: 132,
    overview: "A remote signal leads a small crew into the unknown.",
    release_date: "2026-09-18",
    language: "EN",
    genres: ["Adventure"],
    rating: 8.1,
  },
];

const dashboardMovies = registrationPreviewMovies.map((movie) => ({
  id: movie.id,
  title: movie.title,
  poster_url: "",
  status: "active" as const,
}));
const sampleShowtime = (hours: number) => new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
const sampleTrendDays = [4120, 5380, 4810, 6240, 7100, 8920, 6280].map((revenue, index) => {
  const date = new Date();
  date.setDate(date.getDate() - (6 - index));
  return {
    _id: { date: date.toISOString().slice(0, 10) },
    total_revenue: revenue,
    total_bookings: [38, 46, 43, 51, 62, 74, 54][index],
  };
});

export const registrationPreviewDashboard: DashboardOverviewData = {
  movies: { value: { rows: dashboardMovies, total: 12 }, error: null },
  showtimes: {
    value: {
      rows: [
        { id: 1, movie_id: 101, hall_id: 1, start_time: sampleShowtime(24), price_tier_id: 1 },
        { id: 2, movie_id: 102, hall_id: 2, start_time: sampleShowtime(26), price_tier_id: 1 },
        { id: 3, movie_id: 103, hall_id: 1, start_time: sampleShowtime(28), price_tier_id: 1 },
      ],
      total: 26,
    },
    error: null,
  },
  payments: {
    value: [
      { id: 1, booking_id: 1001, amount: 420, currency: "EGP", status: "paid", created_at: "2026-12-27T14:20:00Z", updated_at: "2026-12-27T14:20:00Z" },
      { id: 2, booking_id: 1002, amount: 280, currency: "EGP", status: "paid", created_at: "2026-12-27T13:45:00Z", updated_at: "2026-12-27T13:45:00Z" },
    ],
    error: null,
  },
  trends: {
    value: sampleTrendDays,
    error: null,
  },
  conversion: { value: { conversion_rate: 78, total_bookings: 1284 }, error: null },
};
