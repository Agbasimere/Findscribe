import Link from "next/link";

export function LandingHeader() {
  return (
    <header className="sticky top-0 z-50 h-[69px] border-b border-landing-rose/20 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between px-6 md:px-12">
        <Link href="/" className="text-[22px] font-bold tracking-tight text-landing-cta">
          FindScribe
        </Link>
        <nav className="hidden items-center gap-7 text-[14px] font-semibold text-landing-ink md:flex">
          <Link href="#how-it-works" className="hover:text-landing-cta">
            How it works
          </Link>
          <Link href="#pricing" className="hover:text-landing-cta">
            Pricing
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-[14px] font-semibold tracking-[0.7px] text-landing-ink">
            Log in
          </Link>
          <Link
            href="/app"
            className="fs-landing-cta inline-flex h-10 items-center rounded-full bg-landing-cta px-6 text-[14px] font-semibold tracking-[0.7px] text-white shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-2px_rgba(0,0,0,0.1)]"
          >
            Try Now
          </Link>
        </div>
      </div>
    </header>
  );
}
