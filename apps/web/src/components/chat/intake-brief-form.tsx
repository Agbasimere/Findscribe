"use client";

import { useState } from "react";
import {
  VIDEO_COUNT_OPTIONS,
  VIDEO_DURATION_OPTIONS,
  dateRangeLabel,
  parseCountInput,
  type ChatIntake,
  type ChatService,
  type DateRangePreset,
  type VideoDurationFilter,
} from "@findscribe/shared";
import { FieldLabel, Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const DATES: DateRangePreset[] = ["past_week", "past_month", "past_quarter", "past_year"];

export function IntakeBriefForm({
  service,
  initial,
  pending,
  onSubmit,
}: {
  service: ChatService;
  initial?: ChatIntake;
  pending?: boolean;
  onSubmit: (brief: Omit<ChatIntake, "step" | "service" | "platform">) => void;
}) {
  const [niches, setNiches] = useState(initial?.niches ?? "");
  const [titles, setTitles] = useState(initial?.titles ?? "");
  const [minLikes, setMinLikes] = useState(initial?.minLikes ? String(initial.minLikes) : "");
  const [maxLikes, setMaxLikes] = useState(initial?.maxLikes ? String(initial.maxLikes) : "");
  const [maxResults, setMaxResults] = useState(initial?.maxResults ?? 9);
  const [url, setUrl] = useState(initial?.url ?? "");
  const [minViews, setMinViews] = useState(initial?.minViews ? String(initial.minViews) : "");
  const [dateRange, setDateRange] = useState<DateRangePreset>(initial?.dateRange ?? "past_month");
  const [duration, setDuration] = useState<VideoDurationFilter>(initial?.duration ?? "any");
  const [showExtra, setShowExtra] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wantsUrl = service !== "find";

  function submit() {
    const niche = niches.trim();
    if (!niche && !(wantsUrl && url.trim())) {
      setError(wantsUrl ? "Add a niche or paste a YouTube URL." : "Add a niche so I know what to find.");
      return;
    }
    setError(null);
    onSubmit({
      niches: niche || undefined,
      titles: titles.trim() || undefined,
      minLikes: parseCountInput(minLikes),
      maxLikes: parseCountInput(maxLikes),
      minViews: parseCountInput(minViews),
      maxResults,
      dateRange,
      duration,
      url: url.trim() || undefined,
    });
  }

  return (
    <form
      className="mt-4 space-y-3 rounded-2xl border border-line bg-[var(--fs-hover)]/40 p-4"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <div>
        <FieldLabel>Niche</FieldLabel>
        <Input
          value={niches}
          onChange={(event) => setNiches(event.target.value)}
          placeholder="personal finance, AI storytelling…"
        />
      </div>
      <div>
        <FieldLabel>Titles or keywords — optional</FieldLabel>
        <Input
          value={titles}
          onChange={(event) => setTitles(event.target.value)}
          placeholder="hooks, paycheck to wealth…"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <FieldLabel>Min likes — optional</FieldLabel>
          <Input value={minLikes} onChange={(event) => setMinLikes(event.target.value)} placeholder="1k" />
        </div>
        <div>
          <FieldLabel>Max likes — optional</FieldLabel>
          <Input value={maxLikes} onChange={(event) => setMaxLikes(event.target.value)} placeholder="50k" />
        </div>
      </div>
      <div>
        <FieldLabel>How many videos</FieldLabel>
        <select
          value={maxResults}
          onChange={(event) => setMaxResults(Number(event.target.value))}
          className="h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink outline-none focus:border-ink/25 focus:ring-2 focus:ring-ink/8"
        >
          {VIDEO_COUNT_OPTIONS.map((count) => (
            <option key={count} value={count}>
              {count}
            </option>
          ))}
        </select>
      </div>
      {wantsUrl ? (
        <div>
          <FieldLabel>YouTube URL — optional</FieldLabel>
          <Input
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://www.youtube.com/watch?v=…"
          />
        </div>
      ) : null}
      <button
        type="button"
        className="text-[13px] text-muted underline-offset-4 hover:text-ink hover:underline"
        onClick={() => setShowExtra((open) => !open)}
      >
        {showExtra ? "Hide extra filters" : "More optional filters"}
      </button>
      {showExtra ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <FieldLabel>Date window — optional</FieldLabel>
            <select
              value={dateRange}
              onChange={(event) => setDateRange(event.target.value as DateRangePreset)}
              className="h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink outline-none"
            >
              {DATES.map((value) => (
                <option key={value} value={value}>
                  {dateRangeLabel(value)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <FieldLabel>Length — optional</FieldLabel>
            <select
              value={duration}
              onChange={(event) => setDuration(event.target.value as VideoDurationFilter)}
              className="h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-sm text-ink outline-none"
            >
              {VIDEO_DURATION_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <FieldLabel>Min views — optional</FieldLabel>
            <Input value={minViews} onChange={(event) => setMinViews(event.target.value)} placeholder="10k" />
          </div>
        </div>
      ) : null}
      {error ? <p className="text-sm text-brand">{error}</p> : null}
      <Button type="submit" size="md" loading={pending}>
        {service === "transcribe" ? "Transcribe" : service === "template" ? "Build template" : "Find videos"}
      </Button>
    </form>
  );
}
