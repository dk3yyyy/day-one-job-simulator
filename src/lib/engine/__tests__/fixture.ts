import type { ActionResult, ScenarioDef, SessionState } from "@/lib/types";
import { createSession } from "../index";

export const FIXED_NOW = new Date("2026-09-10T09:00:00.000Z");
export const FIXED_NOW_ISO = "2026-09-10T09:00:00.000Z";

export function makeScenario(overrides: Partial<ScenarioDef> = {}): ScenarioDef {
  const base: ScenarioDef = {
    id: "fixture-co",
    title: "Fixture Co — Support Sim",
    role: "Support Associate",
    roleFamily: "support",
    company: {
      name: "Fixture Co",
      oneLiner: "We make test fixtures.",
      industry: "Software",
      isReal: false,
    },
    brief: "You are on support for the day.",
    colleagues: [
      { id: "mgr", name: "Maya Chen", role: "Support Lead", initials: "MC" },
      { id: "ops", name: "Omar Diaz", role: "Ops", initials: "OD" },
    ],
    managerId: "mgr",
    workdayMinutes: 60,
    metrics: [
      { id: "revenue", label: "Revenue", value: 1000, format: "currency", unit: "£", higherIsBetter: true },
      { id: "csat", label: "CSAT", value: 80, format: "score", unit: "pts", higherIsBetter: true },
      { id: "cost", label: "Support cost", value: 500, format: "number", unit: "£", higherIsBetter: false },
    ],
    tools: {
      sheets: [
        {
          id: "sheet-1",
          name: "Refunds",
          columns: [
            { key: "customer", label: "Customer" },
            { key: "amount", label: "Amount" },
            { key: "note", label: "Note" },
          ],
          rows: [
            { customer: "Acme", amount: 10, note: "ok" },
            { customer: "Globex", amount: 20, note: "ok" },
          ],
          editableCells: ["B1", "B2", "C2"],
        },
      ],
      files: [
        {
          id: "file-1",
          filename: "handler.ts",
          language: "ts",
          content: "export function handle() {\n  // TODO\n  return 1;\n}\n",
          editable: true,
        },
      ],
      crm: [
        {
          id: "crm-1",
          name: "Tickets",
          fields: [
            { key: "status", label: "Status" },
            { key: "tier", label: "Tier" },
          ],
          records: [
            { id: "rec-1", status: "Open", tier: "gold" },
            { id: "rec-2", status: "Open", tier: "silver" },
          ],
          editableFields: ["status"],
        },
      ],
    },
    threads: [
      { id: "thread-mgr", channel: "chat", title: "Maya Chen" },
      { id: "thread-supplier", channel: "email", title: "Supplier thread", subtitle: "Old context" },
    ],
    clues: [
      { id: "clue-old", label: "Old thread: contract terms", where: "Inbox · Supplier thread" },
      { id: "clue-price", label: "Price list", where: "Dashboard" },
    ],
    messages: [
      {
        id: "m-history",
        threadId: "thread-supplier",
        channel: "email",
        from: "billing@supplier.test",
        at: -30,
        text: "Old thread about the contract terms.",
        clueId: "clue-old",
      },
      {
        id: "m-welcome",
        threadId: "thread-mgr",
        channel: "chat",
        from: "mgr",
        at: 0,
        text: "Morning! Dive into the queue.",
      },
      {
        id: "m-choice-5",
        threadId: "thread-mgr",
        channel: "chat",
        from: "mgr",
        at: 5,
        text: "Acme is asking for a refund. What do you want to do?",
        choice: {
          id: "c-refund",
          prompt: "Handle Acme's refund",
          options: [
            {
              id: "o-hold",
              text: "Hold the refund and check the contract",
              signal: "strong",
              effects: [
                { metricId: "revenue", delta: 0 },
                { metricId: "csat", delta: 5 },
              ],
              feedback: "Reading the contract saved a refund.",
              timelineLabel: "Checked the contract",
              costMin: 5,
              requiresClue: "clue-old",
            },
            {
              id: "o-partial",
              text: "Offer a partial refund",
              signal: "sound",
              effects: [
                { metricId: "revenue", delta: -20 },
                { metricId: "csat", delta: 2 },
              ],
              feedback: "A fair compromise.",
              costMin: 5,
            },
            {
              id: "o-full",
              text: "Refund in full immediately",
              signal: "risky",
              effects: [{ metricId: "revenue", delta: -100 }],
              feedback: "Fast, but expensive and against policy.",
              costMin: 10,
              flags: { speed: "fast" },
            },
          ],
          unanswered: {
            signal: "weak",
            effects: [{ metricId: "csat", delta: -10 }],
            feedback: "Acme was left waiting.",
          },
        },
      },
      {
        id: "m-choice-15",
        threadId: "thread-supplier",
        channel: "email",
        from: "billing@supplier.test",
        fromName: "Supplier Billing",
        at: 15,
        text: "Do we raise prices next month?",
        choice: {
          id: "c-price",
          prompt: "Decide on pricing",
          options: [
            {
              id: "o-raise",
              text: "Raise prices 5%",
              signal: "sound",
              effects: [{ metricId: "revenue", delta: 50 }],
              feedback: "The increase holds.",
              costMin: 5,
            },
            {
              id: "o-hold-price",
              text: "Hold prices and ask for data",
              signal: "strong",
              effects: [
                { metricId: "revenue", delta: 10 },
                { metricId: "csat", delta: 1 },
              ],
              feedback: "Good discipline.",
              costMin: 5,
              requiresClue: "clue-price",
            },
            {
              id: "o-drop",
              text: "Drop prices",
              signal: "weak",
              effects: [{ metricId: "revenue", delta: -30 }],
              feedback: "Margin takes a hit.",
              costMin: 5,
            },
          ],
          unanswered: {
            signal: "weak",
            effects: [{ metricId: "revenue", delta: -10 }],
            feedback: "No pricing call was made.",
          },
        },
      },
      {
        id: "m-late",
        threadId: "thread-mgr",
        channel: "chat",
        from: "ops",
        at: 70,
        text: "This arrives after the workday.",
      },
    ],
    tasks: [
      {
        id: "t-manual",
        title: "Update the handover note",
        detail: "Post the handover summary.",
        priority: "medium",
        arrivedAt: 0,
        tool: "none",
        completion: { type: "manual" },
        reward: [{ metricId: "csat", delta: 1 }],
        onMiss: [{ metricId: "csat", delta: -1 }],
        doneLine: "Handover posted",
        missedLine: "Handover never posted",
      },
      {
        id: "t-sheet",
        title: "Fix the refund cell",
        detail: "Enter the correct amount in B1.",
        priority: "high",
        arrivedAt: 5,
        dueAt: 25,
        tool: "spreadsheet",
        completion: {
          type: "spreadsheet-cell",
          sheetId: "sheet-1",
          cell: "B1",
          expected: 12.5,
          tolerance: 0.05,
          hint: "Check cell B1",
        },
        reward: [{ metricId: "cost", delta: -3 }],
        onMiss: [{ metricId: "cost", delta: 10 }],
        doneLine: "Refund sheet fixed",
        missedLine: "Refund sheet left wrong",
      },
      {
        id: "t-code",
        title: "Ship the handler fix",
        detail: "Return 42 and remove the TODO.",
        priority: "urgent",
        arrivedAt: 0,
        dueAt: 40,
        tool: "code",
        completion: {
          type: "code-check",
          fileId: "file-1",
          mustMatch: ["export function handle", "return 42"],
          mustNotMatch: ["TODO"],
          hint: "Make the handler return 42",
        },
        reward: [{ metricId: "revenue", delta: 10 }],
        onMiss: [{ metricId: "csat", delta: -2 }],
        doneLine: "Handler fixed",
        missedLine: "Handler still broken",
      },
      {
        id: "t-crm",
        title: "Close the Acme ticket",
        detail: "Set the ticket status to Resolved.",
        priority: "low",
        arrivedAt: 0,
        dueAt: 50,
        tool: "crm",
        completion: {
          type: "crm-field",
          collectionId: "crm-1",
          recordId: "rec-1",
          field: "status",
          expected: "Resolved",
          hint: "Set Status to Resolved",
        },
        reward: [{ metricId: "csat", delta: 3 }],
        onMiss: [{ metricId: "csat", delta: -3 }],
        doneLine: "Ticket closed",
        missedLine: "Ticket left open",
      },
    ],
    recruiterBlurb: "Signals describe this simulated day only.",
    origin: "seed",
  };

  return { ...base, ...overrides };
}

export function startSession(scenario: ScenarioDef = makeScenario()): SessionState {
  return createSession(scenario, { sessionId: "sess-test", now: FIXED_NOW });
}

export function expectOk(result: ActionResult): SessionState {
  if (!result.ok) throw new Error(`Expected ok result, got error: ${result.error}`);
  return result.state;
}
