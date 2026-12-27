"use client";

import { RegistrationPreviewProvider } from "@/components/registration-preview-provider";
import { DashboardOverviewHost, DashboardShellHost, HomeViewHost, StorefrontLayoutHost } from "@/components/templates/template-hosts";

export function RegistrationPreview({ view }: { view: "storefront" | "dashboard" }) {
  return (
    <RegistrationPreviewProvider>
      {view === "dashboard" ? (
        <DashboardShellHost>
          <DashboardOverviewHost />
        </DashboardShellHost>
      ) : (
        <StorefrontLayoutHost>
          <HomeViewHost />
        </StorefrontLayoutHost>
      )}
    </RegistrationPreviewProvider>
  );
}
