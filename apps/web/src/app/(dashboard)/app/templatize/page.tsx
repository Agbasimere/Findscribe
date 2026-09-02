import type { Metadata } from "next";
import { TemplatizePage } from "@/components/templatize/templatize-page";

export const metadata: Metadata = { title: "Templatize" };

export default function TemplatizeRoute() {
  return <TemplatizePage />;
}
