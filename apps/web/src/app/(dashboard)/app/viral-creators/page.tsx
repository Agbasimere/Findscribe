import { Suspense } from "react";
import type { Metadata } from "next";
import { ViralCreatorsPage } from "@/components/viral-creators/viral-creators-page";

export const metadata: Metadata = { title: "Viral Creators" };

export default function ViralCreatorsRoute() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-muted">Loading creators…</div>}>
      <ViralCreatorsPage />
    </Suspense>
  );
}
