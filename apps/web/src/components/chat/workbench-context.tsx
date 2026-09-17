"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { LibraryTemplate, LibraryTranscript, NormalizedContent } from "@findscribe/shared";

export type WorkbenchItem =
  | { kind: "watch"; title: string; content: NormalizedContent }
  | { kind: "working"; title: string; label: string }
  | { kind: "transcript"; title: string; transcript: LibraryTranscript; content?: NormalizedContent | null }
  | { kind: "template"; title: string; template: LibraryTemplate; content?: NormalizedContent | null };

type ThreadWorkbench = {
  item: WorkbenchItem | null;
  visible: boolean;
};

type WorkbenchContextValue = {
  threadKey: string;
  item: WorkbenchItem | null;
  visible: boolean;
  open: (item: WorkbenchItem) => void;
  close: () => void;
  show: () => void;
  hide: () => void;
  toggle: () => void;
};

const DRAFT_KEY = "new";

const WorkbenchContext = createContext<WorkbenchContextValue | null>(null);

export function workbenchThreadKey(pathname: string) {
  if (pathname.startsWith("/app/c/")) return pathname.split("/")[3] || DRAFT_KEY;
  if (pathname === "/app") return DRAFT_KEY;
  return pathname;
}

export function chatMark(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 33 + id.charCodeAt(i)) >>> 0;
  const palettes = [
    { bg: "#b85a38", fg: "#fffdf9" },
    { bg: "#c4784a", fg: "#fffdf9" },
    { bg: "#8d4e32", fg: "#fffdf9" },
    { bg: "#d4a07a", fg: "#1c1410" },
    { bg: "#a35d3f", fg: "#fffdf9" },
    { bg: "#e8c4a8", fg: "#1c1410" },
    { bg: "#9a4a2e", fg: "#fffdf9" },
    { bg: "#caa078", fg: "#1c1410" },
  ] as const;
  const palette = palettes[hash % palettes.length] ?? palettes[0];
  const glyphs = "LMNPQRSTUVWXYZ";
  return {
    bg: palette.bg,
    fg: palette.fg,
    glyph: glyphs[hash % glyphs.length] ?? "L",
    seed: hash,
  };
}

export function WorkbenchProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const threadKey = workbenchThreadKey(pathname);
  const [byThread, setByThread] = useState<Record<string, ThreadWorkbench>>({});

  useEffect(() => {
    setByThread((prev) => {
      if (threadKey === DRAFT_KEY) return prev;
      if (prev[threadKey] || !prev[DRAFT_KEY]) return prev;
      const { [DRAFT_KEY]: draft, ...rest } = prev;
      return { ...rest, [threadKey]: draft };
    });
  }, [threadKey]);

  const current = byThread[threadKey] ?? { item: null, visible: false };

  const patch = useCallback(
    (update: Partial<ThreadWorkbench> | ((state: ThreadWorkbench) => ThreadWorkbench)) => {
      setByThread((prev) => {
        const existing = prev[threadKey] ?? { item: null, visible: false };
        const next = typeof update === "function" ? update(existing) : { ...existing, ...update };
        return { ...prev, [threadKey]: next };
      });
    },
    [threadKey],
  );

  const open = useCallback(
    (next: WorkbenchItem) => {
      patch({ item: next, visible: true });
    },
    [patch],
  );
  const close = useCallback(() => {
    patch((state) => ({
      visible: false,
      item: state.item?.kind === "working" ? null : state.item,
    }));
  }, [patch]);
  const show = useCallback(() => patch({ visible: true }), [patch]);
  const hide = useCallback(() => patch({ visible: false }), [patch]);
  const toggle = useCallback(() => {
    patch((state) => ({ ...state, visible: !state.visible }));
  }, [patch]);

  const value = useMemo(
    () => ({
      threadKey,
      item: current.item,
      visible: current.visible,
      open,
      close,
      show,
      hide,
      toggle,
    }),
    [threadKey, current.item, current.visible, open, close, show, hide, toggle],
  );

  return <WorkbenchContext.Provider value={value}>{children}</WorkbenchContext.Provider>;
}

export function useWorkbench() {
  const value = useContext(WorkbenchContext);
  if (!value) throw new Error("useWorkbench must be used within WorkbenchProvider");
  return value;
}

export function useOptionalWorkbench() {
  return useContext(WorkbenchContext);
}
