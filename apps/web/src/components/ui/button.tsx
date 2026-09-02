import type { ButtonHTMLAttributes } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { Spinner } from "@/components/ui/spinner";

const buttonClasses = (
  variant: NonNullable<ButtonProps["variant"]>,
  size: NonNullable<ButtonProps["size"]>,
  className?: string,
) =>
  cn(
    "inline-flex items-center justify-center gap-2 font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
    size === "sm" && "h-9 rounded-[10px] px-3 text-sm",
    size === "md" && "h-10 rounded-[10px] px-4 text-sm",
    size === "lg" && "h-12 rounded-xl px-6 text-[15px]",
    size === "pill" && "h-11 rounded-full px-7 text-sm",
    variant === "primary" && "bg-brand text-white hover:bg-brand-dark",
    variant === "accent" && "bg-accent text-white hover:bg-[#be123c]",
    variant === "cta" && "bg-cta text-white hover:bg-[#b3260b]",
    variant === "outline" && "border border-line bg-surface text-ink hover:bg-canvas",
    variant === "ghost" && "text-muted hover:bg-canvas-2 hover:text-ink",
    variant === "sky" && "bg-sky text-sky-deep hover:bg-[#dbeafe]",
    variant === "navy" && "bg-ink text-white hover:bg-ink-soft",
    variant === "landing-ghost" &&
      "border border-white/80 bg-transparent text-white hover:bg-white/10",
    className,
  );

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  href?: string;
  loading?: boolean;
  variant?:
    | "primary"
    | "accent"
    | "cta"
    | "outline"
    | "ghost"
    | "sky"
    | "navy"
    | "landing-ghost";
  size?: "sm" | "md" | "lg" | "pill";
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  type = "button",
  href,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const classes = buttonClasses(variant, size, className);

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} disabled={disabled || loading} aria-busy={loading} {...props}>
      {loading ? <Spinner /> : null}
      {children}
    </button>
  );
}
