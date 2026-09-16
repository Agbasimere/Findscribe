"use client";

import { ArrowUp, Loader2, Plus } from "lucide-react";
import { cn } from "@/lib/cn";

export function ChatComposer({
  value,
  onChange,
  onSubmit,
  pending = false,
  disabled = false,
  placeholder = "Find viral posts, transcribe a URL, or build a template…",
  variant = "app",
  submitOnEnter = true,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  pending?: boolean;
  disabled?: boolean;
  placeholder?: string;
  variant?: "app" | "landing" | "claude";
  submitOnEnter?: boolean;
}) {
  const blocked = pending || disabled || !value.trim();
  const landing = variant === "landing";
  const claude = variant === "claude";

  return (
    <form
      className={cn(
        "mx-auto flex w-full items-end gap-2 border",
        landing &&
          "max-w-[720px] rounded-[24px] border-black/10 bg-white px-3 py-2 shadow-[0_8px_30px_rgb(0_0_0/0.06)] sm:rounded-full sm:px-4",
        claude && "max-w-[720px] rounded-[28px] border-line bg-[var(--fs-composer)] px-3 py-2",
        !landing && !claude && "max-w-2xl rounded-[28px] border-line bg-white px-3 py-2",
      )}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(value);
      }}
    >
      {claude ? (
        <span className="mb-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted" aria-hidden>
          <Plus className="h-5 w-5" strokeWidth={1.6} />
        </span>
      ) : null}
      <textarea
        value={value}
        rows={1}
        placeholder={claude ? "Write a message…" : placeholder}
        className={cn(
          "max-h-40 flex-1 resize-none bg-transparent outline-none placeholder:text-muted-2",
          landing && "min-h-12 px-2 py-3 text-[16px] text-[#111]",
          claude && "min-h-10 px-1 py-2.5 text-[15px] text-ink placeholder:text-muted-2",
          !landing && !claude && "min-h-11 px-2 py-2.5 text-[15px] text-ink",
        )}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey && submitOnEnter) {
            event.preventDefault();
            onSubmit(value);
          }
        }}
      />
      <button
        type="submit"
        disabled={blocked}
        className={cn(
          "grid shrink-0 place-items-center rounded-full disabled:opacity-30",
          landing && "mb-0.5 h-11 w-11 bg-[#111] text-white",
          claude && "mb-0.5 h-8 w-8 bg-ink text-canvas",
          !landing && !claude && "mb-0.5 h-10 w-10 bg-[#111] text-white",
        )}
        aria-label="Send"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUp className="h-4 w-4" />}
      </button>
    </form>
  );
}
