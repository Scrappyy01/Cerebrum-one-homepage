# Project Assistant: OpenAI setup and launch checklist

The "Ask a question" section and the floating assistant both post to one server route, [app/api/assistant/route.ts](../../app/api/assistant/route.ts).

That route does the following:

- It finds the most relevant approved entries in [app/content/knowledge/entries.json](../../app/content/knowledge/entries.json), using app-side retrieval (no hosted File Search).
- It sends those excerpts, numbered, to the OpenAI Responses API.
- It maps the numbers the answer cites back to approved links.
- When nothing approved matches, the route answers itself without calling OpenAI.

## 1. OpenAI (Fortis-controlled API organisation)

- [ ] Create the project **"Fortis Cerebrum One – Project Assistant"**.
- [ ] Enable API billing.
- [ ] Create a **project service account** for Preview and a separate one for Production.
- [ ] Restrict each key to the minimum permissions. The website only calls `POST /v1/responses`.
- [ ] Set usage alerts and a monthly budget on the project.
- [ ] Set project rate limits for the model.
- [ ] **Australian regional processing.** Confirm that Fortis's organisation is eligible for Australian data residency, and confirm the data retention settings.
  - [ ] If eligible, set `OPENAI_BASE_URL=https://au.api.openai.com/v1`.
  - [ ] If not eligible, **tell Anthony before any live resident traffic goes to the global endpoint.**
  - The assistant does not use hosted File Search, which is unavailable for Australian regional processing.
- [ ] Never paste keys into Slack, Git, email or chat. Enter them only in Vercel.

## 2. Vercel environment variables

Add these in **Vercel → Project → Settings → Environment Variables**. Mark keys as **Sensitive**. None of them are `NEXT_PUBLIC_`, so they never reach the browser.

| Variable | Preview | Production | Notes |
|---|---|---|---|
| `OPENAI_API_KEY` | Preview service-account key | Production service-account key | Sensitive. Server-only. |
| `OPENAI_MODEL` | `gpt-6-luna` | `gpt-6-luna` | |
| `OPENAI_BASE_URL` | `https://au.api.openai.com/v1` once eligibility is confirmed | Same | Leave unset to use the global endpoint, only after Anthony agrees. |
| `NEXT_PUBLIC_ASSISTANT_MODE` | `ai` | `ai` at launch | Unset = prepared answers only, no API calls. |
| `ASSISTANT_INCLUDE_PENDING` | `true` | **unset** | Serves pending-approval wording for testing. Ignored in Production. |
| `ASSISTANT_EVAL_TOKEN` | Long random string | **unset** | Lets the launch test script skip the bot check. Ignored in Production. |
| `OPENAI_MAX_OUTPUT_TOKENS` | optional (default 1200) | optional | Output limit per answer. |
| `ASSISTANT_TIMEOUT_MS` | optional (default 30000) | optional | |
| `ASSISTANT_RATE_PER_MINUTE` / `ASSISTANT_RATE_PER_DAY` | optional (defaults 8 / 80) | optional | Per visitor, per server instance. |
| `SESSION_SECRET`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | already required | already required | Cloudflare's Turnstile test keys are fine on Preview. |

Remove `GROQ_API_KEY` from every environment and revoke the Groq key.

**Redeploy Preview after changing variables.** Vercel applies new values only to new deployments.

The route never logs keys, questions or answers. Error logs contain only the error type and status. Requests to OpenAI set `store: false`.

## 3. Limits on the public endpoint

- Bot check (Cloudflare Turnstile) on a session's first question.
- A signed cookie that caps a session at 30 questions.
- Per-visitor limits: 8 a minute and 80 a day by default.
  - These are counted per server instance. For a shared limit, add a Vercel Firewall rate-limit rule on `/api/assistant`.
- Input: 600 characters per question, and the last 8 messages of context.
- Output: `max_output_tokens`.
- A 30-second timeout.
- Readable error messages for every failure.
- Separate from the survey: different route and different cookie. The survey's verification codes are not involved.

## 4. Tests

```bash
npm test                                                  # knowledge, retrieval, buttons, citations, rate limits
node scripts/e2e-assistant-buttons.mjs <url>              # clicks the water button on both interfaces
ASSISTANT_EVAL_TOKEN=... node scripts/eval-assistant.mjs <preview-url> report.md   # launch test set
```

To test locally without a key, run the mock OpenAI server and point the app at it:

```bash
node scripts/mock-openai.mjs 4010
OPENAI_API_KEY=test OPENAI_BASE_URL=http://127.0.0.1:4010/v1 ASSISTANT_INCLUDE_PENDING=true NEXT_PUBLIC_ASSISTANT_MODE=ai npm run dev
```

## 5. Before Production

- [ ] Every automated check passes on Preview with `gpt-6-luna`.
- [ ] Run `scripts/eval-assistant.mjs` against Preview. It covers 53 resident questions, including follow-ups, water use, night-time noise, household electricity bills, truck routes, approvals, project dates and questions with no published answer.
- [ ] A person reviews every row of the report and marks "Unsupported claim?". **Launch requires N on every row** for claims about impacts, approvals and project commitments.
- [ ] Every citation in the report has been checked against its source.
- [ ] The water button gives the water answer on both interfaces (`scripts/e2e-assistant-buttons.mjs`).
- [ ] Pending-approval entries are approved, or the Production behaviour without them has been checked.
- [ ] Regional processing is confirmed, or Anthony has agreed to use the global endpoint.
