import type { ResultsStats, Signal } from "@/lib/types";
import { Glass, SignalBadge, cx } from "@/components/ui";

const SIGNAL_ORDER: Signal[] = ["strong", "sound", "weak", "risky"];

function Tile({
  label,
  value,
  note,
  warn = false,
}: {
  label: string;
  value: string;
  note: string;
  warn?: boolean;
}) {
  return (
    <Glass className="p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">{label}</p>
      <p className="mt-2 text-xl font-semibold tracking-tight text-white tabular-nums sm:text-2xl">
        {value}
      </p>
      <p className={cx("mt-1 text-[11px]", warn ? "text-[#ffd48f]" : "text-white/40")}>
        {note}
      </p>
    </Glass>
  );
}

export default function StatsRow({ stats }: { stats: ResultsStats }) {
  const unanswered = Math.max(0, stats.decisionsTotal - stats.decisionsAnswered);
  const missed = stats.tasksMissed;

  return (
    <section aria-labelledby="stats-title">
      <h2 id="stats-title" className="sr-only">
        The day in numbers
      </h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        <Tile
          label="Decisions"
          value={`${stats.decisionsAnswered}/${stats.decisionsTotal}`}
          note="answered"
        />
        <Tile
          label="Clues"
          value={`${stats.cluesFound}/${stats.cluesTotal}`}
          note="found"
        />
        <Tile
          label="Tasks"
          value={`${stats.tasksDone}/${stats.tasksTotal}`}
          note={missed > 0 ? `${missed} missed` : "done"}
          warn={missed > 0}
        />
        <Tile
          label="Unanswered"
          value={String(unanswered)}
          note={unanswered > 0 ? "left open" : "all answered"}
          warn={unanswered > 0}
        />
        <Glass className="col-span-2 p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/40">
            Signal mix
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-x-2 gap-y-2">
            {SIGNAL_ORDER.map((signal) => {
              const count = stats.signals[signal] ?? 0;
              return (
                <span key={signal} className="inline-flex items-center gap-1.5">
                  <SignalBadge signal={signal} />
                  <span
                    className={cx(
                      "font-mono text-[11px] tabular-nums",
                      count > 0 ? "text-white/60" : "text-white/25",
                    )}
                  >
                    ×{count}
                  </span>
                </span>
              );
            })}
          </div>
        </Glass>
      </div>
    </section>
  );
}
