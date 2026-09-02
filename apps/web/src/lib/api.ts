import type { PublicUser } from "@findscribe/shared";

export type ApiResult<T> = {
  ok: boolean;
  status: number;
  error?: string;
  code?: string;
  user?: PublicUser;
} & T;

export async function apiRequest<T extends Record<string, unknown>>(
  url: string,
  init?: RequestInit,
): Promise<ApiResult<T>> {
  const response = await fetch(url, {
    credentials: "include",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const data = (await response.json().catch(() => ({}))) as T & {
    error?: string;
    code?: string;
    user?: PublicUser;
  };
  return {
    ...data,
    ok: response.ok,
    status: response.status,
    error: data.error,
    code: data.code,
    user: data.user,
  };
}

export function downloadJsonFile(filename: string, payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(href);
}

export function gateFromStatus(status: number, code?: string): "guest-limit" | "credit-limit" | "error" | null {
  if (status === 402 && code === "CREDIT_LIMIT") return "credit-limit";
  if (status === 402 || code === "GUEST_LIMIT") return "guest-limit";
  if (status >= 400) return "error";
  return null;
}
