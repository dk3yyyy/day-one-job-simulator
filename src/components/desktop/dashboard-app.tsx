"use client";

import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { EmptyState, cx } from "@/components/ui";
import { formatDelta, formatMetricValue } from "@/lib/format";
import type { MetricView, SessionView } from "@/lib/types";

function MetricCard({ metric }: { metric: MetricView }) {
  const delta = formatDelta(metric.delta, metric.format, metric.unit, metric.higherIsBetter);
  const tone =
    delta.good === null ? "text-muted" : delta.good ? "text-good" : "text-bad";
  const DeltaIcon = metric.delta === 0 ? Minus : metric.delta > 0 ? ArrowUpRight : ArrowDownRight;
  const baselineLabel = formatMetricValue(metric.baseline, metric.format, metric.unit);
  const changed = metric.delta !== 0;

  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-line bg-panel p-4 shadow-card">
      <p className="truncate text-[13px] font-medium text-muted" title={metric.label}>
        {metric.label}
      </p>
      <p
        className="mt-2.5 break-words font-mono text-[26px] font-medium leading-none tracking-[-0.02em] text-ink tabular-nums"
        title={formatMetricValue(metric.value, metric.format, metric.unit)}
      >
        {formatMetricValue(metric.value, metric.format, metric.unit)}
      </p>
      <p
        className={cx(
          "mt-3 flex flex-wrap items-center gap-1.5 text-[12px] tabular-nums",
          changed ? tone : "text-muted",
        )}
        title={`Baseline at 09:00: ${baselineLabel}`}
      >
        {changed ? (
          <span
            className={cx(
              "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold",
              delta.good === null ? "bg-panel-2" : delta.good ? "bg-good-soft" : "bg-bad-soft",
            )}
          >
            <DeltaIcon size={12} aria-hidden />
            {delta.text}
          </span>
        ) : (
          <span className="text-[11px] font-medium">No change yet</span>
        )}
        <span className="font-normal text-muted">since 09:00</span>
      </p>
      {metric.hint && (
        <p className="mt-2.5 text-[12px] leading-relaxed text-muted">{metric.hint}</p>
      )}
    </article>
  );
}

export function DashboardApp({ view }: { view: SessionView }) {
  if (view.metrics.length === 0) {
    return (
      <EmptyState
        className="min-h-0 flex-1"
        title="No metrics yet"
        hint="The business dashboard will fill in as the day is configured."
      />
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {view.metrics.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </div>
    </div>
  );
}
