import type { DateRangePreset } from "./types";

const DAY_MS = 24 * 60 * 60 * 1000;

export function publishedAfterIso(preset: DateRangePreset, now = new Date()): string {
  const days =
    preset === "past_week" ? 7 : preset === "past_month" ? 30 : preset === "past_quarter" ? 90 : 365;
  return new Date(now.getTime() - days * DAY_MS).toISOString();
}

export function dateRangeLabel(preset: DateRangePreset): string {
  switch (preset) {
    case "past_week":
      return "Past Week";
    case "past_month":
      return "Past Month";
    case "past_quarter":
      return "Past Quarter";
    case "past_year":
      return "Past Year";
  }
}
