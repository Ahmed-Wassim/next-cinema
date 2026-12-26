import { api } from "@/lib/api";

export interface PaymentSettings {
  status: "pending" | "active" | "disabled";
  api_token_configured: boolean;
  webhook_secret_configured: boolean;
  supported_currencies: string[];
  supported_methods: string[];
  connection_tested_at: string | null;
  webhook_tested_at: string | null;
  webhook_url: string;
}

export const getPaymentSettings = async () =>
  (await api.get<PaymentSettings>("/payment-settings")).data;

export const savePaymentSettings = async (data: {
  api_token?: string;
  webhook_secret?: string;
}) => (await api.put<PaymentSettings>("/payment-settings", data)).data;

export const testPaymentConnection = async () =>
  (await api.post<PaymentSettings>("/payment-settings/test-connection")).data;

export const activatePayments = async () =>
  (await api.post<PaymentSettings>("/payment-settings/activate")).data;
