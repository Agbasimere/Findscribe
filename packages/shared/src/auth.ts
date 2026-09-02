import { z } from "zod";
import type { PlanId } from "./types";

export const credentialsSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8).max(128),
  displayName: z.string().trim().min(1).max(80).optional(),
});

export const paidActionSchema = z.enum(["search", "transcribe", "templatize"]);

export type SessionUser = {
  uid: string;
  email: string | null;
  displayName: string | null;
  isAnonymous: boolean;
  plan: PlanId;
  guestActionsUsed: number;
  createdAt: string;
  /** Server-only. Never send this field to the browser. */
  firebaseRefreshToken?: string;
};

export type PublicUser = Omit<SessionUser, "firebaseRefreshToken"> & {
  name: string;
  initials: string;
  planLabel: string;
  guestActionsRemaining: number | null;
  creditsRemaining: number | null;
  creditsReserved: number | null;
  lifetimeGranted: number | null;
  lifetimePurchased: number | null;
  creditCosts: Record<"search" | "transcribe" | "templatize", number>;
};
