import type { Metadata } from "next";
import { TemplatesLibraryPage } from "@/components/library/templates-library-page";

export const metadata: Metadata = { title: "Templates" };

export default function TemplatesRoute() {
  return <TemplatesLibraryPage />;
}
