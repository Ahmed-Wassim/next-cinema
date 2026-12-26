"use client";

import { useEffect, useState } from "react";
import { Check, CircleAlert, CircleCheck, KeyRound, LoaderCircle, Webhook } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  activatePayments,
  getPaymentSettings,
  savePaymentSettings,
  testPaymentConnection,
  type PaymentSettings,
} from "@/services/paymentSettingsService";

function errorMessage(error: unknown) {
  const response = (error as { response?: { data?: { message?: string } } }).response;
  return response?.data?.message ?? "Could not complete that action. Check the settings and try again.";
}

export default function PaymentSettingsPage() {
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [apiToken, setApiToken] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    getPaymentSettings().then((data) => {
      setSettings(data);
    }).catch((reason: unknown) => setError(errorMessage(reason)));
  }, []);

  async function save() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const data = await savePaymentSettings({ api_token: apiToken, webhook_secret: webhookSecret });
      setSettings(data);
      setApiToken("");
      setWebhookSecret("");
      setMessage("Credentials saved. Test the connection, then send a signed webhook test from Wassimo.");
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  async function testConnection() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      setSettings(await testPaymentConnection());
      setMessage("Test connection verified.");
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  async function activate() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      setSettings(await activatePayments());
      setMessage("Cinema payments are active.");
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }

  const connectionReady = Boolean(settings?.connection_tested_at);
  const webhookReady = Boolean(settings?.webhook_tested_at);

  return (
    <div className="dashboard-content-grid">
      <header>
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[color:var(--primary)]">Settings</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Cinema payments</h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--t-muted)]">Connect your Wassimo test account. Credentials are stored encrypted on the server.</p>
      </header>

      {error && <div role="alert" className="flex gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200"><CircleAlert className="size-5 shrink-0" />{error}</div>}
      {message && <div role="status" className="flex gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200"><CircleCheck className="size-5 shrink-0" />{message}</div>}

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-6">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div><h2 className="text-lg font-semibold">Wassimo account</h2><p className="mt-1 text-sm text-[var(--t-muted)]">Use the credentials for this cinema’s Wassimo account.</p></div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${settings?.status === "active" ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"}`}>{settings?.status ?? "Loading"}</span>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <label className="grid gap-2 text-sm font-medium">API token
            <Input type="password" autoComplete="new-password" value={apiToken} onChange={(event) => setApiToken(event.target.value)} placeholder={settings?.api_token_configured ? "Saved securely · enter to replace" : "Wassimo API token"} />
            <span className="text-xs font-normal text-[var(--t-muted)]">Token scopes: options:read, payments:create, payments:charge, payments:read.</span>
          </label>
          <label className="grid gap-2 text-sm font-medium md:col-span-2">Webhook secret
            <Input type="password" autoComplete="new-password" value={webhookSecret} onChange={(event) => setWebhookSecret(event.target.value)} placeholder={settings?.webhook_secret_configured ? "Saved securely · enter to replace" : "Webhook signing secret"} />
            <span className="text-xs font-normal text-[var(--t-muted)]">Keep this value in Wassimo’s webhook configuration. It is never sent back to this page.</span>
          </label>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={save} disabled={busy}><KeyRound />Save credentials</Button>
          <Button variant="outline" onClick={testConnection} disabled={busy || !settings?.api_token_configured}><Check />Test connection</Button>
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-secondary)] p-6">
        <div className="flex items-center gap-3"><Webhook className="size-5 text-[var(--primary)]" /><div><h2 className="text-lg font-semibold">Webhook setup</h2><p className="mt-1 text-sm text-[var(--t-muted)]">In Wassimo, create one test endpoint with this URL. Wassimo sends a test event immediately and shows its signing secret once; save that secret above. If the endpoint stays pending, disable and enable it to send another test.</p></div></div>
        <div className="mt-5 rounded-lg border border-[var(--border)] bg-[var(--bg-primary)] p-3 font-mono text-sm break-all">{settings?.webhook_url ?? "Loading…"}</div>
        <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div className="flex items-center gap-2">{connectionReady ? <CircleCheck className="size-4 text-emerald-400" /> : <LoaderCircle className="size-4 text-[var(--t-muted)]" />}API connection {connectionReady ? "verified" : "not tested"}</div>
          <div className="flex items-center gap-2">{webhookReady ? <CircleCheck className="size-4 text-emerald-400" /> : <LoaderCircle className="size-4 text-[var(--t-muted)]" />}Signed webhook test {webhookReady ? "received" : "not received"}</div>
        </div>
        <p className="mt-4 text-sm text-[var(--t-muted)]">After sending Wassimo’s test event, reload this page. Activation is enabled after both checks pass; the connection check does not create a payment.</p>
        <Button className="mt-5" onClick={activate} disabled={busy || !connectionReady || !webhookReady || settings?.status === "active"}>{busy ? "Working…" : settings?.status === "active" ? "Payments active" : "Activate payments"}</Button>
      </section>
    </div>
  );
}
