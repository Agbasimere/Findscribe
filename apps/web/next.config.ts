import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const appDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(appDir, "../.."),
  transpilePackages: ["@findscribe/shared"],
  async redirects() {
    return [
      { source: "/app/home", destination: "/app", permanent: false },
      { source: "/app/viral-searches", destination: "/app", permanent: false },
      { source: "/app/viral-searches/:path*", destination: "/app", permanent: false },
      { source: "/app/viral-creators", destination: "/app", permanent: false },
      { source: "/app/viral-creators/:path*", destination: "/app", permanent: false },
      { source: "/app/transcribe", destination: "/app", permanent: false },
      { source: "/app/templatize", destination: "/app", permanent: false },
    ];
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "images.pexels.com" },
      { protocol: "https", hostname: "i.ytimg.com" },
      { protocol: "https", hostname: "yt3.ggpht.com" },
      { protocol: "https", hostname: "yt3.googleusercontent.com" },
    ],
  },
};

export default nextConfig;

import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
