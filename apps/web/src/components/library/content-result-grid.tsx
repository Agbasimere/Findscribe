"use client";

import { useState } from "react";
import type { NormalizedContent } from "@findscribe/shared";
import { CaptionRecover } from "@/components/transcribe/caption-recover";
import { GuestLimitGate } from "@/components/auth/guest-limit-gate";
import { CreditLimitGate } from "@/components/auth/credit-limit-gate";
import { ContentResultCard } from "@/components/library/content-result-card";
import { YoutubePlayerDialog } from "@/components/library/youtube-player-dialog";
import { useOptionalWorkbench } from "@/components/chat/workbench-context";
import { useStayInChatActions } from "@/components/chat/use-stay-in-chat-actions";
import { downloadJsonFile } from "@/lib/api";
import { cn } from "@/lib/cn";

export function ContentResultGrid({
  results,
  className,
}: {
  results: NormalizedContent[];
  className?: string;
}) {
  const workbench = useOptionalWorkbench();
  const actions = useStayInChatActions();
  const [watching, setWatching] = useState<NormalizedContent | null>(null);

  return (
    <>
      <div className={cn("grid gap-3 sm:grid-cols-2", className)}>
        {results.map((source) => (
          <ContentResultCard
            key={`${source.ref.provider}:${source.ref.sourceId}`}
            source={source}
            busy={actions.busyId === source.ref.sourceId}
            onWatch={() => {
              if (workbench) actions.watchItem(source);
              else setWatching(source);
            }}
            onExtract={() => downloadJsonFile(`${source.ref.sourceId}.json`, source)}
            onTemplate={() => void actions.templatizeItem(source)}
            onTranscribe={() => void actions.transcribeItem(source)}
          />
        ))}
      </div>
      {actions.error ? <p className="mt-3 text-sm text-brand">{actions.error}</p> : null}
      <GuestLimitGate open={actions.gate === "guest-limit"} onClose={() => actions.setGate(null)} />
      <CreditLimitGate open={actions.gate === "credit-limit"} onClose={() => actions.setGate(null)} />
      {watching ? <YoutubePlayerDialog item={watching} onClose={() => setWatching(null)} /> : null}
      {actions.recover ? (
        <CaptionRecover
          item={actions.recover}
          pending={actions.busyId === actions.recover.ref.sourceId}
          onClose={() => actions.setRecover(null)}
          onSave={(input) => void actions.recoverSave(input)}
        />
      ) : null}
    </>
  );
}
