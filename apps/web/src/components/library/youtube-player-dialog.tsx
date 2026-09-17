"use client";

import { youtubeEmbedUrl } from "@findscribe/shared";
import type { NormalizedContent } from "@findscribe/shared";

export function YoutubePlayerDialog({
  item,
  onClose,
}: {
  item: NormalizedContent;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-surface shadow-[0_12px_32px_rgba(15,23,42,0.18)]">
        <div className="flex items-start justify-between gap-3 px-4 py-3">
          <p className="min-w-0 truncate text-sm font-medium text-ink">{item.title}</p>
          <button type="button" onClick={onClose} className="shrink-0 text-sm text-muted hover:text-ink">
            Close
          </button>
        </div>
        <div className="aspect-video bg-black">
          <iframe
            title={item.title}
            src={youtubeEmbedUrl(item.ref.sourceId)}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
        <div className="flex justify-end px-4 py-3">
          <a
            href={item.watchUrl}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-medium text-muted hover:text-ink"
          >
            Open on YouTube
          </a>
        </div>
      </div>
    </div>
  );
}
