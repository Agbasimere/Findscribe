"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import type { LibraryTemplate, LibraryTranscript } from "@findscribe/shared";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldLabel, Input } from "@/components/ui/input";
import { SelectBucket } from "@/components/ui/select-bucket";
import { GuestLimitGate } from "@/components/auth/guest-limit-gate";
import { CreditLimitGate } from "@/components/auth/credit-limit-gate";
import { useAuth } from "@/components/auth/auth-provider";
import { apiRequest, gateFromStatus } from "@/lib/api";

export function TemplatizePage() {
  const router = useRouter();
  const [transcripts, setTranscripts] = useState<LibraryTranscript[]>([]);
  const [transcriptId, setTranscriptId] = useState("");
  const [name, setName] = useState("");
  const [pastedText, setPastedText] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [gateOpen, setGateOpen] = useState(false);
  const [creditGateOpen, setCreditGateOpen] = useState(false);
  const { applyUser, user } = useAuth();
  const cost = user?.creditCosts.templatize ?? 1;

  useEffect(() => {
    void apiRequest<{ transcripts: LibraryTranscript[] }>("/api/transcripts").then((response) => {
      if (response.user) applyUser(response.user);
      setTranscripts(response.transcripts ?? []);
    });
  }, [applyUser]);

  async function onSubmit() {
    setPending(true);
    setError(null);
    const response = await apiRequest<{ template: LibraryTemplate }>("/api/templates", {
      method: "POST",
      body: JSON.stringify({
        idempotencyKey: crypto.randomUUID(),
        transcriptId: transcriptId || undefined,
        pastedText: pastedText.trim() || undefined,
        name: name.trim() || undefined,
      }),
    });
    setPending(false);
    if (response.user) applyUser(response.user);
    if (!response.ok) {
      const gate = gateFromStatus(response.status, response.code);
      if (gate === "guest-limit") setGateOpen(true);
      if (gate === "credit-limit") setCreditGateOpen(true);
      setError(response.error ?? "Could not build a template.");
      return;
    }
    router.push(`/app/templates/${response.template.id}`);
  }

  return (
    <div className="fs-page fs-page--mid">
      <p className="fs-kicker">Tools</p>
      <h1 className="fs-page-title mt-2">Templatize</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">
        Turn a YouTube transcript into a fill-in-the-blank structure. Gemini Flash does the
        pass when an API key is set; otherwise FindScribe uses the rule-based fallback.
      </p>

      <Card className="mt-6 p-4 sm:p-6">
        <FieldLabel>Saved transcript</FieldLabel>
        <SelectBucket
          value={transcriptId}
          onChange={setTranscriptId}
          placeholder="Select one, or paste text below"
          options={[
            { value: "", label: "Select one, or paste text below" },
            ...transcripts.map((item) => ({ value: item.id, label: item.title })),
          ]}
        />
        <div className="mt-4">
          <FieldLabel>Template name</FieldLabel>
          <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Engaging Hook Generator" />
        </div>
        <div className="mt-4">
          <FieldLabel>Or paste a script</FieldLabel>
          <textarea
            className="min-h-40 w-full rounded-xl border border-line px-3.5 py-3 text-sm outline-none focus:border-ink/25 focus:ring-2 focus:ring-ink/8"
            value={pastedText}
            onChange={(event) => setPastedText(event.target.value)}
            placeholder="Optional if you picked a transcript."
          />
        </div>
        <div className="mt-5 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          <p className="text-center text-xs text-muted sm:text-left">
            {user?.isAnonymous
              ? "Uses 1 of your free guest actions."
              : `Uses ${cost} credit${cost === 1 ? "" : "s"}.`}
          </p>
          <Button className="h-11 w-full px-5 sm:w-auto" loading={pending} onClick={() => void onSubmit()}>
            {pending ? null : <Sparkles className="h-4 w-4" />}
            {pending ? "Building…" : "Build template"}
          </Button>
        </div>
        {error ? <p className="mt-3 text-sm text-brand">{error}</p> : null}
      </Card>

      <GuestLimitGate open={gateOpen} onClose={() => setGateOpen(false)} />
      <CreditLimitGate open={creditGateOpen} onClose={() => setCreditGateOpen(false)} />
    </div>
  );
}
