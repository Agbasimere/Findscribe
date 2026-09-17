/** Domain types shared by UI and later API/workers. Keep provider JSON out of this file. */

export type Platform = "instagram" | "tiktok" | "facebook" | "youtube";

export type PlanId = "free" | "starter" | "professional" | "custom";

export type JobStatus = "queued" | "running" | "completed" | "failed";

export type ContentRef = {
  provider: Platform;
  sourceId: string;
};

export type ContentCard = {
  id: string;
  ref: ContentRef;
  title: string;
  creatorHandle: string;
  creatorAvatarUrl: string;
  thumbnailUrl: string;
  durationLabel: string;
  viewsLabel: string;
  likesLabel: string;
  commentsLabel: string;
  verified?: boolean;
  badge?: string;
  href: string;
};

export type ActivityItem = {
  id: string;
  title: string;
  kind: "transcript" | "search" | "template";
  occurredAgo: string;
  href: string;
};

export type SavedTemplate = {
  id: string;
  name: string;
  href: string;
};

export type DashboardSummary = {
  creditsRemaining: number;
  creditsIncluded: number;
  resetsInDays: number;
  plan: PlanId;
  displayName: string;
  recentActivity: ActivityItem[];
  savedTemplates: SavedTemplate[];
};

export type TemplateEngine = "gemini" | "heuristic";

export type TemplateSchema = {
  summary: string;
  visualHook: string;
  verbalHook: string;
  writtenHook: string;
  contentStructure: string[];
  viralTechniques: string[];
  fillInBlankScript: string;
};

export type ProviderCapability =
  | "searchContent"
  | "searchCreators"
  | "resolveSource"
  | "listCreatorContent"
  | "getContent"
  | "getCaptions";

export type DateRangePreset = "past_week" | "past_month" | "past_quarter" | "past_year";

export type CaptionCue = {
  startMs: number;
  durationMs: number;
  text: string;
};

export type NormalizedCreator = {
  ref: ContentRef;
  handle: string;
  displayName: string;
  avatarUrl: string;
  subscriberCount: number | null;
  videoCount: number | null;
  viewCount: number | null;
  verified: boolean;
  description: string;
  url: string;
};

export type NormalizedContent = {
  ref: ContentRef;
  title: string;
  description: string;
  publishedAt: string;
  durationSeconds: number;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  thumbnailUrl: string;
  watchUrl: string;
  creator: NormalizedCreator;
  language?: string;
};

export type ResolvedSource =
  | { kind: "content"; provider: Platform; sourceId: string }
  | { kind: "creator"; provider: Platform; sourceId: string };

export type TranscriptSourceKind = "youtube_captions" | "upload_srt" | "upload_vtt" | "paste";

export type LibraryTranscript = {
  id: string;
  userId: string;
  title: string;
  language: string;
  text: string;
  cues: CaptionCue[];
  sourceKind: TranscriptSourceKind;
  ref: ContentRef | null;
  content: NormalizedContent | null;
  createdAt: string;
};

export type LibrarySearch = {
  id: string;
  userId: string;
  kind: "content" | "creators";
  platform: Platform;
  title: string;
  query: Record<string, unknown>;
  resultCount: number;
  createdAt: string;
};

export type LibraryTemplate = {
  id: string;
  userId: string;
  transcriptId: string | null;
  name: string;
  schema: TemplateSchema;
  blanks: Record<string, string>;
  engine?: TemplateEngine;
  engineNote?: string;
  createdAt: string;
};

export type LibraryExport = {
  id: string;
  userId: string;
  kind: "transcript" | "template" | "search" | "extract";
  title: string;
  filename: string;
  body: string;
  createdAt: string;
};

export type LibraryActivity = {
  id: string;
  userId: string;
  title: string;
  kind: "transcript" | "search" | "template";
  href: string;
  createdAt: string;
};
