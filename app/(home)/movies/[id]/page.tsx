import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getMovieDetails } from "@/services/homeService";
import { MovieBookingViewHost } from "@/components/templates/template-hosts";
import { getServerTenantTheme } from "@/lib/theme-server";
import { isLocalHostname } from "@/lib/tenant";

interface Props {
  params: Promise<{ id: string }>;
}

async function resolveServerApiBase() {
  if (process.env.NEXT_PUBLIC_TENANT_URL) {
    return process.env.NEXT_PUBLIC_TENANT_URL;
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
    return undefined;
  }

  const proto = (headerStore.get("x-forwarded-proto") ?? "https")
    .split(",")[0]
    .trim();

  return `${proto}://${host}/api`;
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const theme = await getServerTenantTheme();
  try {
    const res = await getMovieDetails(id, await resolveServerApiBase());
    return { title: `${res.data.data.title} · ${theme.cinema_name}` };
  } catch {
    return { title: `Film · ${theme.cinema_name}` };
  }
}

export default async function MovieDetailPage({ params }: Props) {
  const { id } = await params;
  let movie;
  let showtimes;

  try {
    const res = await getMovieDetails(id, await resolveServerApiBase());
    movie = res.data.data;
    showtimes = res.data.showtimes;
  } catch {
    notFound();
  }

  return <MovieBookingViewHost movie={movie} showtimes={showtimes ?? {}} />;
}
