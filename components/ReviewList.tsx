"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { overall, readReviews, REAPPOINT_LABEL, type Review } from "@/lib/reviews";

export default function ReviewList() {
  const [items, setItems] = useState<Review[] | null>(null);
  useEffect(() => setItems(readReviews()), []);
  if (items === null) return null;

  if (!items.length) {
    return (
      <section className="card"><div className="empty">
        <img src="/brand/mark.png" alt="" />
        <h2>No performance reviews yet</h2>
        <p>Once a contract is under way or complete, record how the appointed contractor performed.</p>
        <Link href="/reviews/new" className="btn btn-primary" style={{ marginTop: 10 }}>Start a review</Link>
      </div></section>
    );
  }

  return (
    <section className="card list">
      {items.map((r) => {
        const o = overall(r);
        const tone = o.score === null ? "" : o.score >= 3.5 ? "ok" : o.score >= 2.5 ? "wait" : "err";
        return (
          <Link key={r.id} href={`/reviews/${r.id}`}>
            <div>
              <div className="ref">{r.contractor}</div>
              <div className="meta">{r.tenderRef} · {r.contract} · appoint again: {REAPPOINT_LABEL[r.reappoint].toLowerCase()}</div>
            </div>
            <span className="meta">{r.id}</span>
            <span className={`badge ${tone}`}>{o.score !== null ? `${o.score.toFixed(2).replace(".", ",")} · ${o.band}` : "Not rated"}</span>
          </Link>
        );
      })}
    </section>
  );
}
