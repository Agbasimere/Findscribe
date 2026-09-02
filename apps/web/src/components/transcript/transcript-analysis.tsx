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
    <div className="mx-auto max-w-[1180px] px-6 py-8 lg:px-10 lg:py-9">
      <p className="text-[11px] font-semibold tracking-[0.14em] text-muted">
        TRANSCRIPTION ANALYSIS <span className="text-muted-2">›</span>{" "}
        <span className="text-brand">{transcript.sourceKind.replaceAll("_", " ").toUpperCase()}</span>
      </p>

      <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <h1 className="font-serif text-[34px] font-bold leading-tight tracking-tight text-ink md:text-[40px]">
          “{transcript.title}”
        </h1>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button variant="outline" className="h-10 rounded-[10px] border-line text-ink" onClick={() => void exportTranscript()}>
            <Download className="h-4 w-4" />
            Download
          </Button>
          <Button
            variant="outline"
            className="h-10 rounded-[10px] border-line text-ink"
            onClick={() => void saveTemplate()}
            loading={pending}
          >
            <Bookmark className="h-4 w-4" />
            Save
          </Button>
          <Button className="h-10 rounded-[10px]" onClick={() => void saveTemplate()} loading={pending}>
            <Sparkles className="h-4 w-4" />
            Templatize
          </Button>
        </div>
      </div>
      {error ? <p className="mt-3 text-sm text-brand">{error}</p> : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(280px,0.9fr)_minmax(0,1.2fr)]">
        <Card className="flex flex-col items-center p-6">
          <div className="relative w-[220px] rounded-[32px] border-[8px] border-ink bg-ink p-1 shadow-xl">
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
          <div className="mt-5 flex items-center gap-6 text-sm text-slate-600">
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
              <h2 className="text-[15px] font-semibold">Structural Breakdown</h2>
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
                  <span className="flex-1 text-sm font-semibold text-ink">{section.title}</span>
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
              "overflow-hidden rounded-[14px] border bg-surface",
              open === "template" ? "border-brand" : "border-line",
            )}
          >
            <button
              type="button"
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
              onClick={() => setOpen(open === "template" ? "" : "template")}
              aria-expanded={open === "template"}
            >
              <Sparkles className="h-4 w-4 text-brand" />
              <span className="flex-1 text-sm font-semibold text-brand">Fill-In-The-Blank Template</span>
              <ChevronDown
                className={cn("h-4 w-4 text-brand transition", open === "template" && "rotate-180")}
              />
            </button>
            {open === "template" ? (
              <div className="border-t border-brand/20 px-5 py-5">
                <p className="text-sm text-muted">
                  Bracketed values were pulled from the transcript. Edit them, then save to your library.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {Object.entries(blanks).map(([key, value]) => (
                    <label key={key} className="text-xs text-muted">
                      {key}
                      <input
                        value={value}
                        onChange={(event) =>
                          setBlanks((current) => ({ ...current, [key]: event.target.value }))
                        }
                        className="ml-2 rounded-md border border-brand/70 px-2 py-1 text-sm text-ink"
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
                <div className="mt-6 flex items-center justify-end gap-4">
                  <button type="button" className="text-sm font-medium text-muted" onClick={() => router.push("/app/transcripts")}>
                    Cancel
                  </button>
                  <Button variant="navy" className="h-10 rounded-[10px] px-4" loading={pending} onClick={() => void saveTemplate()}>
                    Save Template to Library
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
