"use client";

import Link from "next/link";
import { useState } from "react";
import type { LinkedInPostInput, LinkedInPostResult } from "@/lib/types";

const TONE_OPTIONS = [
  "Professional",
  "Conversational",
  "Bold",
  "Inspirational",
  "Witty",
  "Thought leadership",
];

const POST_STYLE_OPTIONS = [
  "Story",
  "Listicle",
  "Hot take",
  "How-to",
  "Announcement",
  "Lessons learned",
];

const inputClassName =
  "w-full bg-white border border-zinc-300 rounded-xl px-4 py-3 text-zinc-900 outline-none focus:border-[#0A66C2] focus:ring-1 focus:ring-[#0A66C2]/30";

const EXAMPLE_PRESETS: { label: string; data: LinkedInPostInput }[] = [
  {
    label: "Founder story",
    data: {
      topic: "What I learned after manually triaging 500 inbound emails",
      audience: "Early-stage founders handling sales and support themselves",
      tone: "Conversational",
      postStyle: "Story",
      keyPoints:
        "Spent 6 hours/week sorting messages\nMissed 2 hot leads buried in spam\nBuilt a simple AI classifier to fix it",
      cta: "What's your biggest inbox time-waster? Drop it below.",
    },
  },
  {
    label: "Hot take",
    data: {
      topic: "Your CRM isn't broken — your lead triage is",
      audience: "B2B sales leaders and RevOps managers",
      tone: "Bold",
      postStyle: "Hot take",
      keyPoints:
        "Most teams optimize follow-up, not intake\nBad classification wastes rep time\nSpeed to qualified reply matters more than speed to any reply",
      cta: "Agree or disagree? I want to hear your take.",
    },
  },
  {
    label: "How-to",
    data: {
      topic: "3-step framework to classify inbound messages in under 5 minutes",
      audience: "Ops and CS teams drowning in shared inboxes",
      tone: "Professional",
      postStyle: "How-to",
      keyPoints:
        "Tag by intent: lead, question, spam\nScore urgency before routing\nAutomate the repeat patterns first",
      cta: "Save this for your next inbox cleanup sprint.",
    },
  },
];

const EMPTY_FORM: LinkedInPostInput = {
  topic: "",
  audience: "",
  tone: "Professional",
  postStyle: "Story",
  keyPoints: "",
  cta: "",
};

type PostResponse = {
  input: LinkedInPostInput;
  result: LinkedInPostResult;
  rawResponse: string | null;
};

function ResultBlock({
  label,
  content,
}: {
  label: string;
  content: string | null;
}) {
  if (!content) return null;

  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">
        {label}
      </p>
      <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-800">
        {content}
      </p>
    </div>
  );
}

export default function LinkedInPostPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generated, setGenerated] = useState<PostResponse | null>(null);
  const [copied, setCopied] = useState(false);

  const [formData, setFormData] = useState<LinkedInPostInput>(
    EXAMPLE_PRESETS[0].data
  );
  const [activePreset, setActivePreset] = useState<string>(
    EXAMPLE_PRESETS[0].label
  );

  const loadExample = (preset: (typeof EXAMPLE_PRESETS)[number]) => {
    setFormData(preset.data);
    setActivePreset(preset.label);
    setError(null);
    setGenerated(null);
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
    setGenerated(null);
    setCopied(false);

    try {
      const response = await fetch("/api/linkedin-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.details || data.error || "Failed to generate post"
        );
      }

      setGenerated(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate post"
      );
    } finally {
      setLoading(false);
    }
  };

  const copyPost = async () => {
    const text =
      generated?.result.post ??
      [generated?.result.hook, generated?.result.cta, generated?.result.hashtags]
        .filter(Boolean)
        .join("\n\n");

    if (!text) return;

    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const { result } = generated ?? {};

  return (
    <main className="min-h-screen bg-white text-zinc-900 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <div className="mb-10 text-center">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#0A66C2]">
            LinkedIn
          </p>
          <h1 className="text-4xl font-bold mb-3 text-zinc-900">
            Post Generator
          </h1>
          <p className="text-zinc-500">
            Turn a topic into a scroll-stopping LinkedIn post in seconds.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-sm">
            <Link
              href="/"
              className="text-[#0A66C2] hover:text-[#004182]"
            >
              ← Lead Qualifier
            </Link>
            <Link
              href="/content-brief"
              className="text-[#0A66C2] hover:text-[#004182]"
            >
              Content Brief
            </Link>
            <Link
              href="/dashboard"
              className="text-[#0A66C2] hover:text-[#004182]"
            >
              Dashboard →
            </Link>
          </div>
        </div>

        {result && (
          <div className="mb-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-medium text-zinc-500">
                Generated Post
              </p>
              {(result.post || result.hook) && (
                <button
                  type="button"
                  onClick={copyPost}
                  className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:border-[#0A66C2] hover:text-[#0A66C2]"
                >
                  {copied ? "Copied!" : "Copy post"}
                </button>
              )}
            </div>

            <ResultBlock label="Hook" content={result.hook} />

            {result.post ? (
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Post
                </p>
                <p className="whitespace-pre-wrap text-[15px] leading-7 text-zinc-800">
                  {result.post}
                </p>
              </div>
            ) : null}

            <ResultBlock label="Call to Action" content={result.cta} />
            <ResultBlock label="Hashtags" content={result.hashtags} />

            {result.characterCount && (
              <p className="text-xs text-zinc-400">
                ~{result.characterCount} characters
              </p>
            )}

            {!result.post && !result.hook && (
              <p className="text-sm text-zinc-500">
                No post returned. Check your n8n workflow response format.
              </p>
            )}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-zinc-200 bg-white p-8 space-y-5 shadow-sm"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-zinc-400">Examples:</span>
            {EXAMPLE_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => loadExample(preset)}
                className={`rounded-full border px-3 py-1 text-xs transition ${
                  activePreset === preset.label
                    ? "border-[#0A66C2] bg-[#0A66C2]/10 text-[#0A66C2]"
                    : "border-zinc-300 text-zinc-500 hover:border-zinc-400 hover:text-zinc-700"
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
                setGenerated(null);
              }}
              className="rounded-full border border-zinc-200 px-3 py-1 text-xs text-zinc-400 transition hover:border-zinc-300 hover:text-zinc-600"
            >
              Clear
            </button>
          </div>

          <input
            type="text"
            name="topic"
            placeholder="Topic or angle"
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
              name="postStyle"
              value={formData.postStyle}
              onChange={handleChange}
              aria-label="Post style"
              className={inputClassName}
            >
              {POST_STYLE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>

            <select
              name="tone"
              value={formData.tone}
              onChange={handleChange}
              aria-label="Tone"
              className={inputClassName}
            >
              {TONE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <textarea
            name="keyPoints"
            rows={4}
            placeholder="Key points to include (one per line, optional)"
            value={formData.keyPoints}
            onChange={handleChange}
            className={`${inputClassName} resize-none`}
          />

          <input
            type="text"
            name="cta"
            placeholder="Call to action (optional)"
            value={formData.cta}
            onChange={handleChange}
            className={inputClassName}
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0A66C2] hover:bg-[#004182] transition rounded-xl py-3 font-semibold text-white disabled:opacity-50"
          >
            {loading ? "Generating..." : "Generate Post"}
          </button>
        </form>
      </div>
    </main>
  );
}
