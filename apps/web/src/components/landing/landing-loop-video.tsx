"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

export function LandingLoopVideo({
  src,
  poster,
  className,
  objectClassName,
}: {
  src: string;
  poster: string;
  className?: string;
  objectClassName?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaClass = cn("h-full w-full object-cover", objectClassName);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function apply() {
      if (!video) return;
      if (motion.matches) {
        video.pause();
        video.setAttribute("hidden", "");
        return;
      }
      video.removeAttribute("hidden");
      void video.play().catch(() => {
        /* autoplay can fail; poster remains */
      });
    }

    apply();
    motion.addEventListener("change", apply);
    return () => motion.removeEventListener("change", apply);
  }, []);

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <img src={poster} alt="" className={cn("absolute inset-0", mediaClass)} />
      <video
        ref={videoRef}
        className={cn("absolute inset-0", mediaClass)}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster={poster}
        aria-hidden
      >
        <source src={src} type="video/mp4" />
      </video>
    </div>
  );
}
