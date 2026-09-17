"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Brain,
  ChevronDown,
  Clock,
  Code2,
  CreditCard,
  LogOut,
  Monitor,
  Moon,
  Search,
  Settings2,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/components/auth/auth-provider";
import { useWorkspacePrefs } from "@/components/theme/app-theme";
import { cn } from "@/lib/cn";
import type {
  ChatFontPref,
  HomePref,
  LanguagePref,
  MotionPref,
  ReplyStylePref,
  ThemePref,
  VoiceSpeedPref,
} from "@/lib/settings/prefs";

type SectionId =
  | "preferences"
  | "account"
  | "privacy"
  | "billing"
  | "capabilities"
  | "memory"
  | "insights"
  | "focus"
  | "general"
  | "developer";

type NavItem = {
  id: SectionId;
  label: string;
  icon: typeof Settings2;
  keywords: string[];
  soon?: boolean;
};

const NAV: { label: string; items: NavItem[] }[] = [
  {
    label: "Settings",
    items: [
      {
        id: "preferences" as const,
        label: "Preferences",
        icon: Settings2,
        keywords: ["theme", "font", "motion", "voice", "language", "style", "speed", "appearance", "notifications"],
      },
      {
        id: "account" as const,
        label: "Account",
        icon: UserRound,
        keywords: ["email", "name", "password", "plan", "delete", "profile"],
      },
      {
        id: "privacy" as const,
        label: "Privacy",
        icon: Shield,
        keywords: ["chats", "data", "retention", "analytics", "download"],
      },
      {
        id: "billing" as const,
        label: "Billing",
        icon: CreditCard,
        keywords: ["credits", "stripe", "plan", "invoice", "pack"],
      },
      {
        id: "capabilities" as const,
        label: "Capabilities",
        icon: Sparkles,
        keywords: ["youtube", "instagram", "tiktok", "facebook", "engines", "audio"],
      },
      {
        id: "memory" as const,
        label: "Memory",
        icon: Brain,
        soon: true,
        keywords: ["niches", "templates", "remember"],
      },
      {
        id: "insights" as const,
        label: "Insights",
        icon: Search,
        keywords: ["reflect", "activity", "recap", "viral"],
      },
      {
        id: "focus" as const,
        label: "Time and focus",
        icon: Clock,
        keywords: ["quiet", "hours", "starter", "chips", "reminders"],
      },
    ],
  },
  {
    label: "Workspace",
    items: [
      {
        id: "general" as const,
        label: "General",
        icon: SlidersHorizontal,
        keywords: ["enter", "home", "sidebar", "timestamps", "shortcuts"],
      },
      {
        id: "developer" as const,
        label: "Developer",
        icon: Code2,
        keywords: ["api", "keys", "uid", "debug", "webhooks"],
      },
    ],
  },
];

function formatJoined(iso?: string) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function Row({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-t border-line py-5 first:border-t-0 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 sm:max-w-[58%] sm:pr-8">
        <p className="text-[15px] text-ink">{label}</p>
        {hint ? <p className="mt-1 text-[13px] leading-relaxed text-muted">{hint}</p> : null}
      </div>
      <div className="shrink-0 sm:text-right">{children}</div>
    </div>
  );
}

function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { id: T; label: string }[];
}) {
  return (
    <div className="inline-flex max-w-full flex-wrap rounded-lg bg-[var(--fs-hover)] p-0.5">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          onClick={() => onChange(option.id)}
          className={cn(
            "h-8 rounded-md px-3 text-[13px]",
            value === option.id ? "bg-[var(--fs-hover-strong)] text-ink" : "text-muted hover:text-ink",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function SelectField<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { id: T; label: string }[];
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = options.find((option) => option.id === value)?.label ?? options[0]?.label;

  useEffect(() => {
    function onPointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div ref={rootRef} className="relative inline-flex justify-start sm:justify-end">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[14px] text-ink hover:bg-[var(--fs-hover)]"
      >
        <span>{selected}</span>
        <ChevronDown className={cn("h-3.5 w-3.5 text-muted transition-transform", open && "rotate-180")} strokeWidth={1.6} />
      </button>
      {open ? (
        <ul
          role="listbox"
          className="absolute left-0 top-[calc(100%+4px)] z-40 min-w-[168px] overflow-hidden rounded-xl border border-line bg-canvas py-1 shadow-[0_16px_40px_rgb(0_0_0/0.28)] sm:left-auto sm:right-0"
        >
          {options.map((option) => {
            const active = option.id === value;
            return (
              <li key={option.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(option.id);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full px-3 py-2 text-left text-[14px]",
                    active ? "bg-[var(--fs-hover-strong)] text-ink" : "text-ink hover:bg-[var(--fs-hover)]",
                  )}
                >
                  {option.label}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function MobileSectionMenu({
  section,
  onChange,
}: {
  section: SectionId;
  onChange: (id: SectionId) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const title = NAV.flatMap((group) => group.items).find((item) => item.id === section)?.label ?? "Settings";

  useEffect(() => {
    function onPointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div ref={rootRef} className="relative min-w-0 sm:hidden">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="inline-flex max-w-full items-center gap-1 rounded-lg px-1.5 py-1 text-[15px] text-ink hover:bg-[var(--fs-hover)]"
      >
        <span className="truncate">{title}</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted transition-transform", open && "rotate-180")} strokeWidth={1.6} />
      </button>
      {open ? (
        <div
          role="listbox"
          className="absolute left-0 top-[calc(100%+6px)] z-50 max-h-[min(72vh,560px)] w-[min(280px,calc(100vw-2.5rem))] overflow-y-auto overflow-x-hidden rounded-xl border border-line bg-canvas py-1.5 shadow-[0_16px_40px_rgb(0_0_0/0.35)]"
        >
          {NAV.map((group) => (
            <div key={group.label} className="px-1.5 py-1">
              <p className="px-2 pb-1 text-[11px] text-muted">{group.label}</p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = item.id === section;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      onChange(item.id);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-[14px]",
                      active ? "bg-[var(--fs-hover-strong)] text-ink" : "text-ink hover:bg-[var(--fs-hover)]",
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0 opacity-80" strokeWidth={1.6} />
                    <span className="flex-1">{item.label}</span>
                    {item.soon ? <span className="text-[10px] text-muted-2">Soon</span> : null}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function Switch({
  checked,
  onChange,
  disabled,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-7 w-11 rounded-full transition-colors disabled:opacity-40",
        checked ? "bg-ink" : "bg-[var(--fs-hover-strong)]",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-canvas shadow-sm transition-transform",
          checked && "translate-x-4",
        )}
      />
    </button>
  );
}

function Soon() {
  return <span className="text-[12px] text-muted">Coming soon</span>;
}

function Heading({ children }: { children: ReactNode }) {
  return <h2 className="mb-1 mt-8 text-[18px] font-normal text-ink first:mt-0">{children}</h2>;
}

export function SettingsPage() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, logout, loading } = useAuth();
  const { prefs, setPrefs, resolvedTheme } = useWorkspacePrefs();
  const [query, setQuery] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const [mounted, setMounted] = useState(false);
  const requested = params.get("section") as SectionId | null;
  const [section, setSection] = useState<SectionId>(
    requested && NAV.flatMap((group) => group.items).some((item) => item.id === requested)
      ? requested
      : "preferences",
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") router.push("/app");
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [router]);

  const filteredNav = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return NAV;
    return NAV.map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          item.label.toLowerCase().includes(q) || item.keywords.some((keyword) => keyword.includes(q) || q.includes(keyword)),
      ),
    })).filter((group) => group.items.length > 0);
  }, [query]);

  useEffect(() => {
    const visible = filteredNav.flatMap((group) => group.items);
    const next = visible[0];
    if (next && !visible.some((item) => item.id === section)) {
      setSection(next.id);
    }
  }, [filteredNav, section]);

  function close() {
    router.push("/app");
  }

  async function onLogout() {
    setLoggingOut(true);
    try {
      await logout();
      window.location.replace("/");
    } catch {
      setLoggingOut(false);
    }
  }

  const title = NAV.flatMap((group) => group.items).find((item) => item.id === section)?.label ?? "Settings";
  const credits = user?.creditsRemaining ?? 0;
  const plan = user?.planLabel ?? "Free Plan";

  const panel = (
    <div
      className="fixed inset-0 z-[70] flex items-stretch justify-center bg-black/55 p-0 sm:items-center sm:p-6"
      onClick={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="flex h-full w-full max-w-[980px] overflow-hidden border-0 bg-canvas text-ink sm:max-h-[840px] sm:rounded-2xl sm:border sm:border-line sm:shadow-[0_24px_80px_rgb(0_0_0/0.55)]"
        onClick={(event) => event.stopPropagation()}
      >
        <aside className="hidden w-[232px] shrink-0 flex-col border-r border-line bg-sidebar sm:flex">
          <div className="p-3">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search"
                className="h-9 w-full rounded-lg bg-[var(--fs-hover)] pl-8 pr-3 text-[13px] text-ink outline-none placeholder:text-muted"
              />
            </label>
          </div>
          <nav className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
            {filteredNav.length === 0 ? (
              <p className="px-2 py-3 text-[13px] text-muted">No matching settings.</p>
            ) : (
              filteredNav.map((group) => (
                <div key={group.label} className="mb-4">
                  <p className="px-2 pb-1 text-[12px] text-muted">{group.label}</p>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = section === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSection(item.id)}
                        className={cn(
                          "flex w-full items-center gap-2.5 rounded-lg px-2 py-[7px] text-left text-[14px]",
                          active ? "bg-[var(--fs-hover-strong)] text-ink" : "text-muted hover:bg-[var(--fs-hover)] hover:text-ink",
                        )}
                      >
                        <Icon className="h-4 w-4 opacity-80" strokeWidth={1.6} />
                        <span className="flex-1">{item.label}</span>
                        {"soon" in item && item.soon ? (
                          <span className="text-[10px] text-muted-2">Soon</span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-12 items-center justify-between gap-3 border-b border-line px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-2">
              <h1 id="settings-title" className="sr-only">
                {title}
              </h1>
              <MobileSectionMenu section={section} onChange={setSection} />
              <p className="hidden truncate text-[16px] text-ink sm:block">{title}</p>
            </div>
            <button
              type="button"
              onClick={close}
              className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-[var(--fs-hover)] hover:text-ink"
              aria-label="Close settings"
            >
              <X className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8">
            {section === "preferences" ? (
              <div className="max-w-2xl">
                <Heading>Appearance</Heading>
                <Row label="Theme">
                  <div className="inline-flex rounded-lg bg-[var(--fs-hover)] p-0.5">
                    {(
                      [
                        { id: "system" as const, icon: Monitor, label: "System" },
                        { id: "light" as const, icon: Sun, label: "Light" },
                        { id: "dark" as const, icon: Moon, label: "Dark" },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        aria-label={item.label}
                        aria-pressed={prefs.theme === item.id}
                        onClick={() => setPrefs({ theme: item.id as ThemePref })}
                        className={cn(
                          "grid h-8 w-9 place-items-center rounded-md",
                          prefs.theme === item.id
                            ? "bg-lisa-paper text-lisa-ink shadow-sm"
                            : "text-muted hover:text-ink",
                        )}
                      >
                        <item.icon className="h-4 w-4" strokeWidth={1.6} />
                      </button>
                    ))}
                  </div>
                </Row>
                <Row label="Chat font" hint="Applies to the signed-in workspace. Landing stays Inter.">
                  <SelectField<ChatFontPref>
                    value={prefs.chatFont}
                    onChange={(chatFont) => setPrefs({ chatFont })}
                    options={[
                      { id: "sans", label: "System Sans" },
                      { id: "serif", label: "FindScribe Serif" },
                      { id: "inter", label: "Inter" },
                    ]}
                  />
                </Row>
                <Row
                  label="Motion"
                  hint="Reduce animation in streaming responses and other interface elements."
                >
                  <Segmented<MotionPref>
                    value={prefs.motion}
                    onChange={(motion) => setPrefs({ motion })}
                    options={[
                      { id: "system", label: "System" },
                      { id: "reduced", label: "Reduced" },
                    ]}
                  />
                </Row>

                <Heading>Voice</Heading>
                <Row label="Language" hint="Used for captions, templates, and future spoken replies.">
                  <SelectField<LanguagePref>
                    value={prefs.language}
                    onChange={(language) => setPrefs({ language })}
                    options={[
                      { id: "en", label: "English" },
                      { id: "es", label: "Español" },
                      { id: "fr", label: "Français" },
                      { id: "de", label: "Deutsch" },
                    ]}
                  />
                </Row>
                <Row label="Style" hint="How FindScribe phrases in-thread replies once chat engines are live.">
                  <SelectField<ReplyStylePref>
                    value={prefs.replyStyle}
                    onChange={(replyStyle) => setPrefs({ replyStyle })}
                    options={[
                      { id: "default", label: "Default" },
                      { id: "concise", label: "Concise" },
                      { id: "detailed", label: "Detailed" },
                      { id: "casual", label: "Casual" },
                    ]}
                  />
                </Row>
                <Row label="Speed" hint="Spoken playback for transcripts when voice is live.">
                  <SelectField<VoiceSpeedPref>
                    value={prefs.voiceSpeed}
                    onChange={(voiceSpeed) => setPrefs({ voiceSpeed })}
                    options={[
                      { id: "slow", label: "Slow" },
                      { id: "normal", label: "Normal" },
                      { id: "fast", label: "Fast" },
                    ]}
                  />
                </Row>

                <Heading>Notifications</Heading>
                <Row label="Low credits" hint="Stored on this device until email delivery exists.">
                  <Switch
                    label="Low credits"
                    checked={prefs.notifyCredits}
                    onChange={(notifyCredits) => setPrefs({ notifyCredits })}
                  />
                </Row>
                <Row label="Product updates" hint="No emails are sent yet.">
                  <Switch
                    label="Product updates"
                    checked={prefs.notifyProduct}
                    onChange={(notifyProduct) => setPrefs({ notifyProduct })}
                  />
                </Row>
                <Row label="Search complete" hint="Browser alerts when a long YouTube search finishes.">
                  <Soon />
                </Row>
              </div>
            ) : null}

            {section === "account" ? (
              <div className="max-w-2xl">
                {loading ? (
                  <p className="text-sm text-muted">Loading session…</p>
                ) : (
                  <>
                    <Row label="Display name" hint="Shown in the sidebar profile.">
                      <p className="text-[14px] text-ink">{user?.name ?? "—"}</p>
                    </Row>
                    <Row label="Email" hint="Used to sign in to this workspace.">
                      <p className="text-[14px] text-ink">{user?.email ?? "—"}</p>
                    </Row>
                    <Row label="Member since">
                      <p className="text-[14px] text-ink">{formatJoined(user?.createdAt)}</p>
                    </Row>
                    <Row label="Plan">
                      <p className="text-[14px] text-ink">{plan}</p>
                    </Row>
                    <Row label="Change password" hint="Email reset will ship with Firebase account recovery.">
                      <Soon />
                    </Row>
                    <Row label="Two-factor authentication">
                      <Soon />
                    </Row>
                    <Row label="Switch account" hint="Sign in with a different email on this browser.">
                      <Link href="/login" className="text-[14px] text-ink underline-offset-4 hover:underline">
                        Log in
                      </Link>
                    </Row>
                    <Row label="Delete account" hint="Permanently remove this workspace and its library.">
                      <Soon />
                    </Row>
                  </>
                )}
              </div>
            ) : null}

            {section === "privacy" ? (
              <div className="max-w-2xl">
                <Row
                  label="Save chats on this device"
                  hint="Threads are stored in this browser only. They are not synced to the server yet."
                >
                  <Switch
                    label="Save chats on this device"
                    checked={prefs.saveChatsOnDevice}
                    onChange={(saveChatsOnDevice) => setPrefs({ saveChatsOnDevice })}
                  />
                </Row>
                <Row
                  label="Help improve FindScribe"
                  hint="Allow anonymized prompt patterns to train routing. Off until a backend exists."
                >
                  <Switch
                    label="Help improve FindScribe"
                    checked={prefs.improveProduct}
                    disabled
                    onChange={(improveProduct) => setPrefs({ improveProduct })}
                  />
                </Row>
                <Row label="Transcript retention" hint="Library transcripts stay on your account until you delete them.">
                  <p className="text-[14px] text-muted">Until deleted</p>
                </Row>
                <Row label="Usage analytics" hint="No third-party analytics are attached to the workspace yet.">
                  <Soon />
                </Row>
                <Row label="Download my data">
                  <Link href="/app/downloads" className="text-[14px] text-ink underline-offset-4 hover:underline">
                    Open downloads
                  </Link>
                </Row>
              </div>
            ) : null}

            {section === "billing" ? (
              <div className="max-w-2xl">
                <Row label="Plan" hint="Stripe checkout is not connected. Test packs are free.">
                  <p className="text-[14px] text-ink">{plan}</p>
                </Row>
                <Row label="Credits remaining" hint="Search, transcribe, and templatize spend from this balance.">
                  <p className="text-[14px] text-ink">{credits}</p>
                </Row>
                <Row label="Starter grant">
                  <p className="text-[14px] text-ink">{user?.lifetimeGranted ?? 0}</p>
                </Row>
                <Row label="Added">
                  <p className="text-[14px] text-ink">{user?.lifetimePurchased ?? 0}</p>
                </Row>
                <Row label="Auto-refill" hint="Buy a pack when credits drop below 5.">
                  <Soon />
                </Row>
                <Row label="Manage">
                  <Link href="/app/billing" className="text-[14px] text-ink underline-offset-4 hover:underline">
                    Open billing
                  </Link>
                </Row>
                <Row label="Invoices" hint="Available after Stripe is connected.">
                  <Soon />
                </Row>
              </div>
            ) : null}

            {section === "capabilities" ? (
              <div className="max-w-2xl">
                <Row label="YouTube search" hint="Live ranking and captions on public videos.">
                  <p className="text-[14px] text-ink">On</p>
                </Row>
                <Row label="Instagram" hint="Adapter is scaffolded. Search stays gated.">
                  <Soon />
                </Row>
                <Row label="TikTok">
                  <Soon />
                </Row>
                <Row label="Facebook">
                  <Soon />
                </Row>
                <Row
                  label="In-thread engines"
                  hint="Chat currently routes to Tools. Search, captions, and templates will run here later."
                >
                  <Soon />
                </Row>
                <Row label="Speech-to-text from raw audio">
                  <Soon />
                </Row>
                <Row label="Auto-templatize after captions" hint="Save a template as soon as a transcript finishes.">
                  <Soon />
                </Row>
              </div>
            ) : null}

            {section === "memory" ? (
              <div className="max-w-2xl">
                <Heading>Memory</Heading>
                <p className="mb-6 text-[14px] leading-relaxed text-muted">
                  Saved templates and transcripts already persist in your library. Cross-chat memory for niches, brands, and
                  preferred formats is not wired yet.
                </p>
                <Row label="Remember niches I search">
                  <Soon />
                </Row>
                <Row label="Remember template style">
                  <Soon />
                </Row>
                <Row label="Open library">
                  <Link href="/app/templates" className="text-[14px] text-ink underline-offset-4 hover:underline">
                    Templates
                  </Link>
                </Row>
              </div>
            ) : null}

            {section === "insights" ? (
              <div className="max-w-2xl">
                <Heading>Insights</Heading>
                <p className="mb-6 text-[14px] leading-relaxed text-muted">
                  A weekly recap of what ranked, which captions you saved, and which templates you reused. History already
                  lives in Activity.
                </p>
                <Row label="Activity">
                  <Link href="/app/activity" className="text-[14px] text-ink underline-offset-4 hover:underline">
                    Open
                  </Link>
                </Row>
                <Row label="Viral searches">
                  <Link href="/app/viral-searches" className="text-[14px] text-ink underline-offset-4 hover:underline">
                    Open
                  </Link>
                </Row>
                <Row label="Weekly recap" hint="Email and in-app digest of top posts in your niches.">
                  <Soon />
                </Row>
              </div>
            ) : null}

            {section === "focus" ? (
              <div className="max-w-2xl">
                <Heading>Time and focus</Heading>
                <Row
                  label="Show starter chips"
                  hint="Suggested prompts on the empty chat canvas."
                >
                  <Switch
                    label="Show starter chips"
                    checked={prefs.showStarterChips}
                    onChange={(showStarterChips) => setPrefs({ showStarterChips })}
                  />
                </Row>
                <Row label="Quiet hours" hint="Pause product notifications during a daily window.">
                  <Soon />
                </Row>
                <Row label="Session reminders" hint="Nudge when a long search or caption job is still running.">
                  <Soon />
                </Row>
              </div>
            ) : null}

            {section === "general" ? (
              <div className="max-w-2xl">
                <Row label="Send message with Enter" hint="Shift+Enter always inserts a new line.">
                  <Switch
                    label="Send message with Enter"
                    checked={prefs.sendOnEnter}
                    onChange={(sendOnEnter) => setPrefs({ sendOnEnter })}
                  />
                </Row>
                <Row label="Default home" hint="Where login lands after the dashboard loads. Chat is current.">
                  <SelectField<HomePref>
                    value={prefs.defaultHome}
                    onChange={(defaultHome) => setPrefs({ defaultHome })}
                    options={[
                      { id: "chat", label: "Chat" },
                      { id: "studio", label: "Studio" },
                    ]}
                  />
                </Row>
                <Row label="Compact sidebar" hint="Icon-only tools on large screens.">
                  <Soon />
                </Row>
                <Row label="Keyboard shortcuts">
                  <Soon />
                </Row>
                <Row label="Transcripts">
                  <Link href="/app/transcripts" className="text-[14px] text-ink underline-offset-4 hover:underline">
                    Open
                  </Link>
                </Row>
                <Row label="Templates">
                  <Link href="/app/templates" className="text-[14px] text-ink underline-offset-4 hover:underline">
                    Open
                  </Link>
                </Row>
                <Row label="JSON downloads">
                  <Link href="/app/downloads" className="text-[14px] text-ink underline-offset-4 hover:underline">
                    Open
                  </Link>
                </Row>
                <Row label="Clear chats on this device" hint="Does not delete library transcripts.">
                  <button
                    type="button"
                    className="text-[14px] text-ink underline-offset-4 hover:underline"
                    onClick={() => {
                      if (!user?.uid) return;
                      window.localStorage.removeItem(`findscribe-chats:${user.uid}`);
                      window.location.assign("/app");
                    }}
                  >
                    Clear
                  </button>
                </Row>
                <Row label="Log out" hint="Ends this session and returns to the landing page.">
                  <button
                    type="button"
                    onClick={() => void onLogout()}
                    disabled={loggingOut}
                    className="inline-flex h-8 items-center gap-2 rounded-lg px-2 text-[14px] text-ink hover:bg-[var(--fs-hover)] disabled:opacity-60"
                  >
                    {loggingOut ? <Spinner /> : <LogOut className="h-4 w-4" strokeWidth={1.6} />}
                    {loggingOut ? "Logging out…" : "Log out"}
                  </button>
                </Row>
              </div>
            ) : null}

            {section === "developer" ? (
              <div className="max-w-2xl">
                <Row label="User id">
                  <p className="max-w-[220px] truncate text-[13px] text-muted">{user?.uid ?? "—"}</p>
                </Row>
                <Row label="Resolved theme">
                  <p className="text-[14px] capitalize text-ink">{resolvedTheme}</p>
                </Row>
                <Row label="Chat font">
                  <p className="text-[14px] capitalize text-ink">{prefs.chatFont}</p>
                </Row>
                <Row label="API keys" hint="Public search and caption endpoints stay server-side.">
                  <Soon />
                </Row>
                <Row label="Webhooks" hint="Notify your stack when a transcript or template is saved.">
                  <Soon />
                </Row>
                <Row label="Export diagnostics">
                  <Soon />
                </Row>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );

  if (!mounted) return null;
  return createPortal(panel, document.querySelector(".fs-app") ?? document.body);
}
