import Link from "next/link";
import { cn } from "@/lib/cn";

export function Logo({
  href = "/",
  subtitle,
  compact = false,
  tone = "brand",
}: {
  href?: string;
  subtitle?: string;
  compact?: boolean;
  tone?: "brand" | "inverse";
}) {
  return (
    <Link href={href} className="block min-w-0">
      <p
        className={cn(
          "font-medium tracking-[-0.03em]",
          tone === "inverse" ? "text-white" : "text-lisa-terracotta",
          compact ? "text-[17px] leading-none" : "text-[18px] leading-none",
        )}
      >
        Lisa
      </p>
      {subtitle ? (
        <p className="mt-1.5 text-[12px] font-medium tracking-wide text-muted">
          {subtitle}
        </p>
      ) : null}
    </Link>
  );
}

export function Avatar({
  initials,
  size = "md",
}: {
  initials: string;
  size?: "sm" | "md";
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-lisa-terracotta font-medium text-lisa-paper",
        size === "sm" && "h-8 w-8 text-[11px]",
        size === "md" && "h-9 w-9 text-xs",
      )}
      aria-hidden
    >
      {initials}
    </span>
  );
}
