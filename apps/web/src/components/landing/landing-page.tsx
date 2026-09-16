import { ArrowUpRight, ChevronDown, FileText, Search, Sparkles } from "lucide-react";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingHeader } from "@/components/landing/landing-header";
import { LandingHero } from "@/components/landing/landing-hero";
import { LandingPricing } from "@/components/landing/landing-pricing";
import { PlatformLogo } from "@/components/brand/platform-logos";
import type { Platform } from "@findscribe/shared";

const platforms: { platform: Platform; label: string }[] = [
  { platform: "youtube", label: "YouTube" },
  { platform: "instagram", label: "Instagram" },
  { platform: "tiktok", label: "TikTok" },
  { platform: "facebook", label: "Facebook" },
];

const steps = [
  {
    n: "01",
    title: "Ask",
    body: "Type what you want in chat — find viral posts, transcribe a URL, or build a template.",
    icon: Search,
  },
  {
    n: "02",
    title: "Transcribe",
    body: "Pull public captions, paste a transcript, or upload a caption file. Keep the pacing intact.",
    icon: FileText,
  },
  {
    n: "03",
    title: "Templatize",
    body: "Turn a winning script into a fill-in-the-blank you can reuse on the next video.",
    icon: Sparkles,
  },
];

const stories = [
  {
    src: "/landing/creator-film.jpg",
    alt: "Creator filming a talking-head video in a studio",
    kicker: "Find",
    title: "See what’s already winning",
    body: "Search YouTube for posts that prove they work — then extract, transcribe, or templatize.",
  },
  {
    src: "/landing/creator-desk.jpg",
    alt: "Creator working on a laptop at a desk",
    kicker: "Transcribe",
    title: "Capture the exact script",
    body: "Public captions, pasted copy, or an SRT. The workspace keeps the transcript with the source.",
  },
  {
    src: "/landing/creator-team.jpg",
    alt: "Team collaborating around laptops",
    kicker: "Templatize",
    title: "Ship the pattern, not the guess",
    body: "Hooks, structure, and techniques become a reusable template your team can run every week.",
  },
];

const faqs = [
  {
    q: "Do I need an account to start?",
    a: "Yes. Create a free account to open the workspace. Every new signup receives 15 credits to search, transcribe, and templatize.",
  },
  {
    q: "Is everything in chat now?",
    a: "Chat is home after login. You can still open Viral Search, Transcribe, Templatize, and your library as full pages while we wire those engines into the thread.",
  },
  {
    q: "Which platforms can I search?",
    a: "v1 supports Instagram, TikTok, Facebook and YouTube. Discovery is strongest where official APIs allow it; everywhere else you can still ingest a URL.",
  },
  {
    q: "How do credits work?",
    a: "New accounts receive 15 credits. Search, transcription, and templatization each cost credits. Costs are shown before expensive actions.",
  },
];

export function LandingPage() {
  return (
    <div className="fs-landing bg-white text-[#111]">
      <LandingHeader />

      <main>
        <LandingHero />

        <section className="border-y border-black/[0.06] py-8">
          <div className="mx-auto flex max-w-[1120px] flex-col items-center gap-6 px-5 md:px-8">
            <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-[#8a8a8a]">Search what’s winning on</p>
            <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
              {platforms.map((item) => (
                <div
                  key={item.platform}
                  className="flex items-center gap-2.5 text-[14px] font-medium text-[#111] transition duration-300 hover:-translate-y-0.5 hover:text-brand"
                >
                  <PlatformLogo platform={item.platform} size={22} />
                  {item.label}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="product" className="scroll-mt-24 grid lg:grid-cols-2">
          <div className="fs-landing-media h-[420px] lg:h-auto lg:min-h-[560px]">
            <img
              src="/landing/creator-camera.jpg"
              alt="Video editor working on a timeline"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center bg-[#111] px-6 py-16 text-white sm:px-12 lg:px-16">
            <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-white/45">Product</p>
            <h2 className="mt-4 max-w-[16ch] text-[32px] leading-[1.12] text-white md:text-[42px]">
              Ask once. Get the workflow.
            </h2>
            <p className="mt-5 max-w-md text-[16px] leading-7 text-white/70">
              Chat is home after login. FindScribe routes a sentence to viral search, transcription, or templatize —
              the same engines, without hunting through a dashboard.
            </p>
            <a
              href="/app"
              className="mt-8 inline-flex w-fit items-center gap-1 text-[14px] font-medium text-white transition duration-300 hover:gap-2"
            >
              Open the workspace <ArrowUpRight className="h-4 w-4" strokeWidth={1.7} />
            </a>
          </div>
        </section>

        <section className="bg-[#f4f4f2] px-5 py-20 md:px-8 md:py-28">
          <div className="mx-auto max-w-[1120px]">
            <h2 className="max-w-[18ch] text-[30px] leading-[1.12] md:text-[40px]">
              Built for people who ship content every week.
            </h2>
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {stories.map((story) => (
                <article key={story.title} className="fs-landing-card overflow-hidden rounded-2xl bg-white">
                  <div className="overflow-hidden">
                    <img src={story.src} alt={story.alt} className="h-52 w-full object-cover" />
                  </div>
                  <div className="p-5 sm:p-6">
                    <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#8a8a8a]">{story.kicker}</p>
                    <h3 className="mt-2 text-[20px] leading-snug">{story.title}</h3>
                    <p className="mt-2 text-[14px] leading-6 text-[#5c5c5c]">{story.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-[1120px] scroll-mt-24 px-5 py-20 md:px-8 md:py-28">
          <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-[#8a8a8a]">How it works</p>
          <h2 className="mt-3 max-w-[20ch] text-[30px] leading-[1.12] md:text-[40px]">
            Three steps from one sentence to a script you can publish.
          </h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <article key={step.n} className="fs-landing-step border-t border-black/10 pt-6">
                  <div className="flex items-center gap-3 text-[#8a8a8a]">
                    <Icon className="h-4 w-4" strokeWidth={1.6} />
                    <span className="text-[12px] font-medium tracking-[0.14em]">{step.n}</span>
                  </div>
                  <h3 className="mt-4 text-[22px]">{step.title}</h3>
                  <p className="mt-2 text-[15px] leading-6 text-[#5c5c5c]">{step.body}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="grid lg:grid-cols-2">
          <div className="order-2 flex flex-col justify-center bg-white px-6 py-16 sm:px-12 lg:order-1 lg:px-16">
            <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-[#8a8a8a]">Studio</p>
            <h2 className="mt-4 max-w-[16ch] text-[30px] leading-[1.12] md:text-[40px]">
              The classic tools are still here.
            </h2>
            <p className="mt-5 max-w-md text-[16px] leading-7 text-[#5c5c5c]">
              Viral Search, Transcribe, and Templatize remain full pages. Use them from chat, or open Studio when you
              want the original workflow.
            </p>
          </div>
          <div className="fs-landing-media order-1 h-[380px] lg:order-2 lg:h-auto lg:min-h-[480px]">
            <img
              src="/landing/creator-podcast.jpg"
              alt="Microphone in a recording studio"
              className="h-full w-full object-cover"
            />
          </div>
        </section>

        <section id="pricing" className="scroll-mt-24 bg-[#f4f4f2] px-5 py-20 md:px-8 md:py-28">
          <div className="mx-auto max-w-[1120px]">
            <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-[#8a8a8a]">Pricing</p>
            <h2 className="mt-3 text-[30px] leading-[1.12] md:text-[40px]">Start free. Upgrade when it sticks.</h2>
            <p className="mt-4 max-w-xl text-[16px] text-[#5c5c5c]">
              Credits cover search, transcription, and templates. Failed jobs can be refunded.
            </p>
            <div className="mt-12">
              <LandingPricing />
            </div>
          </div>
        </section>

        <section id="faq" className="mx-auto w-full max-w-[720px] scroll-mt-24 px-5 py-20 md:px-8 md:py-28">
          <h2 className="text-[30px] leading-[1.12] md:text-[40px]">Questions</h2>
          <div className="mt-10 divide-y divide-black/10 border-y border-black/10">
            {faqs.map((item) => (
              <details key={item.q} className="group py-5 transition-colors hover:bg-[#fafafa]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium text-[#111]">
                  {item.q}
                  <ChevronDown className="h-4 w-4 shrink-0 text-[#8a8a8a] transition group-open:rotate-180" strokeWidth={1.6} />
                </summary>
                <p className="mt-3 max-w-[58ch] text-[15px] leading-6 text-[#5c5c5c]">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
