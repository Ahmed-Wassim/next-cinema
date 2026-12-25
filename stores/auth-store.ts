import { create } from "zustand";
import type { User } from "@/types/user";

interface AuthState {
  user: User | null;
  abilities: string[];
  setAuthData: (user: User, abilities: string[]) => void;
  clearAuthData: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  abilities: [],
  setAuthData: (user, abilities) => set({ user, abilities }),
  clearAuthData: () => set({ user: null, abilities: [] }),
}));
