/**
 * Shared contracts for Day One (the job simulator).
 *
 * Everything in `src/lib/scenarios`, `src/lib/engine`, `src/lib/db` and the UI
 * depends on these types. Change them deliberately.
 */

export type RoleFamily = "support" | "engineering" | "analytics" | "general";

/** How good a single decision was for the business. Shown on the recruiter timeline. */
export type Signal = "strong" | "sound" | "weak" | "risky";

export type MetricFormat = "currency" | "number" | "percent" | "score";

export type Priority = "low" | "medium" | "high" | "urgent";

/* ------------------------------------------------------------------ */
/* Company, people, metrics                                            */
/* ------------------------------------------------------------------ */

export interface CompanyDef {
  name: string;
  oneLiner: string;
  industry: string;
  /** True when the company is a real, public business. */
  isReal: boolean;
  size?: string;
}

export interface Colleague {
  id: string;
  name: string;
  role: string;
  /** Two-letter initials, used by the avatar. */
  initials?: string;
  /** Tailwind-safe hue name or hex used for the avatar tint. */
  tint?: string;
}

export interface MetricDef {
  id: string;
  label: string;
  /** Baseline value at 09:00. */
  value: number;
  format: MetricFormat;
  /** Currency symbol or suffix, e.g. "£", "h", "pts". */
  unit?: string;
  higherIsBetter: boolean;
  hint?: string;
}

export interface MetricEffect {
  metricId: string;
  delta: number;
  /** Optional one-line reason, surfaced in the results view. */
  note?: string;
}

/* ------------------------------------------------------------------ */
/* Tools: the job's workspace                                          */
/* ------------------------------------------------------------------ */

export interface SheetColumn {
  key: string;
  label: string;
}

export interface SheetData {
  id: string;
  name: string;
  columns: SheetColumn[];
  rows: Record<string, string | number>[];
  /** Cells the player may edit, e.g. ["C4", "C5"] in A1 notation (row 1 = first data row). */
  editableCells?: string[];
}

export interface CodeFile {
  id: string;
  filename: string;
  language: "ts" | "js" | "py" | "sql" | "json" | "text";
  content: string;
  note?: string;
  editable: boolean;
}

export interface CrmField {
  key: string;
  label: string;
}

export interface CrmCollection {
  id: string;
  name: string;
  fields: CrmField[];
  records: (Record<string, string | number | boolean> & { id: string })[];
  editableFields?: string[];
}

export interface ToolWorkspace {
  sheets: SheetData[];
  files: CodeFile[];
  crm: CrmCollection[];
}

/* ------------------------------------------------------------------ */
/* Decisions                                                           */
/* ------------------------------------------------------------------ */

export interface ChoiceOption {
  id: string;
  /** What the player commits to, in the first person. */
  text: string;
  signal: Signal;
  effects: MetricEffect[];
  /** Explanation shown on the results screen and inside the timeline. */
  feedback: string;
  /** Optional one-line summary for the timeline; defaults to `text`. */
  timelineLabel?: string;
  /** Minutes the response takes off the clock. Defaults to 10. */
  costMin?: number;
  /** Only offered once the matching clue has been found. */
  requiresClue?: string;
  flags?: Record<string, string | number | boolean>;
}

export interface ChoiceFallback {
  signal: Signal;
  effects: MetricEffect[];
  feedback: string;
}

export interface ChoiceDef {
  id: string;
  /** The situation or question the player has to respond to. */
  prompt: string;
  options: ChoiceOption[];
  /** Applied when the day ends without an answer. */
  unanswered: ChoiceFallback;
}

/* ------------------------------------------------------------------ */
/* Messages, threads, tasks, clues                                     */
/* ------------------------------------------------------------------ */

export interface ThreadDef {
  id: string;
  channel: "chat" | "email";
  /** Display name: a colleague for chat, a subject for email. */
  title: string;
  subtitle?: string;
}

export interface MessageDef {
  id: string;
  threadId: string;
  channel: "chat" | "email";
  /** Colleague id (chat) or the sender's display string (email). */
  from: string;
  fromName?: string;
  /** Minutes from 09:00. Negative values are history (yesterday, last week). */
  at: number;
  text: string;
  /** Reading this message reveals the clue with this id. */
  clueId?: string;
  /** A decision attached to this message. */
  choice?: ChoiceDef;
  /** Overrides the default unread state (events default true, history false). */
  unread?: boolean;
}

export interface ClueDef {
  id: string;
  /** Short label, e.g. "Old thread: Guji lot delivery date". */
  label: string;
  /** Where it lives, e.g. "Inbox · Supplier thread". */
  where: string;
}

export type TaskCompletion =
  | { type: "manual" }
  | {
      type: "spreadsheet-cell";
      sheetId: string;
      /** A1-style cell reference, row 1 = first data row. */
      cell: string;
      expected: number;
      tolerance?: number;
      hint?: string;
    }
  | {
      type: "code-check";
      fileId: string;
      /** Every pattern must match the submitted file content. */
      mustMatch: string[];
      /** No pattern may match. */
      mustNotMatch?: string[];
      hint?: string;
    }
  | {
      type: "crm-field";
      collectionId: string;
      recordId: string;
      field: string;
      expected: string;
      hint?: string;
    };

export interface TaskDef {
  id: string;
  title: string;
  detail: string;
  priority: Priority;
  /** Minutes from 09:00 when the task lands on the board. 0 = there at start. */
  arrivedAt: number;
  /** Minutes from 09:00. Missing it applies `onMiss`. */
  dueAt?: number;
  tool: "none" | "spreadsheet" | "code" | "crm";
  completion: TaskCompletion;
  /** Applied when the task is completed. */
  reward?: MetricEffect[];
  /** Applied when the day passes `dueAt` with the task not done. */
  onMiss?: MetricEffect[];
  doneLine?: string;
  missedLine?: string;
}

/* ------------------------------------------------------------------ */
/* Scenario                                                            */
/* ------------------------------------------------------------------ */

/** Card shown on the landing page for a scenario. */
export interface ScenarioCardView {
  id: string;
  title: string;
  role: string;
  company: string;
  oneLiner: string;
  industry: string;
  roleFamily: RoleFamily;
  isReal: boolean;
  origin: string;
}

export interface ScenarioBrief {
  role: string;
  company: string;
  /** Optional extra context, e.g. "fintech, 40 people". */
  note?: string;
}

export interface ScenarioDef {
  id: string;
  title: string;
  role: string;
  roleFamily: RoleFamily;
  company: CompanyDef;
  /** Short day intro: who you are and what you own today. */
  brief: string;
  /** Required when company.isReal: "Simulation based on public information…" */
  simulationNotice?: string;
  colleagues: Colleague[];
  managerId: string;
  /** Length of the compressed day in minutes. Default 480 (09:00–17:00). */
  workdayMinutes: number;
  metrics: MetricDef[];
  tools: ToolWorkspace;
  threads: ThreadDef[];
  messages: MessageDef[];
  tasks: TaskDef[];
  clues: ClueDef[];
  /** One line telling a recruiter how to read this scenario's signals. */
  recruiterBlurb: string;
  /** Optional public sources, for real companies. */
  sources?: { label: string; url?: string }[];
  /** "seed" for bundled scenarios, "custom" for generated ones. */
  origin?: "seed" | "custom" | "template";
}

/* ------------------------------------------------------------------ */
/* Live state (persisted in SQLite)                                    */
/* ------------------------------------------------------------------ */

export interface TimelineEntry {
  id: string;
  /** Minutes from 09:00 when this happened. */
  at: number;
  kind: "decision" | "missed-decision" | "task" | "missed-task" | "clue";
  title: string;
  /** What the player did. */
  action?: string;
  signal?: Signal;
  consequence?: string;
  clueLabel?: string;
}

export interface DecisionRecord {
  choiceId: string;
  prompt: string;
  optionId: string | null;
  optionText: string | null;
  at: number;
  signal: Signal;
  feedback: string;
  effects: MetricEffect[];
  flags: Record<string, string | number | boolean>;
  clueIdsUsed: string[];
}

export interface TaskState {
  status: "locked" | "todo" | "done" | "missed";
  doneAt?: number;
  attempts: number;
  lastError?: string;
}

export interface ToolEdits {
  sheets: Record<string, Record<string, string>>;
  files: Record<string, string>;
  crm: Record<string, Record<string, Record<string, string>>>;
}

export interface SessionState {
  sessionId: string;
  scenarioId: string;
  clock: number;
  finished: boolean;
  metrics: Record<string, number>;
  readMessageIds: string[];
  cluesFound: string[];
  tasks: Record<string, TaskState>;
  answeredChoiceIds: string[];
  decisions: DecisionRecord[];
  timeline: TimelineEntry[];
  toolEdits: ToolEdits;
  flags: Record<string, string | number | boolean>;
  startedAt: string;
  finishedAt?: string;
  /** Monotonic counter for ids of timeline entries. */
  seq: number;
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

export type TaskInput =
  | { type: "manual" }
  | { type: "spreadsheet-cell"; sheetId: string; cell: string; value: string }
  | { type: "code-check"; fileId: string; content: string }
  | { type: "crm-field"; collectionId: string; recordId: string; field: string; value: string };

export type SessionAction =
  | { type: "advance" }
  | { type: "read"; messageId: string }
  | { type: "answer"; choiceId: string; optionId: string }
  | { type: "complete-task"; taskId: string; input?: TaskInput }
  | { type: "edit-sheet"; sheetId: string; cell: string; value: string }
  | { type: "edit-file"; fileId: string; content: string }
  | { type: "edit-crm"; collectionId: string; recordId: string; field: string; value: string }
  | { type: "end-day" };

export type ActionResult =
  | { ok: true; state: SessionState }
  | { ok: false; error: string };

/* ------------------------------------------------------------------ */
/* Views (what the UI receives)                                        */
/* ------------------------------------------------------------------ */

export interface OptionView {
  id: string;
  text: string;
  /** Locked until a clue is found; locked options are hidden by the UI. */
  locked: boolean;
  lockHint?: string;
}

export interface ChoiceView {
  choiceId: string;
  prompt: string;
  answered: boolean;
  answeredOptionId?: string | null;
  options: OptionView[];
}

export interface MessageView {
  id: string;
  threadId: string;
  channel: "chat" | "email";
  from: string;
  fromName: string;
  at: number;
  timeLabel: string;
  text: string;
  unread: boolean;
  clueId?: string;
  clueFound?: boolean;
  choice?: ChoiceView;
}

export interface ThreadView {
  id: string;
  channel: "chat" | "email";
  title: string;
  subtitle?: string;
  messages: MessageView[];
  unreadCount: number;
  lastAt: number;
}

/** What the browser may know about how a task is checked: never the expected answer. */
export type TaskCompletionView =
  | { type: "manual" }
  | { type: "spreadsheet-cell"; sheetId: string; cell: string; hint?: string }
  | { type: "code-check"; fileId: string; hint?: string }
  | { type: "crm-field"; collectionId: string; recordId: string; field: string; hint?: string };

export interface TaskView {
  id: string;
  title: string;
  detail: string;
  priority: Priority;
  status: TaskState["status"];
  dueAt?: number;
  dueLabel?: string;
  tool: TaskDef["tool"];
  completion: TaskCompletionView;
  lastError?: string;
}

export interface MetricView {
  id: string;
  label: string;
  value: number;
  baseline: number;
  delta: number;
  format: MetricFormat;
  unit?: string;
  higherIsBetter: boolean;
  hint?: string;
}

export interface ClueView {
  id: string;
  label: string;
  where: string;
  found: boolean;
}

export interface ScenarioMeta {
  id: string;
  title: string;
  role: string;
  roleFamily: RoleFamily;
  company: CompanyDef;
  brief: string;
  simulationNotice?: string;
  colleagues: Colleague[];
  managerId: string;
  workdayMinutes: number;
  recruiterBlurb: string;
  sources?: { label: string; url?: string }[];
  origin: NonNullable<ScenarioDef["origin"]>;
}

export interface PendingChoiceView {
  choiceId: string;
  prompt: string;
  source: "chat" | "email";
  threadId: string;
  threadTitle: string;
  messageId: string;
  options: OptionView[];
}

export interface SessionView {
  sessionId: string;
  clock: number;
  clockLabel: string;
  nextEventAt?: number;
  nextEventLabel?: string;
  finished: boolean;
  scenario: ScenarioMeta;
  threads: ThreadView[];
  tasks: TaskView[];
  metrics: MetricView[];
  clues: ClueView[];
  choices: PendingChoiceView[];
  timeline: TimelineEntry[];
  tools: ToolWorkspace;
  /** Wired in by the API layer: "mock" unless an LLM provider is configured. */
  generator?: { kind: "mock" | "llm"; label: string };
}

/* ------------------------------------------------------------------ */
/* Results                                                             */
/* ------------------------------------------------------------------ */

export interface ResultMetric {
  id: string;
  label: string;
  baseline: number;
  final: number;
  delta: number;
  format: MetricFormat;
  unit?: string;
  higherIsBetter: boolean;
  /** true = moved in the better direction, null = unchanged. */
  good: boolean | null;
  hint?: string;
}

export interface ResultsStats {
  decisionsTotal: number;
  decisionsAnswered: number;
  cluesFound: number;
  cluesTotal: number;
  tasksTotal: number;
  tasksDone: number;
  tasksMissed: number;
  signals: Record<Signal, number>;
}

export interface Results {
  sessionId: string;
  scenarioId: string;
  title: string;
  role: string;
  company: string;
  isReal: boolean;
  simulationNotice?: string;
  finished: boolean;
  finishedAt?: string;
  metrics: ResultMetric[];
  decisions: DecisionRecord[];
  timeline: TimelineEntry[];
  stats: ResultsStats;
  headline: string;
  summary: string[];
  /** Short label describing the decision profile, e.g. "Evidence-first". */
  profileLabel: string;
  /** Deterministic plain-text summary the recruiter view can copy or export. */
  recruiterSummary: string;
}
