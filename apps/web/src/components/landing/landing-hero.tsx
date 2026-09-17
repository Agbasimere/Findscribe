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
    <section className="relative isolate min-h-dvh overflow-hidden bg-lisa-cream text-lisa-ink">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_18%,rgb(184_90_56/0.12),transparent_58%)]"
        aria-hidden
      />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[960px] flex-col items-center px-5 pt-24 text-center md:pt-28">
        <h1 className="font-serif text-[clamp(44px,8vw,84px)] font-medium leading-none tracking-[-0.03em] text-lisa-ink">
          Lisa
        </h1>
        <p className="mt-4 text-[17px] font-medium tracking-[-0.03em] text-lisa-muted sm:text-[20px]">
          Find. Transcribe. Templatize.
        </p>
        <p className="sr-only">Find viral posts, transcribe the script, and templatize the pattern.</p>

        <LandingHeroMedia />

        <div id="ask" className="mt-auto w-full max-w-[800px] scroll-mt-28 pb-8 pt-8 md:pb-10">
          <p className="mx-auto mb-6 max-w-[34rem] text-[15px] leading-7 text-lisa-muted md:text-[17px] md:leading-8">
            Find viral posts, transcribe the script, and turn the pattern into a template — in one conversation.
          </p>
          <LandingChatPreview tone="light" />
          <div className="mt-8 border-t border-lisa-line pt-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-lisa-muted">
              Search what’s winning on
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 sm:gap-x-10">
              {platforms.map((item) => (
                <div
                  key={item.platform}
                  className="flex items-center gap-2.5 text-[13px] font-medium text-lisa-ink"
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
