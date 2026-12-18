"use client";

import { useEffect, useMemo, useState } from "react";
import { DIMENSIONS, SCALE, average, currentMonth, monthLabel, recentMonths } from "@/lib/format";

const EMPTY = { output_quality: null, attendance: null, teamwork: null };

const KIND_LABEL = {
  mismatch: "Mismatch",
  unexplained_change: "Big change",
  low_score_no_reason: "No reason",
  vague: "Vague",
  no_next_step: "No next step",
  tone: "Tone",
};

function highlightPlaceholders(text) {
  return text.split(/(\[[^\]]+\])/g).map((part, i) =>
    part.startsWith("[") ? <mark key={i}>{part}</mark> : <span key={i}>{part}</span>
  );
}

export default function ManagerDashboard({ employees }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(employees[0].id);
  const [month, setMonth] = useState(currentMonth());
  const [scores, setScores] = useState(EMPTY);
  const [comment, setComment] = useState("");
  const [check, setCheck] = useState(null); // { issues, rewrite, stale }
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  const months = useMemo(() => recentMonths(6), []);
  const selected = employees.find((e) => e.id === selectedId);

  useEffect(() => {
    fetch("/api/reviews")
      .then((r) => r.json())
      .then((d) => setReviews(d.reviews || []))
      .finally(() => setLoading(false));
  }, []);

  const byEmployee = useMemo(() => {
    const map = {};
    for (const r of reviews) (map[r.employee_id] ||= []).push(r);
    return map;
  }, [reviews]);

  const history = byEmployee[selectedId] || [];
  const existing = history.find((r) => r.month === month);
  const previous = history.find((r) => r.month < month);
  const doneThisMonth = employees.filter((e) => (byEmployee[e.id] || []).some((r) => r.month === month)).length;

  // Load the saved review (if any) whenever the employee or month changes.
  useEffect(() => {
    if (existing) {
      setScores({ output_quality: existing.output_quality, attendance: existing.attendance, teamwork: existing.teamwork });
      setComment(existing.comment);
    } else {
      setScores(EMPTY);
      setComment("");
    }
    setCheck(null);
    setNotice(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, month, loading]);

  const allScored = DIMENSIONS.every((d) => scores[d.key]);
  const hasPlaceholders = /\[[^\]]+\]/.test(comment);
  const canSubmit = allScored && comment.trim().length >= 10 && !hasPlaceholders && !saving;

  function setScore(key, value) {
    setScores((s) => ({ ...s, [key]: value }));
    if (check) setCheck({ ...check, stale: true });
  }

  function editComment(value) {
    setComment(value);
    if (check) setCheck({ ...check, stale: true });
  }

  async function runCheck() {
    setChecking(true);
    setNotice(null);
    const res = await fetch("/api/insights/feedback-check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ employee_id: selectedId, month, comment, ...scores }),
    });
    const data = await res.json();
    setChecking(false);
    if (!res.ok) return setNotice({ type: "err", text: data.error });
    setCheck({ ...data, stale: false });
  }

  async function submit() {
    setSaving(true);
    setNotice(null);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ employee_id: selectedId, month, comment, ...scores }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) return setNotice({ type: "err", text: data.error });

    setReviews((list) => [data.review, ...list.filter((r) => r.id !== data.review.id)]);
    setNotice({ type: "ok", text: `${existing ? "Updated" : "Saved"} ${selected.name}'s review for ${monthLabel(month)}.` });

    // jump to the next person who still needs a review this month
    const next = employees.find((e) => e.id !== selectedId && !(byEmployee[e.id] || []).some((r) => r.month === month));
    if (next) setTimeout(() => setSelectedId(next.id), 1200);
  }

  return (
    <main className="page mgr">
      <aside className="panel roster">
        <div className="roster-head">
          <div style={{ fontWeight: 600 }}>Team · {monthLabel(month)}</div>
          <div className="small muted">
            {doneThisMonth} of {employees.length} reviewed
          </div>
          <div className="progress">
            <div style={{ width: `${(doneThisMonth / employees.length) * 100}%` }} />
          </div>
        </div>
        <ul>
          {employees.map((e) => {
            const done = (byEmployee[e.id] || []).some((r) => r.month === month);
            return (
              <li key={e.id}>
                <button className={e.id === selectedId ? "active" : ""} onClick={() => setSelectedId(e.id)}>
                  <div>
                    <div className="name">{e.name}</div>
                    <div className="role">{e.title}</div>
                  </div>
                  <span className={`tag ${done ? "done" : "todo"}`}>{done ? "Reviewed" : "Pending"}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      <section className="panel">
        <div className="form-head">
          <div>
            <h2>{selected.name}</h2>
            <div className="muted small">
              {selected.title}
              {existing && " · editing a submitted review"}
            </div>
          </div>
          <select value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Review month">
            {months.map((m) => (
              <option key={m} value={m}>
                {monthLabel(m)}
              </option>
            ))}
          </select>
        </div>

        {DIMENSIONS.map((d) => (
          <div className="dim" key={d.key}>
            <div>
              <div style={{ fontWeight: 600 }}>{d.label}</div>
              {previous && <div className="prev">Last time: {previous[d.key]}/5</div>}
            </div>
            <div className="scale">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} className={scores[d.key] === n ? "on" : ""} onClick={() => setScore(d.key, n)} aria-label={`${d.label} ${n}`}>
                  {n}
                </button>
              ))}
              <span className="desc">{scores[d.key] ? SCALE[scores[d.key]] : ""}</span>
            </div>
          </div>
        ))}

        <div style={{ marginTop: 16 }}>
          <label htmlFor="comment">Comment for {selected.name.split(" ")[0]}</label>
          <textarea
            id="comment"
            value={comment}
            onChange={(e) => editComment(e.target.value)}
            placeholder="What went well, what needs work, and what you'd like to see next month."
          />
          {hasPlaceholders && <div className="small" style={{ color: "var(--warn)", marginTop: 6 }}>Replace the bracketed parts with real details before submitting.</div>}
        </div>

        <div className="actions">
          <button onClick={runCheck} disabled={!allScored || comment.trim().length < 10 || checking}>
            {checking ? "Checking..." : check ? "Check again" : "Check feedback"}
          </button>
          <button className="primary" onClick={submit} disabled={!canSubmit}>
            {saving ? "Saving..." : existing ? "Update review" : "Submit review"}
          </button>
        </div>

        {notice && <div className={`notice ${notice.type}`}>{notice.text}</div>}

        {check && (
          <div className="check" style={{ opacity: check.stale ? 0.6 : 1 }}>
            <div className="check-head">
              <span>{check.issues.length ? `${check.issues.length} thing${check.issues.length > 1 ? "s" : ""} to look at` : "Looks good"}</span>
              {check.stale && <span className="muted small">Edited since check</span>}
            </div>
            {check.issues.length > 0 ? (
              <ul>
                {check.issues.map((it, i) => (
                  <li key={i}>
                    <span className={`kind ${it.kind}`}>{KIND_LABEL[it.kind] || it.kind}</span>
                    <span>{it.message}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="all-clear">Scores and comment are consistent, specific and include a next step.</div>
            )}
            {check.rewrite && check.rewrite !== comment && (
              <div className="rewrite">
                <div className="small muted">Suggested wording</div>
                <p>{highlightPlaceholders(check.rewrite)}</p>
                <button onClick={() => editComment(check.rewrite)}>Use this wording</button>
              </div>
            )}
          </div>
        )}

        <div className="history">
          <h3>Previous reviews</h3>
          {loading && <div className="small muted">Loading...</div>}
          {!loading && history.filter((r) => r.month !== month).length === 0 && <div className="small muted">No earlier reviews.</div>}
          {history
            .filter((r) => r.month !== month)
            .slice(0, 4)
            .map((r) => (
              <div className="row" key={r.id}>
                <strong>{monthLabel(r.month)}</strong>
                <span className="muted">
                  {r.output_quality} · {r.attendance} · {r.teamwork} (avg {average(r)})
                </span>
                <span>{r.comment}</span>
              </div>
            ))}
        </div>
      </section>
    </main>
  );
}
