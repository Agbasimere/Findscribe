import { LandingChatPreview } from "@/components/landing/landing-chat-preview";
import { LandingHeroMedia } from "@/components/landing/landing-hero-media";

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
        <div id="ask" className="mt-auto w-full scroll-mt-28 pb-16 md:pb-20">
          <p className="mx-auto mb-8 max-w-[34rem] text-[16px] leading-7 text-white/70 md:text-[18px] md:leading-8">
            Find viral posts, transcribe the script, and turn the pattern into a template — in one conversation.
          </p>
          <LandingChatPreview tone="dark" />
        </div>
      </div>
    </section>
  );
}
