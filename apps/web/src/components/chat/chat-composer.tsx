"use client";

import { ArrowUp, Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { COMPOSER_PLATFORMS, COMPOSER_SERVICES, composerPlaceholder } from "@/lib/chat/intake-ui";
import type { ChatService, Platform } from "@findscribe/shared";

export function ChatComposer({
  value,
  onChange,
  onSubmit,
  pending = false,
  disabled = false,
  placeholder = "Find viral posts, transcribe a URL, or build a template…",
  variant = "app",
  submitOnEnter = true,
  guide,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  pending?: boolean;
  disabled?: boolean;
  placeholder?: string;
  variant?: "app" | "landing" | "claude";
  submitOnEnter?: boolean;
  guide?: {
    service: ChatService | "";
    platform: Platform | "";
    onService: (value: ChatService | "") => void;
    onPlatform: (value: Platform | "") => void;
  };
}) {
  const guided = Boolean(guide);
  const fieldsReady = !guided || Boolean(guide?.service && guide.platform && value.trim());
  const blocked = pending || disabled || !value.trim() || !fieldsReady;
  const landing = variant === "landing";
  const claude = variant === "claude";
  const promptPlaceholder = guided ? composerPlaceholder(guide?.service ?? "") : placeholder;

  function send() {
    if (blocked) return;
    onSubmit(value);
  }

  return (
    <form
      className={cn(
        "mx-auto flex w-full border",
        landing &&
          "max-w-[720px] items-end gap-2 rounded-[24px] border-lisa-line bg-lisa-paper px-3 py-2 shadow-[0_12px_40px_rgb(28_20_16/0.08)] sm:rounded-full sm:px-4",
        claude && "max-w-[720px] flex-col rounded-[28px] border-line bg-[var(--fs-composer)]",
        !landing && !claude && "max-w-2xl items-end gap-2 rounded-[28px] border-line bg-white px-3 py-2",
      )}
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
    >
      {guide ? (
        <div className="flex flex-wrap gap-2 border-b border-line px-3 pt-3 pb-2.5">
          <label className="min-w-[11rem] flex-1">
            <span className="mb-1 block text-[11px] text-muted-2">I want to</span>
            <select
              value={guide.service}
              required
              aria-required
              onChange={(event) => {
                guide.onService(event.target.value as ChatService | "");
                guide.onPlatform("");
              }}
              className="h-9 w-full rounded-xl border border-line bg-transparent px-3 text-[13px] text-ink outline-none"
            >
              <option value="">Select a job</option>
              {COMPOSER_SERVICES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          {guide.service ? (
            <label className="min-w-[11rem] flex-1">
              <span className="mb-1 block text-[11px] text-muted-2">Platform</span>
              <select
                value={guide.platform}
                required
                aria-required
                onChange={(event) => guide.onPlatform(event.target.value as Platform | "")}
                className="h-9 w-full rounded-xl border border-line bg-transparent px-3 text-[13px] text-ink outline-none"
              >
                <option value="">Select a platform</option>
                {COMPOSER_PLATFORMS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.live ? item.label : `${item.label} (soon)`}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>
      ) : null}

      <div className={cn("flex w-full items-end gap-2", claude && "px-3 py-2")}>
        <textarea
          value={value}
          rows={1}
          required={guided}
          aria-required={guided || undefined}
          placeholder={promptPlaceholder}
          className={cn(
            "max-h-40 flex-1 resize-none bg-transparent outline-none placeholder:text-muted-2",
            landing && "min-h-12 px-2 py-3 text-[16px] text-lisa-ink placeholder:text-lisa-muted",
            claude && "min-h-10 px-1 py-2.5 text-[15px] text-ink placeholder:text-muted-2",
            !landing && !claude && "min-h-11 px-2 py-2.5 text-[15px] text-ink",
          )}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && submitOnEnter) {
              event.preventDefault();
              send();
            }
          }}
        />
        <button
          type="submit"
          disabled={blocked}
          className={cn(
            "grid shrink-0 place-items-center rounded-full disabled:opacity-30",
            landing && "mb-0.5 h-11 w-11 bg-lisa-terracotta text-white",
            claude && "mb-0.5 h-8 w-8 bg-ink text-canvas",
            !landing && !claude && "mb-0.5 h-10 w-10 bg-[#111] text-white",
          )}
          aria-label="Send"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-4 w-4" />}
        </button>
      </div>
    </form>
  );
}
