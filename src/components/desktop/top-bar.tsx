"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, LogOut, Sparkles } from "lucide-react";
import { Badge, BrandMark, Button, Glass, Spinner, cx } from "@/components/ui";
import type { SessionView } from "@/lib/types";
import { FOCUS_RING, type ActionOutcome } from "./helpers";

interface TopBarProps {
  view: SessionView;
  busy: boolean;
  onEndDay: () => Promise<ActionOutcome>;
  onNeedsYou: () => void;
}

export function TopBar({ view, busy, onEndDay, onNeedsYou }: TopBarProps) {
  const [confirming, setConfirming] = useState(false);
  const [ending, setEnding] = useState(false);
  const [endError, setEndError] = useState<string | null>(null);
  const confirmRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!confirming) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setConfirming(false);
    }
    function onPointerDown(event: MouseEvent) {
      const target = event.target as Node | null;
      if (target && confirmRef.current && !confirmRef.current.contains(target)) {
        setConfirming(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [confirming]);

  useEffect(() => {
    if (!confirming) return;
    dialogRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, [confirming]);

  const unreadCount = view.threads.reduce((total, thread) => total + thread.unreadCount, 0);
  const workdayMinutes = Math.max(1, view.scenario.workdayMinutes);
  const progress = Math.min(100, Math.max(0, (view.clock / workdayMinutes) * 100));

  async function handleEndDay() {
    if (ending) return;
    setEnding(true);
    setEndError(null);
    const outcome = await onEndDay();
    if (!outcome.ok) {
      setEndError(outcome.error ?? "Could not end the day. Try again.");
      setEnding(false);
    }
  }

  function toggleConfirm() {
    if (busy) return;
    setEndError(null);
    setConfirming((prev) => !prev);
  }

  return (
    <Glass as="header" className="px-4 py-3 lg:px-5">
      <span className="sr-only" role="status" aria-live="polite">
        {view.clockLabel}. {unreadCount} unread. {view.choices.length} decisions waiting.
      </span>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 lg:flex-nowrap">
        {/* Identity */}
        <div className="flex min-w-0 flex-1 basis-0 items-center gap-3">
          <BrandMark compact />
          <span className="hidden h-7 w-px shrink-0 bg-ink/[0.1] sm:block" aria-hidden />
          <div className="min-w-0">
            <p className="text-[14px] font-semibold leading-snug tracking-[-0.01em] text-ink sm:truncate">
              {view.scenario.title}
            </p>
            <p className="hidden truncate text-[12px] text-muted sm:block">{view.scenario.company.oneLiner}</p>
          </div>
        </div>

        {/* Clock */}
        <div className="order-last flex w-full justify-center lg:order-none lg:w-auto">
          <div className="flex items-center gap-3 rounded-full border border-line bg-panel-2 py-1.5 pl-3 pr-3.5">
            <span className="flex items-center gap-1.5">
              <Clock size={13} className="text-muted" aria-hidden />
              <span className="font-mono text-[17px] font-semibold leading-none tabular-nums tracking-tight text-ink">
                {view.clockLabel}
              </span>
            </span>
            <span
              className="h-1 w-24 overflow-hidden rounded-full bg-ink/[0.1]"
              role="progressbar"
              aria-label="Day progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
            >
              <span
                className="block h-full origin-left rounded-full bg-accent transition-transform duration-500"
                style={{ transform: `scaleX(${Math.min(1, progress / 100)})` }}
              />
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex min-w-0 flex-1 basis-0 flex-wrap items-center justify-end gap-2">
          {view.choices.length > 0 && (
            <button
              type="button"
              onClick={onNeedsYou}
              title="Open the first decision waiting on you"
              className={cx(
                "inline-flex items-center gap-1.5 rounded-full border border-warn/30 bg-warn-soft px-3 py-1.5 text-xs font-semibold text-warn transition-colors hover:bg-warn-fill/25",
                FOCUS_RING,
              )}
            >
              <span className="relative flex h-1.5 w-1.5" aria-hidden>
                <span className="absolute inline-flex h-full w-full rounded-full bg-warn-fill opacity-70 motion-safe:animate-ping" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-warn-fill" />
              </span>
              Needs you · {view.choices.length}
            </button>
          )}

          {view.generator && (
            <span className="min-w-0" title={view.generator.label}>
              <Badge
                tone={view.generator.kind === "llm" ? "accent" : "neutral"}
                className="max-w-[140px] min-w-0 xl:max-w-[220px]"
              >
                <Sparkles size={11} className="shrink-0" aria-hidden />
                <span className="truncate">{view.generator.label}</span>
              </Badge>
            </span>
          )}

          <div className="relative" ref={confirmRef}>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={toggleConfirm}
              disabled={busy}
              aria-expanded={confirming}
              aria-haspopup="dialog"
              className={FOCUS_RING}
            >
              <LogOut size={14} aria-hidden />
              End day
            </Button>

            {confirming && (
              <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-label="Confirm ending the day"
                className="absolute right-0 top-full z-40 mt-2 w-64 rounded-2xl border border-line-strong bg-panel p-3 shadow-pop"
              >
                <p className="text-[13px] font-semibold text-ink">End the day now?</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Unanswered decisions will count against you.
                </p>
                {endError && (
                  <p role="alert" className="mt-2 text-xs leading-relaxed text-bad">
                    {endError}
                  </p>
                )}
                <div className="mt-3 flex items-center justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirming(false)}
                    disabled={ending}
                    className={FOCUS_RING}
                  >
                    Keep working
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => void handleEndDay()}
                    disabled={ending || busy}
                    className={FOCUS_RING}
                  >
                    {ending && <Spinner className="h-3.5 w-3.5" />}
                    End day
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Glass>
  );
}
