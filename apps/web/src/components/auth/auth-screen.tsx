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
    <div className="grid min-h-dvh bg-white lg:grid-cols-2">
      <div className="flex min-h-dvh flex-col">
        <header className="flex h-16 items-center px-6 md:px-10">
          <Link href="/" aria-label="FindScribe home" className="grid h-9 w-9 place-items-center">
            <BrandMark className="h-8 w-8" />
          </Link>
        </header>
        <main className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center px-6 pb-16 pt-6">
          <h1 className="font-display text-[32px] font-medium leading-[1.12] tracking-[-0.04em] text-[#111]">
            {title}
          </h1>
          <p className="mt-3 text-[15px] leading-6 text-[#5c5c5c]">{subtitle}</p>
          <div className="mt-8 w-full">{children}</div>
        </main>
      </div>
      <aside className="relative hidden min-h-dvh lg:block">
        <img
          src="/landing/auth-portrait.jpg"
          alt="Video editing timeline with clips, waveforms, and captions"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/10" />
        <div className="absolute inset-x-0 bottom-0 p-10 text-white">
          <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-white/60">Find · Transcribe · Templatize</p>
          <p className="mt-3 max-w-sm font-display text-[28px] font-medium leading-tight tracking-[-0.04em]">
            Ask for what’s winning. Leave with a script you can reuse.
          </p>
        </div>
      </aside>
    </div>
  );
}
