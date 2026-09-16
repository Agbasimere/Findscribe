"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatRelativeTime, type LibraryTemplate } from "@findscribe/shared";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/components/auth/auth-provider";
import { apiRequest } from "@/lib/api";

export function TemplatesLibraryPage() {
  const { applyUser } = useAuth();
  const [items, setItems] = useState<LibraryTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void apiRequest<{ templates: LibraryTemplate[] }>("/api/templates").then((response) => {
      if (response.user) applyUser(response.user);
      setItems(response.templates ?? []);
      setLoading(false);
    });
  }, [applyUser]);

  return (
    <div className="fs-page">
      <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <div>
          <p className="fs-kicker">Library</p>
          <h1 className="fs-page-title mt-2">Templates</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">Fill-in-the-blank scripts saved from transcripts.</p>
        </div>
        <Link href="/app/templatize" className="text-sm font-medium text-ink underline-offset-4 hover:underline">
          + New template
        </Link>
      </div>
      {loading ? <p className="text-sm text-muted">Loading…</p> : null}
      {!loading && items.length === 0 ? (
        <Card className="p-6 text-sm text-muted sm:p-8">
          No templates yet. Open a transcript and click Save Template to Library.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <Link key={item.id} href={`/app/templates/${item.id}`}>
              <Card className="h-full p-5 hover:border-black/15">
                <p className="text-sm font-medium text-ink">{item.name}</p>
                <p className="mt-2 line-clamp-3 text-sm text-muted">{item.schema.summary}</p>
                <p className="mt-3 text-xs text-muted">{formatRelativeTime(item.createdAt)}</p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
