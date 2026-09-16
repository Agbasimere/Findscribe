"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FileText, Link2, Type, Upload } from "lucide-react";
import type { LibraryTranscript } from "@findscribe/shared";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldLabel, Input } from "@/components/ui/input";
import { GuestLimitGate } from "@/components/auth/guest-limit-gate";
import { CreditLimitGate } from "@/components/auth/credit-limit-gate";
import { useAuth } from "@/components/auth/auth-provider";
import { apiRequest, gateFromStatus } from "@/lib/api";

type Mode = "url" | "upload" | "paste";

export function TranscribePage() {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<Mode>("url");
  const [url, setUrl] = useState(
    params.get("video")
      ? `https://www.youtube.com/watch?v=${params.get("video")}`
      : "",
  );
  const [title, setTitle] = useState("");
  const [pastedText, setPastedText] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileText, setFileText] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [gateOpen, setGateOpen] = useState(false);
  const [creditGateOpen, setCreditGateOpen] = useState(false);
  const { applyUser, user } = useAuth();
  const cost = user?.creditCosts.transcribe ?? 1;
  const videoParam = params.get("video");

  const modes = useMemo(
    () =>
      [
        { id: "url" as const, label: "YouTube URL", icon: Link2 },
        { id: "upload" as const, label: "Caption file", icon: Upload },
        { id: "paste" as const, label: "Paste text", icon: Type },
      ] as const,
    [],
  );

  async function onSubmit() {
    setPending(true);
    setError(null);
    const body: Record<string, unknown> = {
      idempotencyKey: crypto.randomUUID(),
      title: title.trim() || undefined,
      platform: "youtube",
      sourceId: videoParam || undefined,
    };
    if (mode === "url") body.url = url.trim();
    if (mode === "paste") body.pastedText = pastedText.trim();
    if (mode === "upload") {
      body.captionFile = { filename: fileName || "transcript.txt", text: fileText };
    }

    const response = await apiRequest<{ transcript: LibraryTranscript }>("/api/transcripts", {
      method: "POST",
      body: JSON.stringify(body),
    });
    setPending(false);
    if (response.user) applyUser(response.user);
    if (!response.ok) {
      const gate = gateFromStatus(response.status, response.code);
      if (gate === "guest-limit") setGateOpen(true);
      if (gate === "credit-limit") setCreditGateOpen(true);
      if (response.code === "NO_CAPTIONS") {
        setMode("paste");
        setError(
          "YouTube blocked the caption file. Open the video, use … → Show transcript, copy it, and paste it below.",
        );
      } else {
        setError(response.error ?? "Could not transcribe.");
      }
      return;
    }
    router.push(`/app/transcripts/${response.transcript.id}`);
  }

  return (
    <div className="fs-page fs-page--mid">
      <p className="fs-kicker">Tools</p>
      <h1 className="fs-page-title mt-2">Transcribe</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">
        Pulls public YouTube captions through the mobile player. If a video has no captions, paste the on-page transcript or upload an SRT/VTT. Speech-to-text from raw audio waits until you add an AI key.
      </p>

      <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
        {modes.map((item) => {
          const Icon = item.icon;
          const selected = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`fs-card flex flex-col items-center gap-2 px-1.5 py-3 text-center text-[11px] font-medium leading-tight sm:px-3 sm:py-4 sm:text-sm ${
                selected ? "border-ink" : ""
              }`}
            >
              <Icon className={`h-5 w-5 ${selected ? "text-ink" : "text-slate-500"}`} />
              {item.label}
            </button>
          );
        })}
      </div>

      <Card className="mt-6 p-4 sm:p-6">
        {mode === "url" ? (
          <>
            <FieldLabel>YouTube video URL</FieldLabel>
            <Input
              placeholder="https://www.youtube.com/watch?v=…"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
            />
            <p className="mt-2 text-xs text-muted">
              Channel URLs are resolved, but transcription runs on a single video. Search the channel from Viral Creators first if you need a list.
            </p>
          </>
        ) : null}
        {mode === "upload" ? (
          <>
            <FieldLabel>SRT, VTT, or TXT</FieldLabel>
            <input
              type="file"
              accept=".srt,.vtt,.txt,text/plain"
              className="block w-full text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-sky file:px-3 file:py-2 file:text-sm file:font-medium file:text-sky-deep"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                setFileName(file.name);
                void file.text().then(setFileText);
              }}
            />
            {fileName ? <p className="mt-2 text-xs text-muted">Loaded {fileName}.</p> : null}
          </>
        ) : null}
        {mode === "paste" ? (
          <>
            <FieldLabel>Transcript text</FieldLabel>
            <textarea
              className="min-h-40 w-full rounded-xl border border-line px-3.5 py-3 text-sm outline-none focus:border-ink/25 focus:ring-2 focus:ring-ink/8"
              placeholder="Paste a script or captions…"
              value={pastedText}
              onChange={(event) => setPastedText(event.target.value)}
            />
          </>
        ) : null}
        <div className="mt-4">
          <FieldLabel>Title (optional)</FieldLabel>
          <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="How I scaled to $10k/mo" />
        </div>
        <div className="mt-5 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          <p className="text-center text-xs text-muted sm:text-left">
            {user?.isAnonymous
              ? "Uses 1 of your free guest actions."
              : `Uses ${cost} credit${cost === 1 ? "" : "s"}. Existing videos are reused for free.`}
          </p>
          <Button className="h-11 w-full px-5 sm:w-auto" loading={pending} onClick={() => void onSubmit()}>
            {pending ? null : <FileText className="h-4 w-4" />}
            {pending ? "Transcribing…" : "Save transcript"}
          </Button>
        </div>
        {error ? <p className="mt-3 text-sm text-brand">{error}</p> : null}
      </Card>

      <GuestLimitGate open={gateOpen} onClose={() => setGateOpen(false)} />
      <CreditLimitGate open={creditGateOpen} onClose={() => setCreditGateOpen(false)} />
    </div>
  );
}
