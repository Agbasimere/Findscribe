import { Suspense } from "react";
import type { Metadata } from "next";
import { ViralSearchPage } from "@/components/viral-search/viral-search-page";

export const metadata: Metadata = { title: "Viral Searches" };

export default function ViralSearchesRoute() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-muted">Loading search…</div>}>
      <ViralSearchPage />
    </Suspense>
  );
}
