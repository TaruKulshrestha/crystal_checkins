import { DIMENSIONS, monthLabel } from "./format";

const GROQ_URL = process.env.GROQ_API_URL || "https://api.groq.com/openai/v1/chat/completions";

async function completeJSON(system, user) {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY is not set");

  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL ||"openai/gpt-oss-120b",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Groq ${res.status}: ${text.slice(0, 200)}`);
  }
  const data = await res.json();
  return JSON.parse(data.choices[0].message.content);
}

function scoresLine(r) {
  return DIMENSIONS.map((d) => `${d.label} ${r[d.key]}/5`).join(", ");
}

/* ---------- Manager side: review the review before it is submitted ---------- */

const FEEDBACK_SYSTEM = `You help a manager write fair, useful monthly performance feedback.
You receive the scores (1-5) the manager picked, their draft comment, and the employee's previous reviews.

Find real problems only. Problem kinds:
- "mismatch": the comment contradicts a score (e.g. praises teamwork but Teamwork is 2, or criticises output but Output Quality is 5).
- "unexplained_change": a score moved by 2 or more points since last month and the comment does not say why.
- "low_score_no_reason": any score of 1 or 2 without a concrete reason in the comment.
- "vague": generic phrases ("good job", "keep it up", "needs improvement") with no specific behaviour or example.
- "no_next_step": nothing tells the employee what to do next month.
- "tone": personal, judgemental or biased wording about the person instead of their work.

Then write an improved version of the comment.
Rules for the rewrite:
- Keep the manager's voice and every fact they stated. Do NOT invent events, numbers or examples.
- Where a specific example is needed but missing, insert a short placeholder in square brackets, e.g. [example of a missed deadline].
- Address the employee directly, 3-6 sentences, plain English, no headings or bullet points.
- Cover each dimension in line with its score, and end with one clear next step.

If the draft is already good, return an empty issues list and a lightly polished rewrite.

Respond with JSON only:
{"issues":[{"kind":"...","dimension":"output_quality|attendance|teamwork|null","message":"one sentence"}],"rewrite":"..."}`;

export async function checkFeedback({ employee, scores, comment, history }) {
  const prev = history[0];
  const changes = prev
    ? DIMENSIONS.map((d) => ({ label: d.label, from: prev[d.key], to: scores[d.key] }))
        .filter((c) => Math.abs(c.to - c.from) >= 2)
        .map((c) => `${c.label} ${c.from} -> ${c.to}`)
    : [];

  const user = [
    `Employee: ${employee.name} (${employee.title})`,
    `Scores this month: ${scoresLine(scores)}`,
    `Large changes since last review: ${changes.length ? changes.join("; ") : "none"}`,
    `Draft comment: """${comment.trim() || "(empty)"}"""`,
    "",
    "Previous reviews (newest first):",
    history.length
      ? history.slice(0, 3).map((r) => `- ${monthLabel(r.month)}: ${scoresLine(r)}. Comment: "${r.comment}"`).join("\n")
      : "- none, this is the first review",
  ].join("\n");

  const out = await completeJSON(FEEDBACK_SYSTEM, user);
  return {
    issues: Array.isArray(out.issues) ? out.issues.slice(0, 6) : [],
    rewrite: typeof out.rewrite === "string" ? out.rewrite.trim() : "",
  };
}

/* ---------- Employee side: turn months of feedback into a growth plan ---------- */

const GROWTH_SYSTEM = `You read an employee's monthly performance reviews (scores 1-5 and manager comments)
and write a short, honest growth summary addressed to the employee.

Rules:
- Use only what is in the reviews. Mention months when you point to evidence.
- Look for patterns across months: feedback the manager keeps repeating, scores that are climbing or slipping.
- Be encouraging but do not hide weak areas.
- Focus areas must come with a concrete action the employee can take this month.

Respond with JSON only:
{"headline":"one sentence on the overall direction",
 "strengths":["max 3, each one sentence with evidence"],
 "recurring_feedback":["max 3 things the manager has said more than once"],
 "focus_areas":[{"area":"short name","why":"one sentence with evidence","action":"one concrete action"}]}`;

export async function growthSummary({ employee, reviews }) {
  const ordered = [...reviews].sort((a, b) => a.month.localeCompare(b.month));
  const user = [
    `Employee: ${employee.name} (${employee.title})`,
    "Reviews (oldest first):",
    ordered.map((r) => `- ${monthLabel(r.month)}: ${scoresLine(r)}. Comment: "${r.comment}"`).join("\n"),
  ].join("\n");

  const out = await completeJSON(GROWTH_SYSTEM, user);
  return {
    headline: out.headline || "",
    strengths: (out.strengths || []).slice(0, 3),
    recurring_feedback: (out.recurring_feedback || []).slice(0, 3),
    focus_areas: (out.focus_areas || []).slice(0, 3),
  };
}
