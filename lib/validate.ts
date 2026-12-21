import type { Bid, PointSystem } from "./scoring";

export interface EvaluationRequest {
  tenderRef: string;
  pointSystem: PointSystem;
  consultEmail: string;
  bids: Bid[];
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEvaluation(body: unknown): { ok: true; value: EvaluationRequest } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid request." };
  const b = body as Record<string, unknown>;

  const tenderRef = typeof b.tenderRef === "string" ? b.tenderRef.trim() : "";
  if (!tenderRef || tenderRef.length > 60) return { ok: false, error: "Enter the tender / bid number (max 60 characters)." };

  if (b.pointSystem !== "80/20" && b.pointSystem !== "90/10") return { ok: false, error: "Select the preference point system (80/20 or 90/10)." };

  const consultEmail = typeof b.consultEmail === "string" ? b.consultEmail.trim() : "";
  if (!EMAIL.test(consultEmail)) return { ok: false, error: "Enter a valid email address for the evaluation report." };

  if (!Array.isArray(b.bids) || b.bids.length === 0) return { ok: false, error: "Record at least one bid in the bid register." };
  if (b.bids.length > 50) return { ok: false, error: "A maximum of 50 bids per evaluation." };

  const bids: Bid[] = [];
  for (const [i, raw] of b.bids.entries()) {
    const r = (raw ?? {}) as Record<string, unknown>;
    const row = `Bid ${i + 1}`;
    const bidder = typeof r.bidder === "string" ? r.bidder.trim() : "";
    const price = Number(r.price);
    const goalsPoints = Number(r.goalsPoints ?? 0);
    if (!bidder || bidder.length > 120) return { ok: false, error: `${row}: enter the bidder's name.` };
    if (!Number.isFinite(price) || price <= 0) return { ok: false, error: `${row}: enter the total bid price.` };
    const goalsMax = b.pointSystem === "90/10" ? 10 : 20;
    if (!Number.isFinite(goalsPoints) || goalsPoints < 0 || goalsPoints > goalsMax)
      return { ok: false, error: `${row}: specific goals points must be between 0 and ${goalsMax}.` };
    const responsive = r.responsive !== false;
    const reason = typeof r.reason === "string" ? r.reason.trim().slice(0, 200) : "";
    if (!responsive && !reason) return { ok: false, error: `${row}: state the reason the bid is non-responsive.` };
    bids.push({ bidder, price, goalsPoints, responsive, ...(reason ? { reason } : {}) });
  }

  return { ok: true, value: { tenderRef, pointSystem: b.pointSystem, consultEmail, bids } };
}
