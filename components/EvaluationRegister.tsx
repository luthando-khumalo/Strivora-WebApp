"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { readRegister, type RegisterEntry } from "@/lib/register";
import { stageOf } from "@/lib/status";

function StatusBadge({ jobId }: { jobId: number }) {
  const [state, setState] = useState<string | undefined>();
  useEffect(() => {
    fetch(`/api/evaluations/${jobId}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setState(d?.state ?? "Unknown"))
      .catch(() => setState("Unknown"));
  }, [jobId]);
  const s = stageOf(state === "Unknown" ? "" : state);
  return <span className={`badge ${s.tone}`}>{state === "Unknown" ? "Unavailable" : s.label}</span>;
}

export default function EvaluationRegister() {
  const [items, setItems] = useState<RegisterEntry[] | null>(null);
  useEffect(() => setItems(readRegister()), []);

  if (items === null) return null;

  if (items.length === 0) {
    return (
      <section className="card">
        <div className="empty">
          <img src="/brand/mark.png" alt="" />
          <h2>No evaluations yet</h2>
          <p>Evaluations you submit will be listed here.</p>
          <Link href="/" className="btn btn-primary" style={{ marginTop: 10 }}>Start an evaluation</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="card list">
      {items.map((e) => (
        <Link key={e.jobId} href={`/evaluations/${e.jobId}?${new URLSearchParams({ ref: e.tenderRef, email: e.email })}`}>
          <div>
            <div className="ref">{e.tenderRef}</div>
            <div className="meta">
              {e.bids} bid{e.bids === 1 ? "" : "s"}
              {e.leader ? ` · highest-ranked: ${e.leader}` : ""} ·{" "}
              {new Date(e.submittedAt).toLocaleString("en-ZA", { dateStyle: "medium", timeStyle: "short" })}
            </div>
          </div>
          <span className="meta">Ref. {e.jobId}</span>
          <StatusBadge jobId={e.jobId} />
        </Link>
      ))}
    </section>
  );
}
