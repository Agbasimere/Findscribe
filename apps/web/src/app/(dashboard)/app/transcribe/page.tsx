import { Suspense } from "react";
import type { Metadata } from "next";
import { TranscribePage } from "@/components/transcribe/transcribe-page";

export const metadata: Metadata = { title: "Transcribe" };

export default function TranscribeRoute() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-muted">Loading…</div>}>
      <TranscribePage />
    </Suspense>
  );
}
