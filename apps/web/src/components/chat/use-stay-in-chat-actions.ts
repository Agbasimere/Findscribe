"use client";

import { useState } from "react";
import type { LibraryTemplate, LibraryTranscript, NormalizedContent } from "@findscribe/shared";
import { useOptionalWorkbench } from "@/components/chat/workbench-context";
import { useAuth } from "@/components/auth/auth-provider";
import { apiRequest, gateFromStatus } from "@/lib/api";

export function useStayInChatActions() {
  const workbench = useOptionalWorkbench();
  const { applyUser } = useAuth();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [gate, setGate] = useState<"guest-limit" | "credit-limit" | null>(null);
  const [recover, setRecover] = useState<NormalizedContent | null>(null);

  function applyGate(status: number, code?: string) {
    const next = gateFromStatus(status, code);
    if (next === "guest-limit" || next === "credit-limit") setGate(next);
    return next;
  }

  async function transcribeItem(item: NormalizedContent) {
    setBusyId(item.ref.sourceId);
    setError(null);
    workbench?.open({ kind: "working", title: item.title, label: "Pulling captions…" });
    const response = await apiRequest<{ transcript: LibraryTranscript }>("/api/transcripts", {
      method: "POST",
      body: JSON.stringify({
        idempotencyKey: crypto.randomUUID(),
        platform: item.ref.provider,
        sourceId: item.ref.sourceId,
        title: item.title,
      }),
    });
    setBusyId(null);
    if (response.user) applyUser(response.user);
    if (!response.ok) {
      applyGate(response.status, response.code);
      if (response.code === "NO_CAPTIONS") setRecover(item);
      setError(response.error ?? "Transcription failed.");
      workbench?.close();
      return null;
    }
    workbench?.open({
      kind: "transcript",
      title: response.transcript.title,
      transcript: response.transcript,
      content: item,
    });
    return response.transcript;
  }

  async function templatizeFromTranscript(transcript: LibraryTranscript, content?: NormalizedContent | null) {
    setBusyId(transcript.id);
    workbench?.open({ kind: "working", title: transcript.title, label: "Building a template…" });
    const response = await apiRequest<{ template: LibraryTemplate }>("/api/templates", {
      method: "POST",
      body: JSON.stringify({
        idempotencyKey: crypto.randomUUID(),
        transcriptId: transcript.id,
        name: `${transcript.title} template`,
      }),
    });
    setBusyId(null);
    if (response.user) applyUser(response.user);
    if (!response.ok) {
      applyGate(response.status, response.code);
      setError(response.error ?? "Templatize failed.");
      workbench?.open({
        kind: "transcript",
        title: transcript.title,
        transcript,
        content,
      });
      return null;
    }
    workbench?.open({
      kind: "template",
      title: response.template.name,
      template: response.template,
      content,
    });
    return response.template;
  }

  async function templatizeItem(item: NormalizedContent) {
    const transcript = await transcribeItem(item);
    if (!transcript) return null;
    return templatizeFromTranscript(transcript, item);
  }

  async function transcribeUrl(url: string, title?: string) {
    setBusyId(url);
    setError(null);
    workbench?.open({ kind: "working", title: title ?? "YouTube video", label: "Pulling captions…" });
    const response = await apiRequest<{ transcript: LibraryTranscript }>("/api/transcripts", {
      method: "POST",
      body: JSON.stringify({
        idempotencyKey: crypto.randomUUID(),
        url,
        title,
      }),
    });
    setBusyId(null);
    if (response.user) applyUser(response.user);
    if (!response.ok) {
      applyGate(response.status, response.code);
      setError(response.error ?? "Transcription failed.");
      workbench?.close();
      return null;
    }
    workbench?.open({
      kind: "transcript",
      title: response.transcript.title,
      transcript: response.transcript,
      content: response.transcript.content,
    });
    return response.transcript;
  }

  async function recoverSave(input: { pastedText?: string; filename?: string; fileText?: string }) {
    if (!recover) return null;
    const item = recover;
    setBusyId(item.ref.sourceId);
    setError(null);
    workbench?.open({ kind: "working", title: item.title, label: "Saving transcript…" });
    const response = await apiRequest<{ transcript: LibraryTranscript }>("/api/transcripts", {
      method: "POST",
      body: JSON.stringify({
        idempotencyKey: crypto.randomUUID(),
        platform: item.ref.provider,
        sourceId: item.ref.sourceId,
        title: item.title,
        pastedText: input.pastedText,
        captionFile:
          input.fileText && input.filename
            ? { filename: input.filename, text: input.fileText }
            : undefined,
      }),
    });
    setBusyId(null);
    if (response.user) applyUser(response.user);
    if (!response.ok) {
      applyGate(response.status, response.code);
      setError(response.error ?? "Could not save that transcript.");
      workbench?.close();
      return null;
    }
    setRecover(null);
    workbench?.open({
      kind: "transcript",
      title: response.transcript.title,
      transcript: response.transcript,
      content: item,
    });
    return response.transcript;
  }

  return {
    busyId,
    error,
    setError,
    gate,
    setGate,
    recover,
    setRecover,
    recoverSave,
    transcribeItem,
    templatizeItem,
    templatizeFromTranscript,
    transcribeUrl,
    watchItem: (item: NormalizedContent) => {
      workbench?.open({ kind: "watch", title: item.title, content: item });
    },
  };
}
