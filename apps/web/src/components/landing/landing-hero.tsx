import { LandingChatPreview } from "@/components/landing/landing-chat-preview";
import { LandingHeroMedia } from "@/components/landing/landing-hero-media";
import { PlatformLogo } from "@/components/brand/platform-logos";
import type { Platform } from "@findscribe/shared";

const platforms: { platform: Platform; label: string }[] = [
  { platform: "youtube", label: "YouTube" },
  { platform: "instagram", label: "Instagram" },
  { platform: "tiktok", label: "TikTok" },
  { platform: "facebook", label: "Facebook" },
];

export function LandingHero() {
  return (
    <section className="relative isolate min-h-dvh overflow-hidden bg-black text-white">
      <LandingHeroMedia />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[800px] flex-col items-center px-5 pt-28 text-center">
        <div className="flex flex-1 flex-col items-center justify-center">
          <h1 className="font-display text-[clamp(44px,10vw,96px)] font-medium leading-none tracking-[-0.06em] text-white">
            FindScribe
          </h1>
          <p className="mt-5 text-[18px] font-medium tracking-[-0.03em] text-white/75 sm:text-[22px]">
            Find. Transcribe. Templatize.
          </p>
        </div>
        <p className="sr-only">Find viral posts, transcribe the script, and templatize the pattern.</p>
        <div id="ask" className="mt-auto w-full scroll-mt-28 pb-8 md:pb-10">
          <p className="mx-auto mb-8 max-w-[34rem] text-[16px] leading-7 text-white/70 md:text-[18px] md:leading-8">
            Find viral posts, transcribe the script, and turn the pattern into a template — in one conversation.
          </p>
          <LandingChatPreview tone="dark" />
          <div className="mt-10 border-t border-white/10 pt-7">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/40">
              Search what’s winning on
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 sm:gap-x-10">
              {platforms.map((item) => (
                <div
                  key={item.platform}
                  className="flex items-center gap-2.5 text-[13px] font-medium text-white/75"
                >
                  <PlatformLogo platform={item.platform} size={20} />
                  {item.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
