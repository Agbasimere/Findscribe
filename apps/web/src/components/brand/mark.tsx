import { cn } from "@/lib/cn";

export function BrandMark({
  className,
  title = "Lisa",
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
      <rect width="32" height="32" rx="8" fill="#b85a38" />
      <rect x="0.6" y="0.6" width="30.8" height="30.8" rx="7.4" fill="none" stroke="#f8f3ec" strokeWidth="1" />
      <circle cx="16" cy="13.25" r="5.15" fill="none" stroke="#f8f3ec" strokeWidth="2.15" />
      <path
        d="M16 18.6v3.1"
        fill="none"
        stroke="#f8f3ec"
        strokeWidth="2.15"
        strokeLinecap="round"
      />
      <path d="M16 26.1 12.85 21.7h6.3Z" fill="#f8f3ec" />
    </svg>
  );
}
