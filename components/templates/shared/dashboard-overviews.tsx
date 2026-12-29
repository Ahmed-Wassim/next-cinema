"use client";

import Link from "next/link";
import { useTenantTheme } from "@/components/tenant-theme-provider";
import { formatDashboardCurrency, formatPaymentAmount, formatShowtimeDate, useDashboardOverview } from "@/hooks/use-dashboard-overview";
import { DashboardMovieShelf, TemplateRevenueChart } from "@/components/templates/shared/template-helpers";
import { TEMPLATE_CONFIG } from "@/components/templates/shared/template-config";

export function DashboardOverviewViewV1() {
  const s = TEMPLATE_CONFIG[useTenantTheme().template.slug]!.overview ?? {};
  const { cinema_name } = useTenantTheme();
  const ov = useDashboardOverview();
  const metrics = [
    { label: "Revenue", value: ov.canViewAnalytics && ov.data?.trends.value ? formatDashboardCurrency(ov.totalRevenue) : ov.metricDisplay(ov.canViewAnalytics, ov.data?.trends, () => "—") },
    { label: "Bookings", value: ov.totalBookings !== null ? ov.totalBookings.toLocaleString() : ov.metricDisplay(ov.canViewAnalytics, ov.data?.conversion, () => "—") },
    { label: "Showtimes", value: ov.metricDisplay(ov.canViewShowtimes, ov.data?.showtimes, (s) => s.total.toLocaleString()) },
    { label: "Films", value: ov.metricDisplay(ov.canViewMovies, ov.data?.movies, (m) => m.total.toLocaleString()) },
  ];

  return (
    <div className="space-y-6">
      <DashboardMovieShelf movies={ov.canViewMovies ? ov.data?.movies.value?.rows ?? [] : []} variant={((s[7] as "strip" | "cards" | "editorial" | "frame" | "wide" | undefined) ?? "editorial")} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--t-accent)]">{((s[10] as string | undefined) ?? "Archive desk · Vault 3")}</p>
          <h1 className="font-display mt-1 text-3xl font-semibold leading-tight">{((s[12] as string | undefined) ?? "Accessions Report")}</h1>
          <p className="mt-1 text-sm text-[var(--t-muted)]">{cinema_name} — the week at a glance.</p>
        </div>
        {ov.canViewShowtimes ? (
          <Link href="/dashboard/showtimes" className="rounded-[var(--t-radius-btn)] border-[length:var(--t-border-w)] border-[var(--t-accent)] bg-[var(--t-accent)] px-4 py-2 text-xs font-semibold text-[var(--t-accent-ink)]">New showtime</Link>
        ) : null}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.label} className={((s[19] as string | undefined) ?? "border-l-2 border-[var(--t-accent)] rounded-[var(--t-radius)] border-y border-r border-[var(--t-line)] bg-[var(--t-surface)] p-5")}>
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--t-muted)]">{m.label}</div>
            <div className="font-display mt-2 text-3xl font-semibold text-[var(--t-ink)]">{m.value}</div>
            <div className="mt-1 text-[10px] uppercase tracking-[0.12em] text-[var(--t-accent)]">{((s[23] as string | undefined) ?? "7 DAYS")}</div>
          </div>
        ))}
      </div>
      <div className={((s[24] as string | undefined) ?? "grid gap-4 lg:grid-cols-[1.4fr_1fr]")}>
      <div className={((s[25] as string | undefined) ?? "rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-5")}>
        <h2 className="font-display mb-4 text-lg font-semibold">Weekly revenue</h2>
        <TemplateRevenueChart data={ov.chartData} variant="bar" radius={((s[29] as number | undefined) ?? 4)} />
      </div>
      <div className="rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
        <h2 className="font-display mb-3 text-lg font-semibold">Upcoming shows</h2>
        <div className="divide-y divide-[var(--t-line-soft)]">
          {ov.upcomingShowtimes.length ? (
            ov.upcomingShowtimes.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                <span className="text-[var(--t-ink)]">{ov.movieTitles.get(s.movie_id) ?? "Film #" + s.movie_id}</span>
                <span className="text-[var(--t-accent)]">{formatShowtimeDate(s.start_time)}</span>
              </div>
            ))
          ) : (
            <p className="py-5 text-center text-xs text-[var(--t-muted)]">No upcoming showtimes.</p>
          )}
        </div>
      </div>
      </div>
      <div className="rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[var(--t-line)] px-5 py-4">
          <h2 className="font-display text-lg font-semibold">Recent payments</h2>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--t-muted)]">Box office</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-xs">
            <thead className="bg-[var(--t-bg-2)] text-[10px] uppercase tracking-[0.14em] text-[var(--t-muted)]">
              <tr>
                <th className="px-5 py-2.5">Booking</th>
                <th className="px-5 py-2.5">Customer</th>
                <th className="px-5 py-2.5">Amount</th>
                <th className="px-5 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--t-line-soft)]">
              {ov.data?.payments.value?.length ? (
                ov.data.payments.value.map((p) => (
                  <tr key={p.id}>
                    <td className="px-5 py-3 font-mono text-[var(--t-accent)]">#{p.booking_id}</td>
                    <td className="px-5 py-3">{p.booking?.customer?.name ?? "Guest"}</td>
                    <td className="px-5 py-3">{formatPaymentAmount(p)}</td>
                    <td className="px-5 py-3 uppercase tracking-[0.08em]">{p.status}</td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={4} className="px-5 py-8 text-center text-[var(--t-muted)]">No recent payments.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function DashboardOverviewViewV2() {
  const s = TEMPLATE_CONFIG[useTenantTheme().template.slug]!.overview ?? {};
  const { cinema_name } = useTenantTheme();
  const ov = useDashboardOverview();
  const metrics = [
    { label: "Revenue", value: ov.canViewAnalytics && ov.data?.trends.value ? formatDashboardCurrency(ov.totalRevenue) : ov.metricDisplay(ov.canViewAnalytics, ov.data?.trends, () => "—") },
    { label: "Bookings", value: ov.totalBookings !== null ? ov.totalBookings.toLocaleString() : ov.metricDisplay(ov.canViewAnalytics, ov.data?.conversion, () => "—") },
    { label: "Showtimes", value: ov.metricDisplay(ov.canViewShowtimes, ov.data?.showtimes, (s) => s.total.toLocaleString()) },
    { label: "Films", value: ov.metricDisplay(ov.canViewMovies, ov.data?.movies, (m) => m.total.toLocaleString()) },
  ];

  return (
    <div className="space-y-6">
      <DashboardMovieShelf movies={ov.canViewMovies ? ov.data?.movies.value?.rows ?? [] : []} variant={((s[7] as "strip" | "cards" | "editorial" | "frame" | "wide" | undefined) ?? "editorial")} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--t-accent)]">{((s[10] as string | undefined) ?? "Operations")}</p>
          <h1 className="font-display mt-1 text-3xl font-semibold leading-tight">{((s[12] as string | undefined) ?? "Airmail Operations")}</h1>
          <p className="mt-1 text-sm text-[var(--t-muted)]">{cinema_name} — the week at a glance.</p>
        </div>
        {ov.canViewShowtimes ? (
          <Link href="/dashboard/showtimes" className="rounded-[var(--t-radius-btn)] border-[length:var(--t-border-w)] border-[var(--t-accent)] bg-[var(--t-accent)] px-4 py-2 text-xs font-semibold text-[var(--t-accent-ink)]">New showtime</Link>
        ) : null}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--t-muted)]">{m.label}</div>
            <div className="font-display mt-2 text-3xl font-semibold text-[var(--t-ink)]">{m.value}</div>
            <div className="mt-1 text-[10px] uppercase tracking-[0.12em] text-[var(--t-accent)]">{((s[25] as string | undefined) ?? "7 DAYS")}</div>
          </div>
        ))}
      </div>
      <div className="rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
        <h2 className="font-display mb-4 text-lg font-semibold">Weekly revenue</h2>
        <TemplateRevenueChart data={ov.chartData} variant="bar" radius={((s[30] as number | undefined) ?? 2)} />
      </div>
        </div>
        <div className="space-y-5">
      <div className="rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
        <h2 className="font-display mb-3 text-lg font-semibold">Upcoming shows</h2>
        <div className="divide-y divide-[var(--t-line-soft)]">
          {ov.upcomingShowtimes.length ? (
            ov.upcomingShowtimes.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                <span className="text-[var(--t-ink)]">{ov.movieTitles.get(s.movie_id) ?? "Film #" + s.movie_id}</span>
                <span className="text-[var(--t-accent)]">{formatShowtimeDate(s.start_time)}</span>
              </div>
            ))
          ) : (
            <p className="py-5 text-center text-xs text-[var(--t-muted)]">No upcoming showtimes.</p>
          )}
        </div>
      </div>
      <div className="rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
        <h2 className="font-display mb-3 text-lg font-semibold">Recent payments</h2>
        <div className="divide-y divide-[var(--t-line-soft)]">
          {ov.data?.payments.value?.length ? (
            ov.data.payments.value.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                <div className="min-w-0">
                  <p className="truncate text-[var(--t-ink)]">#{p.booking_id} · {p.booking?.customer?.name ?? "Guest"}</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.1em] text-[var(--t-muted)]">{p.status}</p>
                </div>
                <span className="shrink-0 text-[var(--t-accent)]">{formatPaymentAmount(p)}</span>
              </div>
            ))
          ) : (
            <p className="py-5 text-center text-xs text-[var(--t-muted)]">No recent payments.</p>
          )}
        </div>
      </div>
        </div>
      </div>
    </div>
  );
}

export function DashboardOverviewViewV3() {
  const s = TEMPLATE_CONFIG[useTenantTheme().template.slug]!.overview ?? {};
  const { cinema_name } = useTenantTheme();
  const ov = useDashboardOverview();
  const metrics = [
    { label: "Revenue", value: ov.canViewAnalytics && ov.data?.trends.value ? formatDashboardCurrency(ov.totalRevenue) : ov.metricDisplay(ov.canViewAnalytics, ov.data?.trends, () => "—") },
    { label: "Bookings", value: ov.totalBookings !== null ? ov.totalBookings.toLocaleString() : ov.metricDisplay(ov.canViewAnalytics, ov.data?.conversion, () => "—") },
    { label: "Showtimes", value: ov.metricDisplay(ov.canViewShowtimes, ov.data?.showtimes, (s) => s.total.toLocaleString()) },
    { label: "Films", value: ov.metricDisplay(ov.canViewMovies, ov.data?.movies, (m) => m.total.toLocaleString()) },
  ];

  return (
    <div className="space-y-6">
      <DashboardMovieShelf movies={ov.canViewMovies ? ov.data?.movies.value?.rows ?? [] : []} variant={((s[7] as "strip" | "cards" | "editorial" | "frame" | "wide" | undefined) ?? "editorial")} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--t-accent)]">{((s[10] as string | undefined) ?? "Operations")}</p>
          <h1 className="font-display mt-1 text-3xl font-semibold leading-tight">{((s[12] as string | undefined) ?? "Bauhaus Operations")}</h1>
          <p className="mt-1 text-sm text-[var(--t-muted)]">{cinema_name} — the week at a glance.</p>
        </div>
        {ov.canViewShowtimes ? (
          <Link href="/dashboard/showtimes" className="rounded-[var(--t-radius-btn)] border-[length:var(--t-border-w)] border-[var(--t-accent)] bg-[var(--t-accent)] px-4 py-2 text-xs font-semibold text-[var(--t-accent-ink)]">New showtime</Link>
        ) : null}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--t-muted)]">{m.label}</div>
            <div className="font-display mt-2 text-3xl font-semibold text-[var(--t-ink)]">{m.value}</div>
            <div className="mt-1 text-[10px] uppercase tracking-[0.12em] text-[var(--t-accent)]">7 DAYS</div>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
      <div className="rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
        <h2 className="font-display mb-4 text-lg font-semibold">Weekly revenue</h2>
        <TemplateRevenueChart data={ov.chartData} variant="bar" radius={((s[29] as number | undefined) ?? 0)} />
      </div>
      <div className="rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
        <h2 className="font-display mb-3 text-lg font-semibold">Upcoming shows</h2>
        <div className="divide-y divide-[var(--t-line-soft)]">
          {ov.upcomingShowtimes.length ? (
            ov.upcomingShowtimes.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                <span className="text-[var(--t-ink)]">{ov.movieTitles.get(s.movie_id) ?? "Film #" + s.movie_id}</span>
                <span className="text-[var(--t-accent)]">{formatShowtimeDate(s.start_time)}</span>
              </div>
            ))
          ) : (
            <p className="py-5 text-center text-xs text-[var(--t-muted)]">No upcoming showtimes.</p>
          )}
        </div>
      </div>
      </div>
      <div className="rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
        <h2 className="font-display mb-3 text-lg font-semibold">Recent payments</h2>
        <div className="divide-y divide-[var(--t-line-soft)]">
          {ov.data?.payments.value?.length ? (
            ov.data.payments.value.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                <div className="min-w-0">
                  <p className="truncate text-[var(--t-ink)]">#{p.booking_id} · {p.booking?.customer?.name ?? "Guest"}</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.1em] text-[var(--t-muted)]">{p.status}</p>
                </div>
                <span className="shrink-0 text-[var(--t-accent)]">{formatPaymentAmount(p)}</span>
              </div>
            ))
          ) : (
            <p className="py-5 text-center text-xs text-[var(--t-muted)]">No recent payments.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export function DashboardOverviewViewV4() {
  const s = TEMPLATE_CONFIG[useTenantTheme().template.slug]!.overview ?? {};
  const { cinema_name } = useTenantTheme();
  const ov = useDashboardOverview();
  const metrics = [
    { label: "Revenue", value: ov.canViewAnalytics && ov.data?.trends.value ? formatDashboardCurrency(ov.totalRevenue) : ov.metricDisplay(ov.canViewAnalytics, ov.data?.trends, () => "—") },
    { label: "Bookings", value: ov.totalBookings !== null ? ov.totalBookings.toLocaleString() : ov.metricDisplay(ov.canViewAnalytics, ov.data?.conversion, () => "—") },
    { label: "Showtimes", value: ov.metricDisplay(ov.canViewShowtimes, ov.data?.showtimes, (s) => s.total.toLocaleString()) },
    { label: "Films", value: ov.metricDisplay(ov.canViewMovies, ov.data?.movies, (m) => m.total.toLocaleString()) },
  ];

  return (
    <div className="space-y-6">
      <DashboardMovieShelf movies={ov.canViewMovies ? ov.data?.movies.value?.rows ?? [] : []} variant="editorial" />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--t-accent)]">{((s[10] as string | undefined) ?? "Operations")}</p>
          <h1 className="font-display mt-1 text-3xl font-semibold leading-tight">{((s[12] as string | undefined) ?? "Chalkboard Operations")}</h1>
          <p className="mt-1 text-sm text-[var(--t-muted)]">{cinema_name} — the week at a glance.</p>
        </div>
        {ov.canViewShowtimes ? (
          <Link href="/dashboard/showtimes" className="rounded-[var(--t-radius-btn)] border-[length:var(--t-border-w)] border-[var(--t-accent)] bg-[var(--t-accent)] px-4 py-2 text-xs font-semibold text-[var(--t-accent-ink)]">New showtime</Link>
        ) : null}
      </div>
      <div className={((s[18] as string | undefined) ?? "grid gap-0 overflow-hidden rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] sm:grid-cols-2 lg:grid-cols-4")}>
        {metrics.map((m) => (
          <div key={m.label} className={((s[19] as string | undefined) ?? "border-b border-[var(--t-line-soft)] p-5 sm:border-r lg:border-b-0")}>
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--t-muted)]">{m.label}</div>
            <div className="font-display mt-2 text-3xl font-semibold text-[var(--t-ink)]">{m.value}</div>
            <div className="mt-1 text-[10px] uppercase tracking-[0.12em] text-[var(--t-accent)]">{((s[23] as string | undefined) ?? "7 DAYS")}</div>
          </div>
        ))}
      </div>
      <div className="rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[var(--t-line)] px-5 py-4">
          <h2 className="font-display text-lg font-semibold">Recent payments</h2>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--t-muted)]">Box office</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-xs">
            <thead className="bg-[var(--t-bg-2)] text-[10px] uppercase tracking-[0.14em] text-[var(--t-muted)]">
              <tr>
                <th className="px-5 py-2.5">Booking</th>
                <th className="px-5 py-2.5">Customer</th>
                <th className="px-5 py-2.5">Amount</th>
                <th className="px-5 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--t-line-soft)]">
              {ov.data?.payments.value?.length ? (
                ov.data.payments.value.map((p) => (
                  <tr key={p.id}>
                    <td className="px-5 py-3 font-mono text-[var(--t-accent)]">#{p.booking_id}</td>
                    <td className="px-5 py-3">{p.booking?.customer?.name ?? "Guest"}</td>
                    <td className="px-5 py-3">{formatPaymentAmount(p)}</td>
                    <td className="px-5 py-3 uppercase tracking-[0.08em]">{p.status}</td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={4} className="px-5 py-8 text-center text-[var(--t-muted)]">No recent payments.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
      <div className="rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
        <h2 className="font-display mb-4 text-lg font-semibold">Weekly revenue</h2>
        <TemplateRevenueChart data={ov.chartData} variant="bar" radius={((s[55] as number | undefined) ?? 3)} />
      </div>
      <div className="rounded-[var(--t-radius)] border-[length:var(--t-border-w)] border-[var(--t-line)] bg-[var(--t-surface)] p-5">
        <h2 className="font-display mb-3 text-lg font-semibold">Upcoming shows</h2>
        <div className="divide-y divide-[var(--t-line-soft)]">
          {ov.upcomingShowtimes.length ? (
            ov.upcomingShowtimes.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                <span className="text-[var(--t-ink)]">{ov.movieTitles.get(s.movie_id) ?? "Film #" + s.movie_id}</span>
                <span className="text-[var(--t-accent)]">{formatShowtimeDate(s.start_time)}</span>
              </div>
            ))
          ) : (
            <p className="py-5 text-center text-xs text-[var(--t-muted)]">No upcoming showtimes.</p>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
