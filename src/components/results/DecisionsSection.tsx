import { formatClock } from "@/lib/format";
import type { DecisionRecord } from "@/lib/types";
import { Glass, SignalBadge, cx } from "@/components/ui";

export default function DecisionsSection({ decisions }: { decisions: DecisionRecord[] }) {
  const ordered = [...decisions].sort((a, b) => a.at - b.at);

  return (
    <section aria-labelledby="calls-title">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="calls-title" className="text-lg font-semibold tracking-tight text-white">
            What your calls did
          </h2>
          <p className="mt-1 text-[13px] text-white/45">
            Every decision you answered, what you chose and what it changed.
          </p>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/30">
          {ordered.length} {ordered.length === 1 ? "decision" : "decisions"}
        </span>
      </div>

      {ordered.length === 0 ? (
        <Glass className="p-8 text-center print:break-inside-avoid">
          <p className="text-sm text-white/60">No decisions were answered during this day.</p>
          <p className="mt-1 text-xs text-white/35">
            Questions that reached the inbox unanswered are counted against the day.
          </p>
        </Glass>
      ) : (
        <div className="space-y-3">
          {ordered.map((decision) => {
            const answered = Boolean(decision.optionText);
            return (
              <Glass
                as="article"
                key={`${decision.choiceId}-${decision.at}`}
                className="p-5 print:break-inside-avoid"
              >
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                  <p className="max-w-2xl text-[15px] font-medium leading-snug text-white/90">
                    {decision.prompt}
                  </p>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-mono text-[11px] tabular-nums text-white/35">
                      {formatClock(decision.at)}
                    </span>
                    <SignalBadge signal={decision.signal} />
                  </div>
                </div>

                <div
                  className={cx(
                    "mt-3.5 border-l-2 pl-3",
                    answered ? "border-[#7aa7ff]/50" : "border-white/15",
                  )}
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
                    You chose
                  </p>
                  <p
                    className={cx(
                      "mt-1 text-sm leading-relaxed",
                      answered ? "text-white/80" : "italic text-white/45",
                    )}
                  >
                    {decision.optionText ?? "No answer given"}
                  </p>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-white/55">
                  {decision.feedback}
                </p>
              </Glass>
            );
          })}
        </div>
      )}
    </section>
  );
}
