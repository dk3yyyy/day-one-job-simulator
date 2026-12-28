import type {
  ChoiceOption,
  MessageDef,
  MetricEffect,
  ScenarioDef,
  SessionState,
  TaskCompletion,
  TimelineEntry,
} from "@/lib/types";

export const DEFAULT_ACTION_COST_MIN = 10;

export function cloneEffects(effects: MetricEffect[] | undefined): MetricEffect[] {
  return (effects ?? []).map((effect) => ({ ...effect }));
}

/** Delivered means the message has reached the player's clock (history at <= 0 is present from the start). */
export function isDeliveredAt(at: number, clock: number): boolean {
  return at <= Math.max(0, clock);
}

/**
 * Unread rule: not read yet AND (explicitly unread, or default-unread for non-history events).
 * History (at < 0) with no explicit flag is already read.
 */
export function isUnread(message: MessageDef, state: SessionState): boolean {
  if (state.readMessageIds.includes(message.id)) return false;
  if (message.unread === true) return true;
  if (message.unread === false) return false;
  return message.at >= 0;
}

export function isOptionLocked(option: ChoiceOption, cluesFound: string[]): boolean {
  return option.requiresClue ? !cluesFound.includes(option.requiresClue) : false;
}

export function applyEffects(state: SessionState, effects: MetricEffect[] | undefined): void {
  if (!effects) return;
  for (const effect of effects) {
    const current = state.metrics[effect.metricId];
    const base = typeof current === "number" ? current : 0;
    state.metrics[effect.metricId] = base + effect.delta;
  }
}

export function pushTimeline(state: SessionState, entry: Omit<TimelineEntry, "id">): TimelineEntry {
  state.seq += 1;
  const full: TimelineEntry = { id: `t${state.seq}`, ...entry };
  state.timeline.push(full);
  return full;
}

/**
 * The next meaningful minute strictly after `state.clock`: message arrivals that fall inside
 * the workday, task arrivals, task deadlines, or the end of the workday.
 */
export function nextBeat(state: SessionState, scenario: ScenarioDef): number {
  const clock = state.clock;
  const workday = scenario.workdayMinutes;
  let next = workday;

  const consider = (minute: number | undefined): void => {
    if (typeof minute !== "number" || !Number.isFinite(minute)) return;
    if (minute > clock && minute < next) next = minute;
  };

  for (const message of scenario.messages) {
    if (message.at <= workday) consider(message.at);
  }
  for (const task of scenario.tasks) {
    consider(task.arrivedAt);
    consider(task.dueAt);
  }

  return next;
}

/**
 * Unlock arrived tasks, then miss any todo task whose deadline has passed. A task is missed
 * at most once because only `todo` tasks transition to `missed`.
 */
export function settle(state: SessionState, scenario: ScenarioDef): void {
  for (const task of scenario.tasks) {
    const taskState = state.tasks[task.id];
    if (taskState && taskState.status === "locked" && task.arrivedAt <= state.clock) {
      taskState.status = "todo";
    }
  }

  for (const task of scenario.tasks) {
    const taskState = state.tasks[task.id];
    if (!taskState || taskState.status !== "todo") continue;
    if (task.dueAt === undefined || task.dueAt > state.clock) continue;

    taskState.status = "missed";
    applyEffects(state, task.onMiss);
    pushTimeline(state, {
      at: task.dueAt,
      kind: "missed-task",
      title: task.title,
      action: task.missedLine ?? "Missed",
    });
  }
}

/**
 * End the simulated day. Safe to call more than once internally: the finished guard plus the
 * status/answer checks keep the fallback settlement idempotent.
 */
export function finishDay(state: SessionState, scenario: ScenarioDef): void {
  if (state.finished) return;

  const workday = scenario.workdayMinutes;
  state.clock = workday;

  // Moving the clock to the end of the day can deliver/unlock tasks and pass their deadlines.
  settle(state, scenario);

  const deliveredChoices = scenario.messages
    .map((message, index) => ({ message, index }))
    .filter(({ message }) => message.choice !== undefined && isDeliveredAt(message.at, workday))
    .sort((a, b) => a.message.at - b.message.at || a.index - b.index);

  for (const { message } of deliveredChoices) {
    const choice = message.choice;
    if (!choice) continue;
    if (state.answeredChoiceIds.includes(choice.id)) continue;

    const fallback = choice.unanswered;
    applyEffects(state, fallback.effects);
    state.decisions.push({
      choiceId: choice.id,
      prompt: choice.prompt,
      optionId: null,
      optionText: null,
      at: workday,
      signal: fallback.signal,
      feedback: fallback.feedback,
      effects: cloneEffects(fallback.effects),
      flags: {},
      clueIdsUsed: [],
    });
    pushTimeline(state, {
      at: workday,
      kind: "missed-decision",
      title: choice.prompt,
      action: "No answer given",
      signal: fallback.signal,
      consequence: fallback.feedback,
    });
  }

  for (const task of scenario.tasks) {
    const taskState = state.tasks[task.id];
    if (!taskState || taskState.status !== "todo") continue;

    taskState.status = "missed";
    applyEffects(state, task.onMiss);
    pushTimeline(state, {
      at: workday,
      kind: "missed-task",
      title: task.title,
      action: task.missedLine ?? "Missed",
    });
  }

  state.finished = true;
  state.finishedAt = new Date().toISOString();
}

export function normalizeCell(cell: string): string {
  return String(cell ?? "").trim().toUpperCase();
}

/** Parse an A1 reference into zero-based column/row indexes. Returns null for malformed refs. */
export function parseA1(cell: string): { col: number; row: number } | null {
  const match = /^([A-Za-z]+)(\d+)$/.exec(String(cell ?? "").trim());
  if (!match) return null;
  let col = 0;
  for (const char of match[1].toUpperCase()) {
    col = col * 26 + (char.charCodeAt(0) - 64);
  }
  const rowNumber = Number(match[2]);
  if (!Number.isFinite(rowNumber) || rowNumber < 1) return null;
  return { col: col - 1, row: rowNumber - 1 };
}

/** Strip currency symbols, thousands separators, percent signs and whitespace before parsing. */
export function parseLooseNumber(raw: string): number {
  const cleaned = String(raw ?? "")
    .replace(/[−–]/g, "-")
    .replace(/[£$€¥₹,\s%]/g, "");
  if (cleaned === "" || cleaned === "-" || cleaned === "+") return Number.NaN;
  return Number(cleaned);
}

/** Build the task failure message, prefixed by the scenario's hint when there is one. */
export function taskFailureMessage(completion: TaskCompletion, reason = "that input does not pass yet"): string {
  const hint = completion.type === "manual" ? undefined : completion.hint;
  return hint ? `${hint} — ${reason}` : reason;
}
