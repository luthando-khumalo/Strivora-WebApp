// Contractor performance reviews. Stored in this browser only for the pilot.

export const CRITERIA = [
  { key: "quality", label: "Quality of workmanship", help: "Work meets the specification; defects are few and corrected promptly." },
  { key: "time", label: "Time and programme", help: "Milestones and practical completion achieved as programmed; delays managed and communicated." },
  { key: "cost", label: "Cost control", help: "Work delivered within the contract sum; variations and claims reasonable and well substantiated." },
  { key: "hs", label: "Health, safety and environment", help: "Compliance with the Construction Regulations and the site H&S plan; incidents reported and managed." },
  { key: "site", label: "Site management and communication", help: "Competent site staff, responsive to instructions, accurate reporting and attendance at meetings." },
  { key: "admin", label: "Contract administration", help: "Programmes, payment claims, as-built and close-out documentation submitted correctly and on time." },
  { key: "goals", label: "Specific goals and local participation", help: "Commitments on local labour, subcontracting and other specific goals honoured as tendered." },
] as const;

export type CriterionKey = (typeof CRITERIA)[number]["key"];

export const SCALE = [
  { value: 1, label: "Unsatisfactory" },
  { value: 2, label: "Poor" },
  { value: 3, label: "Satisfactory" },
  { value: 4, label: "Good" },
  { value: 5, label: "Excellent" },
] as const;

export type Reappoint = "yes" | "reservations" | "no";

export interface Review {
  id: string;
  createdAt: string;
  tenderRef: string;
  contract: string;
  client: string;
  contractor: string;
  contractValue: number | null;
  startDate: string;
  plannedCompletion: string;
  actualCompletion: string;
  ratings: Partial<Record<CriterionKey, number>>; // missing = not applicable
  notes: Partial<Record<CriterionKey, string>>;
  reappoint: Reappoint;
  strengths: string;
  improvements: string;
  reviewer: string;
  designation: string;
  firm: string;
}

export function overall(r: Pick<Review, "ratings">): { score: number | null; band: string } {
  const vals = Object.values(r.ratings).filter((v): v is number => typeof v === "number");
  if (!vals.length) return { score: null, band: "Not rated" };
  const score = Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 100) / 100;
  const band = score >= 4.5 ? "Excellent" : score >= 3.5 ? "Good" : score >= 2.5 ? "Satisfactory" : score >= 1.5 ? "Poor" : "Unsatisfactory";
  return { score, band };
}

export const REAPPOINT_LABEL: Record<Reappoint, string> = {
  yes: "Yes",
  reservations: "Yes, with reservations",
  no: "No",
};

/** Days late (+) or early (-) against the planned completion, or null if dates are missing. */
export function completionVariance(r: Pick<Review, "plannedCompletion" | "actualCompletion">): number | null {
  if (!r.plannedCompletion || !r.actualCompletion) return null;
  const ms = new Date(r.actualCompletion).getTime() - new Date(r.plannedCompletion).getTime();
  return Number.isFinite(ms) ? Math.round(ms / 86_400_000) : null;
}

const KEY = "strivora.reviews.v1";

export function readReviews(): Review[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as Review[]) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function getReview(id: string): Review | null {
  return readReviews().find((r) => r.id === id) ?? null;
}

export function saveReview(review: Review): boolean {
  try {
    const list = [review, ...readReviews().filter((r) => r.id !== review.id)].slice(0, 200);
    window.localStorage.setItem(KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

export const newReviewId = () => `PR-${Date.now().toString(36).toUpperCase()}`;
