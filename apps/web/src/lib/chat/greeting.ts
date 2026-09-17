import { greetingForHour } from "@findscribe/shared";

export function firstNameFromUser(name?: string | null, email?: string | null) {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (parts[0] && !parts[0].includes("@")) {
    if (parts[0].length <= 2 && parts[1]) return `${parts[0]} ${parts[1]}`;
    return parts[0];
  }
  const local = email?.split("@")[0]?.trim();
  if (local && local.length > 1) return local;
  return null;
}

export function personalizedGreeting(name?: string | null, email?: string | null, now = new Date()) {
  const { hello, prompt } = greetingForHour(now.getHours());
  const first = firstNameFromUser(name, email);
  return {
    title: first ? `${hello}, ${first}.` : `${hello}.`,
    prompt,
  };
}
