import {
  Inbox,
  LayoutDashboard,
  ListTodo,
  MessageCircle,
  SquareTerminal,
  type LucideIcon,
} from "lucide-react";
import type {
  Priority,
  SheetData,
  TaskCompletion,
  TaskDef,
  TaskInput,
  ToolWorkspace,
} from "@/lib/types";

/** Shared focus treatment so every control is keyboard-visible on the dark shell. */
export const FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-[#7aa7ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070b14]";

export type AppId = "chat" | "inbox" | "tasks" | "workspace" | "dashboard";

export interface AppMeta {
  id: AppId;
  label: string;
  Icon: LucideIcon;
}

export const APP_META: AppMeta[] = [
  { id: "chat", label: "Chat", Icon: MessageCircle },
  { id: "inbox", label: "Inbox", Icon: Inbox },
  { id: "tasks", label: "Tasks", Icon: ListTodo },
  { id: "workspace", label: "Workspace", Icon: SquareTerminal },
  { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
];

export function appMeta(id: AppId): AppMeta {
  return APP_META.find((app) => app.id === id) ?? APP_META[0];
}

export interface ActionOutcome {
  ok: boolean;
  error?: string;
}

export type AnswerHandler = (choiceId: string, optionId: string) => Promise<ActionOutcome>;
export type CompleteTaskHandler = (taskId: string, input?: TaskInput) => Promise<ActionOutcome>;

export const PRIORITY_META: Record<Priority, { label: string; tone: "neutral" | "accent" | "warn" | "bad" }> = {
  urgent: { label: "Urgent", tone: "bad" },
  high: { label: "High", tone: "warn" },
  medium: { label: "Medium", tone: "accent" },
  low: { label: "Low", tone: "neutral" },
};

export const TOOL_LABELS: Record<TaskDef["tool"], string> = {
  none: "Manual",
  spreadsheet: "Sheets",
  code: "Code",
  crm: "CRM",
};

/* ------------------------------------------------------------------ */
/* Workspace tabs                                                      */
/* ------------------------------------------------------------------ */

export interface WorkspaceTabInfo {
  key: string;
  kind: "sheet" | "code" | "crm";
  id: string;
  label: string;
}

export function workspaceTabs(tools: ToolWorkspace): WorkspaceTabInfo[] {
  const sheets = tools.sheets ?? [];
  const files = tools.files ?? [];
  const crm = tools.crm ?? [];
  return [
    ...sheets.map((sheet) => ({ key: `sheet:${sheet.id}`, kind: "sheet" as const, id: sheet.id, label: sheet.name })),
    ...files.map((file) => ({ key: `code:${file.id}`, kind: "code" as const, id: file.id, label: file.filename })),
    ...crm.map((collection) => ({ key: `crm:${collection.id}`, kind: "crm" as const, id: collection.id, label: collection.name })),
  ];
}

/* ------------------------------------------------------------------ */
/* Spreadsheet helpers (A1 notation, row 1 = first data row)           */
/* ------------------------------------------------------------------ */

export function columnLetters(index: number): string {
  let n = index + 1;
  let out = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

export function cellRefFor(rowIndex: number, colIndex: number): string {
  return `${columnLetters(colIndex)}${rowIndex + 1}`;
}

export function parseCellRef(ref: string): { col: number; row: number } | null {
  const match = /^([A-Za-z]+)(\d+)$/.exec(ref.trim());
  if (!match) return null;
  let col = 0;
  for (const ch of match[1].toUpperCase()) {
    col = col * 26 + (ch.charCodeAt(0) - 64);
  }
  const row = Number(match[2]);
  if (!Number.isFinite(row) || row < 1) return null;
  return { col: col - 1, row };
}

export function cellText(value: string | number | boolean | undefined | null): string {
  if (value === undefined || value === null) return "";
  return String(value);
}

export function getSheetCellValue(sheet: SheetData, ref: string): string {
  const pos = parseCellRef(ref);
  if (!pos) return "";
  const column = sheet.columns[pos.col];
  const row = sheet.rows[pos.row - 1];
  if (!column || !row) return "";
  return cellText(row[column.key]);
}

export function completionHint(completion: TaskCompletion): string | undefined {
  return completion.type === "manual" ? undefined : completion.hint;
}

/** Currency-ish numbers in sheets read best with two decimals ("74.80", not "74.8"). */
export function displayCell(
  value: string | number | boolean | undefined | null,
  label: string,
): string {
  if (typeof value === "number" && /amount|price|cost|revenue|budget|£/i.test(label)) {
    return value.toFixed(2);
  }
  return cellText(value);
}
