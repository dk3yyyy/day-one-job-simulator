# Day One — the job simulator for AI-native freshers

## 1. Who it's for, the moment, and how they cope today

**First user: a fresher applying for a first job** (student or recent grad, AI-native, fast at
the task itself). The moment: they have a CV and a portfolio, but nothing that shows how they
behave when work gets messy — competing priorities, a manager waiting, context buried in an old
thread.

**Second user: a recruiter or hiring manager** who wants a signal beyond the CV and a
take-home, and a fun pre-interview exercise to send candidates. They arrive through the results
link.

**How they cope today:** take-homes (slow, answerable with AI, measure the artefact not the
judgement), personality tests (weak signal), and unstructured interviews (charisma). There is
no cheap way to watch a candidate make business decisions under pressure with incomplete
information.

## 2. The smallest flow that proves it

1. **Pick a job.** Landing page shows three seeded scenarios (Support & Ops, Junior Engineer,
   Growth Analyst) plus "make your own" (any role + company → a templated scenario; seeded
   company used for a real one with a public-info notice).
2. **Start the day.** A simulated desktop opens at 09:00: chat with the manager and colleagues,
   an inbox (including old threads), a task board, the role's tool (sheet, code editor, CRM)
   and a live business dashboard.
3. **Work the day.** Messages arrive as the clock moves; decisions need answers (reply, choose,
   ignore); tasks must be done in the tool; some answers are better if you first find a clue
   buried in an older email or the dashboard.
4. **End the day** (clock hits 17:00 or "End day"). Unanswered decisions count against you.
5. **See what happened.** Two views on one results screen: (a) business impact — every metric
   baseline → final with the decision that moved it and why; (b) a decision timeline a recruiter
   can scan in a minute — each choice, the signal (strong / sound / weak / risky), the
   consequence, and which clues were found. Copyable/printable recruiter summary.

The MVP works when this loop runs on seed data from landing to results, with no API key.

## 3. User stories

**P1 — the MVP (build in this order)**

- **P1-1 Pick a job and start.** Given the landing page, when I choose a seeded role and press
  Start, then a session is created and the desktop opens at 09:00 with tasks, inbox history,
  colleagues and baseline metrics.
  *Check:* "Start day" on Bean & Bloom → URL `/play/<id>` shows clock 09:00 and unread inbox.
- **P1-2 Chat and inbox deliver the day.** Given a running session, when I press "Advance",
  then the clock jumps to the next event, new chat/email messages appear, and unread badges
  update. Reading a message marks it read and can reveal a clue.
  *Check:* advance → manager's 09:20 message visible in Chat; opening it clears the badge.
- **P1-3 Answer a decision.** Given a message with a choice, when I pick an option, then the
  clock moves by the option's cost, metrics change, a timeline entry is written, and the choice
  is recorded with its signal and feedback.
  *Check:* answer the pricing email → revenue metric delta matches the option's effects.
- **P1-4 Context unlocks better options.** Given a choice where one option requires a clue,
  when the clue has not been found that option is not offered; once the clue message is opened,
  the option appears.
  *Check:* Guji delivery choice shows the "hold the schedule" option only after opening the
  supplier thread.
- **P1-5 Tasks in the tool.** Given a task with a spreadsheet/code/CRM completion, when I submit
  the correct value the task is done and its reward applies; wrong input returns a hint and does
  not mark it done. Manual tasks complete on click.
  *Check:* fill the churn cell → task done, metric moves; wrong number → hint, still open.
- **P1-6 End the day and see results.** Given the clock reaches 17:00 (or I press End day),
  then the session is frozen, unanswered decisions get their fallback outcome, and the results
  page shows business impact, decision timeline, stats and recruiter summary.
  *Check:* results page shows baseline → final metrics and at least one signal per decision.
- **P1-7 Works with no keys.** Given a fresh clone, when I run `npm install && npm run dev`,
  then the app serves seeded scenarios and the whole loop works with the mock generator; the UI
  labels the generator as offline mock.
  *Check:* no `.env`, loop completes, badge says "Offline mock".

**P2 — only after M0–M3**

- Recruiter view: read-only timeline link with no "player" affordances, print layout, export
  (copy JSON / download).
- Custom scenario generator via a real LLM provider when a key is present.
- Shareable result link + comparison against cohort averages.

## 4. Requirements

- **FR-001** Landing lists seeded scenarios + custom role/company form; starts a session.
- **FR-002** Session state persists in SQLite; reload resumes exactly where you left off.
- **FR-003** Clock advances only via actions (advance, answers, end day); events deliver at
  their scheduled minute; the day ends at the scenario's `workdayMinutes` (default 480).
- **FR-004** Chat (manager + colleagues) and inbox (threads, read/unread) render delivered
  messages; reading is explicit and idempotent.
- **FR-005** Decisions attach to messages; unanswered decisions at end of day take
  `unanswered` effects and are logged as `missed-decision`.
- **FR-006** Options with `requiresClue` are hidden until that clue is found; clues are found
  by reading the carrying message and listed with found/total progress.
- **FR-007** Task board shows arrived tasks with priority and due time; completing a task
  applies its reward; passing its due time marks it missed and applies `onMiss` once.
- **FR-008** Tools render the scenario workspace (sheet with editable cells, code editor with
  submit, CRM table with editable fields); edits persist in the session.
- **FR-009** Dashboard shows all metrics live with delta from baseline, formatted by type.
- **FR-010** The results page computes: metric table (baseline/final/delta/good), decisions,
  timeline (chronological), stats (clues, tasks, signals), headlines, recruiter summary text.
- **FR-011** A custom role + company produces a playable templated scenario deterministically
  (no key); identical inputs give the same scenario.
- **FR-012** The AI/scenario-generation boundary is an interface; the mock is always available;
  a real provider is used only when a key is configured; the UI says which is active.
- **FR-013** Every mutation goes through the engine's `applyAction` (validated); the API never
  trusts client-computed state.
- **FR-014** `npm run dev` seeds the DB if needed; `npm run build`, `npm run typecheck`,
  `npm run lint`, `npm test` all pass.

## 5. Data model

- `scenarios` — id (pk), slug, title, role, company, role_family, origin, payload JSON
  (`ScenarioDef`), created_at. Three seeded rows + one per generated custom scenario.
- `sessions` — id (pk, nanoid), scenario_id (fk), state JSON (`SessionState`), created_at,
  updated_at, completed_at.
- `SessionState` (JSON) holds clock, metrics, readMessageIds, cluesFound, tasks, decisions,
  timeline, toolEdits, flags, seq. Static content stays in the scenario; the state only stores
  what the player did.
- Engine (pure, tested): `createSession`, `applyAction`, `buildView`, `computeResults`.
- Generator interface: `ScenarioGenerator` with `MockScenarioGenerator` (deterministic
  template) and `LlmScenarioGenerator` (OpenAI-compatible chat completions if `AI_API_KEY` or
  `OPENAI_API_KEY` is set; falls back to mock on any error).

## 6. Not in v1

- Accounts, auth, multi-tenant orgs, recruiter dashboards with cohorts.
- Real-time multiplayer, voice, video, file uploads, payments.
- Real company research (seeded real companies are static, labelled simulation; no scraping at
  request time).
- Free-form chat with the manager (replies are options; a real LLM manager is P2).
- Mobile-optimised desktop (it's a desktop metaphor; it degrades but targets ≥1024px).
- Any claim that signals predict job performance — the results screen says signals describe
  this simulated day only.

## 7. Stack and defaults

- Default stack kept: Next.js 16 App Router + TypeScript + Tailwind v4; SQLite via
  better-sqlite3; Drizzle ORM (schema + typed queries); Vitest.
- `tsx` added for the seed script; `lucide-react` for icons. No other runtime dependencies.
- **Changed from default:** none material. No fonts fetched at build time (system font stack)
  so the app builds and runs offline.
- Provider boundary: only AI/scenario generation uses an outside service in v1. No voice,
  payments, maps or messaging are used, so no interfaces are stubbed for them.

## 8. States to handle

- **First run:** DB missing/empty → `predev` seed populates 3 scenarios; landing shows them.
- **Loading:** landing, play and results each have a skeleton/loading state; action buttons
  disable while a request is in flight.
- **Errors:** unknown session → friendly 404 with a link home; invalid action → 400 with the
  engine's message shown inline (not a crash); generation failure → falls back to mock and
  says so.
- **Empty:** no inbox/chat yet (pre-event) shows a calm "nothing yet" line; no results before
  the day ends shows "finish your day to see results"; no clues found shows 0 of N in muted
  style; no tasks yet shows an empty board message.
- **End of day:** unanswered choices are visibly marked "No answer given" on results.

## 9. The one signal it works

A fresher who has never seen the app finishes a seeded day in under 10 minutes, and can say
one sentence afterwards about *what their decisions did to the business* without being told.
Recruiters, shown the timeline, can point at the decision they'd ask about in an interview.
