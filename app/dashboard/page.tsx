"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getAllSubmissions } from "@/lib/db";
import type { Submission } from "@/lib/types";

const classificationDot: Record<string, string> = {
  lead: "bg-emerald-400",
  opportunity: "bg-sky-400",
  question: "bg-amber-400",
  spam: "bg-rose-400",
};

const priorityLabel: Record<string, string> = {
  high: "text-rose-400",
  medium: "text-amber-400",
  low: "text-zinc-500",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-3">
      <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-600">
        {label}
      </span>
      <span className="text-5xl font-light tabular-nums text-white">
        {value}
      </span>
    </div>
  );
}

function SubmissionCard({ submission }: { submission: Submission }) {
  const classKey = (submission.classification ?? "").toLowerCase();
  const dotColor = classificationDot[classKey] ?? "bg-violet-400";
  const priorityKey = (submission.priority ?? "").toLowerCase();
  const priorityColor = priorityLabel[priorityKey] ?? "text-zinc-500";

  return (
    <article className="group rounded-2xl px-8 py-10 transition-colors hover:bg-white/[0.02] md:px-12 md:py-12">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-6">
        <div className="flex items-center gap-3">
          <span className={`h-2 w-2 rounded-full ${dotColor}`} />
          <span className="text-sm font-medium capitalize tracking-wide text-zinc-300">
            {submission.classification ?? "Pending"}
          </span>
          {submission.priority && (
            <>
              <span className="text-zinc-700">·</span>
              <span
                className={`text-sm font-medium capitalize ${priorityColor}`}
              >
                {submission.priority} priority
              </span>
            </>
          )}
        </div>
        <div className="text-right text-sm text-zinc-600">
          <p>{formatDate(submission.createdAt)}</p>
          <p className="mt-0.5">{formatTime(submission.createdAt)}</p>
        </div>
      </div>

      <h2 className="max-w-2xl text-2xl font-light leading-snug tracking-tight text-white md:text-3xl">
        {submission.subject}
      </h2>

      <p className="mt-4 text-sm text-zinc-500">
        {submission.name}
        <span className="mx-2 text-zinc-700">·</span>
        {submission.from}
      </p>

      <p className="mt-8 max-w-3xl text-base leading-relaxed text-zinc-400">
        {submission.text}
      </p>

      {(submission.summary ||
        submission.reasoning ||
        submission.suggestedAction) && (
        <div className="mt-12 grid gap-10 border-t border-white/[0.06] pt-12 md:grid-cols-3">
          {submission.summary && (
            <div>
              <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-600">
                Summary
              </p>
              <p className="text-sm leading-relaxed text-zinc-400">
                {submission.summary}
              </p>
            </div>
          )}
          {submission.reasoning && (
            <div>
              <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-600">
                Reasoning
              </p>
              <p className="text-sm leading-relaxed text-zinc-400">
                {submission.reasoning}
              </p>
            </div>
          )}
          {submission.suggestedAction && (
            <div>
              <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-600">
                Suggested Action
              </p>
              <p className="text-sm leading-relaxed text-zinc-300">
                {submission.suggestedAction}
              </p>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export default function DashboardPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAllSubmissions()
      .then(setSubmissions)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load data")
      )
      .finally(() => setLoading(false));
  }, []);

  const counts = submissions.reduce(
    (acc, s) => {
      const key = (s.classification ?? "pending").toLowerCase();
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <div className="min-h-screen bg-[#090909] font-[family-name:var(--font-geist-sans)] text-white">
      <header className="border-b border-white/[0.06]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-8 py-8 md:px-16 md:py-10">
          <Link
            href="/"
            className="text-sm text-zinc-500 transition-colors hover:text-zinc-300"
          >
            ← Back
          </Link>
          <Link
            href="/"
            className="rounded-full border border-white/10 px-5 py-2 text-sm text-zinc-400 transition-colors hover:border-white/20 hover:text-white"
          >
            New submission
          </Link>
          <Link
            href="/content-brief"
            className="rounded-full border border-white/10 px-5 py-2 text-sm text-zinc-400 transition-colors hover:border-white/20 hover:text-white"
          >
            Content brief
          </Link>
          <Link
            href="/linkedin-post"
            className="rounded-full border border-white/10 px-5 py-2 text-sm text-zinc-400 transition-colors hover:border-white/20 hover:text-white"
          >
            LinkedIn post
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-8 py-16 md:px-16 md:py-24">
        <div className="mb-20 md:mb-28">
          <p className="mb-6 text-[11px] font-medium uppercase tracking-[0.25em] text-zinc-600">
            Dashboard
          </p>
          <h1 className="text-4xl font-light tracking-tight text-white md:text-5xl">
            Classifications
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-zinc-500">
            Every message analyzed by your AI workflow, in one place.
          </p>
        </div>

        {loading && (
          <p className="text-sm text-zinc-600">Loading…</p>
        )}

        {error && (
          <p className="text-sm text-rose-400">{error}</p>
        )}

        {!loading && !error && (
          <>
            <section className="mb-20 grid grid-cols-2 gap-12 border-b border-white/[0.06] pb-20 md:mb-28 md:grid-cols-4 md:gap-16 md:pb-28">
              {(["lead", "opportunity", "question", "spam"] as const).map(
                (label) => (
                  <StatCard
                    key={label}
                    label={label}
                    value={counts[label] ?? 0}
                  />
                )
              )}
            </section>

            {submissions.length === 0 ? (
              <div className="py-32 text-center">
                <p className="text-lg font-light text-zinc-500">
                  No submissions yet
                </p>
                <Link
                  href="/"
                  className="mt-8 inline-block text-sm text-zinc-400 underline decoration-white/20 underline-offset-4 transition-colors hover:text-white"
                >
                  Submit your first message
                </Link>
              </div>
            ) : (
              <section>
                <div className="mb-12 flex items-baseline justify-between">
                  <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-600">
                    All messages
                  </p>
                  <p className="text-sm text-zinc-600">
                    {submissions.length} total
                  </p>
                </div>

                <div className="divide-y divide-white/[0.06] rounded-2xl border border-white/[0.06]">
                  {submissions.map((submission) => (
                    <SubmissionCard
                      key={submission.id}
                      submission={submission}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
