"use client";

import type { TemplateBundle } from "@/components/templates/types";
import { StorefrontLayoutV6 } from "@/components/templates/shared/storefront-layouts";
import { HomeViewV3 } from "@/components/templates/shared/home-views";
import { MovieBookingViewV2 } from "@/components/templates/shared/movie-booking-views";
import { AuthLayoutV2 } from "@/components/templates/shared/auth-layouts";
import { DashboardShellV7 } from "@/components/templates/shared/dashboard-shells";
import { DashboardOverviewViewV4 } from "@/components/templates/shared/dashboard-overviews";

export const bundle: TemplateBundle = {
  slug: "subtitles",
  StorefrontLayout: StorefrontLayoutV6,
  HomeView: HomeViewV3,
  MovieBookingView: MovieBookingViewV2,
  AuthLayout: AuthLayoutV2,
  DashboardShell: DashboardShellV7,
  DashboardOverviewView: DashboardOverviewViewV4,
};
