"use client";

import Link from "next/link";
import { useState } from "react";
import { insertSubmission } from "@/lib/db";
import { parseN8nResponse } from "@/lib/parse-n8n";
import type { Submission } from "@/lib/types";

const N8N_WEBHOOK_URL =
  process.env.NEXT_PUBLIC_N8N_WEBHOOK_URL ??
  "https://alloyye.app.n8n.cloud/webhook-test/lead-qualifier";

const classificationStyles: Record<string, string> = {
  lead: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  opportunity: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  question: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  spam: "bg-red-500/20 text-red-300 border-red-500/30",
};

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Submission | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    from: "",
    subject: "",
    text: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const n8nResponse = await fetch(N8N_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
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
        throw new Error(rawText || "n8n workflow failed");
      }

      const classification = parseN8nResponse(parsed);
      const submission = await insertSubmission(
        formData,
        classification,
        rawText || null
      );

      setResult(submission);
      setFormData({ name: "", from: "", subject: "", text: "" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      setLoading(false);
    }
  };

  const classificationKey = result?.classification?.toLowerCase() ?? "";
  const badgeStyle =
    classificationStyles[classificationKey] ??
    "bg-violet-500/20 text-violet-300 border-violet-500/30";

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center p-6">
      <div className="w-full max-w-xl">
        <div className="mb-10 text-center">
          <h1 className="text-5xl font-bold mb-3">AI Lead Qualifier</h1>
          <p className="text-zinc-400">
            Submit a message and let AI classify it as a lead, opportunity,
            question, or spam.
          </p>
          <div className="mt-4 flex items-center justify-center gap-4 text-sm">
            <Link
              href="/dashboard"
              className="text-violet-400 hover:text-violet-300"
            >
              View Dashboard →
            </Link>
            <Link
              href="/content-brief"
              className="text-violet-400 hover:text-violet-300"
            >
              Content Brief Generator →
            </Link>
            <Link
              href="/linkedin-post"
              className="text-violet-400 hover:text-violet-300"
            >
              LinkedIn Post Generator →
            </Link>
          </div>
        </div>

        {result && (
          <div className="mb-6 rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
            <p className="mb-3 text-sm font-medium text-zinc-400">
              Classification Result
            </p>
            {result.classification ? (
              <span
                className={`inline-flex items-center rounded-full border px-4 py-1.5 text-sm font-semibold capitalize ${badgeStyle}`}
              >
                {result.classification}
              </span>
            ) : (
              <span className="text-zinc-400">No classification returned</span>
            )}
            {result.priority && (
              <p className="mt-3 text-sm text-zinc-400">
                Priority:{" "}
                <span className="text-white capitalize">{result.priority}</span>
              </p>
            )}
            {result.summary && (
              <p className="mt-3 rounded-xl bg-zinc-950 p-4 text-sm text-zinc-300">
                <span className="font-medium text-zinc-400">Summary: </span>
                {result.summary}
              </p>
            )}
            {result.reasoning && (
              <p className="mt-3 rounded-xl bg-zinc-950 p-4 text-sm text-zinc-300">
                <span className="font-medium text-zinc-400">Reasoning: </span>
                {result.reasoning}
              </p>
            )}
            {result.suggestedAction && (
              <p className="mt-3 rounded-xl bg-zinc-950 p-4 text-sm text-zinc-300">
                <span className="font-medium text-zinc-400">
                  Suggested Action:{" "}
                </span>
                {result.suggestedAction}
              </p>
            )}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 space-y-5 shadow-2xl"
        >
          <input
            type="text"
            name="name"
            placeholder="Your Name"
            value={formData.name}
            onChange={handleChange}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-violet-500"
            required
          />

          <input
            type="email"
            name="from"
            placeholder="Your Email"
            value={formData.from}
            onChange={handleChange}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-violet-500"
            required
          />

          <input
            type="text"
            name="subject"
            placeholder="Subject"
            value={formData.subject}
            onChange={handleChange}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-violet-500"
            required
          />

          <textarea
            name="text"
            rows={6}
            placeholder="Describe your request..."
            value={formData.text}
            onChange={handleChange}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none resize-none focus:border-violet-500"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-violet-600 hover:bg-violet-700 transition rounded-xl py-3 font-semibold disabled:opacity-50"
          >
            {loading ? "Analyzing..." : "Submit for Analysis"}
          </button>
        </form>
      </div>
    </main>
  );
}
