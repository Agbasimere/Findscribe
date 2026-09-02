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
    cta: "Start Search",
    icon: Search,
    iconClass: "bg-red-50 text-brand",
  },
  {
    title: "Transcribe Video",
    body: "Upload a file, paste a URL, or pull videos from a supported channel.",
    href: "/app/transcribe",
    cta: "New Transcript",
    icon: FileText,
    iconClass: "bg-sky text-sky-deep",
  },
  {
    title: "Templatize Content",
    body: "Turn a winning video or transcript into a reusable fill-in-the-blank script.",
    href: "/app/templatize",
    cta: "Use templates",
    icon: Sparkles,
    iconClass: "bg-slate-100 text-slate-600",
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
    <div className="mx-auto max-w-[1180px] px-6 py-10 lg:px-10 lg:py-12">
      <section className="mb-10 text-center">
        <h1 className="text-[32px] font-bold tracking-tight text-ink md:text-[36px]">
          What would you like to do today?
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
          Search what’s winning, capture the transcript, and extract a structure you can reuse.
        </p>
      </section>

      <section className="mb-8 grid gap-5 md:grid-cols-3">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Card key={action.title} className="flex flex-col p-6">
              <span className={`mb-5 grid h-11 w-11 place-items-center rounded-xl ${action.iconClass}`}>
                <Icon className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <h2 className="text-[17px] font-semibold text-ink">{action.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{action.body}</p>
              <Link
                href={action.href}
                className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:text-brand-dark"
              >
                {action.cta} →
              </Link>
            </Card>
          );
        })}
      </section>

      <section className="grid gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
        <Card className="p-6">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink">Recent Activity</h2>
            <Link href="/app/activity" className="text-sm font-semibold text-brand">
              View All
            </Link>
          </div>
          <ActivityList
            items={recentActivity}
            empty="Your searches, transcripts, and templates will show up here after the first run."
          />
        </Card>

        <div className="space-y-5">
          <CreditsUsageCard />

          <Card className="p-6">
            <h2 className="text-base font-semibold text-ink">Saved Templates</h2>
            {savedTemplates.length === 0 ? (
              <p className="mt-4 text-sm text-muted">Save a template from a transcript to pin it here.</p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {savedTemplates.map((template) => (
                  <li key={template.id}>
                    <Link
                      href={template.href}
                      className="flex items-center gap-2 rounded-full bg-sky px-3.5 py-2.5 text-sm font-medium text-sky-deep hover:bg-[#dbeafe]"
                    >
                      <Bookmark className="h-4 w-4" />
                      {template.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/app/templatize" className="mt-4 inline-block text-sm font-semibold text-brand">
              + New Template
            </Link>
          </Card>
        </div>
      </section>
    </div>
  );
}
