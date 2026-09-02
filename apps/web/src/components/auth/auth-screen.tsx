import Link from "next/link";
import type { ReactNode } from "react";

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
    <div className="min-h-screen bg-white font-landing text-landing-ink">
      <header className="h-[69px] border-b border-landing-rose/20">
        <div className="mx-auto flex h-full max-w-[1280px] items-center px-6 md:px-12">
          <Link href="/" className="text-[22px] font-bold tracking-tight text-landing-cta">
            FindScribe
          </Link>
        </div>
      </header>
      <main className="mx-auto flex max-w-md flex-col px-6 py-16">
        <h1 className="text-[32px] font-bold tracking-[-0.4px]">{title}</h1>
        <p className="mt-2 text-[15px] leading-6 text-landing-muted">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </main>
    </div>
  );
}
