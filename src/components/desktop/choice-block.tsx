"use client";

import { useState } from "react";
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

  if (choice.answered) {
    const answeredOption = choice.options.find((option) => option.id === choice.answeredOptionId) as
      | AnsweredOption
      | undefined;
    return (
      <div className={cx("rounded-2xl border border-white/10 bg-white/[0.035] px-4 py-3", className)}>
        <p className="text-[13px] font-medium leading-snug text-white/85">{choice.prompt}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px] leading-snug text-[#8b93a7]">
          <Check size={14} className="shrink-0 text-[#5fe3a1]" aria-hidden />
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
      className={cx("rounded-2xl border border-[#7aa7ff]/25 bg-[#7aa7ff]/[0.07] p-4", className)}
      aria-label="Decision"
    >
      <Badge tone="accent">
        <CircleQuestionMark size={11} aria-hidden />
        Decision
      </Badge>
      <p className="mt-2 text-sm font-medium leading-snug text-white/95">{choice.prompt}</p>
      <div className="mt-3 flex flex-col gap-2">
        {visibleOptions.map((option) => (
          <button
            key={option.id}
            type="button"
            disabled={busy || submitting !== null}
            onClick={() => void handlePick(option.id)}
            className={cx(
              "flex w-full items-start gap-2.5 rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-left text-[13px] leading-snug text-white/90 transition-colors hover:border-[#7aa7ff]/40 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-50",
              FOCUS_RING,
            )}
          >
            {submitting === option.id ? (
              <Spinner className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            ) : (
              <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#7aa7ff]" aria-hidden />
            )}
            <span>{option.text}</span>
          </button>
        ))}
      </div>
      {visibleOptions.length === 0 && (
        <p className="mt-3 text-xs leading-relaxed text-[#8b93a7]">
          No responses are available yet. Look around for more context first.
        </p>
      )}
      {hasLockedOptions && (
        <p className="mt-2.5 text-xs leading-relaxed text-[#8b93a7]">
          Some responses need context you haven’t found yet.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-2.5 text-xs leading-relaxed text-[#ffb3b3]">
          {error}
        </p>
      )}
    </section>
  );
}
