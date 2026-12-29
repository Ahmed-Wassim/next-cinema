"use client";

import type { TemplateBundle } from "@/components/templates/types";
import { StorefrontLayoutV1 } from "@/components/templates/shared/storefront-layouts";
import { HomeViewV5 } from "@/components/templates/shared/home-views";
import { MovieBookingViewV2 } from "@/components/templates/shared/movie-booking-views";
import { AuthLayoutV2 } from "@/components/templates/shared/auth-layouts";
import { DashboardShellV3 } from "@/components/templates/shared/dashboard-shells";
import { DashboardOverviewViewV1 } from "@/components/templates/shared/dashboard-overviews";

export const bundle: TemplateBundle = {
  slug: "toonhouse",
  StorefrontLayout: StorefrontLayoutV1,
  HomeView: HomeViewV5,
  MovieBookingView: MovieBookingViewV2,
  AuthLayout: AuthLayoutV2,
  DashboardShell: DashboardShellV3,
  DashboardOverviewView: DashboardOverviewViewV1,
};
