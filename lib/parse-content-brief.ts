import type { ContentBriefN8nPayload, ContentBriefResult } from "./types";

function pickString(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
    if (Array.isArray(value) && value.length > 0) {
      const joined = value
        .map((item) => (typeof item === "string" ? item.trim() : String(item)))
        .filter(Boolean)
        .join("\n");
      if (joined) return joined;
    }
  }
  return null;
}

export function parseContentBriefResponse(data: unknown): ContentBriefResult {
  const payload = (data ?? {}) as ContentBriefN8nPayload;
  const nested = payload.result ?? {};

  return {
    title: pickString(payload.title, nested.title),
    outline: pickString(payload.outline, nested.outline),
    keyMessages: pickString(
      payload.keyMessages,
      payload.key_messages,
      nested.keyMessages,
      nested.key_messages
    ),
    cta: pickString(payload.cta, nested.cta),
    seoKeywords: pickString(
      payload.seoKeywords,
      payload.seo_keywords,
      nested.seoKeywords,
      nested.seo_keywords
    ),
    toneNotes: pickString(
      payload.toneNotes,
      payload.tone_notes,
      nested.toneNotes,
      nested.tone_notes
    ),
    targetWordCount: pickString(
      payload.targetWordCount,
      payload.target_word_count,
      nested.targetWordCount,
      nested.target_word_count
    ),
    brief: pickString(payload.brief, nested.brief),
  };
}
