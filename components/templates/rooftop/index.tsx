"use client";

import type { TemplateBundle } from "@/components/templates/types";
import { StorefrontLayoutV2 } from "@/components/templates/shared/storefront-layouts";
import { HomeViewV4 } from "@/components/templates/shared/home-views";
import { MovieBookingViewV2 } from "@/components/templates/shared/movie-booking-views";
import { AuthLayoutV1 } from "@/components/templates/shared/auth-layouts";
import { DashboardShellV2 } from "@/components/templates/shared/dashboard-shells";
import { DashboardOverviewViewV3 } from "@/components/templates/shared/dashboard-overviews";

export const bundle: TemplateBundle = {
  slug: "rooftop",
  StorefrontLayout: StorefrontLayoutV2,
  HomeView: HomeViewV4,
  MovieBookingView: MovieBookingViewV2,
  AuthLayout: AuthLayoutV1,
  DashboardShell: DashboardShellV2,
  DashboardOverviewView: DashboardOverviewViewV3,
};
