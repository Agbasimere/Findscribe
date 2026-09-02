import {
  cuesToPlainText,
  detectCaptionKind,
  parseCaptionFile,
  transcribeInputSchema,
  type LibraryTranscript,
} from "@findscribe/shared";
import { errorResponse, jsonWithSession, requireSessionUser, runChargedAction } from "@/lib/billing/paid-action";
import { findTranscriptByRef, listTranscripts, saveTranscript } from "@/lib/library/queries";
import { requireCapability } from "@/lib/providers/registry";
import { ProviderError } from "@/lib/providers/types";

export async function GET() {
  let user;
  try {
    user = await requireSessionUser();
    const transcripts = await listTranscripts(user.uid);
    return jsonWithSession(user, { transcripts });
  } catch (error) {
    return errorResponse(error, user);
  }
}

export async function POST(request: Request) {
  let user;
  try {
    user = await requireSessionUser();
    const input = transcribeInputSchema.parse(await request.json());
    const platform = input.platform ?? "youtube";

    let sourceId = input.sourceId;
    if (!sourceId && input.url) {
      const adapter = requireCapability(platform, "resolveSource");
      const resolved = await adapter.resolveSource(input.url);
      if (resolved.kind !== "content") {
        throw new ProviderError(
          "That URL is a channel. Open it from Viral Creators or pick a video first.",
          "INVALID",
          400,
        );
      }
      sourceId = resolved.sourceId;
    }

    if (sourceId) {
      const existing = await findTranscriptByRef(user.uid, platform, sourceId);
      if (existing) {
        return jsonWithSession(user, { transcript: existing, reused: true });
      }
    }

    if (!sourceId && !input.pastedText && !input.captionFile) {
      throw new ProviderError(
        "Paste a YouTube URL, upload an SRT/VTT/TXT file, or paste transcript text.",
        "INVALID",
        400,
      );
    }

    const userId = user.uid;
    const { data, session } = await runChargedAction({
      user,
      actionType: "transcribe",
      idempotencyKey: input.idempotencyKey,
      work: async () => {
        const createdAt = new Date().toISOString();
        let transcript: LibraryTranscript;

        if (input.captionFile) {
          const cues = parseCaptionFile(input.captionFile.filename, input.captionFile.text);
          const text = cuesToPlainText(cues) || input.captionFile.text;
          let content = null;
          if (sourceId) {
            try {
              content = await requireCapability(platform, "getContent").getContent(sourceId);
            } catch {
              content = null;
            }
          }
          transcript = {
            id: crypto.randomUUID(),
            userId,
            title: input.title?.trim() || input.captionFile.filename.replace(/\.[^.]+$/, ""),
            language: input.language ?? "en",
            text,
            cues,
            sourceKind: detectCaptionKind(input.captionFile.filename, input.captionFile.text),
            ref: sourceId ? { provider: platform, sourceId } : null,
            content,
            createdAt,
          };
        } else if (input.pastedText) {
          let content = null;
          if (sourceId) {
            try {
              content = await requireCapability(platform, "getContent").getContent(sourceId);
            } catch {
              content = null;
            }
          }
          transcript = {
            id: crypto.randomUUID(),
            userId,
            title: input.title?.trim() || content?.title || "Pasted transcript",
            language: input.language ?? "en",
            text: input.pastedText,
            cues: [{ startMs: 0, durationMs: 0, text: input.pastedText }],
            sourceKind: "paste",
            ref: sourceId ? { provider: platform, sourceId } : null,
            content,
            createdAt,
          };
        } else if (sourceId) {
          const adapter = requireCapability(platform, "getCaptions");
          const content = await adapter.getContent(sourceId);
          const captions = await adapter.getCaptions(sourceId);
          const text = cuesToPlainText(captions.cues);
          transcript = {
            id: crypto.randomUUID(),
            userId,
            title: input.title?.trim() || content.title,
            language: captions.language,
            text,
            cues: captions.cues,
            sourceKind: "youtube_captions",
            ref: { provider: platform, sourceId },
            content,
            createdAt,
          };
        } else {
          throw new ProviderError("Nothing to transcribe.", "INVALID", 400);
        }

        return saveTranscript(transcript);
      },
    });

    return jsonWithSession(session, { transcript: data, reused: false });
  } catch (error) {
    return errorResponse(error, user);
  }
}
