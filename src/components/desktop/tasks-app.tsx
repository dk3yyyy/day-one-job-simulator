"use client";

import { useState } from "react";
import { ArrowRight, Check, Clock, FileCode, Table2, Users } from "lucide-react";
import { Badge, Button, EmptyState, Spinner } from "@/components/ui";
import { formatClock } from "@/lib/format";
import type { SessionView, TaskView } from "@/lib/types";
import {
  FOCUS_RING,
  PRIORITY_META,
  TOOL_LABELS,
  type CompleteTaskHandler,
} from "./helpers";

interface TasksAppProps {
  view: SessionView;
  busy: boolean;
  onComplete: CompleteTaskHandler;
  onOpenWorkspace: (task: TaskView) => void;
}

function dueText(task: TaskView): string | null {
  const raw = task.dueLabel ?? (task.dueAt !== undefined ? formatClock(task.dueAt) : null);
  if (!raw) return null;
  return raw.toLowerCase().startsWith("due") ? raw : `Due ${raw}`;
}

function ToolIcon({ tool }: { tool: TaskView["tool"] }) {
  if (tool === "spreadsheet") return <Table2 size={11} aria-hidden />;
  if (tool === "code") return <FileCode size={11} aria-hidden />;
  if (tool === "crm") return <Users size={11} aria-hidden />;
  return null;
}

export function TasksApp({ view, busy, onComplete, onOpenWorkspace }: TasksAppProps) {
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const arrived = view.tasks.filter((task) => task.status !== "locked");
  const columns: { key: string; title: string; empty: string; items: TaskView[] }[] = [
    {
      key: "todo",
      title: "To do",
      empty: "Your board is clear. For now.",
      items: arrived.filter((task) => task.status === "todo"),
    },
    {
      key: "done",
      title: "Done",
      empty: "Finished work lands here.",
      items: arrived.filter((task) => task.status === "done"),
    },
    {
      key: "missed",
      title: "Missed",
      empty: "Nothing missed.",
      items: arrived.filter((task) => task.status === "missed"),
    },
  ];

  async function markDone(taskId: string) {
    if (submittingId) return;
    setSubmittingId(taskId);
    setErrors((prev) => {
      if (!(taskId in prev)) return prev;
      const next = { ...prev };
      delete next[taskId];
      return next;
    });
    const outcome = await onComplete(taskId, { type: "manual" });
    if (!outcome.ok) {
      setErrors((prev) => ({ ...prev, [taskId]: outcome.error ?? "Couldn’t mark that task done." }));
    }
    setSubmittingId(null);
  }

  if (arrived.length === 0) {
    return (
      <EmptyState
        className="min-h-0 flex-1"
        title="No tasks on your board yet"
        hint="Work from your manager and team will land here as the day moves. Press Advance to move the clock."
      />
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-4">
      <div className="grid gap-3 lg:grid-cols-3">
        {columns.map((column) => (
          <section
            key={column.key}
            aria-label={column.title}
            className="flex min-w-0 flex-col rounded-2xl border border-white/10 bg-white/[0.025]"
          >
            <header className="flex items-center justify-between gap-2 px-3.5 py-3">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8b93a7]">
                {column.title}
              </h2>
              <span className="rounded-full bg-white/[0.07] px-2 py-0.5 text-[11px] font-medium tabular-nums text-white/70">
                {column.items.length}
              </span>
            </header>
            <div className="flex flex-col gap-2.5 px-3 pb-3">
              {column.items.length === 0 && (
                <p className="px-1 py-3 text-xs leading-relaxed text-[#8b93a7]">{column.empty}</p>
              )}
              {column.items.map((task) => {
                const priority = PRIORITY_META[task.priority];
                const due = dueText(task);
                const isManual = task.completion.type === "manual";
                const errorText = errors[task.id] ?? task.lastError;
                return (
                  <article
                    key={task.id}
                    className="rounded-xl border border-white/10 bg-white/[0.045] p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-medium leading-snug text-white/90">{task.title}</h3>
                      <Badge tone={priority.tone} className="shrink-0 whitespace-nowrap">
                        {priority.label}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-white/60">{task.detail}</p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      {due && (
                        <Badge tone="neutral" className="whitespace-nowrap">
                          <Clock size={11} aria-hidden />
                          {due}
                        </Badge>
                      )}
                      {task.tool !== "none" && (
                        <Badge tone="neutral" className="whitespace-nowrap">
                          <ToolIcon tool={task.tool} />
                          {TOOL_LABELS[task.tool]}
                        </Badge>
                      )}
                    </div>

                    {task.status === "todo" && (
                      <div className="mt-3">
                        {isManual ? (
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => void markDone(task.id)}
                            disabled={busy || submittingId !== null}
                            className={FOCUS_RING}
                          >
                            {submittingId === task.id ? (
                              <Spinner className="h-3.5 w-3.5" />
                            ) : (
                              <Check size={14} aria-hidden />
                            )}
                            Mark done
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            variant="subtle"
                            size="sm"
                            onClick={() => onOpenWorkspace(task)}
                            className={FOCUS_RING}
                          >
                            Open workspace
                            <ArrowRight size={13} aria-hidden />
                          </Button>
                        )}
                      </div>
                    )}

                    {errorText && (
                      <p role="alert" className="mt-2 text-xs leading-relaxed text-[#ffb3b3]">
                        {errorText}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
