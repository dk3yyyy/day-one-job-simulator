import { formatClock, formatWhen } from "@/lib/format";
import type {
  ChoiceDef,
  ChoiceView,
  ClueView,
  DecisionRecord,
  MessageDef,
  MessageView,
  MetricView,
  OptionView,
  PendingChoiceView,
  ScenarioDef,
  ScenarioMeta,
  SessionState,
  SessionView,
  TaskCompletion,
  TaskCompletionView,
  TaskView,
  ThreadView,
  ToolWorkspace,
} from "@/lib/types";
import { isDeliveredAt, isOptionLocked, isUnread, nextBeat, parseA1 } from "./helpers";

const LOCK_HINT = "Find the context first";

export function buildView(state: SessionState, scenario: ScenarioDef): SessionView {
  const clock = state.clock;

  const decisionsByChoice = new Map<string, DecisionRecord>();
  for (const record of state.decisions) {
    decisionsByChoice.set(record.choiceId, record);
  }
  const answeredChoiceIds = new Set(state.answeredChoiceIds);

  const deliveredMessages = scenario.messages
    .map((message, index) => ({ message, index }))
    .filter(({ message }) => isDeliveredAt(message.at, clock))
    .sort((a, b) => a.message.at - b.message.at || a.index - b.index)
    .map(({ message }) => message);

  const toChoiceView = (choice: ChoiceDef): ChoiceView => {
    const record = decisionsByChoice.get(choice.id);
    const view: ChoiceView = {
      choiceId: choice.id,
      prompt: choice.prompt,
      answered: answeredChoiceIds.has(choice.id) || record !== undefined,
      options: choice.options.map((option) => {
        const locked = isOptionLocked(option, state.cluesFound);
        const optionView: OptionView = {
          id: option.id,
          text: locked ? "Locked until you find the context" : option.text,
          locked,
        };
        if (locked) optionView.lockHint = LOCK_HINT;
        return optionView;
      }),
    };
    if (record !== undefined) view.answeredOptionId = record.optionId;
    return view;
  };

  const toMessageView = (message: MessageDef): MessageView => {
    const colleague = scenario.colleagues.find((candidate) => candidate.id === message.from);
    const view: MessageView = {
      id: message.id,
      threadId: message.threadId,
      channel: message.channel,
      from: message.from,
      fromName: message.fromName ?? colleague?.name ?? message.from,
      at: message.at,
      timeLabel: formatWhen(message.at),
      text: message.text,
      unread: isUnread(message, state),
    };
    if (message.clueId !== undefined) {
      view.clueId = message.clueId;
      view.clueFound = state.cluesFound.includes(message.clueId);
    }
    if (message.choice) view.choice = toChoiceView(message.choice);
    return view;
  };

  const messagesByThread = new Map<string, MessageView[]>();
  for (const message of deliveredMessages) {
    const view = toMessageView(message);
    const existing = messagesByThread.get(message.threadId);
    if (existing) existing.push(view);
    else messagesByThread.set(message.threadId, [view]);
  }

  const threads: ThreadView[] = [];
  for (const thread of scenario.threads) {
    const messages = messagesByThread.get(thread.id);
    if (!messages || messages.length === 0) continue;

    const threadView: ThreadView = {
      id: thread.id,
      channel: thread.channel,
      title: thread.title,
      messages,
      unreadCount: messages.filter((message) => message.unread).length,
      lastAt: messages[messages.length - 1].at,
    };
    if (thread.subtitle !== undefined) threadView.subtitle = thread.subtitle;
    threads.push(threadView);
  }

  const threadById = new Map(scenario.threads.map((thread) => [thread.id, thread]));
  const choices: PendingChoiceView[] = [];
  const seenChoices = new Set<string>();
  for (const message of deliveredMessages) {
    const choice = message.choice;
    if (!choice) continue;
    if (answeredChoiceIds.has(choice.id) || decisionsByChoice.has(choice.id)) continue;
    if (seenChoices.has(choice.id)) continue;
    seenChoices.add(choice.id);

    const thread = threadById.get(message.threadId);
    choices.push({
      choiceId: choice.id,
      prompt: choice.prompt,
      source: message.channel,
      threadId: message.threadId,
      threadTitle: thread?.title ?? message.threadId,
      messageId: message.id,
      options: choice.options
        .filter((option) => !isOptionLocked(option, state.cluesFound))
        .map((option) => ({ id: option.id, text: option.text, locked: false })),
    });
  }

  const tasks: TaskView[] = [];
  for (const task of scenario.tasks) {
    if (task.arrivedAt > clock) continue;
    const taskState = state.tasks[task.id];
    const taskView: TaskView = {
      id: task.id,
      title: task.title,
      detail: task.detail,
      priority: task.priority,
      status: taskState?.status ?? "todo",
      tool: task.tool,
      completion: publicCompletion(task.completion),
    };
    if (task.dueAt !== undefined) {
      taskView.dueAt = task.dueAt;
      taskView.dueLabel = formatClock(task.dueAt);
    }
    if (taskState?.lastError !== undefined) taskView.lastError = taskState.lastError;
    tasks.push(taskView);
  }

  const metrics: MetricView[] = scenario.metrics.map((metric) => {
    const value = state.metrics[metric.id] ?? metric.value;
    const metricView: MetricView = {
      id: metric.id,
      label: metric.label,
      value,
      baseline: metric.value,
      delta: value - metric.value,
      format: metric.format,
      higherIsBetter: metric.higherIsBetter,
    };
    if (metric.unit !== undefined) metricView.unit = metric.unit;
    if (metric.hint !== undefined) metricView.hint = metric.hint;
    return metricView;
  });

  const clues: ClueView[] = scenario.clues.map((clue) => ({
    id: clue.id,
    label: clue.label,
    where: clue.where,
    found: state.cluesFound.includes(clue.id),
  }));

  const meta: ScenarioMeta = {
    id: scenario.id,
    title: scenario.title,
    role: scenario.role,
    roleFamily: scenario.roleFamily,
    company: structuredClone(scenario.company),
    brief: scenario.brief,
    colleagues: structuredClone(scenario.colleagues),
    managerId: scenario.managerId,
    workdayMinutes: scenario.workdayMinutes,
    recruiterBlurb: scenario.recruiterBlurb,
    origin: scenario.origin ?? "seed",
  };
  if (scenario.simulationNotice !== undefined) meta.simulationNotice = scenario.simulationNotice;
  if (scenario.sources !== undefined) meta.sources = structuredClone(scenario.sources);

  const view: SessionView = {
    sessionId: state.sessionId,
    clock,
    clockLabel: formatClock(clock),
    finished: state.finished,
    scenario: meta,
    threads,
    tasks,
    metrics,
    clues,
    choices,
    timeline: structuredClone(state.timeline),
    tools: applyToolEdits(state, scenario),
  };

  if (!state.finished) {
    const next = nextBeat(state, scenario);
    if (next > clock) {
      view.nextEventAt = next;
      view.nextEventLabel = formatClock(next);
    }
  }

  return view;
}

/** Deep-clone the scenario workspace and fold the player's saved edits into it. */
function applyToolEdits(state: SessionState, scenario: ScenarioDef): ToolWorkspace {
  const tools = structuredClone(scenario.tools);

  for (const sheet of tools.sheets) {
    const edits = state.toolEdits.sheets[sheet.id];
    if (!edits) continue;
    for (const [cell, value] of Object.entries(edits)) {
      const position = parseA1(cell);
      if (!position) continue;
      if (position.row < 0 || position.row >= sheet.rows.length) continue;
      if (position.col < 0 || position.col >= sheet.columns.length) continue;
      const column = sheet.columns[position.col];
      sheet.rows[position.row][column.key] = value;
    }
  }

  for (const file of tools.files) {
    const edited = state.toolEdits.files[file.id];
    if (edited !== undefined) file.content = edited;
  }

  for (const collection of tools.crm) {
    const collectionEdits = state.toolEdits.crm[collection.id];
    if (!collectionEdits) continue;
    for (const record of collection.records) {
      const recordEdits = collectionEdits[record.id];
      if (!recordEdits) continue;
      for (const [field, value] of Object.entries(recordEdits)) {
        const allowed = collection.fields.some((candidate) => candidate.key === field);
        if (!allowed) continue;
        record[field] = value;
      }
    }
  }

  return tools;
}

/** Drops the validation answer key before a task crosses to the browser. */
function publicCompletion(completion: TaskCompletion): TaskCompletionView {
  switch (completion.type) {
    case "spreadsheet-cell":
      return { type: "spreadsheet-cell", sheetId: completion.sheetId, cell: completion.cell, hint: completion.hint };
    case "code-check":
      return { type: "code-check", fileId: completion.fileId, hint: completion.hint };
    case "crm-field":
      return {
        type: "crm-field",
        collectionId: completion.collectionId,
        recordId: completion.recordId,
        field: completion.field,
        hint: completion.hint,
      };
    default:
      return { type: "manual" };
  }
}
