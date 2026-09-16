import { cn } from "@/lib/cn";

export function BrandMark({
  className,
  title = "FindScribe",
}: {
  className?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("shrink-0", className)}
      role="img"
      aria-label={title}
    >
      <title>{title}</title>
      <rect width="32" height="32" rx="8" fill="#111111" />
      <rect x="0.6" y="0.6" width="30.8" height="30.8" rx="7.4" fill="none" stroke="#e8e8e6" strokeWidth="1" />
      <circle cx="16" cy="13.25" r="5.15" fill="none" stroke="#e8e8e6" strokeWidth="2.15" />
      <path
        d="M16 18.6v3.1"
        fill="none"
        stroke="#e8e8e6"
        strokeWidth="2.15"
        strokeLinecap="round"
      />
      <path d="M16 26.1 12.85 21.7h6.3Z" fill="#e8e8e6" />
    </svg>
  );
}
