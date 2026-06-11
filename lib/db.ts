import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { getDb } from "./firebase";
import type { ClassificationResult, Submission, SubmissionInput } from "./types";

const COLLECTION = "submissions";

type SubmissionDoc = {
  name: string;
  email: string;
  subject: string;
  text: string;
  classification: string | null;
  priority: string | null;
  summary: string | null;
  reasoning: string | null;
  suggestedAction: string | null;
  rawResponse: string | null;
  createdAt: Timestamp | string;
};

function toIsoDate(value: Timestamp | string): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  return value;
}

function docToSubmission(id: string, data: SubmissionDoc): Submission {
  return {
    id,
    name: data.name,
    from: data.email,
    subject: data.subject,
    text: data.text,
    classification: data.classification,
    priority: data.priority ?? null,
    summary: data.summary ?? null,
    reasoning: data.reasoning ?? null,
    suggestedAction: data.suggestedAction ?? null,
    rawResponse: data.rawResponse,
    createdAt: toIsoDate(data.createdAt),
  };
}

export async function insertSubmission(
  input: SubmissionInput,
  result: ClassificationResult,
  rawResponse: string | null
): Promise<Submission> {
  const db = getDb();
  const ref = await addDoc(collection(db, COLLECTION), {
    name: input.name,
    email: input.from,
    subject: input.subject,
    text: input.text,
    classification: result.classification,
    priority: result.priority,
    summary: result.summary,
    reasoning: result.reasoning,
    suggestedAction: result.suggestedAction,
    rawResponse,
    createdAt: serverTimestamp(),
  });

  const snapshot = await getDoc(ref);
  const data = snapshot.data() as SubmissionDoc;

  return docToSubmission(ref.id, {
    ...data,
    createdAt: data.createdAt ?? new Date().toISOString(),
  });
}

export async function getSubmissionById(id: string): Promise<Submission | null> {
  const db = getDb();
  const snapshot = await getDoc(doc(db, COLLECTION, id));

  if (!snapshot.exists()) return null;

  return docToSubmission(snapshot.id, snapshot.data() as SubmissionDoc);
}

export async function getAllSubmissions(): Promise<Submission[]> {
  const db = getDb();
  const snapshot = await getDocs(
    query(collection(db, COLLECTION), orderBy("createdAt", "desc"))
  );

  return snapshot.docs.map((docSnap) =>
    docToSubmission(docSnap.id, docSnap.data() as SubmissionDoc)
  );
}
