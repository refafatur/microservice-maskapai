import { create } from "zustand";
import api from "@/lib/api";
import Cookies from "js-cookie";

export interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "petugas" | "customer";
}

export interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ user: User }>;
  register: (
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string
  ) => Promise<void>;
  logout: () => void;
  setUser: (user: User | null) => void;
  initializeAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: Cookies.get("auth_token") || null,
  isAuthenticated: !!Cookies.get("auth_token"),

  login: async (email: string, password: string) => {
    const response = await api.post("/login", { email, password });
    const token = response.data.access_token;

    Cookies.set("auth_token", token);
    const userResponse = await api.get("/me", {
      headers: { Authorization: `Bearer ${token}` },
    });

    set({
      user: userResponse.data,
      token,
      isAuthenticated: true,
    });

    return { user: userResponse.data };
  },

  register: async (
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string
  ) => {
    await api.post("/register", {
      name,
      email,
      password,
      password_confirmation: passwordConfirmation,
      role: "customer",
    });
  },

  logout: () => {
    Cookies.remove("auth_token");
    set({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  },

  setUser: (user) => {
    set({ user });
  },

  initializeAuth: async () => {
    const token = Cookies.get("auth_token");
    if (token) {
      try {
        const response = await api.get("/me");
        set({
          user: response.data,
          token,
          isAuthenticated: true,
        });
      } catch (error) {
        Cookies.remove("auth_token");
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      }
    }
  },
}));
