"use client";

import type { TemplateBundle } from "@/components/templates/types";
import { StorefrontLayoutV2 } from "@/components/templates/shared/storefront-layouts";
import { HomeViewV7 } from "@/components/templates/shared/home-views";
import { MovieBookingViewV2 } from "@/components/templates/shared/movie-booking-views";
import { AuthLayoutV2 } from "@/components/templates/shared/auth-layouts";
import { DashboardShellV2 } from "@/components/templates/shared/dashboard-shells";
import { DashboardOverviewViewV3 } from "@/components/templates/shared/dashboard-overviews";

export const bundle: TemplateBundle = {
  slug: "cinema-misr",
  StorefrontLayout: StorefrontLayoutV2,
  HomeView: HomeViewV7,
  MovieBookingView: MovieBookingViewV2,
  AuthLayout: AuthLayoutV2,
  DashboardShell: DashboardShellV2,
  DashboardOverviewView: DashboardOverviewViewV3,
};
