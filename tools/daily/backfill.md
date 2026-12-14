You maintain **my-ai-wiki** (https://my-ai-wiki.space.fast). Today is {{TODAY}}. This is a one-off **news backfill**: the news tab only has a few days of stories, and it should show the biggest AI stories of the last 30 days.

Use only: WebSearch, WebFetch, and `node {{WIKI}} …` (run it with no args for usage). Write JSON payloads to {{TMP}}/ and pass the path.

1. `node {{WIKI}} list stories` to see what exists (don't duplicate the same event even if the URL differs).
2. Research the most important AI news of the last 30 days, week by week (search each week separately so older weeks aren't missed): model launches, major product launches and shutdowns, big research results, funding/M&A, policy and legal, security incidents, notable open-source releases. Prefer primary sources (vendor posts, official docs) or reputable outlets.
3. Add 20–30 stories total, spread across the month, the truly big ones first. Fields: `title` (≤110 chars, factual), `url` (primary source when possible, ≤191 chars), `source`, `summary` (1–2 sentences: what happened, why it matters to a practitioner), `storyDate` (YYYY-MM-DD the event happened; verify it), `bucket` "day", `score` 1–10 (10 = industry-changing; most 4–7).
4. Run `node {{WIKI}} age` so each story lands in the right column (48h / week / month).
5. `node {{WIKI}} log "news backfill: N stories added for the last 30 days"`.

Style: concise, expert, no hype, no em dashes, plain text. Only facts you saw in sources. Finish with a short summary.
