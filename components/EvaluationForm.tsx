"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { scoreBids, type Bid, type PointSystem } from "@/lib/scoring";
import { formatAmountInput, parseAmount, pts, rand } from "@/lib/format";
import { addToRegister } from "@/lib/register";
import { IconAlert, IconInfo, IconPlus, IconTrash } from "./Icons";

type Row = { id: number; bidder: string; price: string; goals: string; responsive: boolean; reason: string };

let seq = 0;
const newRow = (p: Partial<Row> = {}): Row => ({ id: ++seq, bidder: "", price: "", goals: "", responsive: true, reason: "", ...p });

const EXAMPLE: Omit<Row, "id">[] = [
  { bidder: "Ubuntu Builders (Pty) Ltd", price: "1 000 000,00", goals: "18", responsive: true, reason: "" },
  { bidder: "KZN Civils CC", price: "1 100 000,00", goals: "10", responsive: true, reason: "" },
  { bidder: "Cape Roads (Pty) Ltd", price: "1 250 000,00", goals: "20", responsive: true, reason: "" },
  { bidder: "Rapid Construct (Pty) Ltd", price: "900 000,00", goals: "20", responsive: false, reason: "No valid tax compliance status on CSD" },
  { bidder: "Highveld Projects (Pty) Ltd", price: "2 100 000,00", goals: "5", responsive: true, reason: "" },
];

export default function EvaluationForm() {
  const router = useRouter();
  const [tenderRef, setTenderRef] = useState("");
  const [pointSystem, setPointSystem] = useState<PointSystem>("80/20");
  const [email, setEmail] = useState("");
  const [rows, setRows] = useState<Row[]>(() => [newRow(), newRow(), newRow()]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const goalsMax = pointSystem === "90/10" ? 10 : 20;

  // Only complete rows are evaluated
  const bids: Bid[] = useMemo(
    () =>
      rows
        .filter((r) => r.bidder.trim() && parseAmount(r.price) > 0)
        .map((r) => ({
          bidder: r.bidder.trim(),
          price: parseAmount(r.price),
          goalsPoints: Number(r.goals.replace(",", ".")) || 0,
          responsive: r.responsive,
          ...(r.reason.trim() ? { reason: r.reason.trim() } : {}),
        })),
    [rows],
  );
  const result = useMemo(() => (bids.length ? scoreBids(bids, pointSystem) : null), [bids, pointSystem]);

  // Problems that block submission, in plain procurement terms
  const issues = useMemo(() => {
    const list: string[] = [];
    rows.forEach((r, i) => {
      const n = `Bid ${String(i + 1).padStart(2, "0")}`;
      const started = r.bidder.trim() || r.price.trim() || r.goals.trim();
      if (!started) return;
      if (!r.bidder.trim()) list.push(`${n}: bidder name is missing.`);
      if (!(parseAmount(r.price) > 0)) list.push(`${n}: total bid price is missing or not a valid amount.`);
      const g = Number(r.goals.replace(",", ".") || 0);
      if (!Number.isFinite(g) || g < 0 || g > goalsMax) list.push(`${n}: specific goals points must be between 0 and ${goalsMax}.`);
      if (!r.responsive && !r.reason.trim()) list.push(`${n}: state the reason the bid is non-responsive.`);
    });
    return list;
  }, [rows, goalsMax]);

  const responsive = bids.filter((b) => b.responsive).length;
  const leader = result?.ranking[0] ?? null;
  const canSubmit = !busy && tenderRef.trim() && /\S+@\S+\.\S+/.test(email) && bids.length > 0 && issues.length === 0;

  const update = (id: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!canSubmit) return;
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/evaluations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenderRef: tenderRef.trim(), pointSystem, consultEmail: email.trim(), bids }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "The evaluation could not be submitted. Please try again.");
      addToRegister({
        jobId: data.jobId,
        tenderRef: tenderRef.trim(),
        email: email.trim(),
        bids: bids.length,
        leader: leader?.bidder ?? null,
        submittedAt: new Date().toISOString(),
      });
      router.push(`/evaluations/${data.jobId}?${new URLSearchParams({ ref: tenderRef.trim(), email: email.trim() })}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The evaluation could not be submitted. Please try again.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="grid-main">
        <div>
          {/* 1. Tender particulars */}
          <section className="card">
            <div className="card-head">
              <span className="step">1</span>
              <h2>Tender particulars</h2>
            </div>
            <div className="card-body">
              <div className="fields">
                <div className="field">
                  <label htmlFor="ref">Tender / bid number</label>
                  <input className="input" id="ref" value={tenderRef} onChange={(e) => setTenderRef(e.target.value)} placeholder="e.g. SDM/CIV/2026/014" maxLength={60} required />
                </div>
                <div className="field">
                  <label htmlFor="ps">Preference point system</label>
                  <select className="select" id="ps" value={pointSystem} onChange={(e) => setPointSystem(e.target.value as PointSystem)}>
                    <option value="80/20">80/20 · up to R50m</option>
                    <option value="90/10">90/10 · above R50m</option>
                  </select>
                  <div className="help">As stated in the tender document.</div>
                </div>
                <div className="field">
                  <label htmlFor="email">Issue evaluation report to</label>
                  <input className="input" id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@firm.co.za" required />
                  <div className="help">The signed-off report is emailed here.</div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Bid register */}
          <section className="card">
            <div className="card-head">
              <span className="step">2</span>
              <h2>Bid register</h2>
              <span className="hint">Bids received at closing</span>
              <span className="spacer" />
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setRows(EXAMPLE.map((r) => newRow(r)));
                  if (!tenderRef) setTenderRef("TEST-001");
                }}
              >
                Load example tender
              </button>
            </div>
            <div className="card-body">
              <div className="reg" role="table" aria-label="Bid register">
                <div className="reg-head" role="row">
                  <span role="columnheader">No.</span>
                  <span role="columnheader">Bidder</span>
                  <span role="columnheader">Total bid price (incl. VAT)</span>
                  <span role="columnheader">Specific goals points</span>
                  <span />
                </div>
                {rows.map((r, i) => {
                  const no = String(i + 1).padStart(2, "0");
                  return (
                    <div key={r.id} className={`reg-row ${r.responsive ? "" : "nr"}`} role="row">
                      <span className="reg-no">{no}</span>
                      <input className="input" aria-label={`Bid ${no} bidder name`} value={r.bidder} onChange={(e) => update(r.id, { bidder: e.target.value })} placeholder="Registered name of bidder" />
                      <div className="affix">
                        <span>R</span>
                        <input
                          className="input num"
                          inputMode="decimal"
                          aria-label={`Bid ${no} total bid price including VAT`}
                          value={r.price}
                          onChange={(e) => update(r.id, { price: e.target.value })}
                          onBlur={(e) => update(r.id, { price: formatAmountInput(e.target.value) })}
                          placeholder="0,00"
                        />
                      </div>
                      <input
                        className="input num"
                        inputMode="decimal"
                        aria-label={`Bid ${no} specific goals points claimed`}
                        value={r.goals}
                        onChange={(e) => update(r.id, { goals: e.target.value })}
                        placeholder={`Goals pts (0–${goalsMax})`}
                      />
                      <button type="button" className="icon-btn" aria-label={`Remove bid ${no}`} title="Remove bid" disabled={rows.length === 1} onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))}>
                        <IconTrash />
                      </button>
                      <div className="reg-sub">
                        <div className="seg" role="group" aria-label={`Bid ${no} responsiveness`}>
                          <button type="button" aria-pressed={r.responsive} onClick={() => update(r.id, { responsive: true })}>Responsive</button>
                          <button type="button" className="no" aria-pressed={!r.responsive} onClick={() => update(r.id, { responsive: false })}>Non-responsive</button>
                        </div>
                        {!r.responsive && (
                          <input
                            className="input"
                            aria-label={`Bid ${no} reason non-responsive`}
                            value={r.reason}
                            onChange={(e) => update(r.id, { reason: e.target.value })}
                            placeholder="Reason, e.g. SBD 4 not signed; not registered on CSD"
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="register-foot">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRows((rs) => [...rs, newRow()])}>
                  <IconPlus /> Add bid
                </button>
                <span className="hint" style={{ color: "var(--muted)", fontSize: 13 }}>
                  Record non-responsive bids too. They are excluded from scoring and listed with reasons in the report.
                </span>
              </div>
            </div>
          </section>

          {/* 3. Preliminary scoring */}
          <section className="card">
            <div className="card-head">
              <span className="step">3</span>
              <h2>Preliminary scoring</h2>
              <span className="hint">For information, subject to sign-off</span>
            </div>
            <div className="card-body">
              {!result ? (
                <div className="notice info" style={{ marginTop: 0 }}>
                  <IconInfo />
                  <span>The ranking appears here as you complete the bid register.</span>
                </div>
              ) : (
                <>
                  <table className="results">
                    <thead>
                      <tr>
                        <th>Rank</th>
                        <th>Bidder</th>
                        <th className="r hide-sm">Bid price</th>
                        <th className="r">Price pts</th>
                        <th className="r">Specific goals</th>
                        <th className="r">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.ranking.map((r) => (
                        <tr key={r.rank} className={r.rank === 1 ? "top" : ""}>
                          <td><span className="rank">{r.rank}</span></td>
                          <td>{r.bidder}</td>
                          <td className="r hide-sm">{rand(r.price)}</td>
                          <td className={`r ${r.pricePoints < 0 ? "neg" : ""}`}>{pts(r.pricePoints)}</td>
                          <td className="r">{pts(r.goalsPoints)}</td>
                          <td className={`r ${r.total < 0 ? "neg" : ""}`}><b>{pts(r.total)}</b></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {result.excluded.length > 0 && (
                    <div className="notice info">
                      <IconInfo />
                      <div>
                        <b>Excluded as non-responsive</b>
                        <ul>{result.excluded.map((x) => <li key={x.bidder}>{x.bidder}: {x.reason}</li>)}</ul>
                      </div>
                    </div>
                  )}
                  {result.flags.length > 0 && (
                    <div className="notice warn">
                      <IconAlert />
                      <div>
                        <b>Matters for the reviewer&apos;s attention</b>
                        <ul>{result.flags.map((f) => <li key={f}>{f}</li>)}</ul>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="summary">
          <section className="card">
            <div className="card-head">
              <h2>Summary</h2>
              <span className="spacer" />
              <span className="badge">{pointSystem}</span>
            </div>
            <div className="card-body">
              <div className="kv"><span>Bids received</span><b>{bids.length}</b></div>
              <div className="kv"><span>Responsive</span><b>{responsive}</b></div>
              <div className="kv"><span>Non-responsive</span><b>{bids.length - responsive}</b></div>
              <div className="kv"><span>Lowest acceptable tender</span><b>{result?.lowestAcceptablePrice ? rand(result.lowestAcceptablePrice) : "–"}</b></div>

              <div className="leader">
                <small>Highest-ranked bidder</small>
                <strong>{leader ? leader.bidder : "–"}</strong>
                <em>{leader ? `${pts(leader.total)} points` : "Complete the bid register"}</em>
              </div>

              <button className="btn btn-gold btn-block" type="submit" disabled={busy}>
                {busy ? "Submitting…" : "Submit for evaluation"}
              </button>

              {touched && !canSubmit && !busy && (
                <div className="notice err" role="alert">
                  <IconAlert />
                  <div>
                    <b>Before submitting</b>
                    <ul>
                      {!tenderRef.trim() && <li>Enter the tender / bid number.</li>}
                      {!/\S+@\S+\.\S+/.test(email) && <li>Enter the email address for the report.</li>}
                      {bids.length === 0 && <li>Record at least one bid.</li>}
                      {issues.map((x) => <li key={x}>{x}</li>)}
                    </ul>
                  </div>
                </div>
              )}
              {error && (
                <div className="notice err" role="alert">
                  <IconAlert />
                  <span>{error}</span>
                </div>
              )}
              <p className="fine">
                Scores are calculated in terms of the Preferential Procurement Regulations, 2022. The evaluation is
                reviewed and signed off before the report is issued.
              </p>
            </div>
          </section>
        </aside>
      </div>
    </form>
  );
}
