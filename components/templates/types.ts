import type { ReactNode } from "react";
import type { GroupedShowtimes, HomeMovie } from "@/types/home";
import type { TemplateSlug } from "@/types/theme";

export interface TemplateMovieBookingViewProps {
  movie: HomeMovie & { runtime?: number | null };
  showtimes: GroupedShowtimes;
}

export interface TemplateBundle {
  slug: TemplateSlug;
  StorefrontLayout: React.ComponentType<{ children: ReactNode }>;
  HomeView: React.ComponentType;
  MovieBookingView: React.ComponentType<TemplateMovieBookingViewProps>;
  AuthLayout: React.ComponentType<{ children: ReactNode }>;
  DashboardShell: React.ComponentType<{ children: ReactNode }>;
  DashboardOverviewView: React.ComponentType;
}
