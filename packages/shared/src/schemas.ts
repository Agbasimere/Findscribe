import { z } from "zod";

export const platformSchema = z.enum([
  "instagram",
  "tiktok",
  "facebook",
  "youtube",
]);

export const dateRangeSchema = z.enum([
  "past_week",
  "past_month",
  "past_quarter",
  "past_year",
]);

export const videoDurationSchema = z.enum(["any", "short", "medium", "long"]);

export const chatServiceSchema = z.enum(["find", "transcribe", "template"]);

export const chatBriefSchema = z.object({
  service: chatServiceSchema,
  platform: platformSchema,
  niches: z.string().trim().max(200).optional(),
  titles: z.string().trim().max(200).optional(),
  minViews: z.number().int().nonnegative().optional(),
  minLikes: z.number().int().nonnegative().optional(),
  maxLikes: z.number().int().nonnegative().optional(),
  maxResults: z.number().int().min(1).max(25).optional(),
  dateRange: dateRangeSchema.optional(),
  duration: videoDurationSchema.optional(),
  url: z.string().trim().min(4).max(500).optional(),
});

export const searchViralContentInputSchema = z.object({
  platform: platformSchema,
  keywords: z.string().trim().max(200).optional(),
  minViews: z.number().int().nonnegative().optional(),
  minLikes: z.number().int().nonnegative().optional(),
  maxLikes: z.number().int().nonnegative().optional(),
  dateRange: dateRangeSchema,
  channelId: z.string().trim().min(1).max(64).optional(),
  idempotencyKey: z.string().uuid(),
});

export const searchViralCreatorsInputSchema = z.object({
  platform: platformSchema,
  keywords: z.string().trim().max(200).optional(),
  minSubscribers: z.number().int().nonnegative().optional(),
  dateRange: dateRangeSchema.optional(),
  idempotencyKey: z.string().uuid(),
});

export const resolveSourceInputSchema = z.object({
  url: z.string().trim().min(4).max(500),
});

export const transcribeInputSchema = z.object({
  idempotencyKey: z.string().uuid(),
  platform: platformSchema.optional(),
  sourceId: z.string().trim().min(1).max(128).optional(),
  url: z.string().trim().min(4).max(500).optional(),
  title: z.string().trim().min(1).max(200).optional(),
  language: z.string().trim().min(2).max(16).optional(),
  pastedText: z.string().trim().min(1).max(200_000).optional(),
  captionFile: z
    .object({
      filename: z.string().trim().min(1).max(200),
      text: z.string().min(1).max(500_000),
    })
    .optional(),
});

export const templatizeInputSchema = z.object({
  idempotencyKey: z.string().uuid(),
  transcriptId: z.string().trim().min(1).max(80).optional(),
  name: z.string().trim().min(1).max(120).optional(),
  pastedText: z.string().trim().min(1).max(200_000).optional(),
  title: z.string().trim().min(1).max(200).optional(),
});

export const exportInputSchema = z.object({
  kind: z.enum(["transcript", "template", "extract"]),
  id: z.string().trim().min(1).max(80),
});

export const saveTemplateInputSchema = z.object({
  transcriptId: z.string().trim().min(1).max(80).optional(),
  name: z.string().trim().min(1).max(120),
  schema: z.object({
    summary: z.string(),
    visualHook: z.string(),
    verbalHook: z.string(),
    writtenHook: z.string(),
    contentStructure: z.array(z.string()),
    viralTechniques: z.array(z.string()),
    fillInBlankScript: z.string(),
  }),
  blanks: z.record(z.string(), z.string()).default({}),
});

export const templateSchema = z.object({
  summary: z.string(),
  visualHook: z.string(),
  verbalHook: z.string(),
  writtenHook: z.string(),
  contentStructure: z.array(z.string()),
  viralTechniques: z.array(z.string()),
  fillInBlankScript: z.string(),
});

export const purchaseCreditPackInputSchema = z.object({
  packId: z.enum(["pilot", "studio", "lab"]),
  idempotencyKey: z.string().uuid(),
});

export const chatInputSchema = z.object({
  message: z.string().trim().min(1).max(8_000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(8_000),
      }),
    )
    .max(16)
    .optional(),
  brief: chatBriefSchema.optional(),
  runSearch: z.boolean().optional(),
});

export type SearchViralContentInput = z.infer<typeof searchViralContentInputSchema>;
export type SearchViralCreatorsInput = z.infer<typeof searchViralCreatorsInputSchema>;
export type ResolveSourceInput = z.infer<typeof resolveSourceInputSchema>;
export type TranscribeInput = z.infer<typeof transcribeInputSchema>;
export type TemplatizeInput = z.infer<typeof templatizeInputSchema>;
export type SaveTemplateInput = z.infer<typeof saveTemplateInputSchema>;
export type ExportInput = z.infer<typeof exportInputSchema>;
export type PurchaseCreditPackInput = z.infer<typeof purchaseCreditPackInputSchema>;
export type ChatInput = z.infer<typeof chatInputSchema>;
export type ChatBrief = z.infer<typeof chatBriefSchema>;
