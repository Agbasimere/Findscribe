import { z } from "zod";

/**
 * Environment contract for FindScribe.
 * Browser-safe values use NEXT_PUBLIC_. Everything else is server-only.
 * Empty strings are treated as unset so .env.example can be copied as-is.
 */
const emptyToUndefined = (value: unknown) =>
  value === "" || value === undefined || value === null ? undefined : value;

const optionalUrl = z.preprocess(
  emptyToUndefined,
  z.string().url().optional(),
);

const optionalString = z.preprocess(emptyToUndefined, z.string().min(1).optional());

export const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("Lisa"),
  NEXT_PUBLIC_FIREBASE_API_KEY: optionalString,
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: optionalString,
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: optionalString,
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: optionalString,
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: optionalString,
  NEXT_PUBLIC_FIREBASE_APP_ID: optionalString,
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: optionalString,
});

export const serverEnvSchema = publicEnvSchema.extend({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  FIREBASE_PROJECT_ID: optionalString,
  FIREBASE_CLIENT_EMAIL: optionalString,
  FIREBASE_PRIVATE_KEY: optionalString,
  STRIPE_SECRET_KEY: optionalString,
  STRIPE_WEBHOOK_SECRET: optionalString,
  OPENAI_API_KEY: optionalString,
  GEMINI_API_KEY: optionalString,
  GEMINI_MODEL: optionalString,
  YOUTUBE_API_KEY: optionalString,
  FACEBOOK_APP_ID: optionalString,
  FACEBOOK_APP_SECRET: optionalString,
  FACEBOOK_CLIENT_TOKEN: optionalString,
  FACEBOOK_ACCESS_TOKEN: optionalString,
  TIKTOK_CLIENT_KEY: optionalString,
  TIKTOK_CLIENT_SECRET: optionalString,
  TIKTOK_ACCESS_TOKEN: optionalString,
  SENTRY_DSN: optionalUrl,
  POSTHOG_KEY: optionalString,
  POSTHOG_HOST: optionalUrl,
  AUTH_MODE: z.preprocess(emptyToUndefined, z.enum(["local", "firebase"]).optional()),
  SESSION_SECRET: optionalString,
  GUEST_FREE_ACTIONS: z.preprocess((value) => {
    if (value === "" || value === undefined || value === null) return 2;
    return value;
  }, z.coerce.number().int().min(0).max(20)),
  STARTER_CREDITS: z.preprocess((value) => {
    if (value === "" || value === undefined || value === null) return 15;
    return value;
  }, z.coerce.number().int().min(0).max(10_000)),
  CREDIT_COST_SEARCH: z.preprocess((value) => {
    if (value === "" || value === undefined || value === null) return 1;
    return value;
  }, z.coerce.number().int().min(0).max(100)),
  CREDIT_COST_TRANSCRIBE: z.preprocess((value) => {
    if (value === "" || value === undefined || value === null) return 1;
    return value;
  }, z.coerce.number().int().min(0).max(100)),
  CREDIT_COST_TEMPLATIZE: z.preprocess((value) => {
    if (value === "" || value === undefined || value === null) return 1;
    return value;
  }, z.coerce.number().int().min(0).max(100)),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parsePublicEnv(
  source: Record<string, string | undefined> = process.env,
): PublicEnv {
  return publicEnvSchema.parse(source);
}

export function parseServerEnv(
  source: Record<string, string | undefined> = process.env,
): ServerEnv {
  return serverEnvSchema.parse(source);
}

/** Keys that must never appear in client bundles. */
export const SERVER_ONLY_ENV_KEYS = [
  "FIREBASE_CLIENT_EMAIL",
  "FIREBASE_PRIVATE_KEY",
  "STRIPE_SECRET_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "OPENAI_API_KEY",
  "GEMINI_API_KEY",
  "YOUTUBE_API_KEY",
  "FACEBOOK_APP_ID",
  "FACEBOOK_APP_SECRET",
  "FACEBOOK_CLIENT_TOKEN",
  "FACEBOOK_ACCESS_TOKEN",
  "TIKTOK_CLIENT_KEY",
  "TIKTOK_CLIENT_SECRET",
  "TIKTOK_ACCESS_TOKEN",
  "SESSION_SECRET",
] as const;
