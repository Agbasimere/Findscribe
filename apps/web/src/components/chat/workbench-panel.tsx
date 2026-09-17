"use client";

import { useEffect, useState } from "react";
import { PanelRight, X } from "lucide-react";
import { youtubeEmbedUrl, type LibraryTemplate } from "@findscribe/shared";
import { Button } from "@/components/ui/button";
import { FieldLabel, Input } from "@/components/ui/input";
import { useAuth } from "@/components/auth/auth-provider";
import { useOptionalWorkbench, chatMark, type WorkbenchItem } from "@/components/chat/workbench-context";
import { apiRequest, downloadJsonFile } from "@/lib/api";

function WatchPane({ item }: { item: Extract<WorkbenchItem, { kind: "watch" }> }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="aspect-video shrink-0 bg-black">
        <iframe
          title={item.title}
          src={youtubeEmbedUrl(item.content.ref.sourceId)}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <p className="text-[15px] font-medium leading-snug text-lisa-ink">{item.content.title}</p>
        <p className="mt-1 text-sm text-lisa-muted">{item.content.creator.handle}</p>
        <a
          href={item.content.watchUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-block text-xs font-medium text-lisa-muted hover:text-lisa-ink"
        >
          Open on YouTube
        </a>
      </div>
    </div>
  );
}

function TranscriptPane({ item }: { item: Extract<WorkbenchItem, { kind: "transcript" }> }) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-4">
      <p className="text-[13px] text-lisa-muted">Captions</p>
      <p className="mt-1 text-[15px] font-medium leading-snug text-lisa-ink">{item.transcript.title}</p>
      <p className="mt-4 whitespace-pre-wrap text-[14px] leading-relaxed text-lisa-ink">{item.transcript.text}</p>
    </div>
  );
}

function TemplatePane({ item }: { item: Extract<WorkbenchItem, { kind: "template" }> }) {
  const { applyUser } = useAuth();
  const [name, setName] = useState(item.template.name);
  const [blanks, setBlanks] = useState(item.template.blanks);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const template = item.template;

  async function onSave() {
    setSaving(true);
    const response = await apiRequest<{ template: LibraryTemplate }>(`/api/templates/${template.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        name,
        schema: template.schema,
        blanks,
        transcriptId: template.transcriptId ?? undefined,
      }),
    });
    setSaving(false);
    if (response.user) applyUser(response.user);
    if (!response.ok) setError(response.error ?? "Could not save.");
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-4">
      <p className="text-[13px] text-muted">
        Template
        {template.engine === "gemini" ? " · Gemini" : template.engine === "heuristic" ? " · Rule-based" : ""}
      </p>
      <div className="mt-3">
        <FieldLabel>Name</FieldLabel>
        <Input value={name} onChange={(event) => setName(event.target.value)} />
      </div>
      <p className="mt-4 text-sm leading-relaxed text-muted">{template.schema.summary}</p>
      <div className="mt-4 space-y-2">
        {Object.entries(blanks).map(([key, value]) => (
          <label key={key} className="block text-xs text-muted">
            {key}
            <input
              value={value}
              onChange={(event) => setBlanks((current) => ({ ...current, [key]: event.target.value }))}
              className="mt-1 w-full rounded-lg border border-line px-2 py-1.5 text-sm text-ink"
            />
          </label>
        ))}
      </div>
      <p className="mt-4 text-sm leading-7 text-ink">{template.schema.fillInBlankScript}</p>
      <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted">
        {template.schema.contentStructure.map((entry) => (
          <li key={entry}>{entry}</li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button size="md" loading={saving} onClick={() => void onSave()}>
          Save
        </Button>
        <Button
          variant="outline"
          size="md"
          onClick={() => downloadJsonFile(`${template.name}.json`, template)}
        >
          Download JSON
        </Button>
      </div>
      {error ? <p className="mt-3 text-sm text-brand">{error}</p> : null}
    </div>
  );
}

function restoreLabel(item: WorkbenchItem | null, visible: boolean) {
  if (visible) return "Hide studio";
  if (!item) return "Open studio";
  if (item.kind === "watch") return "Show video";
  if (item.kind === "transcript") return "Show transcript";
  if (item.kind === "template") return "Show template";
  return "Show panel";
}

export function WorkbenchRestoreButton({ title }: { title?: string }) {
  const workbench = useOptionalWorkbench();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const mark = mounted && workbench ? chatMark(workbench.threadKey) : { bg: "#b85a38", fg: "#fffdf9" };
  const visible = Boolean(mounted && workbench?.visible);
  const label = restoreLabel(workbench?.item ?? null, visible);

  return (
    <button
      type="button"
      className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
      style={{ background: mark.bg, color: mark.fg }}
      aria-label={label}
      aria-pressed={visible}
      title={workbench?.item?.title ?? title ?? "Studio for this chat"}
      suppressHydrationWarning
      onClick={() => workbench?.toggle()}
    >
      <PanelRight className="h-4 w-4" strokeWidth={1.6} />
    </button>
  );
}

function EmptyPane({ threadKey, title }: { threadKey: string; title?: string }) {
  const mark = chatMark(threadKey);
  return (
    <div className="grid min-h-0 flex-1 place-items-center px-6 py-10 text-center">
      <div>
        <span
          className="mx-auto grid h-12 w-12 place-items-center rounded-2xl text-[18px] font-semibold"
          style={{ background: mark.bg, color: mark.fg }}
        >
          {mark.glyph}
        </span>
        <p className="mt-4 text-[15px] font-medium text-lisa-ink">{title ?? "This chat"}</p>
        <p className="mt-2 max-w-[16rem] text-[13px] leading-5 text-lisa-muted">
          Watch, captions, and templates for this thread stay here — unique to this chat.
        </p>
      </div>
    </div>
  );
}

export function ChatWorkbenchPanel({ title }: { title?: string }) {
  const workbench = useOptionalWorkbench();
  if (!workbench?.visible) return null;
  const { item, close, threadKey } = workbench;

  return (
    <>
      <button
        type="button"
        className="fixed inset-0 z-30 bg-[#1c1410]/30 lg:hidden"
        aria-label="Close panel"
        onClick={close}
      />
      <aside className="fixed inset-y-0 right-0 z-40 flex w-[min(100%,440px)] flex-col border-l border-lisa-line bg-lisa-paper lg:relative lg:z-0 lg:h-full lg:w-[min(440px,42vw)]">
        <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-lisa-line px-3">
          <p className="truncate text-[14px] text-lisa-ink">{item?.title ?? title ?? "Studio"}</p>
          <button
            type="button"
            className="grid h-8 w-8 place-items-center rounded-lg text-lisa-muted hover:bg-lisa-peach hover:text-lisa-ink"
            aria-label="Close panel"
            onClick={close}
          >
            <X className="h-4 w-4" strokeWidth={1.6} />
          </button>
        </div>
        {!item ? <EmptyPane threadKey={threadKey} title={title} /> : null}
        {item?.kind === "working" ? (
          <p className="p-4 text-sm text-lisa-muted">{item.label}</p>
        ) : null}
        {item?.kind === "watch" ? <WatchPane item={item} /> : null}
        {item?.kind === "transcript" ? <TranscriptPane item={item} /> : null}
        {item?.kind === "template" ? <TemplatePane key={item.template.id} item={item} /> : null}
      </aside>
    </>
  );
}
