"use client";

import type { TemplateBundle } from "@/components/templates/types";
import { StorefrontLayoutV3 } from "@/components/templates/shared/storefront-layouts";
import { HomeViewV6 } from "@/components/templates/shared/home-views";
import { MovieBookingViewV2 } from "@/components/templates/shared/movie-booking-views";
import { AuthLayoutV1 } from "@/components/templates/shared/auth-layouts";
import { DashboardShellV5 } from "@/components/templates/shared/dashboard-shells";
import { DashboardOverviewViewV1 } from "@/components/templates/shared/dashboard-overviews";

export const bundle: TemplateBundle = {
  slug: "bergfilm",
  StorefrontLayout: StorefrontLayoutV3,
  HomeView: HomeViewV6,
  MovieBookingView: MovieBookingViewV2,
  AuthLayout: AuthLayoutV1,
  DashboardShell: DashboardShellV5,
  DashboardOverviewView: DashboardOverviewViewV1,
};
