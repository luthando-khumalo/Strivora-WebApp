import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreBids, type Bid } from "./scoring.ts";

const sample: Bid[] = [
  { bidder: "Ubuntu Builders", price: 1000000, goalsPoints: 18, responsive: true },
  { bidder: "KZN Civils", price: 1100000, goalsPoints: 10, responsive: true },
  { bidder: "Cape Roads", price: 1250000, goalsPoints: 20, responsive: true },
  { bidder: "Rapid Construct", price: 900000, goalsPoints: 20, responsive: false, reason: "No valid tax compliance status" },
  { bidder: "Highveld Projects", price: 2100000, goalsPoints: 5, responsive: true },
];

test("80/20 matches the hand calculation", () => {
  const r = scoreBids(sample, "80/20");
  assert.equal(r.lowestAcceptablePrice, 1000000);
  assert.deepEqual(
    r.ranking.map((x) => [x.bidder, x.pricePoints, x.total]),
    [
      ["Ubuntu Builders", 80, 98],
      ["KZN Civils", 72, 82],
      ["Cape Roads", 60, 80],
      ["Highveld Projects", -8, -3],
    ],
  );
  assert.equal(r.excluded[0].bidder, "Rapid Construct");
  assert.ok(r.flags.some((f) => f.startsWith("Highveld Projects")));
});

test("90/10 caps specific-goals points at 10", () => {
  const r = scoreBids(sample, "90/10");
  const kzn = r.ranking.find((x) => x.bidder === "KZN Civils")!;
  const ubuntu = r.ranking.find((x) => x.bidder === "Ubuntu Builders")!;
  assert.equal(kzn.total, 91);
  assert.equal(ubuntu.total, 100);
});

test("ties are flagged", () => {
  const r = scoreBids(
    [
      { bidder: "A", price: 100, goalsPoints: 10, responsive: true },
      { bidder: "B", price: 100, goalsPoints: 10, responsive: true },
    ],
    "80/20",
  );
  assert.ok(r.flags.some((f) => f.startsWith("Equal total points")));
});

test("no responsive bids", () => {
  const r = scoreBids([{ bidder: "A", price: 100, goalsPoints: 0, responsive: false }], "80/20");
  assert.deepEqual(r.flags, ["No acceptable tenders: all bids are non-responsive"]);
});

import { parseAmount } from "./format.ts";
test("amounts typed the South African or international way", () => {
  assert.equal(parseAmount("1 000 000,00"), 1000000);
  assert.equal(parseAmount("R1,000,000.50"), 1000000.5);
  assert.equal(parseAmount("1000,5"), 1000.5);
  assert.equal(parseAmount("1.000.000,25"), 1000000.25);
  assert.ok(Number.isNaN(parseAmount("abc")));
});

import { overall, completionVariance } from "./reviews.ts";
test("performance review overall rating and band", () => {
  assert.deepEqual(overall({ ratings: { quality: 5, time: 4, cost: 4, hs: 5, site: 4, admin: 3 } }), { score: 4.17, band: "Good" });
  assert.deepEqual(overall({ ratings: { quality: 5, time: 5 } }), { score: 5, band: "Excellent" });
  assert.deepEqual(overall({ ratings: {} }), { score: null, band: "Not rated" });
  assert.equal(completionVariance({ plannedCompletion: "2026-06-30", actualCompletion: "2026-07-14" }), 14);
  assert.equal(completionVariance({ plannedCompletion: "2026-06-30", actualCompletion: "" }), null);
});
