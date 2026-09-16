"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import {
  formatCompactNumber,
  parseCountInput,
  providerSupports,
  type LibrarySearch,
  type NormalizedCreator,
  type Platform,
} from "@findscribe/shared";
import { PlatformPicker } from "@/components/brand/platform-picker";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldLabel, Input } from "@/components/ui/input";
import { GuestLimitGate } from "@/components/auth/guest-limit-gate";
import { CreditLimitGate } from "@/components/auth/credit-limit-gate";
import { useAuth } from "@/components/auth/auth-provider";
import { apiRequest, gateFromStatus } from "@/lib/api";

export function ViralCreatorsPage() {
  const router = useRouter();
  const params = useSearchParams();
  const [platform, setPlatform] = useState<Platform>("youtube");
  const [keywords, setKeywords] = useState("");
  const [minSubscribers, setMinSubscribers] = useState("");
  const [results, setResults] = useState<NormalizedCreator[]>([]);
  const [searched, setSearched] = useState(false);
  const [restored, setRestored] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [gateOpen, setGateOpen] = useState(false);
  const [creditGateOpen, setCreditGateOpen] = useState(false);
  const { applyUser, user } = useAuth();
  const supported = providerSupports(platform, "searchCreators");
  const searchCost = user?.creditCosts.search ?? 1;
  const savedSearchId = params.get("search");

  useEffect(() => {
    if (!savedSearchId) return;
    let cancelled = false;
    setPending(true);
    setError(null);
    void apiRequest<{ record: LibrarySearch; results: NormalizedCreator[] }>(
      `/api/library/searches/${savedSearchId}`,
    ).then((response) => {
      if (cancelled) return;
      setPending(false);
      if (response.user) applyUser(response.user);
      if (!response.ok || !response.record) {
        setError(response.error ?? "Could not open that saved search.");
        return;
      }
      if (response.record.kind === "content") {
        router.replace(`/app/viral-searches?search=${savedSearchId}`);
        return;
      }
      const query = response.record.query as {
        keywords?: string;
        minSubscribers?: number;
        platform?: Platform;
      };
      if (query.platform) setPlatform(query.platform);
      setKeywords(query.keywords ?? "");
      setMinSubscribers(query.minSubscribers ? String(query.minSubscribers) : "");
      setResults(response.results ?? []);
      setSearched(true);
      setRestored(true);
    });
    return () => {
      cancelled = true;
    };
  }, [savedSearchId, applyUser, router]);

  async function onSearch() {
    if (!supported) {
      setError("Creator search is live on YouTube only for now.");
      return;
    }
    setPending(true);
    setError(null);
    const response = await apiRequest<{ results: NormalizedCreator[] }>("/api/search/creators", {
      method: "POST",
      body: JSON.stringify({
        platform,
        keywords: keywords.trim() || undefined,
        minSubscribers: parseCountInput(minSubscribers),
        idempotencyKey: crypto.randomUUID(),
      }),
    });
    setPending(false);
    if (response.user) applyUser(response.user);
    if (!response.ok) {
      const gate = gateFromStatus(response.status, response.code);
      if (gate === "guest-limit") setGateOpen(true);
      if (gate === "credit-limit") setCreditGateOpen(true);
      setError(response.error ?? "Creator search failed.");
      return;
    }
    setResults(response.results ?? []);
    setSearched(true);
    setRestored(false);
  }

  return (
    <div className="fs-page">
      <header className="mb-6 sm:mb-8">
        <p className="fs-kicker">Tools</p>
        <h1 className="fs-page-title mt-2">Find Viral Creators</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          Rank YouTube channels by niche and subscriber count. Other platforms stay gated.
        </p>
      </header>

      <section className="mb-8">
        <h2 className="mb-4 text-[15px] font-medium text-ink">1. Select platform</h2>
        <PlatformPicker value={platform} capability="searchCreators" onChange={setPlatform} />
      </section>

      <Card className="mb-10 p-4 sm:p-6">
        <FieldLabel>Niche or keywords</FieldLabel>
        <Input
          placeholder="e.g., personal finance, faceless YouTube"
          value={keywords}
          onChange={(event) => setKeywords(event.target.value)}
        />
        <div className="mt-4 max-w-xs">
          <FieldLabel>Min subscribers</FieldLabel>
          <Input
            placeholder="100,000"
            value={minSubscribers}
            onChange={(event) => setMinSubscribers(event.target.value)}
          />
        </div>
        <div className="mt-5 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          <p className="text-center text-xs text-muted sm:text-left">
            {user?.isAnonymous
              ? "Uses 1 of your free guest actions."
              : `Uses ${searchCost} credit${searchCost === 1 ? "" : "s"}.`}
          </p>
          <Button className="h-11 w-full px-5 sm:w-auto" loading={pending} onClick={() => void onSearch()}>
            {pending ? null : <Search className="h-4 w-4" />}
            {pending ? "Finding…" : "Find Creators"}
          </Button>
        </div>
        {error ? <p className="mt-3 text-sm text-brand">{error}</p> : null}
      </Card>

      {searched ? (
        <section className="pb-10">
          <h2 className="mb-5 text-[15px] font-medium text-ink">Results ({results.length})</h2>
          {restored ? (
            <p className="mb-4 text-sm text-muted">
              Showing your saved creator search. Find Creators again will use another credit.
            </p>
          ) : null}
          {results.length === 0 ? (
            <p className="text-sm text-muted">No channels matched. Try a broader niche.</p>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {results.map((creator) => (
                <Card key={creator.ref.sourceId} className="p-5">
                  <div className="flex items-center gap-3">
                    {creator.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={creator.avatarUrl} alt="" className="h-12 w-12 rounded-full object-cover" />
                    ) : (
                      <span className="grid h-12 w-12 place-items-center rounded-full bg-canvas text-sm font-medium">
                        {creator.displayName.slice(0, 1)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ink">{creator.displayName}</p>
                      <p className="truncate text-sm text-muted">{creator.handle}</p>
                    </div>
                  </div>
                  <p className="mt-3 line-clamp-3 text-sm text-muted">{creator.description || "No description."}</p>
                  <div className="mt-4 grid grid-cols-3 text-center">
                    <div>
                      <p className="text-sm font-medium text-ink">
                        {creator.subscriberCount === null
                          ? "Hidden"
                          : formatCompactNumber(creator.subscriberCount)}
                      </p>
                      <p className="text-[11px] text-muted">Subs</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-ink">
                        {formatCompactNumber(creator.videoCount ?? 0)}
                      </p>
                      <p className="text-[11px] text-muted">Videos</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-ink">
                        {formatCompactNumber(creator.viewCount ?? 0)}
                      </p>
                      <p className="text-[11px] text-muted">Views</p>
                    </div>
                  </div>
                  <Link
                    href={`/app/viral-searches?channelId=${encodeURIComponent(creator.ref.sourceId)}&q=${encodeURIComponent(keywords)}`}
                    className="mt-4 inline-flex h-9 w-full items-center justify-center rounded-full border border-black/10 text-sm font-medium text-ink hover:bg-canvas"
                  >
                    See their videos
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </section>
      ) : pending && savedSearchId ? (
        <p className="pb-10 text-sm text-muted">Opening your saved search…</p>
      ) : (
        <p className="pb-10 text-sm text-muted">Search a niche to load live YouTube channels.</p>
      )}

      <GuestLimitGate open={gateOpen} onClose={() => setGateOpen(false)} />
      <CreditLimitGate open={creditGateOpen} onClose={() => setCreditGateOpen(false)} />
    </div>
  );
}
