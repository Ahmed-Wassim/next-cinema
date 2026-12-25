"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { TenantTheme } from "@/types/theme";

const TenantThemeContext = createContext<TenantTheme | null>(null);

export function TenantThemeProvider({
  theme,
  children,
}: {
  theme: TenantTheme;
  children: ReactNode;
}) {
  return (
    <TenantThemeContext.Provider value={theme}>
      {children}
    </TenantThemeContext.Provider>
  );
}

export function useTenantTheme(): TenantTheme {
  const ctx = useContext(TenantThemeContext);
  if (!ctx) {
    throw new Error("useTenantTheme must be used inside TenantThemeProvider.");
  }
  return ctx;
}
