"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUp, ArrowUpRight, ChevronDown, Menu, Search, X } from "lucide-react";
import { BrandMark } from "@/components/brand/mark";
import { cn } from "@/lib/cn";

type MenuLink = {
  href: string;
  label: string;
  external?: boolean;
};

type NavColumn = {
  title: string;
  large?: boolean;
  links: MenuLink[];
};

type NavItem = {
  id: string;
  label: string;
  href: string;
  columns?: NavColumn[];
};

const NAV: NavItem[] = [
  {
    id: "product",
    label: "Product",
    href: "#product",
    columns: [
      {
        title: "Explore Products",
        large: true,
        links: [
          { href: "/app", label: "Chat", external: true },
          { href: "/app", label: "Find videos" },
          { href: "/app", label: "Transcribe" },
          { href: "/app", label: "Templatize" },
        ],
      },
      {
        title: "Resources",
        links: [
          { href: "#how-it-works", label: "How it works" },
          { href: "/app", label: "Open app" },
          { href: "/app/transcripts", label: "Library" },
          { href: "#pricing", label: "Pricing" },
        ],
      },
    ],
  },
  {
    id: "how",
    label: "How it works",
    href: "#how-it-works",
    columns: [
      {
        title: "The flow",
        large: true,
        links: [
          { href: "#ask", label: "Ask" },
          { href: "#how-it-works", label: "Transcribe" },
          { href: "#how-it-works", label: "Templatize" },
        ],
      },
      {
        title: "Shortcuts",
        links: [
          { href: "/app", label: "Open chat" },
          { href: "#product", label: "Product" },
          { href: "#faq", label: "FAQ" },
        ],
      },
    ],
  },
  { id: "pricing", label: "Pricing", href: "#pricing" },
  { id: "faq", label: "FAQ", href: "#faq" },
];

export function LandingHeader() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const loginRef = useRef<HTMLDivElement>(null);
  const hoverRoot = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pinned = useRef(false);

  const active = NAV.find((item) => item.id === menu);

  function cancelClose() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }

  function closeMenu() {
    cancelClose();
    pinned.current = false;
    setMenu(null);
  }

  function openMenu(id: string, pin = false) {
    cancelClose();
    pinned.current = pin;
    setMenu(id);
  }

  function scheduleClose() {
    if (pinned.current) return;
    cancelClose();
    closeTimer.current = setTimeout(() => setMenu(null), 140);
  }

  function openSearch() {
    closeMenu();
    setOpen(false);
    setLoginOpen(false);
    setSearchOpen(true);
  }

  function closeSearch() {
    setSearchOpen(false);
    setQuery("");
  }

  function toggleSearch() {
    if (searchOpen) closeSearch();
    else openSearch();
  }

  function submitSearch() {
    const next = query.trim();
    closeSearch();
    router.push(next ? `/app?q=${encodeURIComponent(next)}` : "/app");
  }

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 24);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function onPointer(event: PointerEvent) {
      const node = event.target as Node;
      if (!loginRef.current?.contains(node)) setLoginOpen(false);
      if (pinned.current && hoverRoot.current && !hoverRoot.current.contains(node)) closeMenu();
    }
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open || searchOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open, searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    searchRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") closeSearch();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [searchOpen]);

  const solid = scrolled || open || searchOpen || Boolean(menu);
  const light = !solid;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background,border-color,color] duration-200",
        light
          ? "border-b border-transparent bg-transparent text-lisa-ink"
          : "border-b border-white/10 bg-black text-white",
      )}
    >
      <div ref={hoverRoot} onMouseEnter={cancelClose} onMouseLeave={scheduleClose}>
        <div className="mx-auto flex h-[68px] w-full max-w-[1400px] items-center justify-between gap-4 px-5 md:px-8">
          <div className="flex min-w-0 items-center gap-7">
            <Link href="/" aria-label="Lisa home" className="grid h-9 w-9 shrink-0 place-items-center">
              <BrandMark className="h-8 w-8" title="Lisa" />
            </Link>
            <nav
              className={cn(
                "hidden items-center gap-7 text-[14px] font-medium lg:flex",
                light ? "text-lisa-ink/75" : "text-white/80",
              )}
            >
              {NAV.map((item) => {
                if (!item.columns) {
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      className={cn("transition-colors", light ? "hover:text-lisa-ink" : "hover:text-white")}
                      onMouseEnter={() => {
                        cancelClose();
                        closeMenu();
                      }}
                    >
                      {item.label}
                    </Link>
                  );
                }
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={cn(
                      "transition-colors",
                      light ? "hover:text-lisa-ink" : "hover:text-white",
                      menu === item.id && (light ? "text-lisa-ink" : "text-white"),
                    )}
                    aria-expanded={menu === item.id}
                    onMouseEnter={() => openMenu(item.id)}
                    onFocus={() => openMenu(item.id)}
                    onClick={() => openMenu(item.id, true)}
                  >
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                className={cn(
                  "grid h-8 w-8 place-items-center rounded-full transition",
                  light ? "text-lisa-ink/80 hover:bg-lisa-peach hover:text-lisa-ink" : "text-white/80 hover:bg-white/10 hover:text-white",
                )}
                aria-label={searchOpen ? "Close search" : "Search"}
                onClick={toggleSearch}
              >
                {searchOpen ? <X className="h-4 w-4" strokeWidth={1.7} /> : <Search className="h-4 w-4" strokeWidth={1.7} />}
              </button>
            </nav>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <div ref={loginRef} className="relative">
              <button
                type="button"
                className={cn(
                  "inline-flex h-9 items-center gap-1 rounded-full border px-3.5 text-[13px] font-medium transition",
                  light
                    ? "border-lisa-line text-lisa-ink hover:bg-lisa-peach"
                    : "border-white/20 text-white hover:bg-white/10",
                )}
                aria-expanded={loginOpen}
                aria-haspopup="menu"
                onClick={() => setLoginOpen((current) => !current)}
              >
                Log in
                <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", loginOpen && "rotate-180")} strokeWidth={1.8} />
              </button>
              {loginOpen ? (
                <div
                  role="menu"
                  className={cn(
                    "absolute right-0 top-[calc(100%+8px)] z-50 min-w-[168px] overflow-hidden rounded-xl border py-1 shadow-[0_16px_40px_rgb(28_20_16/0.12)]",
                    light ? "border-lisa-line bg-lisa-paper" : "border-white/10 bg-[#111] shadow-[0_16px_40px_rgb(0_0_0/0.45)]",
                  )}
                >
                  <Link
                    href="/login"
                    role="menuitem"
                    className={cn(
                      "block px-3.5 py-2 text-[13px]",
                      light
                        ? "text-lisa-ink/85 hover:bg-lisa-peach hover:text-lisa-ink"
                        : "text-white/85 hover:bg-white/[0.08] hover:text-white",
                    )}
                    onClick={() => setLoginOpen(false)}
                  >
                    Log in
                  </Link>
                  <Link
                    href="/signup"
                    role="menuitem"
                    className={cn(
                      "block px-3.5 py-2 text-[13px]",
                      light
                        ? "text-lisa-ink/85 hover:bg-lisa-peach hover:text-lisa-ink"
                        : "text-white/85 hover:bg-white/[0.08] hover:text-white",
                    )}
                    onClick={() => setLoginOpen(false)}
                  >
                    Create account
                  </Link>
                </div>
              ) : null}
            </div>
            <Link
              href="/app"
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium transition",
                light
                  ? "bg-lisa-terracotta text-white hover:bg-lisa-terracotta-dark"
                  : "bg-white text-[#111] hover:bg-white/90",
              )}
            >
              Try Lisa
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
            </Link>
          </div>

          <div className="flex items-center gap-1 lg:hidden">
            <button
              type="button"
              className={cn(
                "grid h-9 w-9 place-items-center rounded-full",
                light ? "text-lisa-ink" : "text-white",
              )}
              aria-label={searchOpen ? "Close search" : "Search"}
              onClick={toggleSearch}
            >
              {searchOpen ? <X className="h-5 w-5" strokeWidth={1.6} /> : <Search className="h-5 w-5" strokeWidth={1.6} />}
            </button>
            <button
              type="button"
              className={cn(
                "grid h-9 w-9 place-items-center rounded-full md:hidden",
                light ? "text-lisa-ink" : "text-white",
              )}
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => {
                closeSearch();
                setOpen((current) => !current);
              }}
            >
              {open ? <X className="h-5 w-5" strokeWidth={1.6} /> : <Menu className="h-5 w-5" strokeWidth={1.6} />}
            </button>
          </div>
        </div>

        {active && active.columns && !searchOpen ? (
          <div className="hidden border-t border-white/10 bg-black lg:block">
            <div className="mx-auto grid max-w-[1400px] gap-16 px-5 py-10 md:px-8 lg:grid-cols-2">
              {active.columns.map((column) => (
                <div key={column.title}>
                  <p className="text-[13px] text-white/45">{column.title}</p>
                  <ul className="mt-5 space-y-3">
                    {column.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className={cn(
                            "inline-flex items-center gap-2 text-white/90 transition-colors hover:text-white",
                            column.large
                              ? "text-[28px] font-medium tracking-[-0.04em] md:text-[32px]"
                              : "text-[16px]",
                          )}
                          onClick={closeMenu}
                        >
                          {link.label}
                          {link.external ? <ArrowUpRight className="h-5 w-5" strokeWidth={1.7} /> : null}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {searchOpen ? (
        <div className="fixed inset-x-0 top-[68px] bottom-0 z-40 bg-black/75 backdrop-blur-2xl">
          <form
            className="mx-auto flex h-full max-w-[920px] items-start px-5 pt-16 md:px-8 md:pt-24"
            onSubmit={(event) => {
              event.preventDefault();
              submitSearch();
            }}
          >
            <label className="flex w-full items-end gap-4 border-b border-white/15 pb-4">
              <span className="sr-only">Ask Lisa</span>
              <input
                ref={searchRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Ask about a niche"
                className="min-w-0 flex-1 bg-transparent text-[28px] font-medium tracking-[-0.04em] text-white outline-none placeholder:text-white/35 sm:text-[40px] md:text-[48px]"
              />
              <button
                type="submit"
                className="mb-1 grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
                aria-label="Open chat"
              >
                <ArrowUp className="h-5 w-5" strokeWidth={1.8} />
              </button>
            </label>
          </form>
        </div>
      ) : null}

      {open ? (
        <div className="border-t border-white/10 bg-black px-5 py-5 md:hidden">
          <nav className="flex flex-col gap-5 text-[15px] font-medium text-white">
            {NAV.map((item) => (
              <MobileSection key={item.id} item={item} onNavigate={() => setOpen(false)} />
            ))}
            <Link href="/login" onClick={() => setOpen(false)}>
              Log in
            </Link>
            <Link
              href="/app"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-white text-sm text-[#111]"
              onClick={() => setOpen(false)}
            >
              Try Lisa
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

function MobileSection({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  if (!item.columns) {
    return (
      <Link href={item.href} onClick={onNavigate}>
        {item.label}
      </Link>
    );
  }

  return (
    <div>
      <p className="text-[13px] text-white/45">{item.label}</p>
      <div className="mt-2 flex flex-col gap-2">
        {item.columns.flatMap((column) =>
          column.links.map((link) => (
            <Link key={`${item.id}-${link.label}`} href={link.href} onClick={onNavigate} className="text-white">
              {link.label}
            </Link>
          )),
        )}
      </div>
    </div>
  );
}
