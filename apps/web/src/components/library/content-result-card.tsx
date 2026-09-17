"use client";

import { BadgeCheck, FileSpreadsheet, Play, Sparkles } from "lucide-react";
import { contentToCard, type NormalizedContent } from "@findscribe/shared";
import { cn } from "@/lib/cn";

export function ContentResultCard({
  source,
  busy,
  onWatch,
  onExtract,
  onTemplate,
  onTranscribe,
}: {
  source: NormalizedContent;
  busy?: boolean;
  onWatch: () => void;
  onExtract: () => void;
  onTemplate: () => void;
  onTranscribe: () => void;
}) {
  const item = contentToCard(source);

  return (
    <article className="overflow-hidden rounded-2xl border border-lisa-line bg-lisa-paper shadow-[0_8px_24px_rgb(28_20_16/0.05)]">
      <button type="button" onClick={onWatch} className="relative block aspect-[16/10] w-full bg-lisa-field">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.thumbnailUrl} alt="" className="h-full w-full object-cover" />
        <span className="absolute inset-0 bg-gradient-to-t from-[#1c1410]/45 via-transparent to-transparent" />
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-lisa-terracotta text-white shadow-[0_8px_20px_rgb(184_90_56/0.45)]">
            <Play className="h-3.5 w-3.5 fill-white" />
          </span>
        </span>
        <span className="absolute bottom-2.5 right-2.5 rounded-full bg-[#1c1410]/80 px-2 py-0.5 text-[10px] font-medium tracking-wide text-white">
          {item.durationLabel}
        </span>
      </button>
      <div className="px-3.5 pb-3.5 pt-3">
        <div className="mb-2 flex items-center gap-2">
          {item.creatorAvatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.creatorAvatarUrl}
              alt=""
              width={24}
              height={24}
              className="h-6 w-6 rounded-full object-cover ring-1 ring-lisa-line"
            />
          ) : (
            <span className="grid h-6 w-6 place-items-center rounded-full bg-lisa-peach text-[10px] font-medium text-lisa-terracotta">
              {item.creatorHandle.slice(0, 1)}
            </span>
          )}
          <span className="min-w-0 truncate text-[12px] font-medium text-lisa-ink">{item.creatorHandle}</span>
          {item.verified ? <BadgeCheck className="h-3.5 w-3.5 fill-lisa-terracotta text-lisa-paper" /> : null}
        </div>
        <p className="line-clamp-2 min-h-10 text-[13px] font-medium leading-snug text-lisa-ink">{item.title}</p>
        <div className="mt-3 flex items-center gap-3 text-[11px] text-lisa-muted">
          <span>{item.viewsLabel} views</span>
          <span className="h-1 w-1 rounded-full bg-lisa-line" />
          <span>{item.likesLabel} likes</span>
          <span className="h-1 w-1 rounded-full bg-lisa-line" />
          <span>{item.commentsLabel} comments</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <ActionChip label="Watch" onClick={onWatch} />
          <ActionChip label={busy ? "Working…" : "Transcribe"} onClick={onTranscribe} disabled={busy} />
          <ActionChip
            icon={Sparkles}
            label="Template"
            onClick={onTemplate}
            disabled={busy}
          />
          <ActionChip icon={FileSpreadsheet} label="Extract" onClick={onExtract} disabled={busy} />
        </div>
      </div>
    </article>
  );
}

function ActionChip({
  label,
  onClick,
  disabled,
  icon: Icon,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  icon?: typeof Sparkles;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 items-center gap-1 rounded-full border border-lisa-line bg-lisa-cream px-2.5 text-[11px] font-medium text-lisa-ink transition hover:border-lisa-peach hover:bg-lisa-peach disabled:opacity-50",
      )}
    >
      {Icon ? <Icon className="h-3 w-3 text-lisa-terracotta" strokeWidth={1.8} /> : null}
      {label}
    </button>
  );
}
