"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatRelativeTime, type LibraryTranscript } from "@findscribe/shared";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/components/auth/auth-provider";
import { apiRequest } from "@/lib/api";

export function TranscriptsLibraryPage() {
  const { applyUser } = useAuth();
  const [items, setItems] = useState<LibraryTranscript[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void apiRequest<{ transcripts: LibraryTranscript[] }>("/api/transcripts").then((response) => {
      if (response.user) applyUser(response.user);
      setItems(response.transcripts ?? []);
      setLoading(false);
    });
  }, [applyUser]);

  return (
    <div className="fs-page">
      <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <div>
          <p className="fs-kicker">Library</p>
          <h1 className="fs-page-title mt-2">Transcripts</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">Captions, uploads, and pasted scripts saved to this account.</p>
        </div>
        <Link href="/app/transcribe" className="text-sm font-medium text-ink underline-offset-4 hover:underline">
          + New transcript
        </Link>
      </div>
      {loading ? <p className="text-sm text-muted">Loading…</p> : null}
      {!loading && items.length === 0 ? (
        <Card className="p-6 text-sm text-muted sm:p-8">
          Nothing saved yet. Run a YouTube search and transcribe captions, or paste a script.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <Link key={item.id} href={`/app/transcripts/${item.id}`}>
              <Card className="h-full p-5 hover:border-black/15">
                <p className="text-sm font-medium text-ink">{item.title}</p>
                <p className="mt-2 line-clamp-3 text-sm text-muted">{item.text}</p>
                <p className="mt-3 text-xs text-muted">
                  {item.sourceKind.replaceAll("_", " ")} · {formatRelativeTime(item.createdAt)}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
