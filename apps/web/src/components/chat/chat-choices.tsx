"use client";

import { cn } from "@/lib/cn";
import type { ChatChoice } from "@/lib/chat/types";

export function ChatChoices({
  choices,
  disabled,
  onPick,
}: {
  choices: ChatChoice[];
  disabled?: boolean;
  onPick: (choice: ChatChoice) => void;
}) {
  return (
    <ul className="mt-4 space-y-2">
      {choices.map((choice) => (
        <li key={choice.id}>
          <button
            type="button"
            disabled={disabled || choice.disabled}
            onClick={() => onPick(choice)}
            className={cn(
              "flex w-full items-start gap-2 rounded-xl border border-line px-3.5 py-2.5 text-left text-[15px] leading-snug text-ink hover:bg-[var(--fs-hover)] disabled:cursor-not-allowed disabled:opacity-50",
            )}
          >
            <span className="mt-0.5 text-muted-2" aria-hidden>
              ↳
            </span>
            <span>
              <span className="font-medium underline decoration-lisa-line underline-offset-4">{choice.label}</span>
              {choice.hint ? <span className="mt-0.5 block text-[13px] text-muted">{choice.hint}</span> : null}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
