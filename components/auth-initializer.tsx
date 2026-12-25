"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { getMe } from "@/services/authService";
import type { AuthResponse } from "@/types/user";

export function AuthInitializer({ children }: { children: React.ReactNode }) {
  const setAuthData = useAuthStore((state) => state.setAuthData);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await getMe();
        const payload = data as AuthResponse;
        const user = payload.user ?? payload.data?.user;
        if (!user) {
          throw new Error("The account response did not include a user profile.");
        }
        setAuthData(user, payload.abilities ?? payload.data?.abilities ?? []);
      } catch (error) {
        console.error("Failed to initialize auth:", error);
      } finally {
        setLoading(false);
      }
    };

    void initAuth();
  }, [setAuthData]);

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[color:var(--primary)] border-t-transparent" />
          <p className="text-sm font-medium text-[var(--text-secondary)]">Opening your cinema workspace…</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
