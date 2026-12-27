import type { Metadata } from "next";
import { RegistrationPreview } from "@/components/registration-preview";
import { parseRegistrationPreviewTheme } from "@/lib/registration-preview-theme";

export const metadata: Metadata = {
  title: "Cinema template preview",
  robots: { index: false, follow: false },
};

export default async function RegistrationPreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ theme?: string; view?: string }>;
}) {
  const params = await searchParams;
  const theme = parseRegistrationPreviewTheme(params.theme ?? null);
  if (!theme) {
    return <main className="p-8 text-center">This template preview is unavailable. Return to registration and try again.</main>;
  }

  const view = params.view === "dashboard" ? "dashboard" : "storefront";
  return <RegistrationPreview view={view} />;
}
