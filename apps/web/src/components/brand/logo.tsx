import Link from "next/link";
import { cn } from "@/lib/cn";

export function Logo({
  href = "/",
  subtitle,
  compact = false,
}: {
  href?: string;
  subtitle?: string;
  compact?: boolean;
}) {
  return (
    <Link href={href} className="block min-w-0">
      <p
        className={cn(
          "font-serif font-bold tracking-tight text-brand",
          compact ? "text-[22px] leading-none" : "text-[26px] leading-none",
        )}
      >
        FindScribe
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
        "inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-slate-300 to-slate-400 font-semibold text-white",
        size === "sm" && "h-8 w-8 text-[11px]",
        size === "md" && "h-9 w-9 text-xs",
      )}
      aria-hidden
    >
      {initials}
    </span>
  );
}
