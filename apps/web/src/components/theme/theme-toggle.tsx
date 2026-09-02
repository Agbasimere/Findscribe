"use client";

import { useAppTheme } from "@/components/theme/app-theme";
import { cn } from "@/lib/cn";

export function ThemeToggle() {
  const { theme, setTheme } = useAppTheme();
  const dark = theme === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark theme"
      onClick={() => setTheme(dark ? "light" : "dark")}
      className={cn(
        "relative h-7 w-12 rounded-full transition-colors",
        dark ? "bg-brand" : "bg-slate-300",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow-sm transition-transform",
          dark && "translate-x-5",
        )}
      />
    </button>
  );
}
