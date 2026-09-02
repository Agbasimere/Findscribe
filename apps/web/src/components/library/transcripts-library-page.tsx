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
    <div className="mx-auto max-w-[1180px] px-6 py-8 lg:px-10 lg:py-10">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-ink">Transcripts</h1>
          <p className="mt-1 text-sm text-muted">Captions, uploads, and pasted scripts saved to this account.</p>
        </div>
        <Link href="/app/transcribe" className="text-sm font-semibold text-brand">
          + New transcript
        </Link>
      </div>
      {loading ? <p className="text-sm text-muted">Loading…</p> : null}
      {!loading && items.length === 0 ? (
        <Card className="p-8 text-sm text-muted">
          Nothing saved yet. Run a YouTube search and transcribe captions, or paste a script.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <Link key={item.id} href={`/app/transcripts/${item.id}`}>
              <Card className="h-full p-5 hover:border-brand/40">
                <p className="text-sm font-semibold text-ink">{item.title}</p>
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
