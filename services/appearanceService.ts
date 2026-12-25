import { api } from "@/lib/api";
import type {
  AppearanceOverviewResponse,
  ThemeCatalogTemplate,
  ThemeChangeRequestItem,
} from "@/types/theme";

export const getAppearanceOverview = () =>
  api.get<AppearanceOverviewResponse>("/appearance");

export const getAppearanceTemplates = () =>
  api.get<{ data: ThemeCatalogTemplate[] }>("/appearance/templates");

export const submitThemeChangeRequest = (payload: {
  template_id: number;
  template_palette_id: number;
  tenant_note?: string;
}) =>
  api.post<{ message: string; data: ThemeChangeRequestItem }>(
    "/appearance/change-requests",
    payload,
  );

export const cancelThemeChangeRequest = (id: number) =>
  api.delete<{ message: string }>(`/appearance/change-requests/${id}`);
