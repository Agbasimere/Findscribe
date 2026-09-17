"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_PREFS,
  readPrefs,
  resolveMotion,
  resolveTheme,
  writePrefs,
  type WorkspacePrefs,
} from "@/lib/settings/prefs";

type PrefsContextValue = {
  prefs: WorkspacePrefs;
  resolvedTheme: "light" | "dark";
  setPrefs: (patch: Partial<WorkspacePrefs>) => void;
};

const PrefsContext = createContext<PrefsContextValue | null>(null);

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefsState] = useState<WorkspacePrefs>(DEFAULT_PREFS);
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">(
    DEFAULT_PREFS.theme === "light" || DEFAULT_PREFS.theme === "dark" ? DEFAULT_PREFS.theme : "light",
  );
  const [motion, setMotion] = useState<"system" | "reduced">("system");

  useEffect(() => {
    const next = readPrefs();
    setPrefsState(next);
    setResolvedTheme(resolveTheme(next.theme));
    setMotion(resolveMotion(next.motion));
  }, []);

  useEffect(() => {
    function sync() {
      setResolvedTheme(resolveTheme(prefs.theme));
      setMotion(resolveMotion(prefs.motion));
    }
    sync();
    const themeMq = window.matchMedia("(prefers-color-scheme: light)");
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    themeMq.addEventListener("change", sync);
    motionMq.addEventListener("change", sync);
    return () => {
      themeMq.removeEventListener("change", sync);
      motionMq.removeEventListener("change", sync);
    };
  }, [prefs.theme, prefs.motion]);

  const setPrefs = useCallback((patch: Partial<WorkspacePrefs>) => {
    setPrefsState((current) => {
      const next = { ...current, ...patch };
      try {
        writePrefs(next);
      } catch {
        /* ignore */
      }
      return next;
    });
    if (patch.theme) setResolvedTheme(resolveTheme(patch.theme));
    if (patch.motion) setMotion(resolveMotion(patch.motion));
  }, []);

  const value = useMemo(
    () => ({ prefs, resolvedTheme, setPrefs }),
    [prefs, resolvedTheme, setPrefs],
  );

  return (
    <PrefsContext.Provider value={value}>
      <div
        className="fs-app flex h-dvh min-h-0 min-w-0 overflow-hidden bg-canvas text-ink"
        data-theme={resolvedTheme}
        data-font={prefs.chatFont}
        data-motion={motion}
        suppressHydrationWarning
      >
        {children}
      </div>
    </PrefsContext.Provider>
  );
}

export function useWorkspacePrefs() {
  const context = useContext(PrefsContext);
  if (!context) throw new Error("useWorkspacePrefs must be used within AppThemeProvider");
  return context;
}

export function useAppTheme() {
  const { resolvedTheme, setPrefs } = useWorkspacePrefs();
  return {
    theme: resolvedTheme,
    setTheme: (theme: "light" | "dark") => setPrefs({ theme }),
  };
}
