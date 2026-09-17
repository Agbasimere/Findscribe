import { ArrowUpRight, ChevronDown, FileText, Search, Sparkles } from "lucide-react";
import { LandingFeed } from "@/components/landing/landing-feed";
import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingHeader } from "@/components/landing/landing-header";
import { LandingHero } from "@/components/landing/landing-hero";
import { LandingLoopVideo } from "@/components/landing/landing-loop-video";
import { LandingPricing } from "@/components/landing/landing-pricing";

const steps = [
  {
    n: "01",
    title: "Ask",
    body: "Type what you want in chat — find viral posts, transcribe a URL, or build a template.",
    icon: Search,
    src: "/landing/vid-beauty.jpg",
    alt: "Creator filming a talking-head video with a ring light",
  },
  {
    n: "02",
    title: "Transcribe",
    body: "Pull public captions, paste a transcript, or upload a caption file. Keep the pacing intact.",
    icon: FileText,
    src: "/landing/editing-desk.jpg",
    alt: "Color-graded editing timeline on dual monitors",
  },
  {
    n: "03",
    title: "Templatize",
    body: "Turn a winning script into a fill-in-the-blank you can reuse on the next video.",
    icon: Sparkles,
    src: "/landing/hero-creator.jpg",
    alt: "Creator adjusting a ring light before the next take",
  },
];

const stories = [
  {
    src: "/landing/vid-tech.jpg",
    alt: "Creator filming a city skyline on a phone",
    kicker: "Find",
    title: "See what’s already winning",
    body: "Search YouTube for posts that prove they work — then extract, transcribe, or templatize.",
  },
  {
    src: "/landing/editing-desk.jpg",
    alt: "Editor working a color-graded timeline on dual monitors",
    kicker: "Transcribe",
    title: "Capture the exact script",
    body: "Public captions, pasted copy, or an SRT. The workspace keeps the transcript with the source.",
  },
  {
    src: "/landing/vid-fitness.jpg",
    alt: "Fitness creator filming a phone video on a yoga mat",
    kicker: "Templatize",
    title: "Ship the pattern, not the guess",
    body: "Hooks, structure, and techniques become a reusable template your team can run every week.",
  },
];

const quotes = [
  {
    src: "/landing/av-tunde.jpg",
    name: "Tunde A.",
    role: "Tech channel · 340K subs",
    quote:
      "I used to spend Sundays studying viral videos by hand. Now the template library does that for me and my editor just fills in the blanks.",
  },
  {
    src: "/landing/av-maya.jpg",
    name: "Maya O.",
    role: "Lifestyle creator · TikTok-first",
    quote:
      "The transcription is the killer feature. I paste a link, get the exact script with pacing, and templatize it before my coffee gets cold.",
  },
  {
    src: "/landing/av-kelechi.jpg",
    name: "Kelechi N.",
    role: "Content lead · 5-person team",
    quote:
      "Our whole team runs on the same template library now. Onboarding a new writer takes a day instead of a month.",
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
        <LandingFeed />

        <section id="product" className="scroll-mt-24 grid lg:grid-cols-2">
          <div className="fs-landing-media relative h-[420px] lg:h-auto lg:min-h-[560px]">
            <LandingLoopVideo
              src="/landing/feed-1.mp4"
              poster="/landing/vid-beauty.jpg"
              className="absolute inset-0"
              objectClassName="object-[50%_30%]"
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
                  <div className="mb-5 overflow-hidden rounded-xl">
                    <img src={step.src} alt={step.alt} className="h-44 w-full object-cover object-top" />
                  </div>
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
              src="/landing/vid-food.jpg"
              alt="Food creator filming a recipe at a kitchen island"
              className="h-full w-full object-cover"
            />
          </div>
        </section>

        <section className="mx-auto max-w-[1120px] px-5 py-20 md:px-8 md:py-28">
          <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-[#8a8a8a]">Creators on FindScribe</p>
          <h2 className="mt-3 max-w-[16ch] text-[30px] leading-[1.12] md:text-[40px]">
            For people who ship every week.
          </h2>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {quotes.map((item) => (
              <article key={item.name} className="fs-landing-card rounded-2xl border border-black/[0.06] bg-[#f4f4f2] p-6">
                <p className="text-[16px] leading-7 text-[#111]">“{item.quote}”</p>
                <div className="mt-6 flex items-center gap-3">
                  <img src={item.src} alt="" className="h-11 w-11 rounded-full object-cover object-top" />
                  <div>
                    <p className="text-[14px] font-medium text-[#111]">{item.name}</p>
                    <p className="text-[12px] text-[#8a8a8a]">{item.role}</p>
                  </div>
                </div>
              </article>
            ))}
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
