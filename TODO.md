# TODO

## Done

- [x] Next.js 16 scaffold (TS, Tailwind v4, ESLint), SQLite + Drizzle, Vitest, seed script.
- [x] Shared contracts (`src/lib/types.ts`), formatting helpers, UI primitives.
- [x] DB schema (`scenarios`, `sessions`), repository, idempotent `scripts/seed.ts`.
- [x] API: `GET /api/scenarios`, `POST /api/scenarios/generate`, `POST /api/sessions`,
      `GET /api/sessions/[id]`, `POST /api/sessions/[id]/action`, `GET /api/sessions/[id]/results`.
- [x] AI provider boundary: deterministic mock + optional OpenAI-compatible LLM (falls back).
- [x] Engine (`src/lib/engine`): clock, delivery, choices, clues, tasks, tools, view, results.
- [x] Three seed scenarios + deterministic custom template + validator.
- [x] Landing page, play desktop (Chat, Inbox, Tasks, Workspace, Dashboard), results page.
- [x] README, tests, typecheck/lint/build green.

## Next (P2)

- [ ] Recruiter view as its own read-only route with no player chrome + share link.
- [ ] Cohort comparison: median metrics / signal mix across runs of a scenario.
- [ ] Real LLM manager replies in chat (provider interface already exists).
- [ ] More scenarios (sales, finance, design) and scenario authoring docs.
- [ ] Auth + multi-tenant orgs if it ever leaves localhost.

## Skipped / deliberate cuts

- No free-text chat: decisions are multiple choice so scoring stays deterministic and testable.
- Custom companies are marked unofficial simulations; no live web research on them in v1.
- No mobile-first layout for the desktop (targets laptops; stacks acceptably on narrow screens).
- No analytics, accounts, payments, voice, maps or messaging — none are needed for the loop.
- `TaskState.attempts` / `TaskView.lastError` are unused by the engine (failed tool checks return an
  error without mutating state); kept in the types for a future attempt history.
