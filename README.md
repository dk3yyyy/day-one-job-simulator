# Day One — the job simulator for AI-native freshers

Pick any role at any company, work one compressed day inside a simulated desktop — manager chat,
inbox, task board, the tools of the job and a business dashboard — then see what your
decisions did to the business. Every decision also lands on a timeline a recruiter can scan in a
minute.

This is a **working local MVP**: no accounts, no paid services, no API key required.

![The Day One landing page](docs/landing.png)

The simulated desktop at 09:00:

![The simulated desktop](docs/desktop.png)

## Quick start

```bash
npm install
npm run dev          # seeds SQLite (data/app.db) then starts Next.js
# open http://localhost:3000
```

The whole loop runs on seed data with no `.env` file:

1. Pick a seeded job (or invent a role + company).
2. Work the day: advance the clock, read chat/inbox, open old threads for context, answer the
   choices that arrive, do the tasks in the workspace, watch the dashboard move.
3. Hit **End day** (or run to 17:00) → results: business impact, decision timeline, recruiter
   summary (copy / print).

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Seeds bundled scenarios, starts the dev server |
| `npm run build` / `npm start` | Production build / serve (also seeds before build) |
| `npm run seed` | Idempotent seed of the three bundled scenarios |
| `npm test` | Vitest: engine, scenario integrity, template, provider |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |

Reset everything by deleting `data/app.db` (it is recreated and seeded on the next `dev`/`seed`).

## How it works

- **Scenario** (`src/lib/types.ts` → `ScenarioDef`): static content for one job — company, people,
  metrics, tools (sheets / code / CRM), threads, scheduled messages, decisions, tasks, clues.
- **Engine** (`src/lib/engine`): pure functions over `SessionState` — `createSession`,
  `applyAction`, `buildView`, `computeResults`. Clock, delivery, scoring, misses, clue unlocking,
  results and the recruiter summary all live here and are unit-tested.
- **Persistence**: SQLite + Drizzle (`scenarios`, `sessions` tables). A session stores only what the
  player did; the static content stays in the scenario payload.
- **API**: `src/app/api/**` — thin routes that load, validate through the engine, save, and return
  the view (+ results once finished).
- **UI**: `src/app/page.tsx` (landing), `src/app/play/[id]` (desktop), `src/app/results/[id]`
  (results + recruiter view), components in `src/components/**`.

### The three bundled scenarios

| Id | Role | Company (fictional) | Tests |
| --- | --- | --- | --- |
| `bean-bloom-support` | Support & Operations Associate | Bean & Bloom (coffee subscription) | triage, refund policy, ops context |
| `ledgerly-engineering` | Junior Software Engineer | Ledgerly (invoicing SaaS) | investigating before shipping |
| `harbour-pine-analytics` | Growth Analyst | Harbour & Pine (travel) | reading data before spending |

Plus a **make-your-own** builder: any role + company becomes a deterministic templated day
(role-family detection: support / engineering / analytics / general). It is deterministic so the
same inputs always give the same scenario.

## Keys and what is mocked

Only one outside service exists in v1: **scenario generation** for the make-your-own flow.

- **Default (no keys):** `MockScenarioGenerator` builds a templated scenario offline. The UI shows
  `Offline mock · templated scenario` so you always know.
- **With a key:** set in `.env` (or the environment) —
  `AI_API_KEY` (or `OPENAI_API_KEY`), optionally `AI_BASE_URL` (default
  `https://api.openai.com/v1`) and `AI_MODEL` (default `gpt-4o-mini`). The app then asks an
  OpenAI-compatible chat-completions endpoint for a scenario JSON, validates it with
  `validateScenario` and falls back to the mock (with the reason surfaced) on any error. No SDK is
  used — just `fetch`.

Everything else is local and deterministic: no email, SMS, payments, maps, voice, analytics or
external calls. Seeded companies and people are invented; when you type a real company name into
the builder the result is labelled an unofficial simulation and is not based on its real internal
information.

## Tests

```bash
npm test
```

Coverage focuses on the important logic: engine determinism and state transitions (clock, choices,
clues, tasks, misses, end-of-day fallbacks), scenario referential integrity for the three seeds
and the generated template, and the provider fallback boundary.

## Known limits (deliberate for the MVP)

- No auth, accounts, cohorts or recruiter dashboard — results are a shareable local URL (`/results/<sessionId>`).
- Decisions are multiple choice (no free-text chat) so outcomes stay deterministic.
- The desktop metaphor is built for laptops. On a phone the dock becomes a horizontal bar and panels stack, but wide sheets still scroll sideways.
- Signals describe the simulated day only; they are not a prediction of job performance.
