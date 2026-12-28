import { formatDelta, formatMetricValue } from "@/lib/format";
import type { ResultMetric } from "@/lib/types";
import { Badge, Glass } from "@/components/ui";

function toneFor(good: boolean | null): "good" | "bad" | "neutral" {
  if (good === true) return "good";
  if (good === false) return "bad";
  return "neutral";
}

export default function BusinessImpact({ metrics }: { metrics: ResultMetric[] }) {
  return (
    <section aria-labelledby="impact-title">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="impact-title" className="text-lg font-semibold tracking-tight text-white">
            Business impact
          </h2>
          <p className="mt-1 text-[13px] text-white/45">
            Where the numbers started at 09:00, and where your calls left them.
          </p>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/30">
          baseline → final
        </span>
      </div>

      {metrics.length === 0 ? (
        <Glass className="p-8 text-center">
          <p className="text-sm text-white/55">No metrics were tracked for this scenario.</p>
        </Glass>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {metrics.map((metric) => {
            const delta = formatDelta(
              metric.delta,
              metric.format,
              metric.unit,
              metric.higherIsBetter,
            );
            return (
              <Glass
                as="article"
                key={metric.id}
                className="flex flex-col p-4 sm:p-5 print:break-inside-avoid"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[13px] font-medium leading-snug text-white/65">
                    {metric.label}
                  </p>
                  <Badge tone={toneFor(delta.good)} className="shrink-0 tabular-nums">
                    {delta.text}
                  </Badge>
                </div>

                <p className="mt-3 text-[26px] font-semibold leading-none tracking-[-0.02em] text-white tabular-nums">
                  {formatMetricValue(metric.final, metric.format, metric.unit)}
                </p>
                <p className="mt-2.5 font-mono text-[11px] tabular-nums text-white/35">
                  {formatMetricValue(metric.baseline, metric.format, metric.unit)}{" "}
                  <span className="text-white/20">→</span>{" "}
                  {formatMetricValue(metric.final, metric.format, metric.unit)}
                </p>

                {metric.hint && (
                  <p className="mt-3 border-t border-white/[0.07] pt-2.5 text-[11.5px] leading-relaxed text-white/40">
                    {metric.hint}
                  </p>
                )}
              </Glass>
            );
          })}
        </div>
      )}
    </section>
  );
}
