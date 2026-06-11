import { insertSubmission } from "@/lib/db";
import { parseN8nResponse } from "@/lib/parse-n8n";
import type { SubmissionInput } from "@/lib/types";
import { NextResponse } from "next/server";

const N8N_WEBHOOK_URL =
  process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL ??
  process.env.N8N_WEBHOOK_URL ??
  "https://alloyye.app.n8n.cloud/webhook-test/lead-qualifier";

function isValidInput(body: unknown): body is SubmissionInput {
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
    const body = await request.json();

    if (!isValidInput(body)) {
      return NextResponse.json(
        { error: "Invalid submission payload" },
        { status: 400 }
      );
    }

    const n8nResponse = await fetch(N8N_WEBHOOK_URL, {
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
        parsed = { classification: rawText.trim() || null };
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

    const result = parseN8nResponse(parsed);
    const submission = await insertSubmission(body, result, rawText || null);

    return NextResponse.json({ submission });
  } catch (error) {
    console.error("Submit error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to process submission";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
