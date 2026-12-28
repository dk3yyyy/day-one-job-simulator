import { describe, expect, it } from "vitest";
import type { ScenarioDef, SessionState } from "@/lib/types";
import { applyAction, buildView, computeResults } from "../index";
import { expectOk, makeScenario, startSession } from "./fixture";

function advance(state: SessionState, scenario: ScenarioDef): SessionState {
  return expectOk(applyAction(state, scenario, { type: "advance" }));
}

function playStrongDay(scenario: ScenarioDef): SessionState {
  let state = startSession(scenario);
  state = expectOk(applyAction(state, scenario, { type: "read", messageId: "m-history" }));
  state = expectOk(applyAction(state, scenario, { type: "complete-task", taskId: "t-manual" }));
  state = expectOk(
    applyAction(state, scenario, {
      type: "complete-task",
      taskId: "t-code",
      input: {
        type: "code-check",
        fileId: "file-1",
        content: "export function handle() {\n  return 42;\n}\n",
      },
    }),
  );
  state = expectOk(
    applyAction(state, scenario, {
      type: "complete-task",
      taskId: "t-crm",
      input: { type: "crm-field", collectionId: "crm-1", recordId: "rec-1", field: "status", value: "Resolved" },
    }),
  );
  state = advance(state, scenario);
  state = expectOk(
    applyAction(state, scenario, { type: "answer", choiceId: "c-refund", optionId: "o-hold" }),
  );
  state = advance(state, scenario);
  state = expectOk(
    applyAction(state, scenario, { type: "answer", choiceId: "c-price", optionId: "o-raise" }),
  );
  state = expectOk(applyAction(state, scenario, { type: "end-day" }));
  return state;
}

describe("computeResults", () => {
  it("reports baseline metrics before anything happens, with zeroed stats", () => {
    const scenario = makeScenario();
    const state = startSession(scenario);
    const results = computeResults(state, scenario);

    expect(results.sessionId).toBe("sess-test");
    expect(results.scenarioId).toBe("fixture-co");
    expect(results.title).toBe(scenario.title);
    expect(results.role).toBe("Support Associate");
    expect(results.company).toBe("Fixture Co");
    expect(results.isReal).toBe(false);
    expect(results.finished).toBe(false);
    expect(results.finishedAt).toBeUndefined();

    expect(results.metrics.map((metric) => [metric.id, metric.delta, metric.good])).toEqual([
      ["revenue", 0, null],
      ["csat", 0, null],
      ["cost", 0, null],
    ]);

    expect(results.stats).toEqual({
      decisionsTotal: 2,
      decisionsAnswered: 0,
      cluesFound: 0,
      cluesTotal: 2,
      tasksTotal: 4,
      tasksDone: 0,
      tasksMissed: 0,
      signals: { strong: 0, sound: 0, weak: 0, risky: 0 },
    });
    expect(results.decisions).toEqual([]);
    expect(results.timeline).toEqual([]);
    expect(results.profileLabel).toBe("Quiet day");
    expect(results.headline).toBe("Nothing moved: the day ended where it started.");
    expect(results.summary).toEqual(["Clues: 0 of 2 found. Tasks: 0 done, 0 missed of 4."]);
    expect(results.recruiterSummary.split("\n")).toHaveLength(2);
    expect(results.recruiterSummary).toContain("Support Associate at Fixture Co");
  });

  it("grades a strong, evidence-led day and builds a deterministic recruiter summary", () => {
    const scenario = makeScenario();
    const state = playStrongDay(scenario);
    const results = computeResults(state, scenario);

    expect(results.finished).toBe(true);
    expect(results.finishedAt).toBe(state.finishedAt);
    expect(Number.isNaN(Date.parse(results.finishedAt ?? ""))).toBe(false);

    expect(results.metrics).toEqual([
      expect.objectContaining({
        id: "revenue",
        baseline: 1000,
        final: 1060,
        delta: 60,
        good: true,
        higherIsBetter: true,
        format: "currency",
        unit: "£",
      }),
      expect.objectContaining({
        id: "csat",
        baseline: 80,
        final: 89,
        delta: 9,
        good: true,
        higherIsBetter: true,
      }),
      expect.objectContaining({
        id: "cost",
        baseline: 500,
        final: 510,
        delta: 10,
        good: false,
        higherIsBetter: false,
      }),
    ]);

    expect(results.stats).toEqual({
      decisionsTotal: 2,
      decisionsAnswered: 2,
      cluesFound: 1,
      cluesTotal: 2,
      tasksTotal: 4,
      tasksDone: 3,
      tasksMissed: 1,
      signals: { strong: 1, sound: 1, weak: 0, risky: 0 },
    });
    expect(results.decisions).toHaveLength(2);
    expect(results.profileLabel).toBe("Evidence-first");
    expect(results.headline).toBe("The numbers moved your way, and the calls held up.");
    expect(results.timeline).toHaveLength(7);

    expect(results.summary).toHaveLength(3);
    expect(results.summary[0]).toBe(
      "09:05 — Handle Acme's refund — Hold the refund and check the contract [strong]: Reading the contract saved a refund.",
    );
    expect(results.summary[1]).toBe(
      "09:15 — Decide on pricing — Raise prices 5% [sound]: The increase holds.",
    );
    expect(results.summary[2]).toBe("Clues: 1 of 2 found. Tasks: 3 done, 1 missed of 4.");

    const recruiterLines = results.recruiterSummary.split("\n");
    expect(recruiterLines).toHaveLength(9);
    expect(recruiterLines[0]).toBe("Support Associate at Fixture Co");
    expect(recruiterLines[1]).toContain("Decisions answered 2/2");
    expect(recruiterLines[1]).toContain("Clues 1/2");
    expect(recruiterLines[1]).toContain("Tasks 3 done, 1 missed of 4");
    expect(recruiterLines[1]).toContain("strong 1, sound 1, weak 0, risky 0");
    expect(recruiterLines).toContain("09:00 — Old thread: contract terms — Clue found");
    expect(recruiterLines).toContain(
      "09:05 — Handle Acme's refund — Checked the contract [strong]",
    );
    expect(recruiterLines).toContain("09:15 — Decide on pricing — Raise prices 5% [sound]");
    expect(recruiterLines).toContain("09:25 — Fix the refund cell — Refund sheet left wrong");
  });

  it("counts fallback signals, unanswered decisions and missed tasks", () => {
    const scenario = makeScenario();
    const state = expectOk(applyAction(startSession(scenario), scenario, { type: "end-day" }));
    const results = computeResults(state, scenario);

    expect(results.finished).toBe(true);
    expect(results.stats).toEqual({
      decisionsTotal: 2,
      decisionsAnswered: 0,
      cluesFound: 0,
      cluesTotal: 2,
      tasksTotal: 4,
      tasksDone: 0,
      tasksMissed: 4,
      signals: { strong: 0, sound: 0, weak: 2, risky: 0 },
    });
    expect(results.profileLabel).toBe("Hesitant");
    expect(results.headline).toBe("A hard day: the numbers slipped and the calls did not land.");
    expect(results.metrics.map((metric) => metric.good)).toEqual([false, false, false]);
    expect(results.decisions.map((decision) => [decision.optionId, decision.signal])).toEqual([
      [null, "weak"],
      [null, "weak"],
    ]);
    expect(results.summary).toHaveLength(3);
    expect(results.summary[0]).toContain("No answer given: Acme was left waiting.");
    expect(results.summary[1]).toContain("No answer given: No pricing call was made.");
  });

  it("treats a falling lower-is-better metric as good", () => {
    const scenario = makeScenario();
    let state = startSession(scenario);
    state = advance(state, scenario);
    state = expectOk(
      applyAction(state, scenario, {
        type: "complete-task",
        taskId: "t-sheet",
        input: { type: "spreadsheet-cell", sheetId: "sheet-1", cell: "B1", value: "12.5" },
      }),
    );
    const results = computeResults(state, scenario);
    const cost = results.metrics.find((metric) => metric.id === "cost");
    const revenue = results.metrics.find((metric) => metric.id === "revenue");

    expect(cost).toMatchObject({ delta: -3, higherIsBetter: false, good: true });
    expect(revenue).toMatchObject({ delta: 0, good: null });
  });

  it("is deterministic across calls and contains no NaN", () => {
    const scenario = makeScenario();
    const state = playStrongDay(scenario);

    const first = computeResults(state, scenario);
    const second = computeResults(state, scenario);
    expect(second).toEqual(first);
    expect(JSON.stringify(second)).toBe(JSON.stringify(first));

    expect(first.summary.every((line) => typeof line === "string" && !line.includes("NaN"))).toBe(true);
    expect(first.recruiterSummary).not.toContain("NaN");
    expect(first.recruiterSummary).not.toContain("undefined");
    expect(first.headline).not.toContain("NaN");
    expect(first.profileLabel).not.toContain("NaN");
    expect(first.metrics.every((metric) => Number.isFinite(metric.final))).toBe(true);
  });
});

describe("JSON round-trips", () => {
  it("state, view and results survive JSON serialisation unchanged", () => {
    const scenario = makeScenario();
    const state = playStrongDay(scenario);
    const view = buildView(state, scenario);
    const results = computeResults(state, scenario);

    const roundTrip = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

    expect(roundTrip(state)).toEqual(state);
    expect(roundTrip(view)).toEqual(view);
    expect(roundTrip(results)).toEqual(results);

    expect(roundTrip(state)).not.toBe(state);
    expect(roundTrip(view).tools).toEqual(view.tools);
    expect(roundTrip(results).summary).toEqual(results.summary);
  });
});
