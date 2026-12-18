# Crystal Check-ins

A small internal tool for monthly performance check-ins at Crystal Group.

**Live app:** https://crystal-checkins-gules.vercel.app/

Managers score each team member from 1 to 5 on **Output Quality**, **Attendance** and **Teamwork** and add a written comment. Employees see their score history and feedback as a timeline.

## Features

**Manager**
- Team roster with review progress for the selected month
- Score three dimensions (1–5) and write a comment, with last month's scores shown for reference
- **Feedback check** before submitting: flags comments that contradict the scores, large score changes with no explanation, low scores without a reason, vague wording and missing next steps, then suggests better wording
- Edit a submitted review for the same month

**Employee**
- Latest scores with change since last month and a trend line per dimension
- Timeline of every monthly review with the manager's comment
- **Growth summary** built from all past reviews: strengths, recurring feedback and focus areas with a concrete action

## Tech stack

- **Next.js 15** (App Router), plain CSS
- **Supabase** (Postgres) for reviews
- **Groq** API with `openai/gpt-oss-120b` for the feedback check and growth summary
- Deployed on **Vercel**

## Demo accounts

Password for every account: `crystal123`

| Role | Username |
|---|---|
| Manager | `anita` |
| Employee | `rahul`, `priya`, `arjun`, `sneha`, `vikram`, `kavya`, `rohan`, `meera`, `aditya`, `pooja`, `karan`, `neha`, `siddharth`, `ananya`, `manish`, `divya`, `harsh`, `ritu`, `nikhil`, `ishita` |

Seed data covers July to November 2026, so December is open for review. `rahul`, `priya` and `arjun` have the most interesting histories.

## Running locally

1. Create a Supabase project. In the SQL Editor, run `supabase/schema.sql`, then `supabase/seed.sql`.
2. Get a free API key from [console.groq.com](https://console.groq.com).
3. Copy `.env.example` to `.env.local` and fill in the values:

   ```
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=sb_secret_...
   GROQ_API_KEY=gsk_...
   GROQ_MODEL=openai/gpt-oss-120b
   SESSION_SECRET=any-long-random-string
   ```

4. Install and run:

   ```
   npm install
   npm run dev
   ```

5. Open http://localhost:3000

## Deploying

Import the repository into Vercel and add the five variables above under **Settings → Environment Variables**. No other configuration is needed.

## Project structure

```
app/
  page.js, LoginForm.js          sign in
  manager/                       review form and team roster
  employee/                      timeline and growth summary
  api/login, api/logout          hardcoded users, signed cookie session
  api/reviews                    read and save reviews (role checked on the server)
  api/insights/feedback-check    checks a draft review before submission
  api/insights/growth-summary    builds an employee's growth summary (cached)
lib/
  users.js       hardcoded team
  session.js     HMAC-signed session cookie
  supabase.js    server-side Supabase client
  ai.js          prompts and Groq calls
supabase/
  schema.sql, seed.sql
docs/
  TECHNICAL.md   technical overview
  AI_NOTE.md     why AI is used this way, and what's next
```

## Documentation

- [Technical overview](docs/TECHNICAL.md)
- [AI approach and future improvements](docs/AI_NOTE.md)
