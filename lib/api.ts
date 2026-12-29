import axios from "axios";
import { clearAuthCookie } from "@/lib/auth-cookies";

const host = typeof window !== "undefined" ? window.location.hostname : "";
const isLocal = host === "localhost" || host === "127.0.0.1" || host.endsWith(".test");

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || (isLocal ? "http://foo.cinema.test/api/dashboard" : "/api/dashboard"),
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      window.localStorage.removeItem("token");
      clearAuthCookie();
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- axios interceptor outside React cannot use the router
      window.location.assign("/login");
    }
    return Promise.reject(error);
  },
);
