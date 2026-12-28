"use client";

import { useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCheck,
  ChevronDown,
  CircleSlash,
  Copy,
  FileText,
  KeyRound,
  MessageSquare,
  type LucideIcon,
} from "lucide-react";
import { cx, SignalBadge } from "@/components/ui";
import { formatClock } from "@/lib/format";
import type { Results, TimelineEntry } from "@/lib/types";
import { useCopy } from "./useCopy";

const KIND: Record<TimelineEntry["kind"], { label: string; Icon: LucideIcon; dot: string; tint: string }> = {
  decision: {
    label: "Decision",
    Icon: MessageSquare,
    dot: "bg-accent",
    tint: "text-accent-strong",
  },
  "missed-decision": {
    label: "Missed decision",
    Icon: AlertCircle,
    dot: "bg-bad",
    tint: "text-bad",
  },
  task: {
    label: "Task done",
    Icon: CheckCheck,
    dot: "bg-good",
    tint: "text-good",
  },
  "missed-task": {
    label: "Missed task",
    Icon: CircleSlash,
    dot: "bg-warn-fill",
    tint: "text-warn",
  },
  clue: {
    label: "Clue found",
    Icon: KeyRound,
    dot: "bg-accent",
    tint: "text-accent-strong",
  },
};

const GHOST_BTN_SM =
  "whitespace-nowrap inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-line-strong px-2.5 text-xs text-ink transition-colors hover:bg-ink/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60";

function prettyJson(raw: string): string {
  if (!raw) return "";
  try {
    return JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    return raw;
  }
}

export default function RecruiterView({ results }: { results: Results }) {
  const [open, setOpen] = useState(false);
  const { state, copy } = useCopy();

  const ordered = [...results.timeline].sort((a, b) => a.at - b.at);
  const pretty = prettyJson(results.recruiterSummary);

  return (
    <section aria-labelledby="recruiter-title" className="border-t border-line pt-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[12px] font-medium text-accent-strong">
            For hiring conversations
          </p>
          <h2
            id="recruiter-title"
            className="mt-2 flex items-center gap-2 text-xl font-semibold tracking-tight text-ink sm:text-2xl"
          >
            <FileText className="h-5 w-5 text-faint" />
            Recruiter view
          </h2>
        </div>
        <span className="hidden items-center gap-1.5 font-mono text-[12px] text-faint sm:inline-flex print:hidden">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-good" />
          print-ready
        </span>
      </div>

      <p className="max-w-2xl text-[13px] leading-relaxed text-muted">
        Signals describe this simulated workday only, not a prediction of job performance.
        Scan the timeline for what was decided, when, and what followed.
      </p>

      {ordered.length === 0 ? (
        <p className="mt-8 text-sm text-muted">Nothing was logged on the clock.</p>
      ) : (
        <ol className="mt-8">
          {ordered.map((entry, index) => {
            const meta = KIND[entry.kind] ?? KIND.decision;
            const { Icon } = meta;
            return (
              <li
                key={entry.id}
                className="relative grid grid-cols-[14px_minmax(0,1fr)] gap-x-4 pb-6 last:pb-0 print:break-inside-avoid"
              >
                <div className="relative flex justify-center">
                  {index < ordered.length - 1 && (
                    <span
                      aria-hidden
                      className="print-rule absolute bottom-0 left-1/2 top-4 w-px -translate-x-1/2 bg-ink/[0.08]"
                    />
                  )}
                  <span
                    aria-hidden
                    className={cx(
                      "print-dot relative mt-1.5 h-3 w-3 rounded-full ring-4 ring-paper",
                      meta.dot,
                    )}
                  />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                    <time className="font-mono text-[11px] tabular-nums text-faint">
                      {formatClock(entry.at)}
                    </time>
                    <span
                      className={cx(
                        "inline-flex items-center gap-1 font-mono text-[12px] ",
                        meta.tint,
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {meta.label}
                    </span>
                    {entry.signal && <SignalBadge signal={entry.signal} />}
                  </div>

                  <p className="mt-1.5 text-[15px] font-medium leading-snug text-ink">
                    {entry.title}
                  </p>

                  {entry.action && (
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      <span className="mr-1.5 text-[12px] text-faint">
                        Action
                      </span>
                      {entry.action}
                    </p>
                  )}
                  {entry.consequence && (
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      <span className="mr-1.5 text-[12px] text-faint">
                        Consequence
                      </span>
                      {entry.consequence}
                    </p>
                  )}
                  {entry.clueLabel && (
                    <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/[0.07] px-2.5 py-0.5 text-[11px] text-accent-strong">
                      <KeyRound className="h-3 w-3" />
                      {entry.clueLabel}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {/* Collapsible JSON for the screen; a flat block takes its place in print. */}
      <div className="mt-10 print:hidden">
        <details
          open={open}
          onToggle={(event) => setOpen(event.currentTarget.open)}
          className="rounded-2xl border border-line bg-panel-2"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-sm text-ink-soft transition-colors hover:bg-panel-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-2">
              <FileText className="h-4 w-4 text-faint" />
              Recruiter summary
              <span className="text-[12px] text-faint">
                JSON
              </span>
            </span>
            <ChevronDown
              className={cx(
                "h-4 w-4 text-faint transition-transform",
                open && "rotate-180",
              )}
            />
          </summary>
          <div className="border-t border-line p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-faint">
                Deterministic export of this workday. The copy button copies the raw payload.
              </p>
              <button
                type="button"
                onClick={() => void copy(results.recruiterSummary)}
                className={`${GHOST_BTN_SM} whitespace-nowrap`}
              >
                {state === "copied" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-good" /> Copied
                  </>
                ) : state === "failed" ? (
                  <>Copy failed</>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy JSON
                  </>
                )}
              </button>
            </div>
            <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-ink/20 p-3.5 font-mono text-[11px] leading-relaxed text-muted">
              {pretty}
            </pre>
          </div>
        </details>
      </div>

      <span role="status" aria-live="polite" className="sr-only">
        {state === "copied"
          ? "Recruiter summary copied to clipboard."
          : state === "failed"
            ? "Could not copy the recruiter summary."
            : ""}
      </span>

      <div className="hidden print:mt-6 print:block">
        <p className="text-xs font-medium">Recruiter summary (JSON)</p>
        <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-[12px] leading-relaxed">
          {pretty}
        </pre>
      </div>
    </section>
  );
}
