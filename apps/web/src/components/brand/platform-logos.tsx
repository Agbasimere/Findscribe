import type { Platform } from "@findscribe/shared";

export function PlatformLogo({
  platform,
  size = 28,
}: {
  platform: Platform;
  size?: number;
}) {
  const className = "shrink-0";
  switch (platform) {
    case "youtube":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
          <path
            fill="#FF0000"
            d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8Z"
          />
          <path fill="#fff" d="M9.75 15.5V8.5L15.5 12l-5.75 3.5Z" />
        </svg>
      );
    case "instagram":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
          <defs>
            <radialGradient id="ig" cx="30%" cy="110%" r="120%">
              <stop offset="0%" stopColor="#fdf497" />
              <stop offset="45%" stopColor="#fd5949" />
              <stop offset="75%" stopColor="#d6249f" />
              <stop offset="100%" stopColor="#285AEB" />
            </radialGradient>
          </defs>
          <rect width="24" height="24" rx="6" fill="url(#ig)" />
          <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" fill="none" stroke="#fff" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="4.2" fill="none" stroke="#fff" strokeWidth="1.8" />
          <circle cx="17.4" cy="6.6" r="1.15" fill="#fff" />
        </svg>
      );
    case "tiktok":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
          <path
            fill="#25F4EE"
            d="M14.2 3v2.3c1.3.1 2.5.6 3.5 1.4V9c-1-.6-2.1-1-3.5-1.1v5.5c0 2.7-2.2 4.9-4.9 4.9S4.4 16.1 4.4 13.4s2.2-4.9 4.9-4.9c.3 0 .5 0 .8.1v2.5a2.5 2.5 0 1 0 1.7 2.3V3h2.4Z"
          />
          <path
            fill="#FE2C55"
            d="M13.8 2.6v2.3c1.3.1 2.5.6 3.5 1.4V8.6c-1-.6-2.1-1-3.5-1.1v5.5c0 2.7-2.2 4.9-4.9 4.9S4 15.7 4 13s2.2-4.9 4.9-4.9c.3 0 .5 0 .8.1v2.5A2.5 2.5 0 1 0 11.4 13V2.6h2.4Z"
            opacity=".9"
          />
          <path
            fill="#111"
            d="M13.5 3.2v2.3c1.3.1 2.5.6 3.5 1.4v2.3c-1-.6-2.1-1-3.5-1.1v5.5c0 2.7-2.2 4.9-4.9 4.9S3.7 16.3 3.7 13.6s2.2-4.9 4.9-4.9c.3 0 .5 0 .8.1v2.5a2.5 2.5 0 1 0 1.7 2.3V3.2h2.4Z"
          />
        </svg>
      );
    case "facebook":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
          <rect width="24" height="24" rx="6" fill="#1877F2" />
          <path
            fill="#fff"
            d="M15.4 12.5h-2.1v7.1h-3v-7.1H8.6V10h1.7V8.4c0-1.4.7-3.6 3.6-3.6h2.2v2.5h-1.6c-.3 0-.7.1-.7.8V10h2.5l-.9 2.5Z"
          />
        </svg>
      );
  }
}
