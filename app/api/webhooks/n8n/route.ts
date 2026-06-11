import { insertSubmission } from "@/lib/db";
import { parseN8nResponse } from "@/lib/parse-n8n";
import type { SubmissionInput } from "@/lib/types";
import { NextResponse } from "next/server";

function isValidWebhookPayload(body: unknown): body is SubmissionInput {
  if (!body || typeof body !== "object") return false;
  const data = body as Record<string, unknown>;
  return (
    typeof data.name === "string" &&
    typeof data.from === "string" &&
    typeof data.subject === "string" &&
    typeof data.text === "string"
  );
}

export async function POST(request: Request) {
  try {
    const secret = process.env.WEBHOOK_SECRET;
    if (secret) {
      const provided = request.headers.get("x-webhook-secret");
      if (provided !== secret) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const body = await request.json();

    if (!isValidWebhookPayload(body)) {
      return NextResponse.json(
        {
          error:
            "Invalid webhook payload. Expected name, from, subject, text, and optional classification fields.",
        },
        { status: 400 }
      );
    }

    const result = parseN8nResponse(body);
    const submission = await insertSubmission(
      body,
      result,
      JSON.stringify(body)
    );

    return NextResponse.json({ ok: true, submission });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Failed to process webhook" },
      { status: 500 }
    );
  }
}
