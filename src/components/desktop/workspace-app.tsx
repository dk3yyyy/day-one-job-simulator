"use client";

import { useState } from "react";
import { FileCode, ListChecks, Table2, Users } from "lucide-react";
import { Badge, Button, EmptyState, Spinner, cx } from "@/components/ui";
import type {
  CodeFile,
  CrmCollection,
  SessionView,
  SheetData,
  TaskInput,
  TaskView,
} from "@/lib/types";
import {
  FOCUS_RING,
  cellRefFor,
  cellText,
  columnLetters,
  completionHint,
  getSheetCellValue,
  workspaceTabs,
  type CompleteTaskHandler,
  type WorkspaceTabInfo,
} from "./helpers";

interface WorkspaceAppProps {
  view: SessionView;
  busy: boolean;
  activeTabKey: string | null;
  onSelectTab: (key: string) => void;
  focusRecord: { collectionId: string; recordId: string } | null;
  sheetEdits: Record<string, Record<string, string>>;
  onSheetEdit: (sheetId: string, cell: string, value: string) => void;
  fileEdits: Record<string, string>;
  onFileEdit: (fileId: string, content: string) => void;
  crmEdits: Record<string, Record<string, Record<string, string>>>;
  onCrmEdit: (collectionId: string, recordId: string, field: string, value: string) => void;
  onComplete: CompleteTaskHandler;
}

interface PanelCommonProps {
  pendingTasks: TaskView[];
  busy: boolean;
  submittingId: string | null;
  errors: Record<string, string>;
  onSubmit: (task: TaskView, input: TaskInput) => void;
}

function TabIcon({ kind }: { kind: WorkspaceTabInfo["kind"] }) {
  if (kind === "sheet") return <Table2 size={14} aria-hidden />;
  if (kind === "code") return <FileCode size={14} aria-hidden />;
  return <Users size={14} aria-hidden />;
}

function TaskBar({
  title,
  hint,
  error,
  actionLabel,
  onAction,
  submitting = false,
  buttonDisabled = false,
}: {
  title: string;
  hint?: string;
  error?: string;
  actionLabel?: string;
  onAction?: () => void;
  submitting?: boolean;
  buttonDisabled?: boolean;
}) {
  return (
    <div className="rounded-xl border border-[#7aa7ff]/25 bg-[#7aa7ff]/[0.07] px-3.5 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <p className="flex items-start gap-2 text-[13px] font-medium leading-snug text-white/90">
            <ListChecks size={14} className="mt-0.5 shrink-0 text-[#a9c4ff]" aria-hidden />
            <span>{title}</span>
          </p>
          {hint && <p className="mt-1 pl-6 text-xs leading-relaxed text-[#8b93a7]">{hint}</p>}
        </div>
        {actionLabel && onAction && (
          <Button
            type="button"
            size="sm"
            onClick={onAction}
            disabled={buttonDisabled}
            className={cx("shrink-0", FOCUS_RING)}
          >
            {submitting && <Spinner className="h-3.5 w-3.5" />}
            {actionLabel}
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-2 pl-6 text-xs leading-relaxed text-[#ffb3b3]">
          {error}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sheets                                                              */
/* ------------------------------------------------------------------ */

function SheetPanel({
  sheet,
  sheetEdits,
  onEdit,
  pendingTasks,
  busy,
  submittingId,
  errors,
  onSubmit,
}: PanelCommonProps & {
  sheet: SheetData;
  sheetEdits: Record<string, string> | undefined;
  onEdit: (sheetId: string, cell: string, value: string) => void;
}) {
  const editableSet = new Set((sheet.editableCells ?? []).map((ref) => ref.toUpperCase()));
  const tasks = pendingTasks.filter(
    (task) => task.completion.type === "spreadsheet-cell" && task.completion.sheetId === sheet.id,
  );
  const requiredCells = new Set<string>();
  for (const task of tasks) {
    if (task.completion.type === "spreadsheet-cell") requiredCells.add(task.completion.cell.toUpperCase());
  }
  const edits = sheetEdits ?? {};
  const valueFor = (ref: string) => edits[ref.toUpperCase()] ?? getSheetCellValue(sheet, ref);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8b93a7]">
          Spreadsheet
        </span>
        <span className="text-[13px] font-medium text-white/85">{sheet.name}</span>
        {editableSet.size > 0 && (
          <span className="text-[11px] text-[#8b93a7]">· shaded cells are editable</span>
        )}
      </div>

      {tasks.map((task) => {
        const completion = task.completion;
        if (completion.type !== "spreadsheet-cell") return null;
        const cell = completion.cell;
        return (
          <TaskBar
            key={task.id}
            title={task.title}
            hint={completionHint(completion)}
            actionLabel="Check & submit"
            submitting={submittingId === task.id}
            buttonDisabled={busy || submittingId !== null}
            error={errors[task.id] ?? task.lastError}
            onAction={() =>
              onSubmit(task, {
                type: "spreadsheet-cell",
                sheetId: sheet.id,
                cell,
                value: valueFor(cell),
              })
            }
          />
        );
      })}

      <div className="overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full min-w-[560px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.04]">
              <th scope="col" className="w-10 px-3 py-2 font-mono text-[10px] font-normal text-[#8b93a7]">
                #
              </th>
              {sheet.columns.map((column, colIndex) => (
                <th key={column.key} scope="col" className="px-3 py-1.5 align-bottom">
                  <span className="block font-mono text-[10px] font-normal text-[#8b93a7]/70">
                    {columnLetters(colIndex)}
                  </span>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#8b93a7]">
                    {column.label}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sheet.rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="border-b border-white/[0.06] last:border-0">
                <td className="px-3 py-1.5 font-mono text-[11px] text-[#8b93a7]">{rowIndex + 1}</td>
                {sheet.columns.map((column, colIndex) => {
                  const ref = cellRefFor(rowIndex, colIndex);
                  const editable = editableSet.has(ref);
                  const required = requiredCells.has(ref);
                  return (
                    <td
                      key={column.key}
                      className={cx("px-3 py-1.5 align-middle", required && "bg-[#7aa7ff]/[0.06]")}
                    >
                      {editable ? (
                        <input
                          type="text"
                          value={valueFor(ref)}
                          onChange={(event) => onEdit(sheet.id, ref, event.target.value)}
                          aria-label={`${column.label}, row ${rowIndex + 1} (${ref})`}
                          spellCheck={false}
                          className={cx(
                            "h-8 w-full min-w-[72px] rounded-lg border px-2 font-mono text-[12px] text-white/90 outline-none transition-colors placeholder:text-white/30 focus-visible:ring-2 focus-visible:ring-[#7aa7ff]/60",
                            required
                              ? "border-[#7aa7ff]/60 bg-[#7aa7ff]/[0.1]"
                              : "border-white/10 bg-[#050a14]/60 focus:border-[#7aa7ff]/50",
                          )}
                        />
                      ) : (
                        <span
                          className={cx(
                            "block px-0.5 font-mono text-[12px]",
                            required ? "font-semibold text-white" : "text-white/75",
                          )}
                        >
                          {cellText(row[column.key])}
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
            {sheet.rows.length === 0 && (
              <tr>
                <td
                  colSpan={sheet.columns.length + 1}
                  className="px-3 py-6 text-center text-xs text-[#8b93a7]"
                >
                  This sheet is empty.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Code                                                                */
/* ------------------------------------------------------------------ */

function CodePanel({
  file,
  fileEdits,
  onEdit,
  pendingTasks,
  busy,
  submittingId,
  errors,
  onSubmit,
}: PanelCommonProps & {
  file: CodeFile;
  fileEdits: string | undefined;
  onEdit: (fileId: string, content: string) => void;
}) {
  const content = fileEdits ?? file.content;
  const tasks = pendingTasks.filter(
    (task) => task.completion.type === "code-check" && task.completion.fileId === file.id,
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8b93a7]">Code</span>
        <span className="font-mono text-xs text-white/80">{file.filename}</span>
        <Badge tone="neutral">{file.language}</Badge>
        {!file.editable && <Badge tone="warn">Read only</Badge>}
      </div>
      {file.note && <p className="-mt-1 text-xs leading-relaxed text-[#8b93a7]">{file.note}</p>}

      {tasks.map((task) => {
        const completion = task.completion;
        if (completion.type !== "code-check") return null;
        return (
          <TaskBar
            key={task.id}
            title={task.title}
            hint={completionHint(completion)}
            actionLabel="Run check & submit"
            submitting={submittingId === task.id}
            buttonDisabled={busy || submittingId !== null}
            error={errors[task.id] ?? task.lastError}
            onAction={() => onSubmit(task, { type: "code-check", fileId: file.id, content })}
          />
        );
      })}

      {file.editable ? (
        <textarea
          value={content}
          onChange={(event) => onEdit(file.id, event.target.value)}
          aria-label={`${file.filename} source code`}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          wrap="off"
          className="min-h-[300px] flex-1 resize-y rounded-xl border border-white/10 bg-[#050a14]/70 p-4 font-mono text-[12.5px] leading-relaxed text-white/90 outline-none transition-colors focus:border-[#7aa7ff]/50 focus-visible:ring-2 focus-visible:ring-[#7aa7ff]/60"
        />
      ) : (
        <pre className="min-h-[220px] flex-1 overflow-auto rounded-xl border border-white/10 bg-[#050a14]/70 p-4 font-mono text-[12.5px] leading-relaxed text-white/80">
          {file.content}
        </pre>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* CRM                                                                 */
/* ------------------------------------------------------------------ */

function CrmPanel({
  collection,
  crmEdits,
  onEdit,
  focusRecord,
  pendingTasks,
  busy,
  submittingId,
  errors,
  onSubmit,
}: PanelCommonProps & {
  collection: CrmCollection;
  crmEdits: Record<string, Record<string, string>> | undefined;
  onEdit: (collectionId: string, recordId: string, field: string, value: string) => void;
  focusRecord: { collectionId: string; recordId: string } | null;
}) {
  const editableFields = new Set(collection.editableFields ?? []);
  const tasks = pendingTasks.filter(
    (task) => task.completion.type === "crm-field" && task.completion.collectionId === collection.id,
  );
  const edits = crmEdits ?? {};
  const valueFor = (recordId: string, field: string, fallback: string | number | boolean | undefined) =>
    edits[recordId]?.[field] ?? cellText(fallback);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
      <div className="flex flex-wrap items-baseline gap-2">
        <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8b93a7]">CRM</span>
        <span className="text-[13px] font-medium text-white/85">{collection.name}</span>
        <span className="text-[11px] text-[#8b93a7]">
          · {collection.records.length} record{collection.records.length === 1 ? "" : "s"}
        </span>
      </div>

      {tasks.map((task) => (
        <TaskBar key={task.id} title={task.title} hint={completionHint(task.completion)} />
      ))}

      <div className="overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.04]">
              {collection.fields.map((field) => (
                <th
                  key={field.key}
                  scope="col"
                  className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#8b93a7]"
                >
                  {field.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {collection.records.map((record) => {
              const focused =
                focusRecord?.collectionId === collection.id && focusRecord.recordId === record.id;
              return (
                <tr
                  key={record.id}
                  className={cx(
                    "border-b border-white/[0.06] last:border-0",
                    focused && "bg-[#7aa7ff]/[0.05]",
                  )}
                >
                  {collection.fields.map((field) => {
                    const task = tasks.find(
                      (candidate) =>
                        candidate.completion.type === "crm-field" &&
                        candidate.completion.recordId === record.id &&
                        candidate.completion.field === field.key,
                    );
                    const required = Boolean(task);
                    const localEditable = editableFields.has(field.key);
                    const value = valueFor(record.id, field.key, record[field.key]);
                    const errorText = task ? errors[task.id] ?? task.lastError : undefined;
                    const inputClass = cx(
                      "h-9 w-full min-w-[140px] rounded-lg border px-2.5 text-[13px] text-white/90 outline-none transition-colors placeholder:text-white/30 focus-visible:ring-2 focus-visible:ring-[#7aa7ff]/60",
                      required
                        ? "border-[#7aa7ff]/60 bg-[#7aa7ff]/[0.1]"
                        : "border-white/10 bg-[#050a14]/60 focus:border-[#7aa7ff]/50",
                    );
                    return (
                      <td
                        key={field.key}
                        className={cx("px-3 py-2 align-top", required && "bg-[#7aa7ff]/[0.05]")}
                      >
                        {required && task ? (
                          <div className="flex min-w-[168px] max-w-[280px] flex-col gap-1.5">
                            <input
                              type="text"
                              value={value}
                              onChange={(event) =>
                                onEdit(collection.id, record.id, field.key, event.target.value)
                              }
                              aria-label={`${field.label} for ${record.id}`}
                              spellCheck={false}
                              className={inputClass}
                            />
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => {
                                const completion = task.completion;
                                if (completion.type !== "crm-field") return;
                                onSubmit(task, {
                                  type: "crm-field",
                                  collectionId: collection.id,
                                  recordId: record.id,
                                  field: field.key,
                                  value,
                                });
                              }}
                              disabled={busy || submittingId !== null}
                              className={cx("self-start", FOCUS_RING)}
                            >
                              {submittingId === task.id && <Spinner className="h-3.5 w-3.5" />}
                              Save & submit
                            </Button>
                            {errorText && (
                              <p role="alert" className="text-[11px] leading-snug text-[#ffb3b3]">
                                {errorText}
                              </p>
                            )}
                          </div>
                        ) : localEditable ? (
                          <input
                            type="text"
                            value={value}
                            onChange={(event) =>
                              onEdit(collection.id, record.id, field.key, event.target.value)
                            }
                            aria-label={`${field.label} for ${record.id}`}
                            spellCheck={false}
                            className={inputClass}
                          />
                        ) : (
                          <span className="block max-w-[300px] break-words text-white/75">{value}</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            {collection.records.length === 0 && (
              <tr>
                <td
                  colSpan={Math.max(1, collection.fields.length)}
                  className="px-3 py-6 text-center text-xs text-[#8b93a7]"
                >
                  No records here yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Workspace shell                                                     */
/* ------------------------------------------------------------------ */

export function WorkspaceApp({
  view,
  busy,
  activeTabKey,
  onSelectTab,
  focusRecord,
  sheetEdits,
  onSheetEdit,
  fileEdits,
  onFileEdit,
  crmEdits,
  onCrmEdit,
  onComplete,
}: WorkspaceAppProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const tabs = workspaceTabs(view.tools);
  const active = tabs.find((tab) => tab.key === activeTabKey) ?? tabs[0] ?? null;
  const pendingTasks = view.tasks.filter((task) => task.status === "todo");

  async function submitTask(task: TaskView, input: TaskInput) {
    if (submittingId) return;
    setSubmittingId(task.id);
    setErrors((prev) => {
      if (!(task.id in prev)) return prev;
      const next = { ...prev };
      delete next[task.id];
      return next;
    });
    const outcome = await onComplete(task.id, input);
    if (!outcome.ok) {
      setErrors((prev) => ({
        ...prev,
        [task.id]: outcome.error ?? "That wasn’t accepted yet — check the hint and try again.",
      }));
    }
    setSubmittingId(null);
  }

  if (tabs.length === 0 || !active) {
    return (
      <EmptyState
        className="min-h-0 flex-1"
        title="No workspace tools for this role"
        hint="This scenario doesn’t include a spreadsheet, a code file or a CRM."
      />
    );
  }

  const common: PanelCommonProps = {
    pendingTasks,
    busy,
    submittingId,
    errors,
    onSubmit: (task, input) => {
      void submitTask(task, input);
    },
  };

  const sheet =
    active.kind === "sheet" ? view.tools.sheets.find((item) => item.id === active.id) : undefined;
  const file =
    active.kind === "code" ? view.tools.files.find((item) => item.id === active.id) : undefined;
  const collection =
    active.kind === "crm" ? view.tools.crm.find((item) => item.id === active.id) : undefined;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        role="tablist"
        aria-label="Workspace tools"
        className="flex shrink-0 items-center gap-1.5 overflow-x-auto border-b border-white/10 px-3 py-2"
      >
        {tabs.map((tab) => {
          const selected = tab.key === active.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onSelectTab(tab.key)}
              className={cx(
                "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors",
                selected
                  ? "bg-[#7aa7ff]/15 text-white shadow-[inset_0_0_0_1px_rgba(122,167,255,0.35)]"
                  : "text-[#8b93a7] hover:bg-white/[0.06] hover:text-white/85",
                FOCUS_RING,
              )}
            >
              <TabIcon kind={tab.kind} />
              {tab.label}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" aria-label={active.label} className="flex min-h-0 flex-1 flex-col">
        {sheet && (
          <SheetPanel
            {...common}
            sheet={sheet}
            sheetEdits={sheetEdits[sheet.id]}
            onEdit={onSheetEdit}
          />
        )}
        {file && (
          <CodePanel {...common} file={file} fileEdits={fileEdits[file.id]} onEdit={onFileEdit} />
        )}
        {collection && (
          <CrmPanel
            {...common}
            collection={collection}
            crmEdits={crmEdits[collection.id]}
            onEdit={onCrmEdit}
            focusRecord={focusRecord}
          />
        )}
        {!sheet && !file && !collection && (
          <EmptyState title="This tool is empty" hint="There is nothing to show here yet." />
        )}
      </div>
    </div>
  );
}
