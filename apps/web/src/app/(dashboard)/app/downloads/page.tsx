import type { Metadata } from "next";
import { DownloadsPage } from "@/components/library/downloads-page";

export const metadata: Metadata = { title: "Downloads" };

export default function DownloadsRoute() {
  return <DownloadsPage />;
}
