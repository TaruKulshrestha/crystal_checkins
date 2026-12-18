# Why I used AI the way I did

The weakest part of most review processes is not the score, it is the comment. Managers reviewing 20 people at month end tend to write "good job, keep it up", give a 2 with no reason, or praise teamwork in the comment while scoring teamwork low. The employee then gets feedback they can't act on, and a low score with no explanation feels unfair. That is a quality problem in the input, and it is a problem a language model is genuinely good at: reading a short text against some structured data and spotting what's missing or contradictory.

So the main feature checks the review **before** it is saved instead of decorating it afterwards. It compares the comment with the scores and with last month's review, points out specific problems, and offers a rewrite. I was careful that the rewrite cannot make things up: where a real example is needed it leaves a placeholder, and the form won't submit until the manager fills it in. The manager stays the author; the tool just makes it hard to send lazy or inconsistent feedback.

The second feature is for employees. After five or six months, the useful signal is not in any single review, it is in the pattern: the thing the manager has mentioned three times, the score that has slipped quietly. The growth summary reads the whole history and turns it into two or three focus areas with a concrete action each, citing the months it took them from. It is cached and only rebuilt when a review changes.

I deliberately did not use AI to generate scores or write reviews from scratch. A score should be a human judgement, and an auto-written review would make feedback feel less personal, not more.

# What I would improve with more time

- **Team-level view for the manager:** flag score drift across the team (e.g. one manager consistently scoring everyone 4) and themes that show up for several people, which usually point to a process problem rather than a person problem.
- **Measure whether it helps:** log which issues were flagged and whether the manager edited the comment afterwards, to see which checks are useful and tune the prompt from real data.
- **Real authentication** with Supabase Auth and RLS policies per user, instead of hardcoded accounts.
- **Self-assessment:** let employees add a short note before the review, and include it in the feedback check so the manager sees where their view differs.
- **Edit history** for reviews, plus a notification to the employee when a new review is published.
- **Model fallback:** retry on a second free provider (e.g. Gemini) if Groq is rate-limited.
