import type {
  ActionResult,
  ScenarioDef,
  SessionAction,
  SessionState,
  TaskCompletion,
  TaskState,
  TimelineEntry,
} from "@/lib/types";
import {
  DEFAULT_ACTION_COST_MIN,
  applyEffects,
  cloneEffects,
  finishDay,
  isDeliveredAt,
  normalizeCell,
  nextBeat,
  parseA1,
  parseLooseNumber,
  pushTimeline,
  settle,
  taskFailureMessage,
} from "./helpers";

function fail(error: string): ActionResult {
  return { ok: false, error };
}

function succeed(state: SessionState): ActionResult {
  return { ok: true, state };
}

export function createSession(
  scenario: ScenarioDef,
  opts?: { sessionId?: string; now?: Date },
): SessionState {
  const now = opts?.now ?? new Date();
  const metrics: Record<string, number> = {};
  for (const metric of scenario.metrics) {
    metrics[metric.id] = metric.value;
  }

  const tasks: Record<string, TaskState> = {};
  for (const task of scenario.tasks) {
    tasks[task.id] = {
      status: task.arrivedAt <= 0 ? "todo" : "locked",
      attempts: 0,
    };
  }

  return {
    sessionId: opts?.sessionId ?? `session-${scenario.id}-${now.getTime().toString(36)}`,
    scenarioId: scenario.id,
    clock: 0,
    finished: false,
    metrics,
    readMessageIds: [],
    cluesFound: [],
    tasks,
    answeredChoiceIds: [],
    decisions: [],
    timeline: [],
    toolEdits: { sheets: {}, files: {}, crm: {} },
    flags: {},
    startedAt: now.toISOString(),
    seq: 0,
  };
}

export function applyAction(
  state: SessionState,
  scenario: ScenarioDef,
  action: SessionAction,
): ActionResult {
  if (!action || typeof action !== "object") return fail("That action is not valid.");
  if (state.finished) return fail("The day is over. No further actions can be applied.");

  try {
    const next = structuredClone(state);
    switch (action.type) {
      case "read":
        return handleRead(next, scenario, action.messageId);
      case "answer":
        return handleAnswer(next, scenario, action.choiceId, action.optionId);
      case "advance":
        return handleAdvance(next, scenario);
      case "complete-task":
        return handleCompleteTask(next, scenario, action.taskId, action.input);
      case "edit-sheet":
        return handleEditSheet(next, scenario, action.sheetId, action.cell, action.value);
      case "edit-file":
        return handleEditFile(next, scenario, action.fileId, action.content);
      case "edit-crm":
        return handleEditCrm(next, scenario, action.collectionId, action.recordId, action.field, action.value);
      case "end-day":
        finishDay(next, scenario);
        return succeed(next);
      default:
        return fail("That action is not recognised.");
    }
  } catch {
    return fail("That action could not be applied.");
  }
}

function handleRead(state: SessionState, scenario: ScenarioDef, messageId: string): ActionResult {
  const message = scenario.messages.find((candidate) => candidate.id === messageId);
  if (!message) return fail("That message does not exist.");
  if (!isDeliveredAt(message.at, state.clock)) return fail("That message has not arrived yet.");

  if (state.readMessageIds.includes(message.id)) return succeed(state);

  state.readMessageIds.push(message.id);

  if (message.clueId) {
    const clue = scenario.clues.find((candidate) => candidate.id === message.clueId);
    if (clue && !state.cluesFound.includes(clue.id)) {
      state.cluesFound.push(clue.id);
      pushTimeline(state, {
        at: state.clock,
        kind: "clue",
        title: clue.label,
        clueLabel: clue.label,
      });
    }
  }

  return succeed(state);
}

function handleAnswer(
  state: SessionState,
  scenario: ScenarioDef,
  choiceId: string,
  optionId: string,
): ActionResult {
  const carrier = scenario.messages.find((message) => message.choice?.id === choiceId);
  const choice = carrier?.choice;
  if (!carrier || !choice) return fail("That decision does not exist.");
  if (!isDeliveredAt(carrier.at, state.clock)) return fail("That decision has not arrived yet.");
  if (state.answeredChoiceIds.includes(choice.id)) {
    return fail("That decision has already been answered.");
  }

  const option = choice.options.find((candidate) => candidate.id === optionId);
  if (!option) return fail("That option is not available.");

  if (option.requiresClue && !state.cluesFound.includes(option.requiresClue)) {
    const clue = scenario.clues.find((candidate) => candidate.id === option.requiresClue);
    return fail(
      clue
        ? `Missing context: find "${clue.label}" first.`
        : "Missing context: find the supporting clue first.",
    );
  }

  const at = state.clock;
  applyEffects(state, option.effects);
  state.decisions.push({
    choiceId: choice.id,
    prompt: choice.prompt,
    optionId: option.id,
    optionText: option.text,
    at,
    signal: option.signal,
    feedback: option.feedback,
    effects: cloneEffects(option.effects),
    flags: { ...(option.flags ?? {}) },
    clueIdsUsed: option.requiresClue ? [option.requiresClue] : [],
  });
  state.answeredChoiceIds.push(choice.id);
  pushTimeline(state, {
    at,
    kind: "decision",
    title: choice.prompt,
    action: option.timelineLabel ?? option.text,
    signal: option.signal,
    consequence: option.feedback,
  });

  state.clock = Math.min(scenario.workdayMinutes, state.clock + (option.costMin ?? DEFAULT_ACTION_COST_MIN));
  settle(state, scenario);
  if (state.clock >= scenario.workdayMinutes) finishDay(state, scenario);

  return succeed(state);
}

function handleAdvance(state: SessionState, scenario: ScenarioDef): ActionResult {
  const next = nextBeat(state, scenario);
  state.clock = Math.min(scenario.workdayMinutes, next);
  settle(state, scenario);
  if (state.clock >= scenario.workdayMinutes) finishDay(state, scenario);
  return succeed(state);
}

function handleCompleteTask(
  state: SessionState,
  scenario: ScenarioDef,
  taskId: string,
  input: Extract<SessionAction, { type: "complete-task" }>["input"],
): ActionResult {
  const task = scenario.tasks.find((candidate) => candidate.id === taskId);
  if (!task) return fail("That task does not exist.");

  const taskState = state.tasks[task.id];
  if (!taskState) return fail("That task is not available.");
  if (taskState.status === "done") return fail("That task is already done.");
  if (taskState.status === "missed") return fail("That task has already been missed.");
  if (task.arrivedAt > state.clock || taskState.status === "locked") {
    return fail("That task has not arrived yet.");
  }

  const completion: TaskCompletion = task.completion;
  let saveEdit: (() => void) | null = null;

  switch (completion.type) {
    case "manual": {
      // Nothing to validate; the button press is the completion.
      break;
    }

    case "spreadsheet-cell": {
      if (!input || input.type !== "spreadsheet-cell") {
        return fail(taskFailureMessage(completion));
      }
      if (
        input.sheetId !== completion.sheetId ||
        normalizeCell(input.cell) !== normalizeCell(completion.cell)
      ) {
        return fail(taskFailureMessage(completion));
      }
      if (typeof input.value !== "string") return fail(taskFailureMessage(completion));

      const parsed = parseLooseNumber(input.value);
      const tolerance = completion.tolerance ?? 0.01;
      if (!Number.isFinite(parsed) || Math.abs(parsed - completion.expected) > tolerance + 1e-9) {
        return fail(taskFailureMessage(completion));
      }

      const sheetId = completion.sheetId;
      const cell = completion.cell;
      const raw = input.value;
      saveEdit = () => {
        state.toolEdits.sheets[sheetId] ??= {};
        state.toolEdits.sheets[sheetId][cell] = raw;
      };
      break;
    }

    case "code-check": {
      if (!input || input.type !== "code-check") {
        return fail(taskFailureMessage(completion));
      }
      if (input.fileId !== completion.fileId) return fail(taskFailureMessage(completion));
      if (typeof input.content !== "string") return fail(taskFailureMessage(completion));

      const content = input.content;
      try {
        for (const pattern of completion.mustMatch ?? []) {
          if (!new RegExp(pattern, "m").test(content)) {
            return fail(taskFailureMessage(completion));
          }
        }
        for (const pattern of completion.mustNotMatch ?? []) {
          if (new RegExp(pattern, "m").test(content)) {
            return fail(taskFailureMessage(completion));
          }
        }
      } catch {
        return fail(taskFailureMessage(completion));
      }

      const fileId = completion.fileId;
      saveEdit = () => {
        state.toolEdits.files[fileId] = content;
      };
      break;
    }

    case "crm-field": {
      if (!input || input.type !== "crm-field") {
        return fail(taskFailureMessage(completion));
      }
      if (
        input.collectionId !== completion.collectionId ||
        input.recordId !== completion.recordId ||
        input.field !== completion.field
      ) {
        return fail(taskFailureMessage(completion));
      }
      if (typeof input.value !== "string") return fail(taskFailureMessage(completion));

      const actual = input.value.trim().toLowerCase();
      const expected = completion.expected.trim().toLowerCase();
      if (actual !== expected) return fail(taskFailureMessage(completion));

      const collectionId = completion.collectionId;
      const recordId = completion.recordId;
      const field = completion.field;
      const raw = input.value;
      saveEdit = () => {
        state.toolEdits.crm[collectionId] ??= {};
        state.toolEdits.crm[collectionId][recordId] ??= {};
        state.toolEdits.crm[collectionId][recordId][field] = raw;
      };
      break;
    }
  }

  saveEdit?.();

  taskState.status = "done";
  taskState.doneAt = state.clock;
  applyEffects(state, task.reward);
  const entry: Omit<TimelineEntry, "id"> = {
    at: state.clock,
    kind: "task",
    title: task.title,
    action: task.doneLine ?? "Completed",
  };
  pushTimeline(state, entry);

  return succeed(state);
}

/* ------------------------------------------------------------------ */
/* Tool edits                                                          */
/* ------------------------------------------------------------------ */

const MAX_SHEET_VALUE = 200;
const MAX_FILE_CONTENT = 60_000;
const MAX_CRM_VALUE = 1_000;

/** Saves one editable spreadsheet cell so a reload resumes where the player left off. */
function handleEditSheet(
  state: SessionState,
  scenario: ScenarioDef,
  sheetId: string,
  cell: string,
  value: string,
): ActionResult {
  if (typeof sheetId !== "string" || typeof cell !== "string") {
    return fail("That sheet cell is not valid.");
  }
  const sheet = scenario.tools.sheets.find((candidate) => candidate.id === sheetId);
  if (!sheet) return fail("That sheet does not exist.");
  const ref = cell.trim().toUpperCase();
  const editable = (sheet.editableCells ?? []).some((candidate) => candidate.toUpperCase() === ref);
  if (!editable) return fail("That cell is not editable.");
  const position = parseA1(ref);
  if (!position || position.row < 0 || position.row >= sheet.rows.length) {
    return fail("That sheet cell is outside the sheet.");
  }
  if (position.col < 0 || position.col >= sheet.columns.length) {
    return fail("That sheet cell is outside the sheet.");
  }
  if (typeof value !== "string" || value.length > MAX_SHEET_VALUE) {
    return fail("That cell value is too long.");
  }
  state.toolEdits.sheets[sheetId] ??= {};
  state.toolEdits.sheets[sheetId][ref] = value;
  return succeed(state);
}

/** Saves the editable file buffer. */
function handleEditFile(
  state: SessionState,
  scenario: ScenarioDef,
  fileId: string,
  content: string,
): ActionResult {
  if (typeof fileId !== "string") return fail("That file is not valid.");
  const file = scenario.tools.files.find((candidate) => candidate.id === fileId);
  if (!file) return fail("That file does not exist.");
  if (!file.editable) return fail("That file is read only.");
  if (typeof content !== "string" || content.length > MAX_FILE_CONTENT) {
    return fail("That file is too large.");
  }
  state.toolEdits.files[fileId] = content;
  return succeed(state);
}

/** Saves one editable CRM field. */
function handleEditCrm(
  state: SessionState,
  scenario: ScenarioDef,
  collectionId: string,
  recordId: string,
  field: string,
  value: string,
): ActionResult {
  if (typeof collectionId !== "string" || typeof recordId !== "string" || typeof field !== "string") {
    return fail("That CRM field is not valid.");
  }
  const collection = scenario.tools.crm.find((candidate) => candidate.id === collectionId);
  if (!collection) return fail("That CRM collection does not exist.");
  if (!collection.records.some((record) => record.id === recordId)) {
    return fail("That CRM record does not exist.");
  }
  const editable = (collection.editableFields ?? []).includes(field);
  if (!editable) return fail("That CRM field is not editable.");
  if (typeof value !== "string" || value.length > MAX_CRM_VALUE) {
    return fail("That field value is too long.");
  }
  state.toolEdits.crm[collectionId] ??= {};
  state.toolEdits.crm[collectionId][recordId] ??= {};
  state.toolEdits.crm[collectionId][recordId][field] = value;
  return succeed(state);
}
