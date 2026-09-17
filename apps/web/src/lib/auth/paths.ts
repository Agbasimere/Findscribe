const RETIRED_STUDIO_PREFIXES = [
  "/app/home",
  "/app/viral-searches",
  "/app/viral-creators",
  "/app/transcribe",
  "/app/templatize",
];

function isRetiredStudioPath(value: string) {
  const path = value.split("?")[0] ?? value;
  return RETIRED_STUDIO_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

export function safeNextPath(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return "/app";
  }
  if (!value.startsWith("/app") || isRetiredStudioPath(value)) return "/app";
  return value;
}
