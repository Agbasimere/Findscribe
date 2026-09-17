import {
  CHAT_PLATFORMS,
  CHAT_SERVICES,
  isPlatformLive,
  type ChatIntake,
  type ChatBrief,
  type ChatService,
  type Platform,
} from "@findscribe/shared";
import type { ChatChoice } from "@/lib/chat/types";

export const COMPOSER_SERVICES: Array<{ id: ChatService; label: string; hint: string }> = [
  { id: "find", label: "Finding Viral Content", hint: "Search live videos that match a niche." },
  { id: "transcribe", label: "Transcription & Extraction", hint: "Pull spoken audio into reusable text." },
  { id: "template", label: "Templatize & Repurpose", hint: "Turn a winning script into a fill-in-the-blank." },
];

export const COMPOSER_PLATFORMS: Array<{ id: Platform; label: string; live: boolean }> = [
  { id: "youtube", label: "Youtube", live: isPlatformLive("youtube") },
  { id: "instagram", label: "Instagram", live: isPlatformLive("instagram") },
  { id: "tiktok", label: "TikTok", live: isPlatformLive("tiktok") },
  { id: "facebook", label: "Facebook", live: isPlatformLive("facebook") },
];

export const LISA_TEMPLATES = [
  { label: "3-part teardown", text: "Identify the hook, body, and payoff in the top videos for this niche." },
  { label: "Weekly objection breakdown", text: "Find viral videos that handle the top objections in this niche." },
  { label: "Viral hook formula", text: "Find high-converting video hooks in this niche and extract the formula." },
] as const;

export function composerServiceLabel(id: ChatService) {
  return COMPOSER_SERVICES.find((item) => item.id === id)?.label ?? id;
}

export function composerPlaceholder(service: ChatService | "") {
  if (service === "transcribe") return "Paste a video URL, or describe the extraction Lisa should run…";
  if (service === "template") return "Paste a URL to templatize, or describe the pattern to reuse…";
  if (service === "find") {
    return "Identify high-converting hooks, niches, or titles you want Lisa to synthesize…";
  }
  return "Select a goal and platform, then write the directive Lisa should follow…";
}

export function formatGuidedPrompt(service: ChatService, platform: Platform, prompt: string) {
  return `${composerServiceLabel(service)} · ${CHAT_PLATFORMS.find((item) => item.id === platform)?.label ?? platform}\n${prompt}`;
}

export function serviceChoices(): ChatChoice[] {
  return CHAT_SERVICES.map((item) => ({
    id: item.id,
    label: item.label,
    hint: item.blurb,
  }));
}

export function platformChoices(): ChatChoice[] {
  return CHAT_PLATFORMS.map((item) => ({
    id: item.id,
    label: item.label,
    disabled: !item.live,
    hint: item.live ? undefined : "Coming next",
  }));
}

export function briefPayload(intake: ChatIntake): ChatBrief | undefined {
  if (!intake.service || !intake.platform) return undefined;
  return {
    service: intake.service,
    platform: intake.platform,
    niches: intake.niches,
    titles: intake.titles,
    minLikes: intake.minLikes,
    maxLikes: intake.maxLikes,
    minViews: intake.minViews,
    maxResults: intake.maxResults,
    dateRange: intake.dateRange,
    duration: intake.duration,
    url: intake.url,
  };
}
