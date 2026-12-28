import { describe, expect, it } from "vitest";
import { seedScenarios } from "@/lib/scenarios";
import { applyAction, buildView, computeResults, createSession } from "@/lib/engine";
import type { ScenarioDef, SessionState } from "@/lib/types";

const RANK: Record<string, number> = { strong: 3, sound: 2, weak: 1, risky: 0 };

/** Read everything delivered, answer every pending choice with its best unlocked option, advance to end. */
function playDay(scenario: ScenarioDef): SessionState {
  let state = createSession(scenario, { sessionId: `test-${scenario.id}`, now: new Date("2026-01-05T09:00:00Z") });

  const readAll = (s: SessionState): SessionState => {
    const view = buildView(s, scenario);
    for (const thread of view.threads) {
      for (const m of thread.messages) {
        if (s.readMessageIds.includes(m.id)) continue;
        const res = applyAction(s, scenario, { type: "read", messageId: m.id });
        if (res.ok) s = res.state;
      }
    }
    return s;
  };

  for (let guard = 0; guard < 200 && !state.finished; guard++) {
    state = readAll(state);
    const view = buildView(state, scenario);
    if (view.choices.length > 0) {
      const pending = view.choices[0];
      const source = scenario.messages.find((m) => m.choice?.id === pending.choiceId)?.choice;
      const unlockedIds = new Set(pending.options.map((o) => o.id));
      const unlocked = (source?.options ?? []).filter((o) => unlockedIds.has(o.id));
      expect(unlocked.length).toBeGreaterThan(0);
      const best = [...unlocked].sort((a, b) => (RANK[b.signal] ?? 0) - (RANK[a.signal] ?? 0))[0];
      const res = applyAction(state, scenario, {
        type: "answer",
        choiceId: pending.choiceId,
        optionId: best.id,
      });
      expect(res.ok).toBe(true);
      if (res.ok) state = res.state;
    } else {
      const res = applyAction(state, scenario, { type: "advance" });
      expect(res.ok).toBe(true);
      if (res.ok) state = res.state;
    }
  }
  return state;
}

describe.each(seedScenarios.map((s) => [s.id, s] as const))("seed scenario %s", (id, scenario) => {
  it("plays a full day to the end and produces clean results", () => {
    const state = playDay(scenario);
    expect(state.finished).toBe(true);
    expect(state.clock).toBe(scenario.workdayMinutes);

    const results = computeResults(state, scenario);
    expect(results.finished).toBe(true);
    expect(results.metrics.length).toBe(scenario.metrics.length);
    for (const m of results.metrics) {
      expect(Number.isFinite(m.final)).toBe(true);
      expect(Number.isFinite(m.delta)).toBe(true);
    }
    expect(results.timeline.length).toBeGreaterThan(0);
    expect(results.stats.decisionsAnswered).toBeGreaterThanOrEqual(3);
    expect(results.stats.cluesFound).toBeGreaterThanOrEqual(1);
    expect(results.headline.length).toBeGreaterThan(0);
    expect(results.recruiterSummary).toContain(scenario.company.name);
    expect(JSON.parse(JSON.stringify(results))).toEqual(results);
    expect(id).toBe(scenario.id);
  });

  it("end-day early applies fallbacks and rejects further actions", () => {
    let state = createSession(scenario, { sessionId: `early-${scenario.id}` });
    const res = applyAction(state, scenario, { type: "end-day" });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    state = res.state;
    expect(state.finished).toBe(true);
    // delivered choice-bearing messages must have a decision record of some kind
    const deliveredChoices = scenario.messages.filter((m) => m.choice && m.at <= scenario.workdayMinutes);
    expect(state.decisions.length).toBeGreaterThanOrEqual(
      deliveredChoices.filter((m) => m.at <= 0).length,
    );
    const after = applyAction(state, scenario, { type: "advance" });
    expect(after.ok).toBe(false);
  });
});
