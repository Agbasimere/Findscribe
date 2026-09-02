import type { Metadata } from "next";
import { TranscriptAnalysis } from "@/components/transcript/transcript-analysis";

export const metadata: Metadata = { title: "Transcription Analysis" };

export default async function TranscriptDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TranscriptAnalysis id={id} />;
}
