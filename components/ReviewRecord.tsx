"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CRITERIA, REAPPOINT_LABEL, SCALE, completionVariance, getReview, overall, type Review } from "@/lib/reviews";
import { rand } from "@/lib/format";

const date = (s: string) => (s ? new Date(s).toLocaleDateString("en-ZA", { day: "numeric", month: "long", year: "numeric" }) : "–");

export default function ReviewRecord({ id }: { id: string }) {
  const [r, setR] = useState<Review | null | undefined>(undefined);
  useEffect(() => setR(getReview(id)), [id]);

  if (r === undefined) return null;
  if (r === null) {
    return (
      <section className="card"><div className="empty">
        <img src="/brand/mark.png" alt="" />
        <h2>Review not found on this device</h2>
        <p>Performance reviews are kept in the browser where they were issued.</p>
        <Link href="/reviews" className="btn btn-primary" style={{ marginTop: 10 }}>Back to performance reviews</Link>
      </div></section>
    );
  }

  const o = overall(r);
  const variance = completionVariance(r);

  return (
    <>
      <div className="no-print page-head">
        <div>
          <p className="eyebrow">Performance reviews · {r.id}</p>
          <h1>{r.contractor}</h1>
          <p className="lede">Issued {date(r.createdAt)}. Print it, or choose "Save as PDF" in the print window, to share it with the contractor.</p>
        </div>
        <div className="row-btns">
          <Link href="/reviews" className="btn btn-ghost">All reviews</Link>
          <button className="btn btn-gold" onClick={() => window.print()}>Print / save as PDF</button>
        </div>
      </div>

      <article className="record">
        <header className="record-head">
          <div className="record-brand">
            <img src="/brand/mark.png" alt="" />
            <img src="/brand/wordmark-dark.png" alt="Strivora" className="w" />
          </div>
          <div className="record-title">
            <small>Contractor performance review</small>
            <span>Ref. {r.id}</span>
          </div>
        </header>

        <section className="record-hero">
          <div>
            <small>Appointed contractor</small>
            <h2>{r.contractor}</h2>
            <p>{r.contract}</p>
          </div>
          <div className="score">
            <b>{o.score !== null ? o.score.toFixed(2).replace(".", ",") : "–"}</b>
            <span>out of 5</span>
            <em>{o.band}</em>
          </div>
        </section>

        <table className="record-facts">
          <tbody>
            <tr><th>Tender / contract no.</th><td>{r.tenderRef}</td><th>Client</th><td>{r.client || "–"}</td></tr>
            <tr><th>Contract value (incl. VAT)</th><td>{r.contractValue ? rand(r.contractValue) : "–"}</td><th>Site handover</th><td>{date(r.startDate)}</td></tr>
            <tr>
              <th>Planned completion</th><td>{date(r.plannedCompletion)}</td>
              <th>Actual completion</th>
              <td>{r.actualCompletion ? date(r.actualCompletion) : "In progress"}{variance !== null && <span className={`var ${variance > 0 ? "late" : ""}`}>{variance === 0 ? " · on time" : variance > 0 ? ` · ${variance} days late` : ` · ${-variance} days early`}</span>}</td>
            </tr>
          </tbody>
        </table>

        <h3 className="record-h">Assessment</h3>
        <table className="record-scores">
          <thead><tr><th>Criterion</th><th className="c">Rating</th><th>Comment</th></tr></thead>
          <tbody>
            {CRITERIA.map((c) => {
              const v = r.ratings[c.key];
              return (
                <tr key={c.key}>
                  <td><b>{c.label}</b></td>
                  <td className="c">
                    {v ? (<><span className="pips" aria-hidden="true">{[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= v ? "on" : ""} />)}</span><span className="pl">{v} · {SCALE[v - 1].label}</span></>) : <span className="pl muted">Not applicable</span>}
                  </td>
                  <td>{r.notes[c.key] || <span className="muted">–</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="record-two">
          <div><h3 className="record-h">Notable strengths</h3><p>{r.strengths || "–"}</p></div>
          <div><h3 className="record-h">Areas for improvement</h3><p>{r.improvements || "–"}</p></div>
        </div>

        <div className="record-verdict">
          <span>Would the reviewer appoint this contractor again on a similar contract?</span>
          <b className={r.reappoint === "no" ? "neg" : ""}>{REAPPOINT_LABEL[r.reappoint]}</b>
        </div>

        <footer className="record-sign">
          <div>
            <small>Reviewed by</small>
            <b>{r.reviewer}</b>
            <span>{[r.designation, r.firm].filter(Boolean).join(", ") || " "}</span>
          </div>
          <div>
            <small>Date issued</small>
            <b>{date(r.createdAt)}</b>
            <span>Signature: ______________________</span>
          </div>
        </footer>
        <p className="record-fine">
          This review reflects the reviewer&apos;s assessment based on the contract records. The contractor may respond in writing.
          Ratings: 1 Unsatisfactory · 2 Poor · 3 Satisfactory · 4 Good · 5 Excellent. Prepared with Strivora.
        </p>
      </article>
    </>
  );
}
