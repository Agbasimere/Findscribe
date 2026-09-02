"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import type { PaidActionType, PublicUser } from "@findscribe/shared";

type AuthContextValue = {
  user: PublicUser | null;
  loading: boolean;
  refresh: () => Promise<void>;
  applyUser: (user: PublicUser | null) => void;
  logout: () => Promise<void>;
  consumeAction: (actionType: PaidActionType) => Promise<"ok" | "guest-limit" | "credit-limit" | "error">;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();

  const refresh = useCallback(async () => {
    const response = await fetch("/api/auth/me", { credentials: "include" });
    if (!response.ok) {
      setUser(null);
      return;
    }
    const data = (await response.json()) as { user: PublicUser | null };
    setUser(data.user);
  }, []);

  useEffect(() => {
    void refresh().finally(() => setLoading(false));
  }, [refresh, pathname]);

  const applyUser = useCallback((next: PublicUser | null) => {
    setUser(next);
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    setUser(null);
  }, []);

  const consumeAction = useCallback(async (actionType: PaidActionType) => {
    const response = await fetch("/api/auth/consume-action", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ actionType, idempotencyKey: crypto.randomUUID() }),
    });
    const data = (await response.json()) as { user?: PublicUser; code?: string };
    if (data.user) setUser(data.user);
    if (response.status === 402 && data.code === "CREDIT_LIMIT") return "credit-limit";
    if (response.status === 402 || data.code === "GUEST_LIMIT") return "guest-limit";
    if (!response.ok) return "error";
    return "ok";
  }, []);

  const value = useMemo(
    () => ({ user, loading, refresh, applyUser, logout, consumeAction }),
    [user, loading, refresh, applyUser, logout, consumeAction],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
