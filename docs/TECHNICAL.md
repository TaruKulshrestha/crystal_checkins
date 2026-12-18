# Crystal Check-ins: Technical Overview

## What it does

- **Manager** picks a team member and a month, scores Output Quality, Attendance and Teamwork from 1 to 5, writes a comment and submits. A roster shows who is still pending for the month. Before submitting, the manager can run a **feedback check** that flags problems in the draft and suggests better wording.
- **Employee** sees their latest scores with month-on-month change and a trend line per dimension, a timeline of every review with the manager's comment, and a **growth summary** that pulls patterns out of all their reviews.

## Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend + API | Next.js 15 (App Router), plain CSS | One deployable unit; API routes keep secrets on the server |
| Database | Supabase Postgres | Required; simple relational data |
| AI | Groq, `"gpt-oss-120b"` | Free tier, fast responses (~1 s), supports JSON output mode |
| Hosting | Vercel | Zero-config for Next.js |

## Architecture

```
Browser ──> Next.js API routes ──> Supabase (service role key)
                   │
                   └──────────────> Groq API
```

The browser never talks to Supabase or Groq directly. Every API route reads the session cookie, checks the role, and only then queries the database. This means the Supabase service key and the Groq key never ship to the client, and an employee cannot read another employee's reviews by calling the API by hand.

**Login.** Users are hardcoded in `lib/users.js` (1 manager, 20 employees). On sign-in the server sets an httpOnly cookie containing the user id and an expiry, signed with HMAC-SHA256. Pages are server components that redirect based on role.

## Data model

`reviews` holds one row per employee per month:

| Column | Type | Notes |
|---|---|---|
| id | uuid | primary key |
| employee_id, employee_name | text | |
| manager_id | text | who wrote it |
| month | date | always the 1st of the month |
| output_quality, attendance, teamwork | smallint | `check between 1 and 5` |
| comment | text | |
| created_at, updated_at | timestamptz | |

A unique constraint on `(employee_id, month)` enforces one review per month; submitting again for the same month updates the row (upsert), so managers can correct a review. RLS is enabled with no policies, so the public anon key has no access at all.

`growth_summaries` caches one generated summary per employee along with a version string (review count + latest `updated_at`). The summary is only regenerated when a review is added or edited, which keeps us well inside the free-tier rate limits.

## AI features

**1. Feedback check (manager).** Sends the chosen scores, the draft comment, and the employee's last three reviews. The model returns structured JSON: a list of issues and a rewritten comment. Issue types: comment contradicts a score, a score moved by 2+ points with no explanation, low score with no reason, vague wording, no next step, and personal or biased tone. The "big change" deltas are calculated in code and handed to the model, so it does not have to do arithmetic.

The rewrite is not allowed to invent facts. Where it needs a specific example the manager did not give, it inserts a bracketed placeholder such as `[example of a missed deadline]`. The UI highlights placeholders and blocks submission until they are filled in, so made-up details can never reach an employee.

**2. Growth summary (employee).** Sends the employee's full review history and asks for a headline, strengths, feedback the manager has repeated across months, and up to three focus areas each with a concrete action. The prompt requires month references as evidence.

Both calls use `temperature 0.2` and JSON mode, and the server validates and trims the response shape before returning it. If the AI call fails, the manager can still submit and the employee still sees their timeline; AI is an aid, not a dependency.

## Known limitations

- Hardcoded users and one shared password: fine for a prototype, not for production.
- No audit history of edits to a review (only `updated_at`).
- The feedback check is advisory; nothing forces the manager to run it.
