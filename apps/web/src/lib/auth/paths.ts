export function safeNextPath(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return "/app";
  }
  if (!value.startsWith("/app")) return "/app";
  return value;
}
