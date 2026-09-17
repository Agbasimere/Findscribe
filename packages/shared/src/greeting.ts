export function greetingForHour(hour: number) {
  const h = ((hour % 24) + 24) % 24;
  const prompt = "What would you like Lisa to synthesize today?";
  if (h >= 5 && h < 12) {
    return { hello: "Good morning", prompt };
  }
  if (h >= 12 && h < 18) {
    return { hello: "Good afternoon", prompt };
  }
  return { hello: "Good evening", prompt };
}
