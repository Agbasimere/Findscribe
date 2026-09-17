import { Play } from "lucide-react";
import { LandingLoopVideo } from "@/components/landing/landing-loop-video";

const clips = [
  {
    poster: "/landing/vid-beauty.jpg",
    video: "/landing/feed-1.mp4",
    kicker: "Hook pattern",
    title: "Day in the life: 5AM content CEO",
    meta: "2.9M views · TikTok",
    stats: "♥ 214K   💬 18.2K   ↗ 41K saves",
  },
  {
    poster: "/landing/vid-tech.jpg",
    video: "/landing/feed-2.mp4",
    kicker: "Testimonial pattern",
    title: "I tested 7 AI tools so you don’t have to",
    meta: "4.2M views · YouTube",
    stats: "♥ 198K   💬 9.1K   ↗ 63K saves",
  },
  {
    poster: "/landing/vid-food.jpg",
    video: "/landing/feed-3.mp4",
    kicker: "Framework pattern",
    title: "The 3-step system nobody uses",
    meta: "940K views · Instagram",
    stats: "♥ 71K   💬 3.4K   ↗ 22K saves",
  },
  {
    poster: "/landing/vid-fitness.jpg",
    kicker: "Correction pattern",
    title: "Stop doing this in your workouts",
    meta: "1.8M views · TikTok",
    stats: "♥ 133K   💬 12.6K   ↗ 31K saves",
  },
  {
    poster: "/landing/hero-creator.jpg",
    video: "/landing/hero-loop.mp4",
    kicker: "Talking-head pattern",
    title: "Steal the pattern. Ship the script.",
    meta: "4.2M views · YouTube",
    stats: "♥ 188K   💬 11.4K   ↗ 54K saves",
  },
];

const rail = [...clips, ...clips];

export function LandingFeed() {
  return (
    <section className="overflow-hidden bg-[#f4f4f2] py-20 md:py-28">
      <div className="mx-auto max-w-[1120px] px-5 md:px-8">
        <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-[#8a8a8a]">The feed, decoded</p>
        <h2 className="mt-3 max-w-[18ch] text-[30px] leading-[1.12] md:text-[40px]">
          Real creators. Real setups. The patterns hiding inside.
        </h2>
        <p className="mt-4 max-w-xl text-[16px] leading-7 text-[#5c5c5c]">
          FindScribe is built to watch what’s winning, transcribe the script, and hand you the reusable structure.
        </p>
      </div>
      <div className="fs-landing-marquee-wrap mt-12">
        <div className="fs-landing-feed-rail px-5 md:px-8">
          {rail.map((clip, index) => (
            <article
              key={`${clip.title}-${index}`}
              className="group relative w-[300px] shrink-0 overflow-hidden rounded-[22px] bg-black sm:w-[340px] lg:w-[380px]"
            >
              <div className="relative h-[460px] sm:h-[500px] lg:h-[540px]">
                {clip.video ? (
                  <LandingLoopVideo
                    src={clip.video}
                    poster={clip.poster}
                    className="absolute inset-0"
                    objectClassName="transition duration-700 group-hover:scale-105"
                  />
                ) : (
                  <img
                    src={clip.poster}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-white backdrop-blur-md">
                    <span className="fs-rec-dot h-1.5 w-1.5 rounded-full bg-[#ef4444]" />
                    NOW PLAYING
                  </span>
                  <span className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur-md">
                    <Play className="h-3.5 w-3.5 fill-white" />
                  </span>
                </div>
                <span className="absolute right-3.5 top-14 rounded-md border border-white/20 bg-black/45 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-white/90 backdrop-blur-md">
                  {clip.kicker}
                </span>
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <p className="text-[15px] font-medium leading-snug tracking-[-0.02em]">“{clip.title}”</p>
                  <p className="mt-1.5 text-[12px] font-medium text-white/80">{clip.meta}</p>
                  <p className="mt-2 text-[11px] text-white/55">{clip.stats}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
