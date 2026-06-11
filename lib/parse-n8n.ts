import type { ClassificationResult, N8nPayload } from "./types";

function pickString(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }
  return null;
}

export function parseN8nResponse(data: unknown): ClassificationResult {
  const payload = (data ?? {}) as N8nPayload;
  const nested = payload.result ?? {};

  return {
    classification: pickString(
      payload.classification,
      payload.category,
      payload.label,
      nested.classification,
      nested.category,
      nested.label
    ),
    priority: pickString(payload.priority, nested.priority),
    summary: pickString(payload.summary, nested.summary),
    reasoning: pickString(
      payload.reasoning,
      nested.reasoning
    ),
    suggestedAction: pickString(
      payload.suggestedAction,
      payload.suggested_action,
      payload.action,
      nested.suggestedAction,
      nested.suggested_action,
      nested.action
    ),
  };
}
