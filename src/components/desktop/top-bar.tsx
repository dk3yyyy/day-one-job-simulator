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
    <Glass as="header" className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 lg:flex-nowrap lg:px-5">
      {/* Identity */}
      <div className="flex min-w-0 flex-1 basis-0 items-center gap-3">
        <BrandMark compact />
        <span className="hidden h-7 w-px shrink-0 bg-white/10 sm:block" aria-hidden />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-tight text-white/95">
            {view.scenario.title}
          </p>
          <p className="truncate text-xs text-[#8b93a7]">
            {view.scenario.company.oneLiner}
          </p>
        </div>
      </div>

      {/* Clock */}
      <div className="order-last flex w-full justify-center lg:order-none lg:w-auto">
        <div className="flex min-w-[168px] flex-col items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2">
          <div className="flex items-center gap-2">
            <Clock size={14} className="text-[#8b93a7]" aria-hidden />
            <span className="font-mono text-[23px] font-semibold leading-none tracking-tight text-white">
              {view.clockLabel}
            </span>
          </div>
          <div
            className="h-1 w-full overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-label="Day progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#7aa7ff] to-[#9a6bff] transition-[width] duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-[9px] font-medium uppercase tracking-[0.2em] text-[#8b93a7]">
            Workday
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex min-w-0 flex-[1.2] basis-0 flex-wrap items-center justify-end gap-2">
        {view.choices.length > 0 && (
          <button
            type="button"
            onClick={onNeedsYou}
            title="Open the first decision waiting on you"
            className={cx(
              "inline-flex items-center gap-1.5 rounded-full border border-[#ffc86b]/30 bg-[#ffc86b]/[0.12] px-3 py-1.5 text-xs font-semibold text-[#ffd48f] transition-colors hover:bg-[#ffc86b]/20",
              FOCUS_RING,
            )}
          >
            <span className="relative flex h-1.5 w-1.5" aria-hidden>
              <span className="absolute inline-flex h-full w-full rounded-full bg-[#ffc86b] opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#ffc86b]" />
            </span>
            Needs you · {view.choices.length}
          </button>
        )}

        {view.generator && (
          <span className="min-w-0" title={view.generator.label}>
            <Badge
              tone={view.generator.kind === "llm" ? "accent" : "neutral"}
              className="max-w-[160px] min-w-0 xl:max-w-[280px]"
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
              role="dialog"
              aria-label="Confirm ending the day"
              className="absolute right-0 top-full z-40 mt-2 w-64 rounded-2xl border border-white/12 bg-[#0b1322]/95 p-3 shadow-[0_18px_60px_rgba(0,0,0,0.55)] backdrop-blur-xl"
            >
              <p className="text-[13px] font-semibold text-white/95">End the day now?</p>
              <p className="mt-1 text-xs leading-relaxed text-[#8b93a7]">
                Unanswered decisions will count against you.
              </p>
              {endError && (
                <p role="alert" className="mt-2 text-xs leading-relaxed text-[#ffb3b3]">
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
    </Glass>
  );
}
