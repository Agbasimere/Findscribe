"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, FileText, Upload } from "lucide-react";
import type { NormalizedContent } from "@findscribe/shared";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/input";

export function CaptionRecover({
  item,
  pending,
  onClose,
  onSave,
}: {
  item: NormalizedContent;
  pending: boolean;
  onClose: () => void;
  onSave: (input: { pastedText?: string; filename?: string; fileText?: string }) => void;
}) {
  const [pastedText, setPastedText] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileText, setFileText] = useState("");

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-surface p-4 shadow-[0_24px_80px_rgb(15_23_42/0.25)] sm:p-6">
        <h3 className="text-lg font-medium text-ink">Captions are blocked on this video</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          YouTube listed captions but would not send the caption file. Open the video, click{" "}
          <span className="font-medium text-ink">… → Show transcript</span>, copy it, and paste it here. Or upload an
          SRT/VTT. Credits are not charged until this saves.
        </p>
        <p className="mt-2 truncate text-sm font-medium text-ink">{item.title}</p>
        <Link
          href={item.watchUrl}
          target="_blank"
          className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-ink underline-offset-4 hover:underline"
        >
          Open on YouTube
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <div className="mt-4">
          <FieldLabel>Paste transcript</FieldLabel>
          <textarea
            className="min-h-36 w-full rounded-xl border border-line px-3.5 py-3 text-sm outline-none focus:border-ink/25 focus:ring-2 focus:ring-ink/8"
            placeholder="Paste the YouTube transcript…"
            value={pastedText}
            onChange={(event) => setPastedText(event.target.value)}
          />
        </div>
        <div className="mt-3">
          <FieldLabel>Or upload SRT / VTT / TXT</FieldLabel>
          <label className="flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-line px-3 text-sm text-muted hover:bg-canvas">
            <Upload className="h-4 w-4" />
            {fileName || "Choose a caption file"}
            <input
              type="file"
              accept=".srt,.vtt,.txt,text/plain"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                setFileName(file.name);
                void file.text().then(setFileText);
              }}
            />
          </label>
        </div>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button
            loading={pending}
            disabled={!pastedText.trim() && !fileText}
            onClick={() =>
              onSave({
                pastedText: pastedText.trim() || undefined,
                filename: fileName || undefined,
                fileText: fileText || undefined,
              })
            }
          >
            {pending ? null : <FileText className="h-4 w-4" />}
            Save transcript
          </Button>
        </div>
      </div>
    </div>
  );
}
