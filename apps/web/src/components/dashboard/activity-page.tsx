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
    <div className="fs-page fs-page--mid">
      <p className="fs-kicker">Workspace</p>
      <h1 className="fs-page-title mt-2">Recent activity</h1>
      <p className="mt-2 text-[15px] text-muted">
        Searches, transcripts, and templates from this account — not just caption history.
      </p>
      <Card className="mt-8 p-4 sm:p-6">
        {loading ? (
          <p className="text-sm text-muted">Loading…</p>
        ) : (
          <ActivityList
            items={items}
            empty="No activity yet. Run a search, transcribe a video, or save a template."
          />
        )}
      </Card>
      <Link href="/app/home" className="mt-4 inline-block text-sm font-medium text-ink underline-offset-4 hover:underline">
        ← Back to studio
      </Link>
    </div>
  );
}
