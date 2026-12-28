"use client";

import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { EmptyState, cx } from "@/components/ui";
import { formatDelta, formatMetricValue } from "@/lib/format";
import type { MetricView, SessionView } from "@/lib/types";

function MetricCard({ metric }: { metric: MetricView }) {
  const delta = formatDelta(metric.delta, metric.format, metric.unit, metric.higherIsBetter);
  const tone =
    delta.good === null ? "text-[#8b93a7]" : delta.good ? "text-[#5fe3a1]" : "text-[#ff8a8a]";
  const DeltaIcon = metric.delta === 0 ? Minus : metric.delta > 0 ? ArrowUpRight : ArrowDownRight;
  const baselineLabel = formatMetricValue(metric.baseline, metric.format, metric.unit);

  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-white/10 bg-white/[0.045] p-4">
      <p
        className="truncate text-[11px] font-medium uppercase tracking-[0.14em] text-[#8b93a7]"
        title={metric.label}
      >
        {metric.label}
      </p>
      <p
        className="mt-2 break-words text-2xl font-semibold leading-none tracking-tight text-white tabular-nums lg:text-[28px]"
        title={formatMetricValue(metric.value, metric.format, metric.unit)}
      >
        {formatMetricValue(metric.value, metric.format, metric.unit)}
      </p>
      <p
        className={cx("mt-2.5 flex flex-wrap items-center gap-1 text-xs font-medium tabular-nums", tone)}
        title={`Baseline at 09:00: ${baselineLabel}`}
      >
        <DeltaIcon size={13} aria-hidden />
        <span>{delta.text}</span>
        <span className="font-normal text-[#8b93a7]">vs 09:00 baseline</span>
      </p>
      {metric.hint && (
        <p className="mt-2 text-xs leading-relaxed text-[#8b93a7]/85">{metric.hint}</p>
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
