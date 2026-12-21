// Preview scoring. Mirrors the "Score bids" Script node in the UiPath flow.
// The official result is always the one calculated and approved in UiPath.

export type PointSystem = "80/20" | "90/10";

export interface Bid {
  bidder: string;
  price: number; // incl. VAT
  goalsPoints: number;
  responsive: boolean;
  reason?: string;
}

export interface RankedBid {
  rank: number;
  bidder: string;
  price: number;
  pricePoints: number;
  goalsPoints: number;
  total: number;
}

export interface ScoreResult {
  pointSystem: PointSystem;
  lowestAcceptablePrice: number | null;
  ranking: RankedBid[];
  excluded: { bidder: string; reason: string }[];
  flags: string[];
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function scoreBids(bids: Bid[], pointSystem: PointSystem): ScoreResult {
  const priceMax = pointSystem === "90/10" ? 90 : 80;
  const goalsMax = 100 - priceMax;

  const excluded = bids
    .filter((b) => !b.responsive)
    .map((b) => ({ bidder: b.bidder, reason: b.reason?.trim() || "Non-responsive" }));
  const ok = bids.filter((b) => b.responsive && b.price > 0);

  if (ok.length === 0) {
    return { pointSystem, lowestAcceptablePrice: null, ranking: [], excluded, flags: ["No acceptable tenders: all bids are non-responsive"] };
  }

  const pmin = Math.min(...ok.map((b) => b.price));
  const sorted = ok.map((b) => b.price).sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  const flags: string[] = [];

  const scored = ok.map((b) => {
    const pricePoints = priceMax * (1 - (b.price - pmin) / pmin);
    const goalsPoints = Math.min(Math.max(b.goalsPoints || 0, 0), goalsMax);
    if (pricePoints < 0) flags.push(`${b.bidder}: bid price exceeds double the lowest acceptable tender, so price points are negative`);
    if (b.price < 0.7 * median) flags.push(`${b.bidder}: bid price may be abnormally low; consider a price reasonableness assessment`);
    return {
      bidder: b.bidder,
      price: b.price,
      pricePoints: round2(pricePoints),
      goalsPoints,
      total: round2(pricePoints + goalsPoints),
    };
  });

  scored.sort((a, b) => b.total - a.total);
  const ranking = scored.map((r, i) => ({ rank: i + 1, ...r }));
  for (let i = 1; i < ranking.length; i++) {
    if (ranking[i].total === ranking[i - 1].total) {
      flags.push(`Equal total points: ${ranking[i - 1].bidder} and ${ranking[i].bidder}; apply the tie-breaking provisions of the tender`);
    }
  }

  return { pointSystem, lowestAcceptablePrice: pmin, ranking, excluded, flags };
}
