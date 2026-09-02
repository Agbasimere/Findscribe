"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BadgeCheck, FileSpreadsheet, Search, Sparkles } from "lucide-react";
import {
  contentToCard,
  parseCountInput,
  providerSupports,
  type DateRangePreset,
  type LibrarySearch,
  type NormalizedContent,
  type Platform,
} from "@findscribe/shared";
import { PlatformPicker } from "@/components/brand/platform-picker";
import { CaptionRecover } from "@/components/transcribe/caption-recover";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldLabel, Input } from "@/components/ui/input";
import { SelectBucket } from "@/components/ui/select-bucket";
import { GuestLimitGate } from "@/components/auth/guest-limit-gate";
import { CreditLimitGate } from "@/components/auth/credit-limit-gate";
import { useAuth } from "@/components/auth/auth-provider";
import { apiRequest, downloadJsonFile, gateFromStatus } from "@/lib/api";

const datePresets: DateRangePreset[] = ["past_month", "past_week", "past_quarter", "past_year"];

const dateOptions: { id: DateRangePreset; label: string }[] = [
  { id: "past_month", label: "Past Month" },
  { id: "past_week", label: "Past Week" },
  { id: "past_quarter", label: "Past Quarter" },
  { id: "past_year", label: "Past Year" },
];

export function ViralSearchPage() {
  const router = useRouter();
  const params = useSearchParams();
  const [platform, setPlatform] = useState<Platform>("youtube");
  const [keywords, setKeywords] = useState(params.get("q") ?? "");
  const [minViews, setMinViews] = useState("");
  const [minLikes, setMinLikes] = useState("");
  const [dateRange, setDateRange] = useState<DateRangePreset>("past_month");
  const [results, setResults] = useState<NormalizedContent[]>([]);
  const [source, setSource] = useState<"youtube_data_api" | "youtube_player" | null>(null);
  const [searched, setSearched] = useState(false);
  const [restored, setRestored] = useState(false);
  const [pending, setPending] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [gateOpen, setGateOpen] = useState(false);
  const [creditGateOpen, setCreditGateOpen] = useState(false);
  const [recover, setRecover] = useState<NormalizedContent | null>(null);
  const { applyUser, user } = useAuth();
  const searchCost = user?.creditCosts.search ?? 1;
  const supported = providerSupports(platform, "searchContent");
  const channelId = params.get("channelId") ?? undefined;
  const savedSearchId = params.get("search");

  useEffect(() => {
    if (!savedSearchId) return;
    let cancelled = false;
    setPending(true);
    setError(null);
    void apiRequest<{ record: LibrarySearch; results: NormalizedContent[] }>(
      `/api/library/searches/${savedSearchId}`,
    ).then((response) => {
      if (cancelled) return;
      setPending(false);
      if (response.user) applyUser(response.user);
      if (!response.ok || !response.record) {
        setError(response.error ?? "Could not open that saved search.");
        return;
      }
      if (response.record.kind === "creators") {
        router.replace(`/app/viral-creators?search=${savedSearchId}`);
        return;
      }
      const query = response.record.query as {
        keywords?: string;
        dateRange?: DateRangePreset;
        minViews?: number;
        minLikes?: number;
        platform?: Platform;
      };
      if (query.platform) setPlatform(query.platform);
      setKeywords(query.keywords ?? "");
      if (query.dateRange && datePresets.includes(query.dateRange)) {
        setDateRange(query.dateRange);
      }
      setMinViews(query.minViews ? String(query.minViews) : "");
      setMinLikes(query.minLikes ? String(query.minLikes) : "");
      setResults(response.results ?? []);
      setSource(null);
      setSearched(true);
      setRestored(true);
    });
    return () => {
      cancelled = true;
    };
  }, [savedSearchId, applyUser, router]);

  function applyGate(status: number, code?: string) {
    const gate = gateFromStatus(status, code);
    if (gate === "guest-limit") setGateOpen(true);
    if (gate === "credit-limit") setCreditGateOpen(true);
    return gate;
  }

  async function onFindContent() {
    if (!supported) {
      setError("This platform is not live yet. Switch to YouTube to run a real search.");
      return;
    }
    setPending(true);
    setError(null);
    const response = await apiRequest<{
      results: NormalizedContent[];
      source?: "youtube_data_api" | "youtube_player";
    }>("/api/search/viral", {
      method: "POST",
      body: JSON.stringify({
        platform,
        keywords: keywords.trim() || undefined,
        minViews: parseCountInput(minViews),
        minLikes: parseCountInput(minLikes),
        dateRange,
        channelId,
        idempotencyKey: crypto.randomUUID(),
      }),
    });
    setPending(false);
    if (response.user) applyUser(response.user);
    if (!response.ok) {
      applyGate(response.status, response.code);
      setError(response.error ?? "Search failed.");
      return;
    }
    setResults(response.results ?? []);
    setSource(response.source ?? "youtube_data_api");
    setSearched(true);
    setRestored(false);
  }

  async function transcribeOne(item: NormalizedContent) {
    setBusyId(item.ref.sourceId);
    setError(null);
    const response = await apiRequest<{ transcript: { id: string } }>("/api/transcripts", {
      method: "POST",
      body: JSON.stringify({
        idempotencyKey: crypto.randomUUID(),
        platform: item.ref.provider,
        sourceId: item.ref.sourceId,
        title: item.title,
      }),
    });
    setBusyId(null);
    if (response.user) applyUser(response.user);
    if (!response.ok) {
      applyGate(response.status, response.code);
      if (response.code === "NO_CAPTIONS") setRecover(item);
      setError(response.error ?? "Transcription failed.");
      return null;
    }
    return response.transcript.id;
  }

  async function onTranscribe(item: NormalizedContent) {
    const id = await transcribeOne(item);
    if (id) router.push(`/app/transcripts/${id}`);
  }

  async function onTemplate(item: NormalizedContent) {
    const transcriptId = await transcribeOne(item);
    if (!transcriptId) return;
    setBusyId(item.ref.sourceId);
    const response = await apiRequest<{ template: { id: string } }>("/api/templates", {
      method: "POST",
      body: JSON.stringify({
        idempotencyKey: crypto.randomUUID(),
        transcriptId,
        name: `${item.title} template`,
      }),
    });
    setBusyId(null);
    if (response.user) applyUser(response.user);
    if (!response.ok) {
      applyGate(response.status, response.code);
      setError(response.error ?? "Templatize failed.");
      return;
    }
    router.push(`/app/templates/${response.template.id}`);
  }

  async function onTranscribeAll() {
    for (const item of results) {
      const id = await transcribeOne(item);
      if (!id) break;
    }
    router.push("/app/transcripts");
  }

  async function onRecoverSave(input: { pastedText?: string; filename?: string; fileText?: string }) {
    if (!recover) return;
    setBusyId(recover.ref.sourceId);
    setError(null);
    const response = await apiRequest<{ transcript: { id: string } }>("/api/transcripts", {
      method: "POST",
      body: JSON.stringify({
        idempotencyKey: crypto.randomUUID(),
        platform: recover.ref.provider,
        sourceId: recover.ref.sourceId,
        title: recover.title,
        pastedText: input.pastedText,
        captionFile:
          input.fileText && input.filename
            ? { filename: input.filename, text: input.fileText }
            : undefined,
      }),
    });
    setBusyId(null);
    if (response.user) applyUser(response.user);
    if (!response.ok) {
      applyGate(response.status, response.code);
      setError(response.error ?? "Could not save that transcript.");
      return;
    }
    setRecover(null);
    router.push(`/app/transcripts/${response.transcript.id}`);
  }

  return (
    <div className="mx-auto max-w-[1180px] px-6 py-8 lg:px-10 lg:py-10">
      <header className="mb-8">
        <h1 className="text-[30px] font-bold tracking-tight text-ink">Find Viral Content</h1>
        <p className="mt-1.5 text-[15px] text-muted">
          Live YouTube search. Other platforms stay gated. Results are real videos, not the old demo cards.
        </p>
      </header>

      <section className="mb-8">
        <h2 className="mb-4 text-base font-semibold text-ink">1. Select Platform</h2>
        <PlatformPicker
          value={platform}
          capability="searchContent"
          onChange={(next) => {
            setPlatform(next);
            setError(null);
          }}
        />
      </section>

      <section className="mb-10">
        <h2 className="mb-4 text-base font-semibold text-ink">2. Filter & Search</h2>
        <Card className="p-6">
          <FieldLabel>Keywords or Hashtags</FieldLabel>
          <Input
            placeholder="e.g., SaaS growth, marketing hooks"
            value={keywords}
            onChange={(event) => setKeywords(event.target.value)}
          />
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div>
              <FieldLabel>Min Views</FieldLabel>
              <Input
                placeholder="100,000"
                inputMode="numeric"
                value={minViews}
                onChange={(event) => setMinViews(event.target.value)}
              />
            </div>
            <div>
              <FieldLabel>Min Likes</FieldLabel>
              <Input
                placeholder="10,000"
                inputMode="numeric"
                value={minLikes}
                onChange={(event) => setMinLikes(event.target.value)}
              />
            </div>
            <div>
              <FieldLabel>Date Range</FieldLabel>
              <SelectBucket
                value={dateRange}
                onChange={setDateRange}
                options={dateOptions.map((option) => ({ value: option.id, label: option.label }))}
              />
            </div>
          </div>
          {channelId ? (
            <p className="mt-3 text-xs text-muted">Filtering to channel {channelId}.</p>
          ) : null}
          <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
            <p className="text-xs text-muted">
              {user?.isAnonymous
                ? "Uses 1 of your free guest actions."
                : `Uses ${searchCost} credit${searchCost === 1 ? "" : "s"}.`}
            </p>
            <Button
              variant="primary"
              size="md"
              className="h-11 rounded-[10px] px-5"
              loading={pending}
              onClick={() => void onFindContent()}
            >
              {pending ? null : <Search className="h-4 w-4" />}
              {pending ? "Finding…" : "Find Content"}
            </Button>
          </div>
          {error ? <p className="mt-3 text-sm text-brand">{error}</p> : null}
        </Card>
      </section>

      {searched ? (
        <section className="pb-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-ink">
              Live results ({results.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="h-9 rounded-[10px] border border-brand/30 px-3.5 text-sm font-medium text-brand hover:bg-red-50"
                onClick={() =>
                  downloadJsonFile("viral-search.json", {
                    keywords,
                    dateRange,
                    results,
                  })
                }
              >
                Extract All
              </button>
              <button
                type="button"
                className="h-9 rounded-[10px] border border-brand/30 px-3.5 text-sm font-medium text-brand hover:bg-red-50 disabled:opacity-50"
                disabled={results.length === 0 || Boolean(busyId)}
                onClick={() => void onTranscribeAll()}
              >
                Transcribe All
              </button>
            </div>
          </div>
          {restored ? (
            <p className="mb-4 text-sm text-muted">
              Showing your saved search for “{keywords || "this query"}”. Find Content again will use another credit.
            </p>
          ) : null}
          {source === "youtube_player" ? (
            <p className="mb-4 rounded-[10px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              Live videos from YouTube. Your Data API key is restricted (common with Firebase keys), so this used player search. Like counts come from the public player page.
            </p>
          ) : null}

          {results.length === 0 ? (
            <p className="text-sm text-muted">
              No videos matched those filters. Try a broader keyword, a longer date range, or a lower view floor.
            </p>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {results.map((source) => {
                const item = contentToCard(source);
                return (
                  <Card key={item.id} className="overflow-hidden p-0">
                    <div className="relative aspect-[16/11] bg-slate-200">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.thumbnailUrl} alt="" className="h-full w-full object-cover" />
                      <span className="absolute bottom-3 right-3 rounded-md bg-black/80 px-1.5 py-0.5 text-[11px] font-medium text-white">
                        {item.durationLabel}
                      </span>
                    </div>
                    <div className="p-4">
                      <div className="mb-2 flex items-center gap-2">
                        {item.creatorAvatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.creatorAvatarUrl}
                            alt=""
                            width={28}
                            height={28}
                            className="h-7 w-7 rounded-full object-cover"
                          />
                        ) : (
                          <span className="grid h-7 w-7 place-items-center rounded-full bg-slate-200 text-[10px] font-semibold">
                            {item.creatorHandle.slice(0, 1)}
                          </span>
                        )}
                        <span className="text-sm font-medium text-ink">{item.creatorHandle}</span>
                        {item.verified ? (
                          <BadgeCheck className="h-4 w-4 fill-brand text-white" />
                        ) : null}
                      </div>
                      <p className="line-clamp-2 min-h-10 text-sm font-semibold leading-snug text-ink">
                        {item.title}
                      </p>
                      <div className="mt-4 grid grid-cols-3 text-center">
                        {[
                          [item.viewsLabel, "Views"],
                          [item.likesLabel, "Likes"],
                          [item.commentsLabel, "Cmnts"],
                        ].map(([value, label]) => (
                          <div key={label}>
                            <p className="text-sm font-bold text-ink">{value}</p>
                            <p className="text-[11px] text-muted">{label}</p>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={busyId === source.ref.sourceId}
                          onClick={() => {
                            downloadJsonFile(`${source.ref.sourceId}.json`, source);
                          }}
                          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[10px] bg-sky text-sm font-medium text-sky-deep hover:bg-[#dbeafe] disabled:opacity-50"
                        >
                          <FileSpreadsheet className="h-3.5 w-3.5" />
                          Extract
                        </button>
                        <button
                          type="button"
                          disabled={busyId === source.ref.sourceId}
                          onClick={() => void onTemplate(source)}
                          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[10px] bg-sky text-sm font-medium text-sky-deep hover:bg-[#dbeafe] disabled:opacity-50"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          Template
                        </button>
                      </div>
                      <button
                        type="button"
                        disabled={busyId === source.ref.sourceId}
                        onClick={() => void onTranscribe(source)}
                        className="mt-2 inline-flex h-9 w-full items-center justify-center rounded-[10px] border border-line text-sm font-medium text-ink hover:bg-canvas disabled:opacity-50"
                      >
                        {busyId === source.ref.sourceId ? "Working…" : "Transcribe captions"}
                      </button>
                      <Link
                        href={source.watchUrl}
                        target="_blank"
                        className="mt-2 block text-center text-xs font-medium text-muted hover:text-brand"
                      >
                        Open on YouTube
                      </Link>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      ) : pending && savedSearchId ? (
        <p className="pb-10 text-sm text-muted">Opening your saved search…</p>
      ) : (
        <p className="pb-10 text-sm text-muted">Set your filters and click Find Content to run a search.</p>
      )}

      <GuestLimitGate open={gateOpen} onClose={() => setGateOpen(false)} />
      <CreditLimitGate open={creditGateOpen} onClose={() => setCreditGateOpen(false)} />
      {recover ? (
        <CaptionRecover
          item={recover}
          pending={busyId === recover.ref.sourceId}
          onClose={() => setRecover(null)}
          onSave={(input) => void onRecoverSave(input)}
        />
      ) : null}

      <footer className="border-t border-border py-6 text-center text-xs text-muted">
        © 2024 FindScribe. All rights reserved.
      </footer>
    </div>
  );
}
