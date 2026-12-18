"use client";

import { useEffect, useState } from "react";
import { DIMENSIONS, SCALE, average, monthLabel } from "@/lib/format";

function Sparkline({ values }) {
  if (values.length < 2) return null;
  const w = 110;
  const h = 30;
  const step = w / (values.length - 1);
  const y = (v) => h - ((v - 1) / 4) * (h - 6) - 3;
  const points = values.map((v, i) => `${i * step},${y(v)}`).join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <polyline points={points} fill="none" stroke="var(--brand)" strokeWidth="2" strokeLinejoin="round" />
      <circle cx={(values.length - 1) * step} cy={y(values.at(-1))} r="3" fill="var(--brand)" />
    </svg>
  );
}

function Delta({ now, before }) {
  if (before == null) return null;
  const d = now - before;
  if (d === 0) return <span className="d muted">=</span>;
  return <span className={`d ${d > 0 ? "up" : "down"}`}>{d > 0 ? `+${d}` : d}</span>;
}

function GrowthSummary() {
  const [state, setState] = useState({ loading: true });

  async function load(refresh = false) {
    setState((s) => ({ ...s, loading: true, error: null }));
    const res = await fetch(`/api/insights/growth-summary${refresh ? "?refresh=1" : ""}`);
    const data = await res.json();
    if (!res.ok) return setState({ loading: false, error: data.error });
    setState({ loading: false, ...data });
  }

  useEffect(() => {
    load();
  }, []);

  const s = state.summary;

  return (
    <aside className="panel summary">
      <h2>Your growth summary</h2>
      <div className="small muted">Patterns across all your reviews, not just the latest one.</div>

      {state.loading && <p className="muted small">Reading your reviews...</p>}
      {state.error && <p className="error">{state.error}</p>}
      {!state.loading && !s && state.reason && <p className="muted small">{state.reason}</p>}

      {!state.loading && s && (
        <>
          <p className="headline">{s.headline}</p>

          {s.strengths.length > 0 && (
            <>
              <h4>Strengths</h4>
              <ul>{s.strengths.map((x, i) => <li key={i}>{x}</li>)}</ul>
            </>
          )}

          {s.recurring_feedback.length > 0 && (
            <>
              <h4>What your manager keeps mentioning</h4>
              <ul>{s.recurring_feedback.map((x, i) => <li key={i}>{x}</li>)}</ul>
            </>
          )}

          {s.focus_areas.length > 0 && (
            <>
              <h4>Focus for next month</h4>
              {s.focus_areas.map((f, i) => (
                <div className="focus" key={i}>
                  <strong>{f.area}</strong>
                  <div className="muted">{f.why}</div>
                  <div className="action">{f.action}</div>
                </div>
              ))}
            </>
          )}

          <div className="actions" style={{ justifyContent: "space-between", alignItems: "center" }}>
            <span className="small muted">
              {state.generated_at && `Updated ${new Date(state.generated_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`}
            </span>
            <button className="ghost" onClick={() => load(true)}>Refresh</button>
          </div>
        </>
      )}
    </aside>
  );
}

export default function EmployeeDashboard({ user }) {
  const [reviews, setReviews] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/reviews")
      .then((r) => r.json())
      .then((d) => (d.error ? setError(d.error) : setReviews(d.reviews)));
  }, []);

  if (error) return <main className="page"><div className="panel error">{error}</div></main>;
  if (!reviews) return <main className="page"><div className="panel muted">Loading your reviews...</div></main>;

  const latest = reviews[0];
  const prev = reviews[1];
  const oldestFirst = [...reviews].reverse();

  return (
    <main className="page">
      <div className="emp-head">
        <div>
          <div className="muted small">Hi {user.name.split(" ")[0]}</div>
          <h1>Your check-ins</h1>
        </div>
        {latest && (
          <div className="muted small">
            Latest review: {monthLabel(latest.month)} · overall {average(latest)}/5
          </div>
        )}
      </div>

      {reviews.length === 0 ? (
        <div className="panel empty">No reviews yet. Your first monthly check-in will show up here.</div>
      ) : (
        <>
          <div className="stats">
            {DIMENSIONS.map((d) => (
              <div className="panel stat" key={d.key}>
                <div className="label">{d.label}</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <span className="value">{latest[d.key]}</span>
                    <span className="muted">/5</span>
                    {prev && <span className="delta"><Delta now={latest[d.key]} before={prev[d.key]} /></span>}
                  </div>
                  <Sparkline values={oldestFirst.map((r) => r[d.key])} />
                </div>
                <div className="small muted">{SCALE[latest[d.key]]}</div>
              </div>
            ))}
          </div>

          <div className="emp-grid">
            <section className="timeline">
              {reviews.map((r, i) => {
                const before = reviews[i + 1];
                return (
                  <article className="panel entry" key={r.id}>
                    <div className="top">
                      <h3>{monthLabel(r.month)}</h3>
                      <span className="small muted">Overall {average(r)}/5</span>
                    </div>
                    <div className="chips">
                      {DIMENSIONS.map((d) => (
                        <span className="chip" key={d.key}>
                          {d.label}
                          <b>{r[d.key]}</b>
                          <Delta now={r[d.key]} before={before?.[d.key]} />
                        </span>
                      ))}
                    </div>
                    <blockquote>{r.comment}</blockquote>
                  </article>
                );
              })}
            </section>

            <GrowthSummary />
          </div>
        </>
      )}
    </main>
  );
}
