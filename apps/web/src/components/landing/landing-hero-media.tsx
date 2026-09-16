"use client";

import { useEffect, useRef } from "react";

export function LandingHeroMedia() {
  const videoRef = useRef<HTMLVideoElement>(null);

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
    <>
      <img
        src="/landing/hero-space.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/landing/hero-space.jpg"
        aria-hidden
      >
        <source src="/landing/hero-space.mp4" type="video/mp4" />
      </video>
      <div className="fs-hero-vignette absolute inset-0" />
    </>
  );
}
