"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CRITERIA, SCALE, newReviewId, overall, saveReview, type CriterionKey, type Reappoint, type Review } from "@/lib/reviews";
import { parseAmount, formatAmountInput } from "@/lib/format";
import { IconAlert } from "./Icons";

type Text = Record<string, string>;

export default function ReviewForm() {
  const router = useRouter();
  const [f, setF] = useState<Text>({
    tenderRef: "", contract: "", client: "", contractor: "", contractValue: "",
    startDate: "", plannedCompletion: "", actualCompletion: "",
    strengths: "", improvements: "", reviewer: "", designation: "", firm: "",
  });
  const [ratings, setRatings] = useState<Partial<Record<CriterionKey, number>>>({});
  const [notes, setNotes] = useState<Partial<Record<CriterionKey, string>>>({});
  const [na, setNa] = useState<Partial<Record<CriterionKey, boolean>>>({});
  const [reappoint, setReappoint] = useState<Reappoint | "">("");
  const [confirm, setConfirm] = useState(false);
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  const o = useMemo(() => overall({ ratings }), [ratings]);

  const missing: string[] = [];
  if (!f.tenderRef.trim()) missing.push("Tender / contract number");
  if (!f.contract.trim()) missing.push("Description of the contract");
  if (!f.contractor.trim()) missing.push("Appointed contractor");
  CRITERIA.forEach((c) => { if (!na[c.key] && !ratings[c.key]) missing.push(`Rating: ${c.label}`); });
  CRITERIA.forEach((c) => { if (!na[c.key] && (ratings[c.key] ?? 5) <= 2 && !notes[c.key]?.trim()) missing.push(`Reason for the low rating: ${c.label}`); });
  if (!reappoint) missing.push("Would you appoint this contractor again?");
  if (!f.reviewer.trim()) missing.push("Reviewer name");
  if (!confirm) missing.push("Reviewer's confirmation");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (missing.length) return;
    const value = parseAmount(f.contractValue);
    const review: Review = {
      id: newReviewId(),
      createdAt: new Date().toISOString(),
      tenderRef: f.tenderRef.trim(), contract: f.contract.trim(), client: f.client.trim(), contractor: f.contractor.trim(),
      contractValue: Number.isFinite(value) ? value : null,
      startDate: f.startDate, plannedCompletion: f.plannedCompletion, actualCompletion: f.actualCompletion,
      ratings: Object.fromEntries(CRITERIA.filter((c) => !na[c.key]).map((c) => [c.key, ratings[c.key]])) as Review["ratings"],
      notes: Object.fromEntries(CRITERIA.map((c) => [c.key, notes[c.key]?.trim() ?? ""]).filter(([, v]) => v)) as Review["notes"],
      reappoint: reappoint as Reappoint,
      strengths: f.strengths.trim(), improvements: f.improvements.trim(),
      reviewer: f.reviewer.trim(), designation: f.designation.trim(), firm: f.firm.trim(),
    };
    if (!saveReview(review)) {
      setError("The review could not be saved on this device. Check that your browser allows site storage, then try again.");
      return;
    }
    router.push(`/reviews/${review.id}`);
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="grid-main">
        <div>
          <section className="card">
            <div className="card-head"><span className="step">1</span><h2>Contract particulars</h2></div>
            <div className="card-body">
              <div className="fields two">
                <div className="field"><label htmlFor="tr">Tender / contract number</label><input id="tr" className="input" value={f.tenderRef} onChange={set("tenderRef")} placeholder="e.g. SDM/CIV/2026/014" /></div>
                <div className="field"><label htmlFor="cl">Client / organ of state</label><input id="cl" className="input" value={f.client} onChange={set("client")} placeholder="e.g. Sample District Municipality" /></div>
                <div className="field span2"><label htmlFor="ct">Description of the contract</label><input id="ct" className="input" value={f.contract} onChange={set("contract")} placeholder="e.g. Construction of access road and stormwater drainage, Ward 7" /></div>
                <div className="field"><label htmlFor="co">Appointed contractor</label><input id="co" className="input" value={f.contractor} onChange={set("contractor")} placeholder="Registered name of the successful bidder" /></div>
                <div className="field">
                  <label htmlFor="cv">Contract value (incl. VAT)</label>
                  <div className="affix"><span>R</span><input id="cv" className="input num" inputMode="decimal" value={f.contractValue} onChange={set("contractValue")} onBlur={(e) => setF((s) => ({ ...s, contractValue: formatAmountInput(e.target.value) }))} placeholder="0,00" /></div>
                </div>
              </div>
              <div className="fields" style={{ marginTop: 16 }}>
                <div className="field"><label htmlFor="sd">Site handover / start</label><input id="sd" type="date" className="input" value={f.startDate} onChange={set("startDate")} /></div>
                <div className="field"><label htmlFor="pc">Planned completion</label><input id="pc" type="date" className="input" value={f.plannedCompletion} onChange={set("plannedCompletion")} /></div>
                <div className="field"><label htmlFor="ac">Actual completion</label><input id="ac" type="date" className="input" value={f.actualCompletion} onChange={set("actualCompletion")} /><div className="help">Leave blank if the contract is still running.</div></div>
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card-head"><span className="step">2</span><h2>Performance assessment</h2><span className="hint">1 = Unsatisfactory · 5 = Excellent</span></div>
            <div className="card-body">
              {CRITERIA.map((c) => {
                const v = ratings[c.key];
                const off = !!na[c.key];
                return (
                  <div className={`crit ${off ? "off" : ""}`} key={c.key}>
                    <div className="crit-text">
                      <h3>{c.label}</h3>
                      <p>{c.help}</p>
                    </div>
                    <div className="crit-ctl">
                      <div className="rate" role="radiogroup" aria-label={c.label}>
                        {SCALE.map((s) => (
                          <button key={s.value} type="button" role="radio" aria-checked={v === s.value} title={s.label} disabled={off}
                            className={v === s.value ? "on" : ""} onClick={() => setRatings((r) => ({ ...r, [c.key]: s.value }))}>
                            {s.value}
                          </button>
                        ))}
                      </div>
                      <div className="rate-label">{off ? "\u00a0" : v ? SCALE[v - 1].label : "Not yet rated"}</div>
                      <label className="na"><input type="checkbox" checked={off} onChange={(e) => setNa((n) => ({ ...n, [c.key]: e.target.checked }))} /> Not applicable</label>
                    </div>
                    {!off && (
                      <input className="input crit-note" aria-label={`Comment on ${c.label}`} value={notes[c.key] ?? ""} onChange={(e) => setNotes((n) => ({ ...n, [c.key]: e.target.value }))}
                        placeholder={(v ?? 5) <= 2 ? "Required: state the reason for this rating, with reference to contract records" : "Comment (optional)"} />
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card">
            <div className="card-head"><span className="step">3</span><h2>Overall assessment</h2></div>
            <div className="card-body">
              <div className="field">
                <label>Would you appoint this contractor again on a similar contract?</label>
                <div className="seg" role="group" aria-label="Would you appoint again">
                  {(["yes", "reservations", "no"] as Reappoint[]).map((k) => (
                    <button type="button" key={k} aria-pressed={reappoint === k} className={k === "no" ? "no" : ""} onClick={() => setReappoint(k)}>
                      {k === "yes" ? "Yes" : k === "reservations" ? "Yes, with reservations" : "No"}
                    </button>
                  ))}
                </div>
              </div>
              <div className="fields two" style={{ marginTop: 16 }}>
                <div className="field"><label htmlFor="st">Notable strengths</label><textarea id="st" className="input area" value={f.strengths} onChange={set("strengths")} placeholder="What the contractor did well" /></div>
                <div className="field"><label htmlFor="im">Areas for improvement</label><textarea id="im" className="input area" value={f.improvements} onChange={set("improvements")} placeholder="What should be done differently next time" /></div>
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card-head"><span className="step">4</span><h2>Reviewer</h2></div>
            <div className="card-body">
              <div className="fields">
                <div className="field"><label htmlFor="rv">Name</label><input id="rv" className="input" value={f.reviewer} onChange={set("reviewer")} /></div>
                <div className="field"><label htmlFor="ds">Designation</label><input id="ds" className="input" value={f.designation} onChange={set("designation")} placeholder="e.g. Principal Agent" /></div>
                <div className="field"><label htmlFor="fm">Firm</label><input id="fm" className="input" value={f.firm} onChange={set("firm")} /></div>
              </div>
              <label className="confirm">
                <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} />
                <span>I confirm that this assessment is fair, is based on the contract records, and that the contractor may be given the opportunity to respond to it.</span>
              </label>
            </div>
          </section>
        </div>

        <aside className="summary">
          <section className="card">
            <div className="card-head"><h2>Summary</h2></div>
            <div className="card-body">
              <div className="leader" style={{ marginTop: 0 }}>
                <small>Overall rating</small>
                <strong>{o.score !== null ? `${o.score.toFixed(2).replace(".", ",")} / 5` : "–"}</strong>
                <em>{o.band}</em>
              </div>
              <div className="kv"><span>Contractor</span><b className="wrap">{f.contractor || "–"}</b></div>
              <div className="kv"><span>Criteria rated</span><b>{Object.keys(ratings).filter((k) => !na[k as CriterionKey]).length} of {CRITERIA.filter((c) => !na[c.key]).length}</b></div>
              <div className="kv"><span>Appoint again</span><b>{reappoint ? (reappoint === "yes" ? "Yes" : reappoint === "no" ? "No" : "With reservations") : "–"}</b></div>
              <button className="btn btn-gold btn-block" type="submit" style={{ marginTop: 14 }}>Issue performance review</button>
              {touched && missing.length > 0 && (
                <div className="notice err" role="alert">
                  <IconAlert />
                  <div><b>Still required</b><ul>{missing.slice(0, 8).map((m) => <li key={m}>{m}</li>)}{missing.length > 8 && <li>and {missing.length - 8} more</li>}</ul></div>
                </div>
              )}
              {error && <div className="notice err" role="alert"><IconAlert /><span>{error}</span></div>}
              <p className="fine">The review is issued as a signed record you can print or save as PDF and share with the contractor. Reviews are kept on this device.</p>
            </div>
          </section>
        </aside>
      </div>
    </form>
  );
}
