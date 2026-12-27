import { headers } from "next/headers";
import { isLocalHostname } from "@/lib/tenant";
import { parseRegistrationPreviewTheme } from "@/lib/registration-preview-theme";
import type { TenantTheme } from "@/types/theme";

async function resolveThemeEndpoint(): Promise<string> {
  if (process.env.NEXT_PUBLIC_TENANT_URL) {
    return `${process.env.NEXT_PUBLIC_TENANT_URL.replace(/\/+$/, "")}/theme`;
  }

  const headerStore = await headers();
  const host = (
    headerStore.get("x-forwarded-host") ??
    headerStore.get("host") ??
    ""
  )
    .split(",")[0]
    .trim();

  if (!host || isLocalHostname(host)) {
    return "http://foo.cinema.test/api/theme";
  }

  const proto = (headerStore.get("x-forwarded-proto") ?? "https")
    .split(",")[0]
    .trim();

  return `${proto}://${host}/api/theme`;
}

export async function getServerTenantTheme(): Promise<TenantTheme> {
  const requestHeaders = await headers();
  const previewTheme = parseRegistrationPreviewTheme(
    requestHeaders.get("x-registration-preview-theme"),
  );
  if (previewTheme) return previewTheme;

  const endpoint = await resolveThemeEndpoint();
  const response = await fetch(endpoint, {
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Failed to load tenant theme (${response.status}).`);
  }

  const json = (await response.json()) as { data: TenantTheme };
  return json.data;
}
