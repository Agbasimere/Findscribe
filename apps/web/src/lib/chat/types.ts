export type ChatRole = "user" | "assistant";

export type ChatAction = {
  label: string;
  href: string;
};

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
  action?: ChatAction;
};

export type ChatThread = {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
};

export const STARTER_PROMPTS = [
  {
    label: "Find viral posts",
    text: "Find viral YouTube videos about personal finance from the past month",
  },
  {
    label: "Find creators",
    text: "Find YouTube creators in the faceless SaaS niche with at least 100k subscribers",
  },
  {
    label: "Transcribe a video",
    text: "Transcribe a YouTube video from a URL",
  },
  {
    label: "Build a template",
    text: "Turn a transcript into a fill-in-the-blank template",
  },
] as const;
