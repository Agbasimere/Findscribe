import type { Metadata } from "next";
import { TemplateEditor } from "@/components/library/template-editor";

export const metadata: Metadata = { title: "Template" };

export default async function TemplateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TemplateEditor id={id} />;
}
