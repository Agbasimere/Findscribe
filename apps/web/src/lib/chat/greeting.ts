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

export function greetingForHour(hour: number) {
  if (hour >= 5 && hour < 12) {
    return { hello: "Good morning", prompt: "What’s on your mind this morning?" };
  }
  if (hour >= 12 && hour < 17) {
    return { hello: "Good afternoon", prompt: "What are we working on?" };
  }
  return { hello: "Good evening", prompt: "What should we look at tonight?" };
}

export function personalizedGreeting(name?: string | null, email?: string | null, now = new Date()) {
  const { hello, prompt } = greetingForHour(now.getHours());
  const first = firstNameFromUser(name, email);
  return {
    title: first ? `${hello}, ${first}` : hello,
    prompt,
  };
}
