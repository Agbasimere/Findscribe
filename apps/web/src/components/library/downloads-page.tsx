"use client";

import { useEffect, useState } from "react";
import { formatRelativeTime, type LibraryExport } from "@findscribe/shared";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/components/auth/auth-provider";
import { apiRequest } from "@/lib/api";

export function DownloadsPage() {
  const { applyUser } = useAuth();
  const [items, setItems] = useState<LibraryExport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void apiRequest<{ exports: LibraryExport[] }>("/api/exports").then((response) => {
      if (response.user) applyUser(response.user);
      setItems(response.exports ?? []);
      setLoading(false);
    });
  }, [applyUser]);

  return (
    <div className="mx-auto max-w-[1180px] px-6 py-8 lg:px-10 lg:py-10">
      <h1 className="text-[28px] font-bold tracking-tight text-ink">Downloads</h1>
      <p className="mt-1 text-sm text-muted">JSON exports of transcripts, templates, and extracts.</p>
      {loading ? <p className="mt-6 text-sm text-muted">Loading…</p> : null}
      {!loading && items.length === 0 ? (
        <Card className="mt-6 p-8 text-sm text-muted">
          Download a transcript or template to populate this list. Spreadsheet extract lands later.
        </Card>
      ) : (
        <ul className="mt-6 space-y-3">
          {items.map((item) => (
            <li key={item.id}>
              <Card className="flex items-center justify-between gap-4 p-4">
                <div>
                  <p className="text-sm font-semibold text-ink">{item.title}</p>
                  <p className="text-xs text-muted">
                    {item.kind} · {formatRelativeTime(item.createdAt)}
                  </p>
                </div>
                <a
                  href={`/api/exports/${item.id}`}
                  className="text-sm font-semibold text-brand"
                >
                  {item.filename}
                </a>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
