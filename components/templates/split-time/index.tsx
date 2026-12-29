"use client";

import type { TemplateBundle } from "@/components/templates/types";
import { StorefrontLayoutV6 } from "@/components/templates/shared/storefront-layouts";
import { HomeViewV1 } from "@/components/templates/shared/home-views";
import { MovieBookingViewV1 } from "@/components/templates/shared/movie-booking-views";
import { AuthLayoutV1 } from "@/components/templates/shared/auth-layouts";
import { DashboardShellV7 } from "@/components/templates/shared/dashboard-shells";
import { DashboardOverviewViewV4 } from "@/components/templates/shared/dashboard-overviews";

export const bundle: TemplateBundle = {
  slug: "split-time",
  StorefrontLayout: StorefrontLayoutV6,
  HomeView: HomeViewV1,
  MovieBookingView: MovieBookingViewV1,
  AuthLayout: AuthLayoutV1,
  DashboardShell: DashboardShellV7,
  DashboardOverviewView: DashboardOverviewViewV4,
};
