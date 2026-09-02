import { Card } from "@/components/ui/card";
import type { ReactNode } from "react";

export function PlaceholderPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-[1180px] px-6 py-10 lg:px-10">
      <h1 className="text-[28px] font-bold tracking-tight text-ink">{title}</h1>
      <p className="mt-2 max-w-xl text-[15px] text-muted">{description}</p>
      <Card className="mt-8 p-8">
        <p className="text-sm text-muted">
          This route is part of the app shell. The Figma screen for this view is not in{" "}
          <code className="text-ink">/design</code> yet, so the layout is intentionally left
          empty until a reference exists.
        </p>
        {children}
      </Card>
    </div>
  );
}
