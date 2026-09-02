import type { Metadata } from "next";
import { TranscriptsLibraryPage } from "@/components/library/transcripts-library-page";

export const metadata: Metadata = { title: "Transcripts" };

export default function TranscriptsRoute() {
  return <TranscriptsLibraryPage />;
}
