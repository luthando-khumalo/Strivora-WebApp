"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { stageOf } from "@/lib/status";
import { IconAlert, IconCheck, IconDoc, IconMail, IconPen, IconScale } from "./Icons";

type Job = { id: number; state: string; startTime: string | null; endTime: string | null };

export default function EvaluationStatus({ jobId, tenderRef, email }: { jobId: string; tenderRef: string; email: string }) {
  const [job, setJob] = useState<Job | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      try {
        const res = await fetch(`/api/evaluations/${jobId}`, { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "The evaluation status is temporarily unavailable.");
        if (stop) return;
        setJob(data);
        setError(null);
        if (stageOf(data.state).final) return;
      } catch (e) {
        if (!stop) setError(e instanceof Error ? e.message : "The evaluation status is temporarily unavailable.");
      }
      if (!stop) timer = setTimeout(poll, 5000);
    }
    poll();
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [jobId]);

  const s = stageOf(job?.state);
  const steps = [
    { icon: <IconDoc />, title: "Bid register received", text: "The tender particulars and bids have been recorded." },
    { icon: <IconScale />, title: "Price and preference points calculated", text: "Responsive bids scored and ranked in terms of the 2022 Regulations." },
    { icon: <IconPen />, title: "Reviewer sign-off", text: "The ranking and any matters raised are reviewed before the report is issued." },
    { icon: <IconMail />, title: "Evaluation report issued", text: email ? `Emailed to ${email}.` : "Emailed to the address provided." },
  ];
  const submitted = job?.startTime ? new Date(job.startTime).toLocaleString("en-ZA", { dateStyle: "medium", timeStyle: "short" }) : null;

  return (
    <>
      <header className="page-head">
        <div>
          <p className="eyebrow">Evaluation register · Ref. {jobId}</p>
          <h1>{tenderRef || `Evaluation ${jobId}`}</h1>
          <p className="lede">{submitted ? `Submitted ${submitted}` : "Tracking progress. This page updates automatically."}</p>
        </div>
        <span className={`badge ${s.tone} ${s.live ? "live" : ""}`}>{s.label}</span>
      </header>

      <div className="grid-main">
        <section className="card">
          <div className="card-head"><h2>Progress</h2></div>
          <div className="card-body">
            <ol className="timeline">
              {steps.map((st, i) => {
                const n = i + 1;
                const cls = s.step === 5 || (s.step > 0 && n < s.step) ? "done" : n === s.step ? "now" : "";
                return (
                  <li key={st.title} className={cls}>
                    <span className="dot">{cls === "done" ? <IconCheck /> : st.icon}</span>
                    <div>
                      <h3>{st.title}</h3>
                      <p>{st.text}</p>
                    </div>
                  </li>
                );
              })}
            </ol>

            {job?.state === "Suspended" && (
              <div className="notice warn">
                <IconPen />
                <span>The preliminary ranking is with the reviewer for sign-off. You will receive the evaluation report by email once it has been signed off.</span>
              </div>
            )}
            {job?.state === "Successful" && (
              <div className="notice ok">
                <IconCheck />
                <span>
                  The evaluation has been finalised. If it was signed off, the report has been emailed{email ? ` to ${email}` : ""}.
                  If the reviewer returned it for correction, Strivora will be in touch.
                </span>
              </div>
            )}
            {(s.tone === "err") && (
              <div className="notice err">
                <IconAlert />
                <span>This evaluation was not completed. Please resubmit it, or contact Strivora quoting reference {jobId}.</span>
              </div>
            )}
            {error && (
              <div className="notice err">
                <IconAlert />
                <span>{error}</span>
              </div>
            )}
          </div>
        </section>

        <aside className="summary">
          <section className="card">
            <div className="card-head"><h2>Details</h2></div>
            <div className="card-body">
              <div className="kv"><span>Tender / bid no.</span><b>{tenderRef || "–"}</b></div>
              <div className="kv"><span>Reference</span><b>{jobId}</b></div>
              <div className="kv"><span>Report to</span><b style={{ wordBreak: "break-all" }}>{email || "–"}</b></div>
              <div className="kv"><span>Status</span><b>{s.label}</b></div>
              <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
                <Link href="/" className="btn btn-primary btn-block">New evaluation</Link>
                <Link href="/evaluations" className="btn btn-ghost btn-block">Evaluation register</Link>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
