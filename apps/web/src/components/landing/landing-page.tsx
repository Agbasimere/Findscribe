import {
  BarChart3,
  ChevronDown,
  Compass,
  Download,
  FileSpreadsheet,
  FileText,
  Play,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingHeader } from "@/components/landing/landing-header";
import { LandingPricing } from "@/components/landing/landing-pricing";
import { PlatformLogo } from "@/components/brand/platform-logos";
import { cn } from "@/lib/cn";
import type { Platform } from "@findscribe/shared";

const howItWorks = [
  {
    step: "1. Find",
    body: "Search Instagram, TikTok, Facebook and YouTube for posts that already prove they work.",
    icon: Search,
  },
  {
    step: "2. Transcribe",
    body: "Upload a file, paste a URL, or pull from a channel. Get a clean transcript.",
    icon: FileText,
  },
  {
    step: "3. Templatize",
    body: "AI extracts the hook, structure and techniques into a script you can reuse.",
    icon: Sparkles,
  },
];

const bento = {
  viralContent: {
    title: "Find Viral Content",
    body: "Search what’s winning across platforms with keyword, view, like and recency filters — then extract, transcribe or templatize.",
    icon: Compass,
  },
  viralCreators: {
    title: "Find Viral Creators",
    body: "Identify rising stars and top performers in any niche to study their winning formulas.",
    icon: Users,
  },
  transcription: {
    title: "AI Transcription",
    body: "Lightning-fast, highly accurate transcription of video audio, breaking down the exact pacing and delivery.",
    icon: FileSpreadsheet,
  },
  templates: {
    title: "Template Generator",
    body: "Turn any winning video into a reusable fill-in-the-blank script with hooks, structure and viral techniques.",
    icon: Sparkles,
  },
  analysis: {
    title: "Viral Analysis",
    body: "Understand why it worked. AI breaks down pacing, hook style, and call-to-action effectiveness.",
    icon: BarChart3,
  },
  export: {
    title: "Export Everything",
    body: "Export transcripts and templates directly to Notion, Google Docs, or CSV for seamless workflow integration.",
    icon: Download,
  },
};

const faqs = [
  {
    q: "Do I need an account to start?",
    a: "Yes. Create a free account to open the workspace. Every new signup receives 15 credits to search, transcribe, and templatize.",
  },
  {
    q: "Which platforms can I search?",
    a: "v1 supports Instagram, TikTok, Facebook and YouTube. Discovery is strongest where official APIs allow it; everywhere else you can still ingest a URL or authorized account.",
  },
  {
    q: "How do credits work?",
    a: "New accounts receive 15 credits. Search, transcription, templatization and extract each cost credits. Costs are shown before expensive actions. Failed jobs can be refunded; balances never go negative.",
  },
];

const marqueePlatforms: { platform: Platform; label: string }[] = [
  { platform: "youtube", label: "YouTube" },
  { platform: "instagram", label: "Instagram" },
  { platform: "tiktok", label: "TikTok" },
  { platform: "facebook", label: "Facebook" },
];

const cardBorder =
  "border border-[rgba(229,190,182,0.1)] shadow-[0_4px_20px_rgba(15,23,42,0.05)]";

export function LandingPage() {
  return (
    <div className="fs-landing font-landing bg-white text-landing-ink">
      <LandingHeader />

      <main>
        <section className="relative overflow-hidden px-6 pb-20 pt-16 md:px-12 md:pt-24 md:pb-28">
          <span
            className="fs-landing-blob pointer-events-none top-[-80px] left-[-60px] h-[340px] w-[340px] bg-[#ffdad3]/80"
            aria-hidden
          />
          <span
            className="fs-landing-blob pointer-events-none right-[-80px] top-[40px] h-[380px] w-[380px] bg-[#d3e4fe]/90"
            style={{ animationDelay: "-4s" }}
            aria-hidden
          />
          <span
            className="fs-landing-blob pointer-events-none bottom-[-120px] left-1/3 h-[280px] w-[280px] bg-[#b51c00]/10"
            style={{ animationDelay: "-8s" }}
            aria-hidden
          />

          <div className="relative mx-auto flex w-full max-w-[820px] flex-col items-center gap-6">
            <p className="fs-landing-rise inline-flex items-center gap-2 rounded-full border border-landing-rose/40 bg-white/70 px-4 py-1.5 text-[13px] font-semibold tracking-[0.08em] text-landing-cta uppercase shadow-sm backdrop-blur-sm">
              <span className="fs-pulse-dot h-1.5 w-1.5 rounded-full bg-landing-cta" />
              Find · Transcribe · Templatize
            </p>
            <h1 className="fs-landing-rise fs-landing-rise-2 max-w-[780px] text-center text-[40px] font-bold leading-[1.08] md:text-[68px] md:leading-[1.05]">
              The easiest way to find and transcribe{" "}
              <span className="relative inline-block text-landing-cta">
                <span
                  className="absolute inset-x-[-6px] bottom-[0.12em] -z-0 h-[0.38em] rounded-full bg-landing-blush"
                  aria-hidden
                />
                <span className="relative">viral</span>
              </span>{" "}
              content
            </h1>
            <p className="fs-landing-rise fs-landing-rise-3 max-w-[640px] text-center text-[18px] font-normal leading-7 text-landing-muted md:text-[20px] md:leading-8">
              Search what’s winning across platforms, capture the transcript, and turn the
              pattern into a reusable template.
            </p>
            <div className="fs-landing-rise fs-landing-rise-4 flex w-full flex-wrap items-center justify-center gap-4 pt-2">
              <a
                href="/app"
                className="fs-landing-cta inline-flex h-12 items-center justify-center rounded-full bg-landing-cta px-8 text-[14px] font-semibold leading-5 tracking-[0.7px] text-white shadow-[0_8px_24px_rgba(181,28,0,0.28)]"
              >
                Try Now
              </a>
              <a
                href="#how-it-works"
                className="inline-flex h-[50px] items-center justify-center gap-2 rounded-full border border-landing-outline/40 bg-white/80 px-8 text-[14px] font-semibold leading-5 tracking-[0.7px] text-landing-ink shadow-sm backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-landing-cta/40"
              >
                <Play className="h-[15px] w-[15px] fill-landing-ink text-landing-ink" />
                See how it works
              </a>
            </div>
          </div>
        </section>

        <section className="border-y border-[rgba(229,190,182,0.2)] bg-white py-10">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-6 md:px-12">
            <p className="text-center text-[13px] font-semibold tracking-[1.6px] text-landing-muted uppercase">
              Search what’s winning on
            </p>
            <div className="fs-landing-marquee-wrap">
              <div className="fs-landing-marquee gap-12 pr-12">
                {[0, 1].map((copy) => (
                  <div key={copy} className="flex items-center gap-12">
                    {marqueePlatforms.map((item) => (
                      <div
                        key={`${copy}-${item.platform}`}
                        className="flex items-center gap-3 text-[15px] font-semibold text-landing-ink"
                      >
                        <PlatformLogo platform={item.platform} size={28} />
                        {item.label}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="mx-auto flex max-w-[1280px] flex-col gap-16 px-6 py-[120px] md:px-12"
        >
          <div className="flex flex-col items-center gap-4">
            <h2 className="text-center text-[32px] font-bold leading-tight md:text-[40px] md:leading-[48px]">
              How it works
            </h2>
            <p className="max-w-[672px] text-center text-[18px] leading-7 text-landing-muted">
              Three steps from “what’s winning?” to a script you can publish.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {howItWorks.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.step}
                  className={cn(
                    "fs-hover-lift flex h-auto min-h-[270px] flex-col items-center gap-3 rounded-2xl bg-white p-8 md:h-[270px]",
                    cardBorder,
                  )}
                >
                  <span className="grid h-16 w-16 place-items-center rounded-full bg-landing-blue">
                    <Icon className="h-6 w-6 text-landing-cta" strokeWidth={1.8} />
                  </span>
                  <h3 className="pt-3 text-center text-2xl font-semibold leading-8">
                    {item.step}
                  </h3>
                  <p className="text-center text-base leading-6 text-landing-muted">{item.body}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mx-auto max-w-[1280px] rounded-3xl bg-[rgba(239,244,255,0.3)] px-6 py-[120px] md:px-12">
          <div className="mb-16 flex flex-col items-center gap-4">
            <h2 className="text-center text-[32px] font-bold leading-tight md:text-[40px] md:leading-[48px]">
              AI content tools that get things done
            </h2>
            <p className="max-w-[672px] text-center text-[18px] leading-7 text-landing-muted">
              Discovery, transcription, templates and export in one workspace — built for
              creators who ship every day.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-6">
            <BentoCard
              className="lg:col-span-4 lg:h-[306px]"
              icon={bento.viralContent.icon}
              title={bento.viralContent.title}
              body={bento.viralContent.body}
              large
            />
            <BentoCard
              className="lg:col-span-2 lg:h-[306px] lg:pb-24"
              icon={bento.viralCreators.icon}
              title={bento.viralCreators.title}
              body={bento.viralCreators.body}
            />
            <BentoCard
              className="lg:col-span-2 lg:h-[306px] lg:pb-24"
              icon={bento.transcription.icon}
              title={bento.transcription.title}
              body={bento.transcription.body}
              gradientIcon
            />
            <BentoCard
              className="lg:col-span-4 lg:h-[306px]"
              icon={bento.templates.icon}
              title={bento.templates.title}
              body={bento.templates.body}
              large
              blush
            />
            <BentoCard
              className="lg:col-span-3 lg:h-[218px]"
              icon={bento.analysis.icon}
              title={bento.analysis.title}
              body={bento.analysis.body}
            />
            <BentoCard
              className="lg:col-span-3 lg:h-[218px]"
              icon={bento.export.icon}
              title={bento.export.title}
              body={bento.export.body}
            />
          </div>
        </section>

        <section
          id="pricing"
          className="mx-auto flex max-w-[1280px] flex-col gap-16 px-6 py-[120px] md:px-12"
        >
          <div className="flex flex-col items-center gap-4">
            <h2 className="text-center text-[32px] font-bold leading-tight md:text-[40px] md:leading-[48px]">
              Simple, Transparent Pricing
            </h2>
            <p className="max-w-[672px] text-center text-[18px] leading-7 text-landing-muted">
              Start free. Upgrade when the workflow sticks.
            </p>
          </div>

          <LandingPricing />
        </section>

        <section
          id="faq"
          className="mx-auto flex w-full max-w-[768px] flex-col gap-12 px-6 py-[120px] md:px-12"
        >
          <h2 className="text-center text-[32px] font-bold leading-tight md:text-[40px] md:leading-[48px]">
            Frequently Asked Questions
          </h2>
          <div className="flex flex-col gap-4">
            {faqs.map((item) => (
              <details
                key={item.q}
                className="group rounded-[12px] border border-[rgba(229,190,182,0.3)] bg-white transition hover:border-landing-rose"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-6 text-[14px] font-semibold leading-5 tracking-[0.7px] text-landing-ink">
                  {item.q}
                  <ChevronDown className="h-[7.4px] w-3 shrink-0 text-landing-muted transition group-open:rotate-180" />
                </summary>
                <p className="border-t border-[rgba(229,190,182,0.1)] px-6 pb-6 pt-4 text-base leading-6 text-landing-muted">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}

function BentoCard({
  className,
  icon: Icon,
  title,
  body,
  large = false,
  blush = false,
  gradientIcon = false,
}: {
  className?: string;
  icon: typeof Search;
  title: string;
  body: string;
  large?: boolean;
  blush?: boolean;
  gradientIcon?: boolean;
}) {
  return (
    <article
      className={cn(
        "fs-hover-lift relative isolate overflow-hidden rounded-3xl bg-white p-8",
        cardBorder,
        large && "flex flex-col justify-end",
        className,
      )}
    >
      {blush ? (
        <span className="pointer-events-none absolute inset-y-px right-0 left-1/2 bg-gradient-to-l from-[rgba(255,218,211,0.2)] to-transparent" />
      ) : null}
      {large ? (
        <Icon className="pointer-events-none absolute top-1 right-1 size-[107px] text-landing-cta opacity-10" />
      ) : null}
      <span
        className={cn(
          "relative mb-4 grid h-12 w-12 place-items-center rounded-full bg-landing-blue",
          large && "mb-4",
          gradientIcon && "bg-gradient-to-br from-landing-blue to-landing-blush",
        )}
      >
        <Icon className="h-[18px] w-[18px] text-landing-cta" strokeWidth={1.8} />
      </span>
      <h3 className="relative mb-2 text-2xl font-semibold leading-8">{title}</h3>
      <p className="relative max-w-[448px] text-base leading-6 text-landing-muted">{body}</p>
    </article>
  );
}
