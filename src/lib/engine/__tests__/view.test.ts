import { describe, expect, it } from "vitest";
import { formatClock, formatWhen } from "@/lib/format";
import type { ScenarioDef, SessionState } from "@/lib/types";
import { applyAction, buildView } from "../index";
import { expectOk, makeScenario, startSession } from "./fixture";

function setup(overrides: Partial<ScenarioDef> = {}) {
  const scenario = makeScenario(overrides);
  const state = startSession(scenario);
  return { scenario, state };
}

function advance(state: SessionState, scenario: ScenarioDef): SessionState {
  return expectOk(applyAction(state, scenario, { type: "advance" }));
}

describe("buildView", () => {
  it("shows only delivered threads and messages, with unread counts and formatted times", () => {
    const { scenario, state } = setup();
    const view = buildView(state, scenario);

    expect(view.sessionId).toBe("sess-test");
    expect(view.clock).toBe(0);
    expect(view.clockLabel).toBe("09:00");
    expect(view.finished).toBe(false);
    expect(view.nextEventAt).toBe(5);
    expect(view.nextEventLabel).toBe("09:05");
    expect(view.generator).toBeUndefined();

    expect(view.threads.map((thread) => thread.id)).toEqual(["thread-mgr", "thread-supplier"]);
    const chat = view.threads[0];
    expect(chat).toMatchObject({
      id: "thread-mgr",
      channel: "chat",
      title: "Maya Chen",
      unreadCount: 1,
      lastAt: 0,
    });
    expect(chat.messages.map((message) => message.id)).toEqual(["m-welcome"]);
    expect(chat.messages[0]).toMatchObject({
      from: "mgr",
      fromName: "Maya Chen",
      timeLabel: "09:00",
      unread: true,
    });

    const inbox = view.threads[1];
    expect(inbox).toMatchObject({
      id: "thread-supplier",
      channel: "email",
      title: "Supplier thread",
      subtitle: "Old context",
      unreadCount: 0,
      lastAt: -30,
    });
    expect(inbox.messages[0]).toMatchObject({
      id: "m-history",
      from: "billing@supplier.test",
      fromName: "billing@supplier.test",
      timeLabel: formatWhen(-30),
      unread: false,
      clueId: "clue-old",
      clueFound: false,
    });

    expect(view.choices).toEqual([]);
  });

  it("exposes arrived tasks only, with due labels and completion definitions", () => {
    const { scenario, state } = setup();
    const view = buildView(state, scenario);

    expect(view.tasks.map((task) => task.id)).toEqual(["t-manual", "t-code", "t-crm"]);
    expect(view.tasks[0].status).toBe("todo");
    expect(view.tasks[0].dueAt).toBeUndefined();
    expect(view.tasks[0].dueLabel).toBeUndefined();
    expect(view.tasks[1]).toMatchObject({
      id: "t-code",
      dueAt: 40,
      dueLabel: "09:40",
      tool: "code",
      priority: "urgent",
    });
    expect(view.tasks[2]).toMatchObject({ id: "t-crm", dueAt: 50, dueLabel: "09:50", tool: "crm" });
    expect(view.tasks[1].completion).toEqual({
      type: "code-check",
      fileId: "file-1",
      hint: "Make the handler return 42",
    });
    // the browser never receives the validation answer key
    expect(JSON.stringify(view)).not.toContain("mustMatch");

    const atFive = advance(state, scenario);
    const later = buildView(atFive, scenario);
    expect(later.tasks.map((task) => task.id)).toEqual(["t-manual", "t-sheet", "t-code", "t-crm"]);
    expect(later.tasks.find((task) => task.id === "t-sheet")).toMatchObject({
      dueLabel: "09:25",
      status: "todo",
    });
  });

  it("shows metric baselines/deltas, clues and the scenario meta", () => {
    const { scenario, state } = setup({ origin: undefined });
    const view = buildView(state, scenario);

    expect(view.metrics).toEqual([
      {
        id: "revenue",
        label: "Revenue",
        value: 1000,
        baseline: 1000,
        delta: 0,
        format: "currency",
        unit: "£",
        higherIsBetter: true,
      },
      {
        id: "csat",
        label: "CSAT",
        value: 80,
        baseline: 80,
        delta: 0,
        format: "score",
        unit: "pts",
        higherIsBetter: true,
      },
      {
        id: "cost",
        label: "Support cost",
        value: 500,
        baseline: 500,
        delta: 0,
        format: "number",
        unit: "£",
        higherIsBetter: false,
      },
    ]);

    expect(view.clues).toEqual([
      { id: "clue-old", label: "Old thread: contract terms", where: "Inbox · Supplier thread", found: false },
      { id: "clue-price", label: "Price list", where: "Dashboard", found: false },
    ]);

    expect(view.scenario).toMatchObject({
      id: "fixture-co",
      title: "Fixture Co — Support Sim",
      role: "Support Associate",
      roleFamily: "support",
      managerId: "mgr",
      workdayMinutes: 60,
      origin: "seed",
    });
    expect(view.scenario.company.name).toBe("Fixture Co");
    expect(view.scenario.colleagues).toHaveLength(2);
  });

  it("locks clue-gated options in messages and hides locked options from pending choices", () => {
    const { scenario, state } = setup();
    const atFive = advance(state, scenario);
    const beforeClue = buildView(atFive, scenario);

    expect(beforeClue.nextEventAt).toBe(15);
    expect(beforeClue.nextEventLabel).toBe("09:15");
    const chat = beforeClue.threads[0];
    expect(chat.messages.map((message) => message.id)).toEqual(["m-welcome", "m-choice-5"]);
    expect(chat.messages.map((message) => message.timeLabel)).toEqual(["09:00", "09:05"]);
    expect(chat.unreadCount).toBe(2);

    const messageChoice = chat.messages[1].choice;
    expect(messageChoice).toMatchObject({
      choiceId: "c-refund",
      prompt: "Handle Acme's refund",
      answered: false,
    });
    expect(messageChoice?.answeredOptionId).toBeUndefined();
    expect(messageChoice?.options.find((option) => option.id === "o-hold")).toEqual({
      id: "o-hold",
      text: "Locked until you find the context",
      locked: true,
      lockHint: "Find the context first",
    });
    expect(messageChoice?.options.find((option) => option.id === "o-partial")).toEqual({
      id: "o-partial",
      text: "Offer a partial refund",
      locked: false,
    });

    expect(beforeClue.choices).toHaveLength(1);
    expect(beforeClue.choices[0]).toMatchObject({
      choiceId: "c-refund",
      prompt: "Handle Acme's refund",
      source: "chat",
      threadId: "thread-mgr",
      threadTitle: "Maya Chen",
      messageId: "m-choice-5",
    });
    expect(beforeClue.choices[0].options.map((option) => option.id)).toEqual(["o-partial", "o-full"]);
    expect(beforeClue.choices[0].options.every((option) => option.locked === false)).toBe(true);

    const read = expectOk(applyAction(atFive, scenario, { type: "read", messageId: "m-history" }));
    const afterClue = buildView(read, scenario);

    expect(afterClue.threads[1].messages[0].clueFound).toBe(true);
    expect(afterClue.threads[1].unreadCount).toBe(0);
    expect(afterClue.clues.find((clue) => clue.id === "clue-old")?.found).toBe(true);
    expect(afterClue.clues.find((clue) => clue.id === "clue-price")?.found).toBe(false);
    expect(afterClue.choices[0].options.map((option) => option.id)).toEqual([
      "o-hold",
      "o-partial",
      "o-full",
    ]);
    expect(
      afterClue.threads[0].messages[1].choice?.options.find((option) => option.id === "o-hold"),
    ).toEqual({
      id: "o-hold",
      text: "Hold the refund and check the contract",
      locked: false,
    });
    expect(afterClue.timeline.map((entry) => entry.kind)).toEqual(["clue"]);
  });

  it("clears unread counts on read and marks an answered choice in place", () => {
    const { scenario, state } = setup();
    let current = advance(state, scenario);
    current = expectOk(applyAction(current, scenario, { type: "read", messageId: "m-welcome" }));
    current = expectOk(applyAction(current, scenario, { type: "read", messageId: "m-choice-5" }));
    expect(buildView(current, scenario).threads[0].unreadCount).toBe(0);

    const answered = expectOk(
      applyAction(current, scenario, { type: "answer", choiceId: "c-refund", optionId: "o-partial" }),
    );
    const view = buildView(answered, scenario);
    expect(view.choices).toEqual([]);
    const message = view.threads[0].messages.find((item) => item.id === "m-choice-5");
    expect(message?.choice).toMatchObject({
      answered: true,
      answeredOptionId: "o-partial",
    });
    expect(view.timeline.find((entry) => entry.kind === "decision")?.at).toBe(5);
  });

  it("folds tool edits into a cloned workspace and ignores out-of-range edits", () => {
    const { scenario, state } = setup();
    let current = advance(state, scenario);
    const codeContent = "export function handle() {\n  return 42;\n}\n";
    current = expectOk(
      applyAction(current, scenario, {
        type: "complete-task",
        taskId: "t-code",
        input: { type: "code-check", fileId: "file-1", content: codeContent },
      }),
    );
    current = expectOk(
      applyAction(current, scenario, {
        type: "complete-task",
        taskId: "t-crm",
        input: { type: "crm-field", collectionId: "crm-1", recordId: "rec-1", field: "status", value: "Resolved" },
      }),
    );
    current = expectOk(
      applyAction(current, scenario, {
        type: "complete-task",
        taskId: "t-sheet",
        input: { type: "spreadsheet-cell", sheetId: "sheet-1", cell: "B1", value: "£12.50" },
      }),
    );

    const view = buildView(current, scenario);
    expect(view.tools.files[0].content).toBe(codeContent);
    expect(view.tools.sheets[0].rows[0].amount).toBe("£12.50");
    expect(view.tools.crm[0].records[0].status).toBe("Resolved");

    // The source scenario is untouched.
    expect(scenario.tools.files[0].content).toContain("TODO");
    expect(scenario.tools.sheets[0].rows[0].amount).toBe(10);
    expect(scenario.tools.crm[0].records[0].status).toBe("Open");

    const edited: SessionState = structuredClone(current);
    edited.toolEdits.sheets["sheet-1"] = {
      ...edited.toolEdits.sheets["sheet-1"],
      A2: "Globex Ltd",
      B1: "999",
      D1: "out of range column",
      A3: "out of range row",
      Z9: "out of range both",
    };
    edited.toolEdits.sheets["missing-sheet"] = { A1: "ignored" };
    edited.toolEdits.crm["crm-1"]["rec-1"].bogus = "ignored field";
    edited.toolEdits.crm["crm-1"]["missing-record"] = { status: "ignored" };
    edited.toolEdits.files["file-1"] = "export function handle() { return 7; }";

    const editedView = buildView(edited, scenario);
    const sheet = editedView.tools.sheets[0];
    expect(sheet.rows[0].amount).toBe("999");
    expect(sheet.rows[1].customer).toBe("Globex Ltd");
    expect(sheet.rows[0].customer).toBe("Acme");
    expect(editedView.tools.sheets).toHaveLength(1);
    expect(editedView.tools.crm[0].records[0].status).toBe("Resolved");
    expect(editedView.tools.crm[0].records[0]).not.toHaveProperty("bogus");
    expect(editedView.tools.crm[0].records).toHaveLength(2);
    expect(editedView.tools.files[0].content).toBe("export function handle() { return 7; }");
  });

  it("shows the finished day with no pending choices or next event", () => {
    const { scenario, state } = setup();
    const finished = expectOk(applyAction(state, scenario, { type: "end-day" }));
    const view = buildView(finished, scenario);

    expect(view.finished).toBe(true);
    expect(view.clock).toBe(60);
    expect(view.clockLabel).toBe(formatClock(60));
    expect(view.nextEventAt).toBeUndefined();
    expect(view.nextEventLabel).toBeUndefined();
    expect(view.choices).toEqual([]);
    expect(view.timeline).toHaveLength(6);
    expect(view.tasks.every((task) => task.status === "missed")).toBe(true);
    expect(view.metrics.find((metric) => metric.id === "csat")?.value).toBe(64);
    expect(view.metrics.find((metric) => metric.id === "revenue")?.delta).toBe(-10);
    expect(view.metrics.find((metric) => metric.id === "cost")?.delta).toBe(10);

    // m-late (at 70) is still not delivered.
    const ids = view.threads.flatMap((thread) => thread.messages.map((message) => message.id));
    expect(ids).not.toContain("m-late");
    expect(ids).toContain("m-choice-15");

    const refundMessage = view.threads[0].messages.find((message) => message.id === "m-choice-5");
    expect(refundMessage?.choice).toMatchObject({
      answered: true,
      answeredOptionId: null,
    });
  });
});
