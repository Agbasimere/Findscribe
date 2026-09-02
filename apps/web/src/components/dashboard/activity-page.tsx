"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { ActivityItem } from "@findscribe/shared";
import { Card } from "@/components/ui/card";
import { ActivityList } from "@/components/dashboard/activity-list";
import { useAuth } from "@/components/auth/auth-provider";
import { apiRequest } from "@/lib/api";

export function ActivityPage() {
  const { applyUser } = useAuth();
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void apiRequest<{ activity: ActivityItem[] }>("/api/library/activity").then((response) => {
      if (response.user) applyUser(response.user);
      setItems(response.activity ?? []);
      setLoading(false);
    });
  }, [applyUser]);

  return (
    <div className="mx-auto max-w-[760px] px-6 py-8 lg:px-10 lg:py-10">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Workspace</p>
      <h1 className="mt-2 text-[28px] font-bold tracking-tight text-ink">Recent activity</h1>
      <p className="mt-2 text-[15px] text-muted">
        Searches, transcripts, and templates from this account — not just caption history.
      </p>
      <Card className="mt-8 p-6">
        {loading ? (
          <p className="text-sm text-muted">Loading…</p>
        ) : (
          <ActivityList
            items={items}
            empty="No activity yet. Run a search, transcribe a video, or save a template."
          />
        )}
      </Card>
      <Link href="/app" className="mt-4 inline-block text-sm font-semibold text-brand">
        ← Back to home
      </Link>
    </div>
  );
}
