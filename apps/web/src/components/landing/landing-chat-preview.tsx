"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChatComposer } from "@/components/chat/chat-composer";
import { STARTER_PROMPTS } from "@/lib/chat/types";
import { cn } from "@/lib/cn";

export function LandingChatPreview({ tone = "light" }: { tone?: "light" | "dark" }) {
  const router = useRouter();
  const [draft, setDraft] = useState("");
  const dark = tone === "dark";

  function goToWorkspace() {
    router.push("/app");
  }

  return (
    <div className="w-full max-w-[720px]">
      <ChatComposer
        variant="landing"
        value={draft}
        onChange={setDraft}
        onSubmit={goToWorkspace}
        placeholder="Find viral YouTube videos about personal finance…"
      />
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt.label}
            type="button"
            onClick={goToWorkspace}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition duration-300 hover:-translate-y-0.5",
              dark
                ? "border-white/20 bg-white/5 text-white hover:bg-white/12"
                : "border-black/10 bg-white text-[#111] hover:bg-[#f4f4f2]",
            )}
          >
            {prompt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
