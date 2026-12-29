"use client";

import { useEffect, useRef, useState } from "react";
import { Check, CircleQuestionMark } from "lucide-react";
import { Badge, SignalBadge, Spinner, cx } from "@/components/ui";
import type { ChoiceView, OptionView, Signal } from "@/lib/types";
import { FOCUS_RING, type AnswerHandler } from "./helpers";

interface ChoiceBlockProps {
  choice: ChoiceView;
  busy: boolean;
  onAnswer: AnswerHandler;
  className?: string;
}

/** OptionView doesn't carry a signal today; honour it if the engine adds one. */
type AnsweredOption = OptionView & { signal?: Signal };

export function ChoiceBlock({ choice, busy, onAnswer, className }: ChoiceBlockProps) {
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const answeredRef = useRef<HTMLDivElement | null>(null);
  const wasAnsweredRef = useRef(choice.answered);

  useEffect(() => {
    // The clicked option unmounts, so move focus to the recorded answer instead of losing it.
    if (choice.answered && !wasAnsweredRef.current) {
      answeredRef.current?.focus({ preventScroll: true });
    }
    wasAnsweredRef.current = choice.answered;
  }, [choice.answered]);

  if (choice.answered) {
    const answeredOption = choice.options.find((option) => option.id === choice.answeredOptionId) as
      | AnsweredOption
      | undefined;
    return (
      <div
        ref={answeredRef}
        tabIndex={-1}
        role="group"
        aria-label="Recorded decision"
        className={cx(
          "rounded-2xl border border-line bg-panel-2 px-4 py-3",
          FOCUS_RING,
          className,
        )}
      >
        <p className="text-[13px] font-medium leading-snug text-ink">{choice.prompt}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px] leading-snug text-muted">
          <Check size={14} className="shrink-0 text-good" aria-hidden />
          <span>{answeredOption ? answeredOption.text : "Answer recorded."}</span>
          {answeredOption?.signal && <SignalBadge signal={answeredOption.signal} />}
        </div>
      </div>
    );
  }

  const visibleOptions = choice.options.filter((option) => !option.locked);
  const hasLockedOptions = choice.options.some((option) => option.locked);

  async function handlePick(optionId: string) {
    if (submitting) return;
    setSubmitting(optionId);
    setError(null);
    const outcome = await onAnswer(choice.choiceId, optionId);
    if (!outcome.ok) {
      setError(outcome.error ?? "That answer didn’t go through. Try again.");
      setSubmitting(null);
    }
    // On success the returned view flips `choice.answered`; this block re-renders.
  }

  return (
    <section
      className={cx("rounded-2xl border border-accent/30 bg-accent/[0.07] p-4", className)}
      aria-label="Decision"
    >
      <Badge tone="accent">
        <CircleQuestionMark size={11} aria-hidden />
        Decision
      </Badge>
      <p className="mt-2 text-sm font-medium leading-snug text-ink">{choice.prompt}</p>
      <div className="mt-3 flex flex-col gap-2">
        {visibleOptions.map((option) => (
          <button
            key={option.id}
            type="button"
            disabled={busy || submitting !== null}
            onClick={() => void handlePick(option.id)}
            className={cx(
              "flex w-full items-start gap-2.5 rounded-xl border border-line-strong bg-panel-2 px-3.5 py-2.5 text-left text-[13px] leading-snug text-ink transition-colors hover:border-accent/50 hover:bg-panel-2 active:bg-paper disabled:cursor-not-allowed disabled:opacity-50",
              FOCUS_RING,
            )}
          >
            {submitting === option.id ? (
              <Spinner className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            ) : (
              <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
            )}
            <span>{option.text}</span>
          </button>
        ))}
      </div>
      {visibleOptions.length === 0 && (
        <p className="mt-3 text-xs leading-relaxed text-muted">
          No responses are available yet. Look around for more context first.
        </p>
      )}
      {hasLockedOptions && (
        <p className="mt-2.5 text-xs leading-relaxed text-muted">
          Some responses need context you haven’t found yet.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-2.5 text-xs leading-relaxed text-bad">
          {error}
        </p>
      )}
    </section>
  );
}
