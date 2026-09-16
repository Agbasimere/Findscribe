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
    <div className="fs-page">
      <p className="fs-kicker">Library</p>
      <h1 className="fs-page-title mt-2">Downloads</h1>
      <p className="mt-1 text-sm text-muted">JSON exports of transcripts, templates, and extracts.</p>
      {loading ? <p className="mt-6 text-sm text-muted">Loading…</p> : null}
      {!loading && items.length === 0 ? (
        <Card className="mt-6 p-6 text-sm text-muted sm:p-8">
          Download a transcript or template to populate this list. Spreadsheet extract lands later.
        </Card>
      ) : (
        <ul className="mt-6 space-y-3">
          {items.map((item) => (
            <li key={item.id}>
              <Card className="flex flex-col items-start gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{item.title}</p>
                  <p className="text-xs text-muted">
                    {item.kind} · {formatRelativeTime(item.createdAt)}
                  </p>
                </div>
                <a
                  href={`/api/exports/${item.id}`}
                  className="break-all text-sm font-medium text-ink underline-offset-4 hover:underline"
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
