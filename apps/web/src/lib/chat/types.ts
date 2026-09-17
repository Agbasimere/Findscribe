import type { NormalizedContent, Platform } from "@findscribe/shared";
import type { ChatIntake, ChatService, VideoDurationFilter } from "@findscribe/shared";

export type ChatRole = "user" | "assistant";

export type ChatAction = {
  label: string;
  href: string;
};

export type ChatChoice = {
  id: string;
  label: string;
  disabled?: boolean;
  hint?: string;
};

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
  action?: ChatAction;
  results?: NormalizedContent[];
  choices?: ChatChoice[];
  briefForm?: boolean;
};

export type ChatThread = {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
  intake?: ChatIntake;
};

export { type ChatIntake, type ChatService, type VideoDurationFilter };
export type { Platform };

export const STARTER_PROMPTS = [
  { label: "Find viral videos", text: "Find" },
  { label: "Transcribe captions", text: "Transcribe" },
  { label: "Build a template", text: "Template" },
] as const;
