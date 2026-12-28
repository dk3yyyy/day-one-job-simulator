import { describe, expect, it } from "vitest";
import type { ScenarioDef, SessionAction, SessionState } from "@/lib/types";
import { applyAction, createSession } from "../index";
import { FIXED_NOW_ISO, expectOk, makeScenario, startSession } from "./fixture";

function setup() {
  const scenario = makeScenario();
  const state = startSession(scenario);
  return { scenario, state };
}

function advance(state: SessionState, scenario: ScenarioDef): SessionState {
  return expectOk(applyAction(state, scenario, { type: "advance" }));
}

describe("createSession", () => {
  it("initialises a fresh session at 09:00 with baselines and locked/arrived tasks", () => {
    const { scenario, state } = setup();

    expect(state.sessionId).toBe("sess-test");
    expect(state.scenarioId).toBe("fixture-co");
    expect(state.clock).toBe(0);
    expect(state.finished).toBe(false);
    expect(state.finishedAt).toBeUndefined();
    expect(state.startedAt).toBe(FIXED_NOW_ISO);
    expect(state.seq).toBe(0);
    expect(state.flags).toEqual({});
    expect(state.decisions).toEqual([]);
    expect(state.timeline).toEqual([]);
    expect(state.readMessageIds).toEqual([]);
    expect(state.cluesFound).toEqual([]);
    expect(state.answeredChoiceIds).toEqual([]);
    expect(state.toolEdits).toEqual({ sheets: {}, files: {}, crm: {} });
    expect(state.metrics).toEqual({ revenue: 1000, csat: 80, cost: 500 });

    expect(state.tasks["t-manual"].status).toBe("todo");
    expect(state.tasks["t-code"].status).toBe("todo");
    expect(state.tasks["t-crm"].status).toBe("todo");
    expect(state.tasks["t-sheet"].status).toBe("locked");
    for (const task of scenario.tasks) {
      expect(state.tasks[task.id].attempts).toBe(0);
      expect(state.tasks[task.id].doneAt).toBeUndefined();
    }
  });

  it("generates a session id and ISO startedAt when no options are supplied", () => {
    const scenario = makeScenario();
    const state = createSession(scenario);
    expect(state.sessionId).toContain(scenario.id);
    expect(Number.isNaN(Date.parse(state.startedAt))).toBe(false);
    expect(state.clock).toBe(0);
  });
});

describe("read and clues", () => {
  it("marks a message read, records a clue once, and does not move the clock", () => {
    const { scenario, state } = setup();

    const first = expectOk(applyAction(state, scenario, { type: "read", messageId: "m-history" }));
    expect(first.clock).toBe(0);
    expect(first.readMessageIds).toEqual(["m-history"]);
    expect(first.cluesFound).toEqual(["clue-old"]);
    expect(first.timeline).toHaveLength(1);
    expect(first.timeline[0]).toMatchObject({
      id: "t1",
      at: 0,
      kind: "clue",
      title: "Old thread: contract terms",
    });
    expect(first.seq).toBe(1);

    const second = expectOk(applyAction(first, scenario, { type: "read", messageId: "m-history" }));
    expect(second).toEqual(first);
    expect(second.cluesFound).toEqual(["clue-old"]);
    expect(second.timeline).toHaveLength(1);
    expect(second.seq).toBe(1);
  });

  it("rejects unknown or not-yet-delivered messages and does not change state", () => {
    const { scenario, state } = setup();
    const before = structuredClone(state);

    expect(applyAction(state, scenario, { type: "read", messageId: "nope" })).toEqual({
      ok: false,
      error: "That message does not exist.",
    });
    expect(applyAction(state, scenario, { type: "read", messageId: "m-choice-5" })).toEqual({
      ok: false,
      error: "That message has not arrived yet.",
    });
    expect(state).toEqual(before);

    const atFive = advance(state, scenario);
    expect(expectOk(applyAction(atFive, scenario, { type: "read", messageId: "m-choice-5" })).readMessageIds).toContain(
      "m-choice-5",
    );
    expect(applyAction(atFive, scenario, { type: "read", messageId: "m-late" }).ok).toBe(false);
  });
});

describe("answer", () => {
  it("requires a clue for a locked option and explains what is missing", () => {
    const { scenario, state } = setup();
    const atFive = advance(state, scenario);
    const before = structuredClone(atFive);

    const blocked = applyAction(atFive, scenario, {
      type: "answer",
      choiceId: "c-refund",
      optionId: "o-hold",
    });
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) {
      expect(blocked.error).toContain("Missing context");
      expect(blocked.error).toContain("Old thread: contract terms");
    }
    expect(atFive).toEqual(before);
  });

  it("applies effects, records the decision and timeline, spends the cost and unlocks choices", () => {
    const { scenario, state } = setup();
    const read = expectOk(applyAction(state, scenario, { type: "read", messageId: "m-history" }));
    const atFive = advance(read, scenario);

    const answered = expectOk(
      applyAction(atFive, scenario, { type: "answer", choiceId: "c-refund", optionId: "o-hold" }),
    );

    expect(answered.clock).toBe(10);
    expect(answered.finished).toBe(false);
    expect(answered.metrics).toEqual({ revenue: 1000, csat: 85, cost: 500 });
    expect(answered.answeredChoiceIds).toEqual(["c-refund"]);
    expect(answered.decisions).toHaveLength(1);
    expect(answered.decisions[0]).toEqual({
      choiceId: "c-refund",
      prompt: "Handle Acme's refund",
      optionId: "o-hold",
      optionText: "Hold the refund and check the contract",
      at: 5,
      signal: "strong",
      feedback: "Reading the contract saved a refund.",
      effects: [
        { metricId: "revenue", delta: 0 },
        { metricId: "csat", delta: 5 },
      ],
      flags: {},
      clueIdsUsed: ["clue-old"],
    });

    const decisionEntry = answered.timeline.find((entry) => entry.kind === "decision");
    expect(decisionEntry).toMatchObject({
      at: 5,
      title: "Handle Acme's refund",
      action: "Checked the contract",
      signal: "strong",
      consequence: "Reading the contract saved a refund.",
    });
    expect(answered.timeline.map((entry) => entry.kind)).toEqual(["clue", "decision"]);

    const again = applyAction(answered, scenario, {
      type: "answer",
      choiceId: "c-refund",
      optionId: "o-hold",
    });
    expect(again).toEqual({ ok: false, error: "That decision has already been answered." });
  });

  it("uses the option's default timeline label and copies flags and clue usage", () => {
    const { scenario, state } = setup();
    const atFive = advance(state, scenario);

    const answered = expectOk(
      applyAction(atFive, scenario, { type: "answer", choiceId: "c-refund", optionId: "o-full" }),
    );

    expect(answered.clock).toBe(15);
    expect(answered.metrics.revenue).toBe(900);
    expect(answered.decisions[0].flags).toEqual({ speed: "fast" });
    expect(answered.decisions[0].clueIdsUsed).toEqual([]);
    expect(answered.decisions[0].effects).toEqual([{ metricId: "revenue", delta: -100 }]);
    expect(answered.timeline.find((entry) => entry.kind === "decision")).toMatchObject({
      action: "Refund in full immediately",
      consequence: "Fast, but expensive and against policy.",
      at: 5,
    });
  });

  it("rejects unknown choices, unknown options, and undelivered decisions", () => {
    const { scenario, state } = setup();

    expect(applyAction(state, scenario, { type: "answer", choiceId: "c-refund", optionId: "o-full" })).toEqual({
      ok: false,
      error: "That decision has not arrived yet.",
    });
    expect(applyAction(state, scenario, { type: "answer", choiceId: "nope", optionId: "o-full" }).ok).toBe(false);

    const atFive = advance(state, scenario);
    const before = structuredClone(atFive);
    expect(applyAction(atFive, scenario, { type: "answer", choiceId: "c-refund", optionId: "nope" })).toEqual({
      ok: false,
      error: "That option is not available.",
    });
    expect(atFive).toEqual(before);
  });
});

describe("advance and task deadlines", () => {
  it("lands on each meaningful beat in order and misses a task exactly once", () => {
    const { scenario, state } = setup();

    const clocks: number[] = [];
    let current = state;
    for (let i = 0; i < 6; i += 1) {
      current = advance(current, scenario);
      clocks.push(current.clock);
    }

    expect(clocks).toEqual([5, 15, 25, 40, 50, 60]);
    expect(current.finished).toBe(true);

    expect(current.tasks["t-sheet"].status).toBe("missed");
    expect(current.tasks["t-code"].status).toBe("missed");
    expect(current.tasks["t-crm"].status).toBe("missed");
    expect(current.tasks["t-manual"].status).toBe("missed");

    // Sheet onMiss is cost +10, code onMiss is csat -2, crm onMiss is csat -3,
    // manual onMiss is csat -1, then both unanswered choices fall back.
    expect(current.metrics).toEqual({ revenue: 990, csat: 64, cost: 510 });

    const sheetMisses = current.timeline.filter(
      (entry) => entry.kind === "missed-task" && entry.title === "Fix the refund cell",
    );
    expect(sheetMisses).toHaveLength(1);
    expect(sheetMisses[0]).toMatchObject({
      at: 25,
      action: "Refund sheet left wrong",
    });

    expect(
      current.timeline.filter((entry) => entry.kind === "missed-task" && entry.title === "Fix the refund cell"),
    ).toHaveLength(1);
    expect(current.timeline.filter((entry) => entry.kind === "missed-task")).toHaveLength(4);
    expect(current.timeline.filter((entry) => entry.kind === "missed-decision")).toHaveLength(2);
  });

  it("unlocks tasks when the clock reaches their arrival minute", () => {
    const { scenario, state } = setup();

    expect(state.tasks["t-sheet"].status).toBe("locked");
    const atFive = advance(state, scenario);
    expect(atFive.tasks["t-sheet"].status).toBe("todo");
    expect(atFive.clock).toBe(5);
  });

  it("rejects advance after the day is finished", () => {
    const { scenario, state } = setup();
    let current = state;
    while (!current.finished) current = advance(current, scenario);
    expect(applyAction(current, scenario, { type: "advance" })).toEqual({
      ok: false,
      error: "The day is over. No further actions can be applied.",
    });
  });
});

describe("complete-task", () => {
  it("completes a manual task without moving the clock", () => {
    const { scenario, state } = setup();

    const done = expectOk(
      applyAction(state, scenario, { type: "complete-task", taskId: "t-manual" }),
    );
    expect(done.clock).toBe(0);
    expect(done.tasks["t-manual"]).toMatchObject({ status: "done", doneAt: 0 });
    expect(done.metrics.csat).toBe(81);
    expect(done.timeline).toHaveLength(1);
    expect(done.timeline[0]).toMatchObject({
      at: 0,
      kind: "task",
      title: "Update the handover note",
      action: "Handover posted",
    });

    expect(applyAction(done, scenario, { type: "complete-task", taskId: "t-manual" })).toEqual({
      ok: false,
      error: "That task is already done.",
    });
  });

  it("validates spreadsheet cells with tolerance, parses loose numbers and saves the raw value", () => {
    const { scenario, state } = setup();
    const atFive = advance(state, scenario);
    const before = structuredClone(atFive);

    const wrongValue = applyAction(atFive, scenario, {
      type: "complete-task",
      taskId: "t-sheet",
      input: { type: "spreadsheet-cell", sheetId: "sheet-1", cell: "B1", value: "12.56" },
    });
    expect(wrongValue).toEqual({
      ok: false,
      error: "Check cell B1 — that input does not pass yet",
    });

    const wrongCell = applyAction(atFive, scenario, {
      type: "complete-task",
      taskId: "t-sheet",
      input: { type: "spreadsheet-cell", sheetId: "sheet-1", cell: "B2", value: "12.5" },
    });
    expect(wrongCell.ok).toBe(false);

    const wrongSheet = applyAction(atFive, scenario, {
      type: "complete-task",
      taskId: "t-sheet",
      input: { type: "spreadsheet-cell", sheetId: "sheet-2", cell: "B1", value: "12.5" },
    });
    expect(wrongSheet.ok).toBe(false);

    const wrongType = applyAction(atFive, scenario, {
      type: "complete-task",
      taskId: "t-sheet",
      input: { type: "manual" },
    });
    expect(wrongType.ok).toBe(false);
    expect(atFive).toEqual(before);

    const done = expectOk(
      applyAction(atFive, scenario, {
        type: "complete-task",
        taskId: "t-sheet",
        input: { type: "spreadsheet-cell", sheetId: "sheet-1", cell: "B1", value: " £12.54 " },
      }),
    );
    expect(done.tasks["t-sheet"]).toMatchObject({ status: "done", doneAt: 5 });
    expect(done.toolEdits.sheets["sheet-1"]["B1"]).toBe(" £12.54 ");
    expect(done.metrics.cost).toBe(497);
    expect(done.timeline[0]).toMatchObject({
      at: 5,
      kind: "task",
      title: "Fix the refund cell",
      action: "Refund sheet fixed",
    });
    expect(done.clock).toBe(5);
  });

  it("checks code with multiline regexes and saves the submitted content", () => {
    const { scenario, state } = setup();
    const before = structuredClone(state);

    const withTodo = applyAction(state, scenario, {
      type: "complete-task",
      taskId: "t-code",
      input: { type: "code-check", fileId: "file-1", content: "export function handle() {\n  // TODO\n  return 1;\n}\n" },
    });
    expect(withTodo).toEqual({
      ok: false,
      error: "Make the handler return 42 — that input does not pass yet",
    });
    expect(state).toEqual(before);

    const rightContent = "export function handle() {\n  return 42;\n}\n";
    const done = expectOk(
      applyAction(state, scenario, {
        type: "complete-task",
        taskId: "t-code",
        input: { type: "code-check", fileId: "file-1", content: rightContent },
      }),
    );
    expect(done.tasks["t-code"]).toMatchObject({ status: "done", doneAt: 0 });
    expect(done.toolEdits.files["file-1"]).toBe(rightContent);
    expect(done.metrics.revenue).toBe(1010);
    expect(done.timeline[0]).toMatchObject({ kind: "task", action: "Handler fixed" });

    const wrongFile = applyAction(state, scenario, {
      type: "complete-task",
      taskId: "t-code",
      input: { type: "code-check", fileId: "file-2", content: rightContent },
    });
    expect(wrongFile.ok).toBe(false);
  });

  it("evaluates anchored code patterns with the multiline flag", () => {
    const { scenario, state } = setup();
    const codeTask = scenario.tasks.find((task) => task.id === "t-code");
    if (!codeTask || codeTask.completion.type !== "code-check") throw new Error("fixture missing code task");
    codeTask.completion.mustMatch = ["^export function handle", "^  return 42;$"];

    const done = expectOk(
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
    expect(done.tasks["t-code"].status).toBe("done");
  });

  it("validates CRM fields case-insensitively after trimming and saves the raw value", () => {
    const { scenario, state } = setup();
    const before = structuredClone(state);

    const wrong = applyAction(state, scenario, {
      type: "complete-task",
      taskId: "t-crm",
      input: { type: "crm-field", collectionId: "crm-1", recordId: "rec-1", field: "status", value: "Open" },
    });
    expect(wrong).toEqual({
      ok: false,
      error: "Set Status to Resolved — that input does not pass yet",
    });
    expect(state).toEqual(before);

    const wrongRecord = applyAction(state, scenario, {
      type: "complete-task",
      taskId: "t-crm",
      input: { type: "crm-field", collectionId: "crm-1", recordId: "rec-2", field: "status", value: "Resolved" },
    });
    expect(wrongRecord.ok).toBe(false);

    const done = expectOk(
      applyAction(state, scenario, {
        type: "complete-task",
        taskId: "t-crm",
        input: { type: "crm-field", collectionId: "crm-1", recordId: "rec-1", field: "status", value: " resolved " },
      }),
    );
    expect(done.tasks["t-crm"]).toMatchObject({ status: "done", doneAt: 0 });
    expect(done.toolEdits.crm["crm-1"]["rec-1"]["status"]).toBe(" resolved ");
    expect(done.metrics.csat).toBe(83);
    expect(done.timeline[0]).toMatchObject({ kind: "task", action: "Ticket closed" });
  });

  it("rejects tasks that have not arrived, have been missed, or do not exist", () => {
    const { scenario, state } = setup();

    expect(applyAction(state, scenario, { type: "complete-task", taskId: "t-sheet" })).toEqual({
      ok: false,
      error: "That task has not arrived yet.",
    });
    expect(applyAction(state, scenario, { type: "complete-task", taskId: "nope" }).ok).toBe(false);

    const atTwentyFive = advance(advance(advance(state, scenario), scenario), scenario);
    expect(atTwentyFive.tasks["t-sheet"].status).toBe("missed");
    expect(applyAction(atTwentyFive, scenario, { type: "complete-task", taskId: "t-sheet" })).toEqual({
      ok: false,
      error: "That task has already been missed.",
    });
  });
});

describe("end-day", () => {
  it("applies fallback effects for unanswered choices and misses all unfinished tasks once", () => {
    const { scenario, state } = setup();

    const finished = expectOk(applyAction(state, scenario, { type: "end-day" }));

    expect(finished.clock).toBe(60);
    expect(finished.finished).toBe(true);
    expect(Number.isNaN(Date.parse(finished.finishedAt ?? ""))).toBe(false);

    expect(finished.decisions).toHaveLength(2);
    expect(finished.decisions[0]).toMatchObject({
      choiceId: "c-refund",
      prompt: "Handle Acme's refund",
      optionId: null,
      optionText: null,
      at: 60,
      signal: "weak",
      feedback: "Acme was left waiting.",
      effects: [{ metricId: "csat", delta: -10 }],
      flags: {},
      clueIdsUsed: [],
    });
    expect(finished.decisions[1]).toMatchObject({
      choiceId: "c-price",
      optionId: null,
      optionText: null,
      at: 60,
      signal: "weak",
      feedback: "No pricing call was made.",
      effects: [{ metricId: "revenue", delta: -10 }],
    });
    expect(finished.answeredChoiceIds).toEqual([]);
    expect(finished.metrics).toEqual({ revenue: 990, csat: 64, cost: 510 });

    for (const task of scenario.tasks) {
      expect(finished.tasks[task.id].status).toBe("missed");
    }

    const missedDecisions = finished.timeline.filter((entry) => entry.kind === "missed-decision");
    expect(missedDecisions).toHaveLength(2);
    expect(missedDecisions[0]).toMatchObject({
      at: 60,
      title: "Handle Acme's refund",
      action: "No answer given",
      signal: "weak",
      consequence: "Acme was left waiting.",
    });

    const missedTasks = finished.timeline.filter((entry) => entry.kind === "missed-task");
    expect(missedTasks).toHaveLength(4);
    expect(missedTasks.map((entry) => entry.title)).toEqual([
      "Fix the refund cell",
      "Ship the handler fix",
      "Close the Acme ticket",
      "Update the handover note",
    ]);
    expect(missedTasks[0].at).toBe(25);
    expect(missedTasks[1].at).toBe(40);
    expect(missedTasks[2].at).toBe(50);
    expect(missedTasks[3].at).toBe(60);
    expect(finished.timeline).toHaveLength(6);
    expect(new Set(finished.timeline.map((entry) => entry.id)).size).toBe(6);
  });

  it("does not double-apply onMiss for tasks already missed before end-day", () => {
    const { scenario, state } = setup();
    let current = state;
    // advance to 25 so the sheet task is missed by the clock, then end the day early.
    current = advance(advance(advance(current, scenario), scenario), scenario);
    expect(current.tasks["t-sheet"].status).toBe("missed");
    expect(current.metrics.cost).toBe(510);

    const finished = expectOk(applyAction(current, scenario, { type: "end-day" }));
    expect(finished.metrics.cost).toBe(510);
    expect(
      finished.timeline.filter(
        (entry) => entry.kind === "missed-task" && entry.title === "Fix the refund cell",
      ),
    ).toHaveLength(1);
  });

  it("rejects every action after the day is finished without mutating state", () => {
    const { scenario, state } = setup();
    const finished = expectOk(applyAction(state, scenario, { type: "end-day" }));
    const before = structuredClone(finished);

    const actions: SessionAction[] = [
      { type: "advance" },
      { type: "read", messageId: "m-history" },
      { type: "answer", choiceId: "c-refund", optionId: "o-partial" },
      { type: "complete-task", taskId: "t-manual" },
      { type: "end-day" },
    ];

    for (const action of actions) {
      const result = applyAction(finished, scenario, action);
      expect(result).toEqual({
        ok: false,
        error: "The day is over. No further actions can be applied.",
      });
      expect(finished).toEqual(before);
    }

    expect(finished.decisions).toHaveLength(2);
    expect(finished.timeline).toHaveLength(6);
  });
});

describe("purity and robustness", () => {
  it("never mutates the input state or the scenario", () => {
    const { scenario, state } = setup();
    const working = advance(state, scenario);
    const stateBefore = structuredClone(working);
    const scenarioBefore = structuredClone(scenario);

    applyAction(working, scenario, { type: "read", messageId: "m-history" });
    applyAction(working, scenario, { type: "complete-task", taskId: "t-sheet" });
    applyAction(working, scenario, { type: "complete-task", taskId: "t-code" });
    applyAction(working, scenario, { type: "complete-task", taskId: "t-crm" });
    const answered = applyAction(working, scenario, { type: "answer", choiceId: "c-refund", optionId: "o-full" });
    expect(answered.ok).toBe(true);

    expect(working).toEqual(stateBefore);
    expect(scenario).toEqual(scenarioBefore);
    // The returned state is a new object graph.
    if (answered.ok) expect(answered.state).not.toBe(working);
  });

  it("returns errors instead of throwing for malformed or unknown actions", () => {
    const { scenario, state } = setup();
    const badActions = [
      null,
      {},
      { type: "dance" },
      { type: "read" },
      { type: "answer" },
      { type: "complete-task" },
      { type: "complete-task", taskId: "t-code", input: { type: "code-check" } },
    ] as unknown as SessionAction[];

    for (const action of badActions) {
      expect(() => applyAction(state, scenario, action)).not.toThrow();
      const result = applyAction(state, scenario, action);
      expect(result.ok).toBe(false);
    }
  });
});

describe("tool edits", () => {
  it("saves editable sheet cells, normalising the cell ref", () => {
    const { scenario, state } = setup();
    const next = expectOk(
      applyAction(state, scenario, { type: "edit-sheet", sheetId: "sheet-1", cell: "b1", value: "12.50" }),
    );
    expect(next.toolEdits.sheets["sheet-1"]).toEqual({ B1: "12.50" });
    expect(next.clock).toBe(state.clock);
    expect(next.metrics).toEqual(state.metrics);
  });

  it("refuses cells that are not editable or not on the sheet", () => {
    const { scenario, state } = setup();
    const lockedCell = applyAction(state, scenario, {
      type: "edit-sheet",
      sheetId: "sheet-1",
      cell: "A1",
      value: "x",
    });
    expect(lockedCell.ok).toBe(false);
    const offSheet = applyAction(state, scenario, {
      type: "edit-sheet",
      sheetId: "sheet-1",
      cell: "B9",
      value: "x",
    });
    expect(offSheet.ok).toBe(false);
    const unknownSheet = applyAction(state, scenario, {
      type: "edit-sheet",
      sheetId: "nope",
      cell: "B1",
      value: "x",
    });
    expect(unknownSheet.ok).toBe(false);
    const tooLong = applyAction(state, scenario, {
      type: "edit-sheet",
      sheetId: "sheet-1",
      cell: "B1",
      value: "x".repeat(500),
    });
    expect(tooLong.ok).toBe(false);
  });

  it("saves file content and CRM fields, refusing read-only targets", () => {
    const { scenario, state } = setup();
    const withFile = expectOk(
      applyAction(state, scenario, { type: "edit-file", fileId: "file-1", content: "return 42;" }),
    );
    expect(withFile.toolEdits.files["file-1"]).toBe("return 42;");

    const withCrm = expectOk(
      applyAction(withFile, scenario, {
        type: "edit-crm",
        collectionId: "crm-1",
        recordId: "rec-1",
        field: "status",
        value: "Waiting on customer",
      }),
    );
    expect(withCrm.toolEdits.crm["crm-1"]["rec-1"]["status"]).toBe("Waiting on customer");

    expect(
      applyAction(withCrm, scenario, {
        type: "edit-crm",
        collectionId: "crm-1",
        recordId: "rec-1",
        field: "tier",
        value: "gold",
      }).ok,
    ).toBe(false);
    expect(
      applyAction(withCrm, scenario, {
        type: "edit-crm",
        collectionId: "crm-1",
        recordId: "rec-9",
        field: "status",
        value: "x",
      }).ok,
    ).toBe(false);
    expect(applyAction(withCrm, scenario, { type: "edit-file", fileId: "nope", content: "x" }).ok).toBe(false);
  });

  it("refuses edits once the day has ended", () => {
    const { scenario } = setup();
    const finished = expectOk(applyAction(setup().state, scenario, { type: "end-day" }));
    expect(finished.finished).toBe(true);
    expect(
      applyAction(finished, scenario, { type: "edit-sheet", sheetId: "sheet-1", cell: "B1", value: "1" }).ok,
    ).toBe(false);
  });
});
