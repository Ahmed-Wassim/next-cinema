"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Clock, Lock, Palette, X } from "lucide-react";
import { useTenantTheme } from "@/components/tenant-theme-provider";
import { useAuthStore } from "@/stores/auth-store";
import {
  cancelThemeChangeRequest,
  getAppearanceOverview,
  getAppearanceTemplates,
  submitThemeChangeRequest,
  updateWebsiteContent,
} from "@/services/appearanceService";
import type {
  AppearanceOverviewResponse,
  PaletteConfig,
  SiteContent,
  ThemeCatalogTemplate,
  ThemeChangeRequestStatus,
} from "@/types/theme";

const STATUS_STYLE: Record<ThemeChangeRequestStatus, string> = {
  pending: "border-[var(--t-warning)]/40 bg-[var(--accent-soft)] text-[var(--t-warning)]",
  approved: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  rejected: "border-rose-500/40 bg-rose-500/15 text-rose-300",
  cancelled: "border-[var(--border)] bg-[var(--bg-tertiary)] text-[var(--text-muted)]",
};

export default function AppearancePage() {
  const activeTheme = useTenantTheme();
  const abilities = useAuthStore((state) => state.abilities);
  const canEditContent = abilities.includes("website-content-manage");
  const [overview, setOverview] = useState<AppearanceOverviewResponse | null>(null);
  const [templates, setTemplates] = useState<ThemeCatalogTemplate[]>([]);
  const [selectedPalettes, setSelectedPalettes] = useState<Record<number, PaletteConfig>>({});
  const [filter, setFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [requestTarget, setRequestTarget] = useState<{
    template: ThemeCatalogTemplate;
    palette: PaletteConfig;
  } | null>(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [savingContent, setSavingContent] = useState(false);
  const [cinemaName, setCinemaName] = useState(activeTheme.cinema_name);
  const [content, setContent] = useState<Required<SiteContent>>({
    tagline: activeTheme.content?.tagline ?? "",
    hero_title: activeTheme.content?.hero_title ?? "",
    hero_description: activeTheme.content?.hero_description ?? "",
    films_label: activeTheme.content?.films_label ?? "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ovRes, tplRes] = await Promise.all([
        getAppearanceOverview(),
        getAppearanceTemplates(),
      ]);
      setOverview(ovRes.data);
      setCinemaName(ovRes.data.current.cinema_name);
      setContent({
        tagline: ovRes.data.current.content?.tagline ?? "",
        hero_title: ovRes.data.current.content?.hero_title ?? "",
        hero_description: ovRes.data.current.content?.hero_description ?? "",
        films_label: ovRes.data.current.content?.films_label ?? "",
      });
      const list = tplRes.data?.data ?? [];
      setTemplates(list);
      setSelectedPalettes((prev) => {
        const next = { ...prev };
        for (const tpl of list) {
          if (!next[tpl.id] && tpl.palettes.length > 0) {
            next[tpl.id] =
              tpl.palettes.find((p) => p.is_default) ?? tpl.palettes[0];
          }
        }
        return next;
      });
    } catch {
      setError("Could not load appearance settings. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadData);
  }, [loadData]);

  // Inject Google Fonts for the gallery cards when templates load
  useEffect(() => {
    const added: HTMLLinkElement[] = [];
    for (const tpl of templates) {
      const id = `tpl-font-${tpl.slug}`;
      if (document.getElementById(id)) continue;
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href = tpl.google_fonts_url;
      document.head.appendChild(link);
      added.push(link);
    }
    return () => {
      for (const l of added) l.remove();
    };
  }, [templates]);

  const filteredTemplates = useMemo(() => {
    if (filter === "all") return templates;
    return templates.filter((tpl) => {
      const pal = selectedPalettes[tpl.id] ?? tpl.palettes[0];
      return tpl.layout_type === filter || (pal?.color_mode ?? tpl.color_mode) === filter;
    });
  }, [templates, filter, selectedPalettes]);

  const currentTplId = overview?.current?.template?.id ?? activeTheme.template.id;
  const currentPalId = overview?.current?.palette?.id ?? activeTheme.palette.id;
  const pending = overview?.pending_request ?? null;

  async function handleSaveContent(e: React.FormEvent) {
    e.preventDefault();
    setSavingContent(true);
    setError(null);
    setMessage(null);
    try {
      const res = await updateWebsiteContent({
        cinema_name: cinemaName.trim(),
        content: Object.fromEntries(
          Object.entries(content).map(([key, value]) => [key, value.trim()]),
        ),
      });
      setMessage(res.data.message);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Could not save website content.";
      setError(msg);
    } finally {
      setSavingContent(false);
    }
  }

  async function handleSubmitRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!requestTarget) return;
    setSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      const res = await submitThemeChangeRequest({
        template_id: requestTarget.template.id,
        template_palette_id: requestTarget.palette.id,
        tenant_note: note.trim() || undefined,
      });
      setMessage(res.data?.message ?? "Theme change request submitted.");
      setRequestTarget(null);
      setNote("");
      await loadData();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Could not submit theme change request.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancelPending() {
    if (!pending) return;
    setSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      const res = await cancelThemeChangeRequest(pending.id);
      setMessage(res.data?.message ?? "Request cancelled.");
      await loadData();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Could not cancel the request.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
            {cinemaName} · Branding
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold text-[var(--text-primary)]">
            Appearance &amp; Templates
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Preview all 75 cinema designs and 5 color palettes per template. Changes are reviewed and approved by your platform administrator.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-3">
          <Palette className="h-4 w-4 text-[var(--accent)]" />
          <div className="text-sm">
            <p className="font-semibold text-[var(--text-primary)]">
              {overview?.current?.template?.name ?? activeTheme.template.name}
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              Palette: {overview?.current?.palette?.name ?? activeTheme.palette.name}
            </p>
          </div>
        </div>
      </section>

      {canEditContent ? (
        <form onSubmit={handleSaveContent} className="space-y-5 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 md:p-6">
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">Website content</h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">These text changes publish right away. Leave a template text field blank to use that design&apos;s original wording.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-1.5 text-xs font-medium text-[var(--text-secondary)]">
              Cinema name
              <input required maxLength={255} value={cinemaName} onChange={(event) => setCinemaName(event.target.value)} className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm text-[var(--text-primary)]" />
            </label>
            <label className="space-y-1.5 text-xs font-medium text-[var(--text-secondary)]">
              Tagline
              <input maxLength={255} value={content.tagline} onChange={(event) => setContent({ ...content, tagline: event.target.value })} placeholder="Use the template wording" className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm text-[var(--text-primary)]" />
            </label>
            <label className="space-y-1.5 text-xs font-medium text-[var(--text-secondary)]">
              Hero title
              <input maxLength={255} value={content.hero_title} onChange={(event) => setContent({ ...content, hero_title: event.target.value })} placeholder="Use the template wording" className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm text-[var(--text-primary)]" />
            </label>
            <label className="space-y-1.5 text-xs font-medium text-[var(--text-secondary)]">
              Film section label
              <input maxLength={255} value={content.films_label} onChange={(event) => setContent({ ...content, films_label: event.target.value })} placeholder="Use the template wording" className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm text-[var(--text-primary)]" />
            </label>
            <label className="space-y-1.5 text-xs font-medium text-[var(--text-secondary)] md:col-span-2">
              Hero description
              <textarea maxLength={1000} rows={3} value={content.hero_description} onChange={(event) => setContent({ ...content, hero_description: event.target.value })} placeholder="Use the template wording" className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm text-[var(--text-primary)]" />
            </label>
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={savingContent} className="rounded-md bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-[var(--accent-ink)] disabled:opacity-50">
              {savingContent ? "Saving..." : "Save website content"}
            </button>
          </div>
        </form>
      ) : null}

      {error ? (
        <div role="alert" className="rounded-lg border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--text-primary)]">
          {error}
        </div>
      ) : null}

      {message ? (
        <div className="rounded-lg border border-[var(--success)]/40 bg-[var(--success-soft)] px-4 py-3 text-sm text-[var(--text-primary)]">
          {message}
        </div>
      ) : null}

      {pending ? (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--t-warning)]/40 bg-[var(--accent-soft)] p-5">
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 text-[var(--t-warning)]" />
            <div>
              <p className="font-semibold text-[var(--text-primary)]">
                Pending Change Request
              </p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Requested{" "}
                <strong>{pending.requested_template?.name}</strong> ·{" "}
                <span>{pending.requested_palette?.name}</span>
                {pending.tenant_note ? ` — "${pending.tenant_note}"` : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleCancelPending()}
            className="rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--danger)] hover:text-[var(--danger)] disabled:opacity-50"
          >
            Cancel request
          </button>
        </section>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {[
          { key: "all", label: `All (${templates.length})` },
          { key: "dark", label: "Dark" },
          { key: "light", label: "Light" },
          { key: "topbar", label: "Top-bar" },
          { key: "sidebar", label: "Sidebar" },
          { key: "bento", label: "Bento" },
          { key: "table", label: "Table" },
          { key: "terminal", label: "Terminal" },
          { key: "stage", label: "Stage" },
          { key: "split", label: "Split" },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
              filter === item.key
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
                : "border-[var(--border)] bg-[var(--card)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--card)]"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredTemplates.map((tpl) => {
            const pal = selectedPalettes[tpl.id] ?? tpl.palettes[0];
            const isCurrentCombo =
              tpl.id === currentTplId && pal?.id === currentPalId;
            const isLocked = tpl.is_paid && !tpl.is_unlocked;

            return (
              <article
                key={tpl.id}
                className={`flex flex-col overflow-hidden rounded-xl border bg-[var(--card)] transition-all ${
                  isCurrentCombo
                    ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/25"
                    : "border-[var(--border)]"
                }`}
              >
                <div
                  className="relative flex h-44 flex-col justify-between p-4"
                  style={{
                    background: pal?.tokens?.["--t-bg"] ?? "#111",
                    color: pal?.tokens?.["--t-ink"] ?? "#fff",
                    fontFamily: `"${tpl.font_body}", sans-serif`,
                  }}
                >
                  <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: pal?.tokens?.["--t-line"] ?? "rgba(255,255,255,0.2)" }}>
                    <span
                      className="text-xs font-bold uppercase tracking-widest"
                      style={{
                        color: pal?.tokens?.["--t-accent"] ?? "#d4b25f",
                        fontFamily: `"${tpl.font_display}", serif`,
                      }}
                    >
                      {cinemaName}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider opacity-70">
                      {tpl.layout_type}
                    </span>
                  </div>
                  <div>
                    <p
                      className="text-xl font-bold leading-tight"
                      style={{ fontFamily: `"${tpl.font_display}", serif` }}
                    >
                      Now Showing
                    </p>
                    <span
                      className="mt-2 inline-block rounded px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
                      style={{
                        background: pal?.tokens?.["--t-accent"] ?? "#d4b25f",
                        color: pal?.tokens?.["--t-accent-ink"] ?? "#111",
                      }}
                    >
                      Book Seats
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[0, 1, 2].map((idx) => (
                      <div
                        key={idx}
                        className="h-9 rounded border p-1.5"
                        style={{
                          background: pal?.tokens?.["--t-surface"] ?? "rgba(255,255,255,0.08)",
                          borderColor: pal?.tokens?.["--t-line-soft"] ?? "rgba(255,255,255,0.12)",
                        }}
                      />
                    ))}
                  </div>
                  {isCurrentCombo ? (
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[10px] font-bold text-black">
                      <Check className="h-3 w-3" /> Active
                    </span>
                  ) : null}
                  {isLocked ? (
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-bold text-black">
                      <Lock className="h-3 w-3" /> {tpl.currency} {Number(tpl.price ?? 0).toFixed(0)}
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-semibold text-[var(--text-primary)]">{tpl.name}</h2>
                    <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] uppercase text-[var(--text-muted)]">
                      {pal?.color_mode ?? tpl.color_mode}
                    </span>
                  </div>
                  <p className="flex-1 text-xs leading-5 text-[var(--text-secondary)]">
                    {tpl.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    {tpl.palettes.map((p) => {
                      const active = pal?.id === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          title={p.name}
                          aria-label={p.name}
                          onClick={() =>
                            setSelectedPalettes((prev) => ({
                              ...prev,
                              [tpl.id]: p,
                            }))
                          }
                          className={`h-6 w-6 rounded-full border-2 transition-transform ${
                            active
                              ? "scale-110 border-[var(--text-primary)] ring-2 ring-[var(--accent)]"
                              : "border-[var(--border)] hover:scale-105"
                          }`}
                          style={{
                            background: `linear-gradient(135deg, ${p.swatches[0]} 0 50%, ${p.swatches[2]} 50% 100%)`,
                          }}
                        />
                      );
                    })}
                    <span className="ml-auto text-xs text-[var(--text-muted)]">
                      {pal?.name}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={isCurrentCombo || isLocked || Boolean(pending)}
                    onClick={() => pal && setRequestTarget({ template: tpl, palette: pal })}
                    className="mt-1 w-full rounded-md bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {isCurrentCombo
                      ? "Currently active"
                      : isLocked
                        ? `Paid template (${tpl.currency} ${Number(tpl.price ?? 0).toFixed(0)})`
                        : pending
                          ? "Pending request in review"
                          : "Request this design"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Request History */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
          Request History
        </h2>
        <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--card)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border)] text-xs uppercase tracking-wider text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-3">Requested Design</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Your Note</th>
                <th className="px-4 py-3">Admin Note</th>
                <th className="px-4 py-3">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {overview?.history?.length ? (
                overview.history.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3">
                      <div className="font-medium text-[var(--text-primary)]">
                        {item.requested_template?.name}
                      </div>
                      <div className="text-xs text-[var(--text-muted)]">
                        {item.requested_palette?.name}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_STYLE[item.status]}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                      {item.tenant_note || "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                      {item.admin_note || "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--text-muted)]">
                      {item.created_at
                        ? new Date(item.created_at).toLocaleDateString()
                        : "—"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-[var(--text-muted)]">
                    No theme change requests yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Request Confirmation Modal */}
      {requestTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleSubmitRequest}
            className="w-full max-w-md space-y-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                  Request Design Change
                </h3>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {requestTarget.template.name} · {requestTarget.palette.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRequestTarget(null)}
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label
                htmlFor="tenant_note"
                className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
              >
                Optional note for the platform admin
              </label>
              <textarea
                id="tenant_note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Rebranding our cinema for the summer season."
                className="w-full rounded-md border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRequestTarget(null)}
                className="rounded-md border border-[var(--border)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-md bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit Request"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
