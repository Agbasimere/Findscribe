export type IntentRoute = {
  reply: string;
  action?: { label: string; href: string };
};

export function routeChatIntent(raw: string): IntentRoute {
  const text = raw.trim().toLowerCase();

  if (!text) {
    return {
      reply: "Tell me what you want to do — find viral posts, transcribe a video, or build a template.",
    };
  }

  const wantsCreators =
    /\bcreators?\b/.test(text) || /\bchannels?\b/.test(text) || /\bniche\b/.test(text);
  const wantsSearch =
    /\b(find|search|viral|trending|winning)\b/.test(text) ||
    /\b(youtube|tiktok|instagram|facebook|ig)\b/.test(text);
  const wantsTranscribe =
    /\b(transcri|caption|srt|vtt)\b/.test(text) ||
    /youtube\.com|youtu\.be|tiktok\.com|instagram\.com/.test(text);
  const wantsTemplate = /\b(templat|script|fill[- ]in)\b/.test(text);

  if (wantsTranscribe && !wantsSearch && !wantsCreators) {
    return {
      reply:
        "I can pull captions from a public video, or you can paste a transcript. Opening Transcribe — paste a URL or text there. Chat will run this in-thread once the engine is wired.",
      action: { label: "Open Transcribe", href: "/app/transcribe" },
    };
  }

  if (wantsTemplate && !wantsSearch) {
    return {
      reply:
        "I can turn a transcript into a reusable fill-in-the-blank script. Opening Templatize — pick a saved transcript or paste copy.",
      action: { label: "Open Templatize", href: "/app/templatize" },
    };
  }

  if (wantsCreators) {
    return {
      reply:
        "I can look up creators by niche and subscriber floor. Opening Viral Creators — YouTube is live; other platforms are still coming online.",
      action: { label: "Open Viral Creators", href: "/app/viral-creators" },
    };
  }

  if (wantsSearch || wantsTranscribe) {
    return {
      reply:
        "I can search what’s already working. Opening Viral Search — YouTube is live. Pick a platform, set filters, and run Find Content.",
      action: { label: "Open Viral Search", href: "/app/viral-searches" },
    };
  }

  if (
    /\b(from here|in (this )?chat|in[- ]thread|directly|right here|do it (here|in chat))\b/.test(text)
  ) {
    return {
      reply:
        "Not from this thread yet. Chat currently routes you to the matching tool — search, transcribe, and templatize still run on those pages. Use the button in the last reply, or say what you want to do next.",
    };
  }

  return {
    reply:
      "I can find viral posts, look up creators, transcribe a video, or turn a transcript into a template. Try one of the prompts, or say what you want in a sentence.",
  };
}

export function titleFromPrompt(text: string) {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= 42) return cleaned || "New chat";
  return `${cleaned.slice(0, 42).trim()}…`;
}
