"use client";

import { useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ClipboardList,
  Crosshair,
  FileText,
  Link2,
  Loader2,
  Mic,
  Sparkles,
} from "lucide-react";
import { PlatformLogo } from "@/components/brand/platform-logos";
import { cn } from "@/lib/cn";
import {
  COMPOSER_PLATFORMS,
  COMPOSER_SERVICES,
  LISA_TEMPLATES,
  composerPlaceholder,
} from "@/lib/chat/intake-ui";
import type { ChatService, Platform } from "@findscribe/shared";

const PROMPT_MAX = 2000;

const SERVICE_ICONS = {
  find: Sparkles,
  transcribe: Mic,
  template: ClipboardList,
} as const;

export function LisaIntentPanel({
  value,
  onChange,
  onSubmit,
  service,
  platform,
  onService,
  onPlatform,
  pending = false,
  disabled = false,
  showTemplates = false,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  service: ChatService | "";
  platform: Platform | "";
  onService: (value: ChatService | "") => void;
  onPlatform: (value: Platform | "") => void;
  pending?: boolean;
  disabled?: boolean;
  showTemplates?: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [urlOpen, setUrlOpen] = useState(false);
  const [urlDraft, setUrlDraft] = useState("");
  const platformLive = COMPOSER_PLATFORMS.find((item) => item.id === platform)?.live === true;
  const ready = Boolean(service && platformLive && value.trim());
  const blocked = pending || disabled || !ready;

  function setPrompt(next: string) {
    onChange(next.slice(0, PROMPT_MAX));
  }

  function appendNote(note: string) {
    const next = value.trim() ? `${value.trim()}\n${note}` : note;
    setPrompt(next);
  }

  function addUrl() {
    const next = urlDraft.trim();
    if (!next) return;
    appendNote(next);
    setUrlDraft("");
    setUrlOpen(false);
  }

  function send() {
    if (blocked) return;
    onSubmit(value);
  }

  return (
    <div className="mx-auto w-full max-w-[720px]">
      <p className="mb-2 px-1 text-[12px] leading-5 text-lisa-muted">
        {ready
          ? "Ready — Deploy sends this goal, platform, and prompt to Lisa."
          : "Pick a goal, a platform, then write a prompt. Deploy unlocks when all three are set."}
      </p>
      <div className="rounded-[22px] border border-lisa-line bg-lisa-paper px-3 py-2.5 shadow-[0_10px_28px_rgb(28_20_16/0.06)]">
        <div className="flex flex-wrap gap-1.5">
          {COMPOSER_SERVICES.map((item) => {
            const Icon = SERVICE_ICONS[item.id];
            const active = service === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => onService(item.id)}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-medium transition",
                  active
                    ? "border-transparent bg-lisa-peach text-lisa-terracotta"
                    : "border-lisa-line bg-lisa-paper text-lisa-ink hover:border-lisa-peach",
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
                {item.label}
                {active ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
              </button>
            );
          })}
        </div>

        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {COMPOSER_PLATFORMS.map((item) => {
            const active = platform === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                disabled={!item.live}
                title={item.live ? item.label : `${item.label} — coming soon`}
                onClick={() => item.live && onPlatform(item.id)}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-medium transition",
                  !item.live && "cursor-not-allowed opacity-70",
                  active
                    ? "border-transparent bg-lisa-peach text-lisa-ink"
                    : "border-lisa-line bg-lisa-paper text-lisa-ink hover:border-lisa-peach disabled:hover:border-lisa-line",
                )}
              >
                <PlatformLogo platform={item.id} size={14} />
                {item.label}
                {!item.live ? <SoonBadge /> : null}
              </button>
            );
          })}
        </div>

        <div className="mt-2 flex items-end gap-2">
          <textarea
            value={value}
            rows={2}
            maxLength={PROMPT_MAX}
            placeholder={composerPlaceholder(service)}
            className="max-h-28 min-h-[44px] flex-1 resize-none bg-transparent px-1 py-1.5 text-[15px] leading-6 text-lisa-ink outline-none placeholder:text-lisa-muted/70"
            onChange={(event) => setPrompt(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                send();
              }
            }}
          />
          <button
            type="button"
            disabled={blocked}
            onClick={send}
            className="mb-0.5 inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-lisa-terracotta px-3.5 text-[13px] font-medium text-white transition hover:bg-lisa-terracotta-dark disabled:cursor-not-allowed disabled:opacity-35"
          >
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Deploy
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </div>

        {urlOpen ? (
          <form
            className="mb-2 flex items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              addUrl();
            }}
          >
            <input
              value={urlDraft}
              autoFocus
              placeholder="Paste a reference URL"
              className="h-8 flex-1 rounded-full border border-lisa-line bg-lisa-field px-3 text-[12px] text-lisa-ink outline-none placeholder:text-lisa-muted"
              onChange={(event) => setUrlDraft(event.target.value)}
            />
            <button
              type="submit"
              className="h-8 rounded-full bg-lisa-terracotta px-3 text-[12px] font-medium text-white"
            >
              Add
            </button>
          </form>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1">
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.doc,.docx,.txt,.md"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) appendNote(`[Attached: ${file.name}]`);
                event.target.value = "";
              }}
            />
            <ToolChip icon={FileText} label="Attach" onClick={() => fileRef.current?.click()} />
            <ToolChip icon={Link2} label="URL" onClick={() => setUrlOpen((open) => !open)} />
            <ToolChip icon={Mic} label="Audio" soon />
            <span className="ml-1 inline-flex items-center gap-1 text-[11px] text-lisa-muted">
              <Crosshair className="h-3 w-3 text-lisa-terracotta" strokeWidth={1.8} />
              PubMed & NIH
            </span>
          </div>
          <p className="text-[11px] text-lisa-muted">
            {value.length.toLocaleString()} / {PROMPT_MAX.toLocaleString()}
          </p>
        </div>
      </div>

      {showTemplates ? (
        <p className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-2 text-[12px] text-lisa-muted">
          <span>Recent templates:</span>
          {LISA_TEMPLATES.map((item, index) => (
            <span key={item.label} className="inline-flex items-center gap-2">
              {index > 0 ? <span className="text-lisa-muted/50">/</span> : null}
              <button
                type="button"
                onClick={() => setPrompt(item.text)}
                className="rounded-full bg-lisa-peach px-2.5 py-1 text-[12px] text-lisa-ink transition hover:brightness-95"
              >
                {item.label}
              </button>
            </span>
          ))}
        </p>
      ) : null}
    </div>
  );
}

function SoonBadge() {
  return (
    <span className="rounded-full bg-lisa-peach px-1.5 py-px text-[9px] font-semibold uppercase tracking-[0.06em] text-lisa-terracotta">
      Soon
    </span>
  );
}

function ToolChip({
  icon: Icon,
  label,
  onClick,
  soon = false,
}: {
  icon: typeof FileText;
  label: string;
  onClick?: () => void;
  soon?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={soon}
      title={soon ? `${label} — coming soon` : label}
      onClick={soon ? undefined : onClick}
      className={cn(
        "inline-flex h-7 items-center gap-1 rounded-full px-2 text-[11px] text-lisa-muted transition",
        soon ? "cursor-not-allowed opacity-70" : "hover:bg-lisa-field hover:text-lisa-ink",
      )}
    >
      <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
      {label}
      {soon ? <SoonBadge /> : null}
    </button>
  );
}
