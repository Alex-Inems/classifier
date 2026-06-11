import { parseLinkedInPostResponse } from "@/lib/parse-linkedin-post";
import type { LinkedInPostInput, LinkedInPostResult } from "@/lib/types";
import { NextResponse } from "next/server";

const N8N_LINKEDIN_POST_WEBHOOK_URL =
  process.env.N8N_LINKEDIN_POST_WEBHOOK_URL ??
  process.env.NEXT_PUBLIC_N8N_LINKEDIN_POST_WEBHOOK_URL ??
  "https://alloyye.app.n8n.cloud/webhook-test/linkedin-post";

function isValidInput(body: unknown): body is LinkedInPostInput {
  if (!body || typeof body !== "object") return false;
  const data = body as Record<string, unknown>;
  return (
    typeof data.topic === "string" &&
    typeof data.audience === "string" &&
    typeof data.tone === "string" &&
    typeof data.postStyle === "string" &&
    typeof data.keyPoints === "string" &&
    typeof data.cta === "string"
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!isValidInput(body)) {
      return NextResponse.json(
        { error: "Invalid LinkedIn post payload" },
        { status: 400 }
      );
    }

    const n8nResponse = await fetch(N8N_LINKEDIN_POST_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const rawText = await n8nResponse.text();
    let parsed: unknown = null;

    if (rawText) {
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = { post: rawText.trim() || null };
      }
    }

    if (!n8nResponse.ok) {
      return NextResponse.json(
        {
          error: "n8n workflow failed",
          details: rawText || n8nResponse.statusText,
        },
        { status: 502 }
      );
    }

    const result: LinkedInPostResult = parseLinkedInPostResponse(parsed);

    return NextResponse.json({ input: body, result, rawResponse: rawText || null });
  } catch (error) {
    console.error("LinkedIn post error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to generate LinkedIn post";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
