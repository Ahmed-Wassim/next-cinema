"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { setAuthCookie } from "@/lib/auth-cookies";
import { login } from "@/services/authService";
import { useAuthStore } from "@/stores/auth-store";
import type { AuthResponse } from "@/types/user";

export default function LoginPage() {
  const router = useRouter();
  const setAuthData = useAuthStore((state) => state.setAuthData);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { data } = await login({ email, password });
      const payload = data as AuthResponse;
      const token = payload.token ?? payload.data?.token;

      if (!token) {
        setError("Invalid response: no token.");
        return;
      }

      const user = payload.user ?? payload.data?.user;
      if (user) {
        setAuthData(user, payload.abilities ?? payload.data?.abilities ?? []);
      }

      localStorage.setItem("token", token);
      setAuthCookie(token);
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sign in</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error ? (
            <p className="text-sm text-[var(--t-danger)]">{error}</p>
          ) : null}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </Button>
          <p className="text-center text-sm text-[var(--t-muted)]">
            No account?{" "}
            <Link href="/register" className="font-medium text-[var(--t-accent)] underline">
              Register
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
