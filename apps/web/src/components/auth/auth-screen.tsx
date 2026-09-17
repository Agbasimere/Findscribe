import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/brand/mark";

export function AuthScreen({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-dvh bg-lisa-cream lg:grid-cols-2">
      <div className="flex min-h-dvh flex-col">
        <header className="flex h-16 items-center px-6 md:px-10">
          <Link href="/" aria-label="Lisa home" className="grid h-9 w-9 place-items-center">
            <BrandMark className="h-8 w-8" title="Lisa" />
          </Link>
        </header>
        <main className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center px-6 pb-16 pt-6">
          <p className="mb-4 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-lisa-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-lisa-terracotta" />
            Lisa
          </p>
          <h1 className="font-serif text-[36px] font-medium leading-[1.12] tracking-[-0.03em] text-lisa-ink">
            {title}
          </h1>
          <p className="mt-3 text-[15px] leading-6 text-lisa-muted">{subtitle}</p>
          <div className="mt-8 w-full">{children}</div>
        </main>
      </div>
      <aside className="relative hidden min-h-dvh lg:block">
        <img
          src="/landing/editing-desk.jpg"
          alt="Video editing timeline with clips, waveforms, and captions"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1c1410]/80 via-[#b85a38]/25 to-[#f8f3ec]/20" />
        <div className="absolute inset-x-0 bottom-0 p-10 text-white">
          <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-white/70">
            Find · Transcribe · Templatize
          </p>
          <p className="mt-3 max-w-sm font-serif text-[28px] font-medium leading-tight tracking-[-0.03em]">
            Ask for what’s winning. Leave with a script you can reuse.
          </p>
        </div>
      </aside>
    </div>
  );
}
