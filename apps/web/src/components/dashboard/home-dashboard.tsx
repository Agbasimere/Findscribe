"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, FileText, Search, Sparkles } from "lucide-react";
import type { ActivityItem, SavedTemplate } from "@findscribe/shared";
import { Card } from "@/components/ui/card";
import { ActivityList } from "@/components/dashboard/activity-list";
import { CreditsUsageCard } from "@/components/dashboard/credits-usage-card";
import { useAuth } from "@/components/auth/auth-provider";
import { apiRequest } from "@/lib/api";

const actions = [
  {
    title: "Find Viral Content",
    body: "Discover what’s trending across Instagram, TikTok, Facebook and YouTube.",
    href: "/app/viral-searches",
    cta: "Start search",
    icon: Search,
  },
  {
    title: "Transcribe Video",
    body: "Upload a file, paste a URL, or pull videos from a supported channel.",
    href: "/app/transcribe",
    cta: "New transcript",
    icon: FileText,
  },
  {
    title: "Templatize Content",
    body: "Turn a winning video or transcript into a reusable fill-in-the-blank script.",
    href: "/app/templatize",
    cta: "Use templates",
    icon: Sparkles,
  },
] as const;

export function HomeDashboard() {
  const { applyUser } = useAuth();
  const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([]);
  const [savedTemplates, setSavedTemplates] = useState<SavedTemplate[]>([]);

  useEffect(() => {
    void apiRequest<{ recentActivity: ActivityItem[]; savedTemplates: SavedTemplate[] }>(
      "/api/library/dashboard",
    ).then((response) => {
      if (response.user) applyUser(response.user);
      setRecentActivity(response.recentActivity ?? []);
      setSavedTemplates(response.savedTemplates ?? []);
    });
  }, [applyUser]);

  return (
    <div className="fs-page">
      <p className="fs-kicker">Workspace</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="fs-page-title">Studio</h1>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted">
            Search what’s winning, capture the transcript, and extract a structure you can reuse.
          </p>
        </div>
        <Link href="/app" className="text-[13px] font-medium text-ink underline-offset-4 hover:underline">
          Open a new chat
        </Link>
      </div>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Card key={action.title} className="flex flex-col p-5 sm:p-6">
              <span className="mb-5 grid h-10 w-10 place-items-center rounded-xl border border-black/[0.06] text-ink">
                <Icon className="h-4 w-4" strokeWidth={1.6} />
              </span>
              <h2 className="text-[17px] text-ink">{action.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{action.body}</p>
              <Link href={action.href} className="mt-5 text-sm font-medium text-ink underline-offset-4 hover:underline">
                {action.cta} →
              </Link>
            </Card>
          );
        })}
      </section>

      <section className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
        <Card className="p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-[15px] text-ink">Recent activity</h2>
            <Link href="/app/activity" className="text-[13px] font-medium text-ink underline-offset-4 hover:underline">
              View all
            </Link>
          </div>
          <ActivityList
            items={recentActivity}
            empty="Your searches, transcripts, and templates will show up here after the first run."
          />
        </Card>

        <div className="space-y-4">
          <CreditsUsageCard />

          <Card className="p-5 sm:p-6">
            <h2 className="text-[15px] text-ink">Saved templates</h2>
            {savedTemplates.length === 0 ? (
              <p className="mt-4 text-sm text-muted">Save a template from a transcript to pin it here.</p>
            ) : (
              <ul className="mt-4 space-y-2">
                {savedTemplates.map((template) => (
                  <li key={template.id}>
                    <Link
                      href={template.href}
                      className="flex items-center gap-2 rounded-xl border border-black/[0.06] px-3.5 py-2.5 text-sm font-medium text-ink hover:bg-canvas"
                    >
                      <Bookmark className="h-4 w-4" strokeWidth={1.6} />
                      {template.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/app/templatize" className="mt-4 inline-block text-sm font-medium text-ink underline-offset-4 hover:underline">
              + New template
            </Link>
          </Card>
        </div>
      </section>
    </div>
  );
}
