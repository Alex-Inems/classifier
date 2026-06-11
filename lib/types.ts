export type Classification =
  | "lead"
  | "opportunity"
  | "question"
  | "spam"
  | string;

export type SubmissionInput = {
  name: string;
  from: string;
  subject: string;
  text: string;
};

export type ClassificationResult = {
  classification: Classification | null;
  priority: string | null;
  summary: string | null;
  reasoning: string | null;
  suggestedAction: string | null;
};

export type Submission = SubmissionInput & {
  id: string;
  classification: Classification | null;
  priority: string | null;
  summary: string | null;
  reasoning: string | null;
  suggestedAction: string | null;
  rawResponse: string | null;
  createdAt: string;
};

export type N8nPayload = SubmissionInput &
  Partial<ClassificationResult> & {
    category?: string;
    label?: string;
    suggested_action?: string;
    action?: string;
    result?: Partial<ClassificationResult> & {
      category?: string;
      label?: string;
      suggested_action?: string;
      action?: string;
    };
  };

export type ContentBriefInput = {
  topic: string;
  audience: string;
  tone: string;
  contentType: string;
  keywords: string;
  wordCount: string;
  goals: string;
};

export type ContentBriefResult = {
  title: string | null;
  outline: string | null;
  keyMessages: string | null;
  cta: string | null;
  seoKeywords: string | null;
  toneNotes: string | null;
  targetWordCount: string | null;
  brief: string | null;
};

export type ContentBrief = ContentBriefInput &
  ContentBriefResult & {
    id: string;
    rawResponse: string | null;
    createdAt: string;
  };

export type ContentBriefN8nPayload = ContentBriefInput &
  Partial<ContentBriefResult> & {
    key_messages?: string;
    seo_keywords?: string;
    tone_notes?: string;
    target_word_count?: string;
    result?: Partial<ContentBriefResult> & {
      key_messages?: string;
      seo_keywords?: string;
      tone_notes?: string;
      target_word_count?: string;
    };
  };

export type LinkedInPostInput = {
  topic: string;
  audience: string;
  tone: string;
  postStyle: string;
  keyPoints: string;
  cta: string;
};

export type LinkedInPostResult = {
  post: string | null;
  hook: string | null;
  hashtags: string | null;
  cta: string | null;
  characterCount: string | null;
};

export type LinkedInPostN8nPayload = LinkedInPostInput &
  Partial<LinkedInPostResult> & {
    key_points?: string;
    character_count?: string;
    result?: Partial<LinkedInPostResult> & {
      key_points?: string;
      character_count?: string;
    };
  };
