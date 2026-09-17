export type ThemePref = "system" | "light" | "dark";
export type ChatFontPref = "sans" | "serif" | "inter";
export type MotionPref = "system" | "reduced";
export type LanguagePref = "en" | "es" | "fr" | "de";
export type ReplyStylePref = "default" | "concise" | "detailed" | "casual";
export type VoiceSpeedPref = "slow" | "normal" | "fast";
export type HomePref = "chat" | "studio";

export type WorkspacePrefs = {
  theme: ThemePref;
  chatFont: ChatFontPref;
  motion: MotionPref;
  language: LanguagePref;
  replyStyle: ReplyStylePref;
  voiceSpeed: VoiceSpeedPref;
  saveChatsOnDevice: boolean;
  improveProduct: boolean;
  notifyCredits: boolean;
  notifyProduct: boolean;
  sendOnEnter: boolean;
  showStarterChips: boolean;
  defaultHome: HomePref;
};

export const DEFAULT_PREFS: WorkspacePrefs = {
  theme: "light",
  chatFont: "sans",
  motion: "system",
  language: "en",
  replyStyle: "default",
  voiceSpeed: "normal",
  saveChatsOnDevice: true,
  improveProduct: false,
  notifyCredits: true,
  notifyProduct: false,
  sendOnEnter: true,
  showStarterChips: true,
  defaultHome: "chat",
};

export const PREFS_KEY = "findscribe-prefs";
export const LEGACY_THEME_KEY = "findscribe-theme";

export function readPrefs(): WorkspacePrefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (raw) {
      return { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<WorkspacePrefs>) };
    }
    const legacy = window.localStorage.getItem(LEGACY_THEME_KEY);
    if (legacy === "light" || legacy === "dark") {
      return { ...DEFAULT_PREFS, theme: legacy };
    }
  } catch {
    /* ignore */
  }
  return DEFAULT_PREFS;
}

export function writePrefs(prefs: WorkspacePrefs) {
  window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
}

export function resolveTheme(theme: ThemePref): "light" | "dark" {
  if (theme === "system") {
    if (typeof window === "undefined") return "light";
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  return theme;
}

export function resolveMotion(motion: MotionPref): "system" | "reduced" {
  if (motion === "system") {
    if (typeof window === "undefined") return "system";
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "reduced" : "system";
  }
  return motion;
}
