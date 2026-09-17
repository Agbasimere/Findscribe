"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Download } from "lucide-react";
import type { LibraryTemplate } from "@findscribe/shared";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FieldLabel, Input } from "@/components/ui/input";
import { useAuth } from "@/components/auth/auth-provider";
import { apiRequest, downloadJsonFile } from "@/lib/api";

export function TemplateEditor({ id }: { id: string }) {
  const router = useRouter();
  const { applyUser } = useAuth();
  const [template, setTemplate] = useState<LibraryTemplate | null>(null);
  const [name, setName] = useState("");
  const [blanks, setBlanks] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiRequest<{ template: LibraryTemplate }>(`/api/templates/${id}`).then((response) => {
      if (response.user) applyUser(response.user);
      if (!response.ok) {
        setError(response.error ?? "Template not found.");
        return;
      }
      setTemplate(response.template);
      setName(response.template.name);
      setBlanks(response.template.blanks);
    });
  }, [applyUser, id]);

  async function onSave() {
    if (!template) return;
    setSaving(true);
    const response = await apiRequest<{ template: LibraryTemplate }>(`/api/templates/${id}`, {
      method: "PATCH",
      body: JSON.stringify({
        name,
        schema: template.schema,
        blanks,
        transcriptId: template.transcriptId ?? undefined,
      }),
    });
    setSaving(false);
    if (response.user) applyUser(response.user);
    if (!response.ok) {
      setError(response.error ?? "Could not save.");
      return;
    }
    setTemplate(response.template);
  }

  async function onDownload() {
    if (!template) return;
    const response = await apiRequest<{ export: { filename: string; body: string } }>("/api/exports", {
      method: "POST",
      body: JSON.stringify({ kind: "template", id: template.id }),
    });
    if (response.ok) downloadJsonFile(response.export.filename, JSON.parse(response.export.body));
  }

  if (error && !template) return <p className="p-10 text-sm text-brand">{error}</p>;
  if (!template) return <p className="p-10 text-sm text-muted">Loading template…</p>;

  return (
    <div className="fs-page fs-page--mid">
      <p className="fs-kicker">
        Saved template
        {template.engine === "gemini"
          ? " · Gemini"
          : template.engine === "heuristic"
            ? " · Rule-based"
            : ""}
      </p>
      <h1 className="fs-page-title mt-2 break-words">{template.name}</h1>
      {template.engineNote ? (
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-brand">{template.engineNote}</p>
      ) : null}
      <Card className="mt-6 p-4 sm:p-6">
        <FieldLabel>Name</FieldLabel>
        <Input value={name} onChange={(event) => setName(event.target.value)} />
        <p className="mt-5 text-sm leading-relaxed text-muted">{template.schema.summary}</p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {Object.entries(blanks).map(([key, value]) => (
            <label key={key} className="flex min-w-0 flex-col gap-1 text-xs text-muted sm:inline">
              {key}
              <input
                value={value}
                onChange={(event) => setBlanks((current) => ({ ...current, [key]: event.target.value }))}
                className="w-full rounded-lg border border-line px-2 py-1 text-sm text-ink sm:ml-2 sm:w-auto"
              />
            </label>
          ))}
        </div>
        <p className="mt-5 text-sm leading-7 text-ink">{template.schema.fillInBlankScript}</p>
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted">
          {template.schema.contentStructure.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:flex-wrap sm:justify-end">
          <Button variant="outline" className="w-full sm:w-auto" onClick={() => void onDownload()}>
            <Download className="h-4 w-4" />
            Download JSON
          </Button>
          <Button variant="ghost" className="w-full sm:w-auto" onClick={() => router.push("/app/templates")}>
            Back
          </Button>
          <Button className="w-full sm:w-auto" loading={saving} onClick={() => void onSave()}>
            Save changes
          </Button>
        </div>
        {error ? <p className="mt-3 text-sm text-brand">{error}</p> : null}
      </Card>
    </div>
  );
}
