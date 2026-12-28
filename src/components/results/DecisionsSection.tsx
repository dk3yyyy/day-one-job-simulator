import { formatClock, formatDelta } from "@/lib/format";
import type { DecisionRecord, ResultMetric } from "@/lib/types";
import { Glass, SignalBadge, cx } from "@/components/ui";

export default function DecisionsSection({
  decisions,
  metrics,
}: {
  decisions: DecisionRecord[];
  metrics: ResultMetric[];
}) {
  const ordered = [...decisions].sort((a, b) => a.at - b.at);
  const metricById = new Map(metrics.map((metric) => [metric.id, metric]));

  return (
    <section aria-labelledby="calls-title">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="calls-title" className="text-lg font-semibold tracking-tight text-ink">
            What your calls did
          </h2>
          <p className="mt-1 text-[13px] text-muted">
            Every decision you answered, what you chose and what it changed.
          </p>
        </div>
        <span className="font-mono text-[12px] text-faint">
          {ordered.length} {ordered.length === 1 ? "decision" : "decisions"}
        </span>
      </div>

      {ordered.length === 0 ? (
        <Glass className="p-8 text-center print:break-inside-avoid">
          <p className="text-sm text-muted">No decisions were answered during this day.</p>
          <p className="mt-1 text-xs text-faint">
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
                  <p className="max-w-2xl text-[15px] font-medium leading-snug text-ink">
                    {decision.prompt}
                  </p>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-mono text-[11px] tabular-nums text-faint">
                      {formatClock(decision.at)}
                    </span>
                    <SignalBadge signal={decision.signal} />
                  </div>
                </div>

                <div
                  className={cx(
                    "mt-3.5 border-l-2 pl-3",
                    answered ? "border-accent/50" : "border-line-strong",
                  )}
                >
                  <p className="text-[12px] text-faint">
                    You chose
                  </p>
                  <p
                    className={cx(
                      "mt-1 text-sm leading-relaxed",
                      answered ? "text-ink" : "italic text-muted",
                    )}
                  >
                    {decision.optionText ?? "No answer given"}
                  </p>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {decision.feedback}
                </p>

                {decision.effects.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Metrics this call moved">
                    {decision.effects.map((effect, index) => {
                      const metric = metricById.get(effect.metricId);
                      if (!metric) return null;
                      const delta = formatDelta(
                        effect.delta,
                        metric.format,
                        metric.unit,
                        metric.higherIsBetter,
                      );
                      return (
                        <li
                          key={`${effect.metricId}-${index}`}
                          className="max-w-full rounded-lg border border-line bg-panel-2 px-2.5 py-1 text-[12px] leading-snug text-muted"
                        >
                          <span className="font-medium text-ink-soft">{metric.label}</span>{" "}
                          <span
                            className={cx(
                              "font-mono tabular-nums",
                              delta.good === true && "text-good",
                              delta.good === false && "text-bad",
                            )}
                          >
                            {delta.text}
                          </span>
                          {effect.note && <span> {effect.note}</span>}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Glass>
            );
          })}
        </div>
      )}
    </section>
  );
}
