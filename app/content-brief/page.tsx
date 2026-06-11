"use client";

import Link from "next/link";
import { useState } from "react";
import type { ContentBriefInput, ContentBriefResult } from "@/lib/types";

const TONE_OPTIONS = [
  "Professional",
  "Casual",
  "Friendly",
  "Authoritative",
  "Conversational",
  "Inspirational",
];

const CONTENT_TYPE_OPTIONS = [
  "Blog Post",
  "Social Media",
  "Email Newsletter",
  "Landing Page",
  "Product Description",
  "Video Script",
];

const inputClassName =
  "w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 outline-none focus:border-violet-500";

const EXAMPLE_PRESETS: { label: string; data: ContentBriefInput }[] = [
  {
    label: "SaaS blog",
    data: {
      topic: "How AI lead scoring reduces sales follow-up time",
      audience: "B2B sales managers at mid-size SaaS companies",
      tone: "Professional",
      contentType: "Blog Post",
      keywords: "AI lead scoring, sales automation, B2B SaaS, pipeline efficiency",
      wordCount: "1200",
      goals:
        "Educate readers on AI lead scoring benefits, build trust in our product category, and drive demo sign-ups from qualified sales leaders.",
    },
  },
  {
    label: "Social post",
    data: {
      topic: "5 signs your inbox is hiding high-value leads",
      audience: "Founders and solo operators drowning in inbound email",
      tone: "Conversational",
      contentType: "Social Media",
      keywords: "lead qualification, inbox management, founder sales",
      wordCount: "280",
      goals:
        "Stop the scroll, spark engagement, and send traffic to our free lead qualifier tool.",
    },
  },
  {
    label: "Landing page",
    data: {
      topic: "Classify — AI message triage for busy teams",
      audience: "Ops and customer success teams handling high-volume inbound messages",
      tone: "Authoritative",
      contentType: "Landing Page",
      keywords: "message classification, AI triage, customer inbox automation",
      wordCount: "600",
      goals:
        "Explain the problem clearly, highlight speed and accuracy, and convert visitors to start a free trial.",
    },
  },
];

const EMPTY_FORM: ContentBriefInput = {
  topic: "",
  audience: "",
  tone: "Professional",
  contentType: "Blog Post",
  keywords: "",
  wordCount: "",
  goals: "",
};

type BriefResponse = {
  input: ContentBriefInput;
  result: ContentBriefResult;
  rawResponse: string | null;
};

function BriefSection({
  label,
  content,
}: {
  label: string;
  content: string | null;
}) {
  if (!content) return null;

  return (
    <div className="rounded-xl bg-zinc-950 p-4">
      <p className="mb-2 text-sm font-medium text-zinc-400">{label}</p>
      <p className="whitespace-pre-wrap text-sm text-zinc-300">{content}</p>
    </div>
  );
}

export default function ContentBriefPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [brief, setBrief] = useState<BriefResponse | null>(null);

  const [formData, setFormData] = useState<ContentBriefInput>(
    EXAMPLE_PRESETS[0].data
  );
  const [activePreset, setActivePreset] = useState<string>(
    EXAMPLE_PRESETS[0].label
  );

  const loadExample = (preset: (typeof EXAMPLE_PRESETS)[number]) => {
    setFormData(preset.data);
    setActivePreset(preset.label);
    setError(null);
    setBrief(null);
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setActivePreset("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setBrief(null);

    try {
      const response = await fetch("/api/content-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.details || data.error || "Failed to generate brief");
      }

      setBrief(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate brief");
    } finally {
      setLoading(false);
    }
  };

  const { result } = brief ?? {};

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <div className="mb-10 text-center">
          <h1 className="text-5xl font-bold mb-3">Content Brief Generator</h1>
          <p className="text-zinc-400">
            Describe your content needs and get a structured brief powered by AI.
          </p>
          <div className="mt-4 flex items-center justify-center gap-4 text-sm">
            <Link
              href="/"
              className="text-violet-400 hover:text-violet-300"
            >
              ← Lead Qualifier
            </Link>
            <Link
              href="/dashboard"
              className="text-violet-400 hover:text-violet-300"
            >
              Dashboard →
            </Link>
            <Link
              href="/linkedin-post"
              className="text-violet-400 hover:text-violet-300"
            >
              LinkedIn Post →
            </Link>
          </div>
        </div>

        {result && (
          <div className="mb-6 rounded-3xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl space-y-3">
            <p className="text-sm font-medium text-zinc-400">Generated Brief</p>
            {result.title && (
              <h2 className="text-2xl font-semibold text-white">{result.title}</h2>
            )}
            <BriefSection label="Outline" content={result.outline} />
            <BriefSection label="Key Messages" content={result.keyMessages} />
            <BriefSection label="Call to Action" content={result.cta} />
            <BriefSection label="SEO Keywords" content={result.seoKeywords} />
            <BriefSection label="Tone Notes" content={result.toneNotes} />
            {result.targetWordCount && (
              <p className="text-sm text-zinc-400">
                Target Word Count:{" "}
                <span className="text-white">{result.targetWordCount}</span>
              </p>
            )}
            <BriefSection label="Full Brief" content={result.brief} />
            {!result.title &&
              !result.outline &&
              !result.keyMessages &&
              !result.brief && (
                <p className="text-zinc-400 text-sm">
                  No structured brief returned. Check your n8n workflow response format.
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
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-zinc-500">Examples:</span>
            {EXAMPLE_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => loadExample(preset)}
                className={`rounded-full border px-3 py-1 text-xs transition ${
                  activePreset === preset.label
                    ? "border-violet-500 bg-violet-500/20 text-violet-300"
                    : "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200"
                }`}
              >
                {preset.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setFormData(EMPTY_FORM);
                setActivePreset("");
                setError(null);
                setBrief(null);
              }}
              className="rounded-full border border-zinc-800 px-3 py-1 text-xs text-zinc-600 transition hover:border-zinc-600 hover:text-zinc-400"
            >
              Clear
            </button>
          </div>

          <input
            type="text"
            name="topic"
            placeholder="Topic or subject"
            value={formData.topic}
            onChange={handleChange}
            className={inputClassName}
            required
          />

          <input
            type="text"
            name="audience"
            placeholder="Target audience"
            value={formData.audience}
            onChange={handleChange}
            className={inputClassName}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <select
              name="contentType"
              value={formData.contentType}
              onChange={handleChange}
              className={inputClassName}
            >
              {CONTENT_TYPE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>

            <select
              name="tone"
              value={formData.tone}
              onChange={handleChange}
              className={inputClassName}
            >
              {TONE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <input
            type="text"
            name="keywords"
            placeholder="Keywords (comma-separated, optional)"
            value={formData.keywords}
            onChange={handleChange}
            className={inputClassName}
          />

          <input
            type="text"
            name="wordCount"
            placeholder="Target word count (optional)"
            value={formData.wordCount}
            onChange={handleChange}
            className={inputClassName}
          />

          <textarea
            name="goals"
            rows={4}
            placeholder="Goals and objectives for this content..."
            value={formData.goals}
            onChange={handleChange}
            className={`${inputClassName} resize-none`}
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-violet-600 hover:bg-violet-700 transition rounded-xl py-3 font-semibold disabled:opacity-50"
          >
            {loading ? "Generating..." : "Generate Brief"}
          </button>
        </form>
      </div>
    </main>
  );
}
