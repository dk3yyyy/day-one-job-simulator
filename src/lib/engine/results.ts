import { formatClock } from "@/lib/format";
import type {
  DecisionRecord,
  ResultMetric,
  Results,
  ResultsStats,
  ScenarioDef,
  SessionState,
  Signal,
  TimelineEntry,
} from "@/lib/types";

export function computeResults(state: SessionState, scenario: ScenarioDef): Results {
  const metrics: ResultMetric[] = scenario.metrics.map((metric) => {
    const final = state.metrics[metric.id] ?? metric.value;
    const delta = final - metric.value;
    const good = delta === 0 ? null : metric.higherIsBetter ? delta > 0 : delta < 0;
    const resultMetric: ResultMetric = {
      id: metric.id,
      label: metric.label,
      baseline: metric.value,
      final,
      delta,
      format: metric.format,
      higherIsBetter: metric.higherIsBetter,
      good,
    };
    if (metric.unit !== undefined) resultMetric.unit = metric.unit;
    if (metric.hint !== undefined) resultMetric.hint = metric.hint;
    return resultMetric;
  });

  const signals: Record<Signal, number> = { strong: 0, sound: 0, weak: 0, risky: 0 };
  for (const decision of state.decisions) {
    if (decision.signal in signals) signals[decision.signal] += 1;
  }

  const decisionsTotal = scenario.messages.filter((message) => message.choice !== undefined).length;
  const decisionsAnswered = state.decisions.filter((decision) => decision.optionId !== null).length;
  const cluesFound = scenario.clues.filter((clue) => state.cluesFound.includes(clue.id)).length;
  const tasksDone = scenario.tasks.filter((task) => state.tasks[task.id]?.status === "done").length;
  const tasksMissed = scenario.tasks.filter((task) => state.tasks[task.id]?.status === "missed").length;

  const stats: ResultsStats = {
    decisionsTotal,
    decisionsAnswered,
    cluesFound,
    cluesTotal: scenario.clues.length,
    tasksTotal: scenario.tasks.length,
    tasksDone,
    tasksMissed,
    signals,
  };

  const headline = buildHeadline(metrics, stats);
  const profileLabel = buildProfileLabel(stats);
  const summary = buildSummary(state, scenario, stats);
  const recruiterSummary = buildRecruiterSummary(state, scenario, stats);

  const results: Results = {
    sessionId: state.sessionId,
    scenarioId: state.scenarioId,
    title: scenario.title,
    role: scenario.role,
    company: scenario.company.name,
    isReal: scenario.company.isReal,
    finished: state.finished,
    metrics,
    decisions: structuredClone(state.decisions),
    timeline: structuredClone(state.timeline),
    stats,
    headline,
    summary,
    profileLabel,
    recruiterSummary,
  };
  if (scenario.simulationNotice !== undefined) {
    results.simulationNotice = scenario.simulationNotice;
  }
  if (state.finishedAt !== undefined) results.finishedAt = state.finishedAt;

  return results;
}

function buildProfileLabel(stats: ResultsStats): string {
  const { strong, sound, weak, risky } = stats.signals;
  const total = strong + sound + weak + risky;
  if (total === 0) return "Quiet day";

  const positive = strong + sound;
  const negative = weak + risky;

  if (negative === 0 && strong > 0) return "Evidence-first";
  if (negative === 0) return "Steady operator";
  if (risky > positive) return "Rushed";
  if (negative > positive) return "Hesitant";
  return "Balanced";
}

function buildHeadline(metrics: ResultMetric[], stats: ResultsStats): string {
  const goodCount = metrics.filter((metric) => metric.good === true).length;
  const badCount = metrics.filter((metric) => metric.good === false).length;
  const positive = stats.signals.strong + stats.signals.sound;
  const negative = stats.signals.weak + stats.signals.risky;

  if (metrics.length === 0) {
    if (positive > 0 && negative === 0) return "A clean run: every call held up.";
    if (negative > positive) return "A rough run: the calls did not land.";
    return "A mixed run of calls.";
  }

  if (goodCount > badCount) {
    if (negative <= positive) return "The numbers moved your way, and the calls held up.";
    return "The numbers moved your way, though some calls were costly.";
  }
  if (badCount > goodCount) {
    if (positive > negative) return "The calls held up, but the numbers slipped.";
    return "A hard day: the numbers slipped and the calls did not land.";
  }
  if (goodCount > 0) return "The day split evenly: some numbers up, some down.";
  if (positive > 0 && negative === 0) return "Nothing moved, but the calls held up.";
  if (negative > positive) return "Nothing moved, and the calls were shaky.";
  return "Nothing moved: the day ended where it started.";
}

function buildSummary(state: SessionState, scenario: ScenarioDef, stats: ResultsStats): string[] {
  const chronological = state.decisions
    .map((decision, index) => ({ decision, index }))
    .sort((a, b) => a.decision.at - b.decision.at || a.index - b.index)
    .map(({ decision }) => decision);

  const lines = chronological.map((decision: DecisionRecord) => {
    const time = formatClock(decision.at);
    if (decision.optionId === null) {
      return `${time} — ${decision.prompt} — No answer given: ${decision.feedback}`;
    }
    return `${time} — ${decision.prompt} — ${decision.optionText ?? "Answered"} [${decision.signal}]: ${decision.feedback}`;
  });

  lines.push(
    `Clues: ${stats.cluesFound} of ${stats.cluesTotal} found. Tasks: ${stats.tasksDone} done, ${stats.tasksMissed} missed of ${stats.tasksTotal}.`,
  );
  return lines;
}

function timelineAction(entry: TimelineEntry): string {
  if (entry.action) return entry.action;
  switch (entry.kind) {
    case "clue":
      return "Clue found";
    case "missed-decision":
      return "No answer given";
    case "task":
      return "Completed";
    case "missed-task":
      return "Missed";
    default:
      return "Decided";
  }
}

function buildRecruiterSummary(
  state: SessionState,
  scenario: ScenarioDef,
  stats: ResultsStats,
): string {
  const { signals } = stats;
  const lines: string[] = [
    `${scenario.role} at ${scenario.company.name}`,
    `Decisions answered ${stats.decisionsAnswered}/${stats.decisionsTotal} · Clues ${stats.cluesFound}/${stats.cluesTotal} · Tasks ${stats.tasksDone} done, ${stats.tasksMissed} missed of ${stats.tasksTotal} · Signals strong ${signals.strong}, sound ${signals.sound}, weak ${signals.weak}, risky ${signals.risky}`,
  ];

  for (const entry of state.timeline) {
    const signal = entry.signal ? ` [${entry.signal}]` : "";
    lines.push(`${formatClock(entry.at)} — ${entry.title} — ${timelineAction(entry)}${signal}`);
  }

  return lines.join("\n");
}
