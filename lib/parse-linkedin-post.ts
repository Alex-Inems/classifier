import type { LinkedInPostN8nPayload, LinkedInPostResult } from "./types";

function pickString(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
    if (Array.isArray(value) && value.length > 0) {
      const joined = value
        .map((item) => (typeof item === "string" ? item.trim() : String(item)))
        .filter(Boolean)
        .join(" ");
      if (joined) return joined;
    }
  }
  return null;
}

export function parseLinkedInPostResponse(data: unknown): LinkedInPostResult {
  const payload = (data ?? {}) as LinkedInPostN8nPayload;
  const nested = payload.result ?? {};

  return {
    post: pickString(payload.post, nested.post),
    hook: pickString(payload.hook, nested.hook),
    hashtags: pickString(payload.hashtags, nested.hashtags),
    cta: pickString(payload.cta, nested.cta),
    characterCount: pickString(
      payload.characterCount,
      payload.character_count,
      nested.characterCount,
      nested.character_count
    ),
  };
}
