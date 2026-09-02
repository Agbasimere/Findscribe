import Link from "next/link";
import { ArrowUpRight, FileText, Search, Sparkles } from "lucide-react";
import type { ActivityItem } from "@findscribe/shared";

const activityIcon = {
  transcript: FileText,
  search: Search,
  template: Sparkles,
} as const;

const activityMeta = {
  transcript: "Transcript generated",
  search: "Search saved",
  template: "Template saved",
} as const;

export function ActivityList({
  items,
  empty,
}: {
  items: ActivityItem[];
  empty: string;
}) {
  if (items.length === 0) {
    return <p className="py-6 text-sm text-muted">{empty}</p>;
  }

  return (
    <ul>
      {items.map((item, index) => {
        const Icon = activityIcon[item.kind];
        return (
          <li
            key={item.id}
            className={`flex items-center gap-3 py-4 ${index > 0 ? "border-t border-line" : ""}`}
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-canvas-2 text-slate-500">
              <Icon className="h-4 w-4" />
            </span>
            <Link href={item.href} className="min-w-0 flex-1 hover:text-brand">
              <p className="truncate text-sm font-semibold text-ink">{item.title}</p>
              <p className="mt-0.5 text-xs text-muted">
                {activityMeta[item.kind]} · {item.occurredAgo}
              </p>
            </Link>
            <Link
              href={item.href}
              className="grid h-8 w-8 place-items-center rounded-md text-slate-400 hover:bg-canvas hover:text-brand"
              aria-label={`Open ${item.title}`}
            >
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
