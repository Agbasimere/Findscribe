import type { CaptionCue, NormalizedContent, NormalizedCreator, Platform, ProviderCapability, ResolvedSource } from "@findscribe/shared";
import type { DateRangePreset } from "@findscribe/shared";

export class ProviderError extends Error {
  constructor(
    message: string,
    readonly code:
      | "UNSUPPORTED"
      | "NEEDS_CREDENTIALS"
      | "NOT_FOUND"
      | "NO_CAPTIONS"
      | "UPSTREAM"
      | "QUOTA"
      | "INVALID",
    readonly status: number,
  ) {
    super(message);
    this.name = "ProviderError";
  }
}

export type SearchContentQuery = {
  keywords?: string;
  minViews?: number;
  minLikes?: number;
  maxLikes?: number;
  dateRange: DateRangePreset;
  channelId?: string;
  maxResults?: number;
  duration?: "any" | "short" | "medium" | "long";
};

export type SearchCreatorsQuery = {
  keywords?: string;
  minSubscribers?: number;
  maxResults?: number;
};

export type CaptionResult = {
  language: string;
  cues: CaptionCue[];
};

export interface ProviderAdapter {
  id: Platform;
  capabilities: ProviderCapability[];
  searchContent(query: SearchContentQuery): Promise<NormalizedContent[]>;
  searchCreators(query: SearchCreatorsQuery): Promise<NormalizedCreator[]>;
  resolveSource(url: string): Promise<ResolvedSource>;
  resolveCreatorId(sourceId: string): Promise<string>;
  getContent(sourceId: string): Promise<NormalizedContent>;
  listCreatorContent(sourceId: string, query: SearchContentQuery): Promise<NormalizedContent[]>;
  getCaptions(sourceId: string): Promise<CaptionResult>;
}
