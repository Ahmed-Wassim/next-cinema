"use client";

import type { TemplateBundle } from "@/components/templates/types";
import { StorefrontLayoutV1 } from "@/components/templates/shared/storefront-layouts";
import { HomeViewV7 } from "@/components/templates/shared/home-views";
import { MovieBookingViewV2 } from "@/components/templates/shared/movie-booking-views";
import { AuthLayoutV1 } from "@/components/templates/shared/auth-layouts";
import { DashboardShellV1 } from "@/components/templates/shared/dashboard-shells";
import { DashboardOverviewViewV2 } from "@/components/templates/shared/dashboard-overviews";

export const bundle: TemplateBundle = {
  slug: "proscenium",
  StorefrontLayout: StorefrontLayoutV1,
  HomeView: HomeViewV7,
  MovieBookingView: MovieBookingViewV2,
  AuthLayout: AuthLayoutV1,
  DashboardShell: DashboardShellV1,
  DashboardOverviewView: DashboardOverviewViewV2,
};
