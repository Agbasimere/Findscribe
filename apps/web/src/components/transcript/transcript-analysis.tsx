"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  BrainCircuit,
  ChevronDown,
  Download,
  Eye,
  FileText,
  Heart,
  ImageIcon,
  Mic,
  Sparkles,
} from "lucide-react";
import {
  buildTemplateFromTranscript,
  estimateWordsPerMinute,
  formatCompactNumber,
  overlayFromCues,
  type LibraryTemplate,
  type LibraryTranscript,
} from "@findscribe/shared";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/components/auth/auth-provider";
import { GuestLimitGate } from "@/components/auth/guest-limit-gate";
import { CreditLimitGate } from "@/components/auth/credit-limit-gate";
import { apiRequest, downloadJsonFile, gateFromStatus } from "@/lib/api";
import { cn } from "@/lib/cn";

export function TranscriptAnalysis({ id }: { id: string }) {
  const router = useRouter();
  const { applyUser } = useAuth();
  const [transcript, setTranscript] = useState<LibraryTranscript | null>(null);
  const [open, setOpen] = useState<string>("template");
  const [blanks, setBlanks] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [gateOpen, setGateOpen] = useState(false);
  const [creditGateOpen, setCreditGateOpen] = useState(false);

  useEffect(() => {
    void apiRequest<{ transcript: LibraryTranscript }>(`/api/transcripts/${id}`).then((response) => {
      if (response.user) applyUser(response.user);
      if (response.ok) setTranscript(response.transcript);
      else setError(response.error ?? "Transcript not found.");
    });
  }, [applyUser, id]);

  const derived = useMemo(() => {
    if (!transcript) return null;
    const built = buildTemplateFromTranscript({
      title: transcript.title,
      text: transcript.text,
      cues: transcript.cues,
    });
    return built;
  }, [transcript]);

  useEffect(() => {
    if (derived) setBlanks(derived.blanks);
  }, [derived]);

  const wpm = transcript ? estimateWordsPerMinute(transcript.cues, transcript.text) : null;
  const overlay = transcript
    ? overlayFromCues(transcript.cues, transcript.title)
    : "";

  async function saveTemplate() {
    if (!transcript || !derived) return;
    setPending(true);
    setError(null);
    const response = await apiRequest<{ template: LibraryTemplate }>("/api/templates", {
      method: "POST",
      body: JSON.stringify({
        idempotencyKey: crypto.randomUUID(),
        transcriptId: transcript.id,
        name: `${transcript.title} template`,
      }),
    });
    setPending(false);
    if (response.user) applyUser(response.user);
    if (!response.ok) {
      const gate = gateFromStatus(response.status, response.code);
      if (gate === "guest-limit") setGateOpen(true);
      if (gate === "credit-limit") setCreditGateOpen(true);
      setError(response.error ?? "Could not save template.");
      return;
    }
    router.push(`/app/templates/${response.template.id}`);
  }

  async function exportTranscript() {
    if (!transcript) return;
    const response = await apiRequest<{ export: { id: string; filename: string; body: string } }>(
      "/api/exports",
      {
        method: "POST",
        body: JSON.stringify({ kind: "transcript", id: transcript.id }),
      },
    );
    if (response.ok) {
      downloadJsonFile(response.export.filename, JSON.parse(response.export.body));
    } else {
      downloadJsonFile(`${transcript.title}.json`, transcript);
    }
  }

  if (error && !transcript) {
    return <p className="p-10 text-sm text-brand">{error}</p>;
  }
  if (!transcript || !derived) {
    return <p className="p-10 text-sm text-muted">Loading transcript…</p>;
  }

  const sections = [
    { id: "summary", title: "Video Summary", icon: FileText, body: derived.schema.summary },
    { id: "visual", title: "Visual Hook (captions pass)", icon: ImageIcon, body: derived.schema.visualHook },
    { id: "verbal", title: "Verbal Hook & Transcript", icon: Mic, body: transcript.text },
  ] as const;

  const filledScript = derived.schema.fillInBlankScript.replace(/\[([^\]]+)\]/g, (full, value) => {
    const entry = Object.entries(blanks).find(([, current]) => current === value);
    return entry ? blanks[entry[0]] ?? value : full;
  });

  return (
    <div className="fs-page">
      <p className="fs-kicker">
        Transcription · {transcript.sourceKind.replaceAll("_", " ")}
      </p>

      <div className="mt-2 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <h1 className="fs-page-title max-w-3xl break-words">{transcript.title}</h1>
        <div className="flex w-full shrink-0 flex-wrap gap-2 sm:w-auto">
          <Button variant="outline" className="h-10 flex-1 sm:flex-none" onClick={() => void exportTranscript()}>
            <Download className="h-4 w-4" />
            Download
          </Button>
          <Button
            variant="outline"
            className="h-10 flex-1 sm:flex-none"
            onClick={() => void saveTemplate()}
            loading={pending}
          >
            <Bookmark className="h-4 w-4" />
            Save
          </Button>
          <Button className="h-10 w-full sm:w-auto" onClick={() => void saveTemplate()} loading={pending}>
            <Sparkles className="h-4 w-4" />
            Templatize
          </Button>
        </div>
      </div>
      {error ? <p className="mt-3 text-sm text-brand">{error}</p> : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(280px,0.9fr)_minmax(0,1.2fr)]">
        <Card className="flex flex-col items-center overflow-hidden p-4 sm:p-6">
          <div className="relative w-full max-w-[220px] rounded-[32px] border-[8px] border-ink bg-ink p-1 shadow-xl">
            <div className="overflow-hidden rounded-[22px] bg-gradient-to-b from-slate-700 to-slate-900">
              <div className="flex h-[390px] flex-col items-center justify-center px-4 text-center">
                {transcript.content?.thumbnailUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={transcript.content.thumbnailUrl}
                    alt=""
                    className="mb-4 h-28 w-28 rounded-full object-cover"
                  />
                ) : (
                  <div className="mb-6 h-28 w-28 rounded-full bg-gradient-to-br from-amber-200 to-rose-300" />
                )}
                <p className="text-lg font-bold leading-snug text-white">{overlay}</p>
                <div className="mt-10 flex w-full justify-between px-2 text-[10px] font-medium text-white/80">
                  <span>Summary</span>
                  <span>Insights</span>
                  <span>Transcript</span>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-sm text-slate-600 sm:gap-6">
            <span className="inline-flex items-center gap-1.5">
              <Eye className="h-4 w-4" />
              {transcript.content
                ? `${formatCompactNumber(transcript.content.viewCount)} Views`
                : "Uploaded"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Heart className="h-4 w-4" />
              {transcript.content
                ? `${formatCompactNumber(transcript.content.likeCount)} Likes`
                : transcript.language}
            </span>
          </div>
        </Card>

        <div className="space-y-3">
          <div className="rounded-[16px] bg-gradient-to-r from-sky-100 via-indigo-50 to-rose-50 p-5">
            <div className="mb-2 flex items-center gap-2 text-ink">
              <BrainCircuit className="h-5 w-5 text-indigo-500" />
              <h2 className="text-[15px] font-medium">Structural Breakdown</h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-600">
              Built from captions and heuristics — not an LLM. {derived.schema.viralTechniques.join(" · ")}.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-surface/80 px-3 py-1 text-xs font-medium text-slate-600">
                {transcript.cues.length} caption cues
              </span>
              {wpm ? (
                <span className="rounded-full bg-surface/80 px-3 py-1 text-xs font-medium text-slate-600">
                  Pacing: {wpm} wpm
                </span>
              ) : null}
            </div>
          </div>

          {sections.map((section) => {
            const Icon = section.icon;
            const expanded = open === section.id;
            return (
              <div key={section.id} className="overflow-hidden rounded-[14px] border border-line bg-surface">
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
                  onClick={() => setOpen(expanded ? "" : section.id)}
                  aria-expanded={expanded}
                >
                  <Icon className="h-4 w-4 text-slate-500" />
                  <span className="flex-1 text-sm font-medium text-ink">{section.title}</span>
                  <ChevronDown className={cn("h-4 w-4 text-slate-400 transition", expanded && "rotate-180")} />
                </button>
                {expanded ? (
                  <p className="max-h-64 overflow-auto border-t border-line px-4 py-3 text-sm leading-relaxed text-muted">
                    {section.body}
                  </p>
                ) : null}
              </div>
            );
          })}

          <div
            className={cn(
              "overflow-hidden rounded-2xl border bg-surface",
              open === "template" ? "border-ink" : "border-black/[0.06]",
            )}
          >
            <button
              type="button"
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
              onClick={() => setOpen(open === "template" ? "" : "template")}
              aria-expanded={open === "template"}
            >
              <Sparkles className="h-4 w-4 text-ink" />
              <span className="flex-1 text-sm font-medium text-ink">Fill-in-the-blank template</span>
              <ChevronDown
                className={cn("h-4 w-4 text-muted transition", open === "template" && "rotate-180")}
              />
            </button>
            {open === "template" ? (
              <div className="border-t border-black/[0.06] px-4 py-4 sm:px-5 sm:py-5">
                <p className="text-sm text-muted">
                  Bracketed values were pulled from the transcript. Edit them, then save to your library.
                </p>
                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                  {Object.entries(blanks).map(([key, value]) => (
                    <label key={key} className="flex min-w-0 flex-col gap-1 text-xs text-muted sm:inline">
                      {key}
                      <input
                        value={value}
                        onChange={(event) =>
                          setBlanks((current) => ({ ...current, [key]: event.target.value }))
                        }
                        className="w-full rounded-lg border border-line px-2 py-1 text-sm text-ink sm:ml-2 sm:w-auto"
                      />
                    </label>
                  ))}
                </div>
                <p className="mt-5 text-sm leading-7 text-ink">{filledScript}</p>
                <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted">
                  {derived.schema.contentStructure.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end sm:gap-4">
                  <button type="button" className="text-sm font-medium text-muted" onClick={() => router.push("/app/transcripts")}>
                    Cancel
                  </button>
                  <Button className="h-10 w-full sm:w-auto" loading={pending} onClick={() => void saveTemplate()}>
                    Save template to library
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <GuestLimitGate open={gateOpen} onClose={() => setGateOpen(false)} />
      <CreditLimitGate open={creditGateOpen} onClose={() => setCreditGateOpen(false)} />
    </div>
  );
}
