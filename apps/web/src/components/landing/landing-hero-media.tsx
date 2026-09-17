import { LandingLoopVideo } from "@/components/landing/landing-loop-video";
import { PlatformLogo } from "@/components/brand/platform-logos";
import { LayoutGrid, Zap } from "lucide-react";

const nodes = [
  {
    id: "youtube",
    className: "left-2 top-2 sm:left-8 sm:top-4 lg:left-0",
    delay: "fs-landing-bob",
    title: "YouTube",
    detail: "4.2M views · outlier",
    icon: <PlatformLogo platform="youtube" size={18} />,
  },
  {
    id: "tiktok",
    className: "right-2 top-10 sm:right-8 sm:top-12 lg:right-0",
    delay: "fs-landing-bob-slow",
    title: "TikTok",
    detail: "2.9M views · rising",
    icon: <PlatformLogo platform="tiktok" size={18} />,
  },
  {
    id: "transcribe",
    className: "bottom-10 left-2 sm:bottom-14 sm:left-6 lg:left-0",
    delay: "fs-landing-bob-slow",
    title: "Transcribed",
    detail: "14s · pacing intact",
    icon: <Zap className="h-3.5 w-3.5 text-lisa-terracotta" strokeWidth={2} />,
  },
  {
    id: "template",
    className: "bottom-2 right-2 sm:bottom-6 sm:right-8 lg:right-0",
    delay: "fs-landing-bob",
    title: "Template",
    detail: "3 fields · reusable",
    icon: <LayoutGrid className="h-3.5 w-3.5 text-lisa-terracotta" strokeWidth={2} />,
  },
];

export function LandingHeroMedia() {
  return (
    <div className="relative mx-auto mt-8 h-[280px] w-full max-w-[780px] sm:h-[340px] lg:h-[380px]">
      <div className="absolute left-1/2 top-1/2 h-[220px] w-[220px] -translate-x-1/2 -translate-y-1/2 sm:h-[280px] sm:w-[280px] lg:h-[320px] lg:w-[320px]">
        <div className="absolute inset-0 overflow-hidden rounded-full border border-lisa-line shadow-[0_30px_80px_rgb(28_20_16/0.18)]">
          <LandingLoopVideo
            src="/landing/hero-loop.mp4"
            poster="/landing/hero-creator.jpg"
            className="absolute inset-0"
            objectClassName="object-[center_58%] brightness-110"
          />
        </div>
        <div
          className="pointer-events-none absolute inset-[-2px] rounded-full border border-dashed border-lisa-terracotta/35"
          aria-hidden
        />
        <div className="absolute left-1/2 top-3 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-lisa-line bg-lisa-paper/90 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-lisa-ink backdrop-blur-md">
          <span className="fs-rec-dot h-1.5 w-1.5 rounded-full bg-[#ef4444]" />
          REC
        </div>
      </div>
      {nodes.map((node) => (
        <div
          key={node.id}
          className={`pointer-events-none absolute z-10 hidden items-center gap-2.5 rounded-full border border-lisa-line bg-lisa-paper/95 py-2 pl-2 pr-3.5 text-left shadow-[0_12px_32px_rgb(28_20_16/0.08)] backdrop-blur-md lg:flex ${node.className} ${node.delay}`}
        >
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-lisa-peach">{node.icon}</span>
          <span>
            <span className="block text-[13px] font-medium leading-none text-lisa-ink">{node.title}</span>
            <span className="mt-1 block text-[11px] leading-none text-lisa-muted">{node.detail}</span>
          </span>
        </div>
      ))}
    </div>
  );
}
