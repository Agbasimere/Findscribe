"use client";

import { Moon, Sun } from "lucide-react";
import { useAppTheme } from "@/components/theme/app-theme";
import { cn } from "@/lib/cn";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useAppTheme();
  const dark = theme === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Light theme" : "Dark theme"}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className={cn(
        "relative h-8 w-[52px] shrink-0 rounded-full border border-lisa-line bg-lisa-field transition-colors",
        className,
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 grid h-6 w-6 place-items-center rounded-full bg-lisa-paper text-lisa-ink shadow-sm transition-transform",
          dark && "translate-x-[20px] bg-lisa-terracotta text-white",
        )}
      >
        {dark ? <Moon className="h-3.5 w-3.5" strokeWidth={1.8} /> : <Sun className="h-3.5 w-3.5" strokeWidth={1.8} />}
      </span>
    </button>
  );
}
