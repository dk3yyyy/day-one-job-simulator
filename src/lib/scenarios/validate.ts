import type { ScenarioDef, TaskCompletion } from "@/lib/types";

/**
 * Structural checks for a scenario. Returns human-readable problems; an empty
 * array means the scenario is internally consistent and playable.
 *
 * These checks are deliberately about references and shape, not editorial
 * quality: a scenario can be valid and still be dull.
 */

const TOOL_FOR_COMPLETION: Record<TaskCompletion["type"], "none" | "spreadsheet" | "code" | "crm"> = {
  manual: "none",
  "spreadsheet-cell": "spreadsheet",
  "code-check": "code",
  "crm-field": "crm",
};

function duplicateValues(ids: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) duplicates.add(id);
    seen.add(id);
  }
  return [...duplicates];
}

function reportDuplicates(problems: string[], label: string, ids: string[]): void {
  for (const id of duplicateValues(ids)) {
    problems.push(`Duplicate ${label} id "${id}".`);
  }
}

export function validateScenario(s: ScenarioDef): string[] {
  const problems: string[] = [];

  /* ---------------------------- ids ---------------------------- */

  reportDuplicates(problems, "metric", s.metrics.map((m) => m.id));
  reportDuplicates(problems, "clue", s.clues.map((c) => c.id));
  reportDuplicates(problems, "thread", s.threads.map((t) => t.id));
  reportDuplicates(problems, "task", s.tasks.map((t) => t.id));
  reportDuplicates(problems, "message", s.messages.map((m) => m.id));

  const choiceIds = s.messages.flatMap((m) => (m.choice ? [m.choice.id] : []));
  reportDuplicates(problems, "choice", choiceIds);

  for (const message of s.messages) {
    if (!message.choice) continue;
    reportDuplicates(
      problems,
      `option (in choice "${message.choice.id}")`,
      message.choice.options.map((o) => o.id),
    );
  }

  /* ------------------------- reference sets ------------------------- */

  const metricIds = new Set(s.metrics.map((m) => m.id));
  const clueIds = new Set(s.clues.map((c) => c.id));
  const threadById = new Map(s.threads.map((t) => [t.id, t]));
  const sheetIds = new Set(s.tools.sheets.map((sheet) => sheet.id));
  const fileIds = new Set(s.tools.files.map((file) => file.id));
  const crmById = new Map(s.tools.crm.map((collection) => [collection.id, collection]));

  /* --------------------------- messages --------------------------- */

  let strongOptions = 0;
  let weakOrRiskyOptions = 0;
  let requiresClueOptions = 0;
  let totalChoices = 0;

  for (const message of s.messages) {
    if (!Number.isFinite(message.at)) {
      problems.push(`Message "${message.id}" has a non-finite at value.`);
    }

    const thread = threadById.get(message.threadId);
    if (!thread) {
      problems.push(`Message "${message.id}" references unknown thread "${message.threadId}".`);
    } else if (thread.channel !== message.channel) {
      problems.push(
        `Message "${message.id}" has channel "${message.channel}" but thread "${thread.id}" is "${thread.channel}".`,
      );
    }

    if (message.clueId && !clueIds.has(message.clueId)) {
      problems.push(`Message "${message.id}" reveals unknown clue "${message.clueId}".`);
    }

    if (!message.choice) continue;
    totalChoices += 1;
    const choice = message.choice;

    for (const option of choice.options) {
      if (option.signal === "strong") strongOptions += 1;
      if (option.signal === "weak" || option.signal === "risky") weakOrRiskyOptions += 1;

      if (option.requiresClue) {
        requiresClueOptions += 1;
        if (!clueIds.has(option.requiresClue)) {
          problems.push(
            `Option "${option.id}" in choice "${choice.id}" requires unknown clue "${option.requiresClue}".`,
          );
        }
      }

      for (const effect of option.effects) {
        if (!metricIds.has(effect.metricId)) {
          problems.push(
            `Option "${option.id}" in choice "${choice.id}" applies an effect to unknown metric "${effect.metricId}".`,
          );
        }
      }
    }

    for (const effect of choice.unanswered.effects) {
      if (!metricIds.has(effect.metricId)) {
        problems.push(
          `Unanswered outcome for choice "${choice.id}" applies an effect to unknown metric "${effect.metricId}".`,
        );
      }
    }
  }

  if (totalChoices < 2) {
    problems.push(`Scenario has fewer than 2 choices (found ${totalChoices}).`);
  }

  if (requiresClueOptions === 0) {
    problems.push("Scenario has no option with requiresClue; at least one context-unlocked option is expected.");
  }

  if (strongOptions === 0) {
    problems.push('Scenario has no option with signal "strong".');
  }

  if (weakOrRiskyOptions === 0) {
    problems.push('Scenario has no option with signal "weak" or "risky".');
  }

  /* ----------------------------- tasks ----------------------------- */

  if (s.tasks.length < 3) {
    problems.push(`Scenario has fewer than 3 tasks (found ${s.tasks.length}).`);
  }

  for (const task of s.tasks) {
    const completion = task.completion;
    const expectedTool = TOOL_FOR_COMPLETION[completion.type];

    if (!expectedTool) {
      problems.push(`Task "${task.id}" has an unknown completion type.`);
    } else if (task.tool !== expectedTool) {
      problems.push(
        `Task "${task.id}" uses tool "${task.tool}" but its completion type "${completion.type}" requires tool "${expectedTool}".`,
      );
    }

    if (task.dueAt !== undefined) {
      if (!Number.isFinite(task.dueAt)) {
        problems.push(`Task "${task.id}" has a non-finite dueAt.`);
      } else if (task.dueAt > s.workdayMinutes) {
        problems.push(
          `Task "${task.id}" is due at ${task.dueAt}, after the ${s.workdayMinutes}-minute workday ends.`,
        );
      }
    }

    if (!Number.isFinite(task.arrivedAt)) {
      problems.push(`Task "${task.id}" has a non-finite arrivedAt.`);
    }

    switch (completion.type) {
      case "spreadsheet-cell":
        if (!sheetIds.has(completion.sheetId)) {
          problems.push(
            `Task "${task.id}" targets unknown sheet "${completion.sheetId}".`,
          );
        }
        break;
      case "code-check":
        if (!fileIds.has(completion.fileId)) {
          problems.push(`Task "${task.id}" targets unknown file "${completion.fileId}".`);
        }
        break;
      case "crm-field": {
        const collection = crmById.get(completion.collectionId);
        if (!collection) {
          problems.push(
            `Task "${task.id}" targets unknown CRM collection "${completion.collectionId}".`,
          );
        } else if (!collection.records.some((record) => record.id === completion.recordId)) {
          problems.push(
            `Task "${task.id}" targets unknown CRM record "${completion.recordId}" in collection "${completion.collectionId}".`,
          );
        }
        break;
      }
      case "manual":
        break;
    }

    for (const effect of task.reward ?? []) {
      if (!metricIds.has(effect.metricId)) {
        problems.push(
          `Task "${task.id}" reward applies to unknown metric "${effect.metricId}".`,
        );
      }
    }

    for (const effect of task.onMiss ?? []) {
      if (!metricIds.has(effect.metricId)) {
        problems.push(
          `Task "${task.id}" onMiss applies to unknown metric "${effect.metricId}".`,
        );
      }
    }
  }

  /* ---------------------------- metrics ---------------------------- */

  for (const metric of s.metrics) {
    if (!Number.isFinite(metric.value)) {
      problems.push(`Metric "${metric.id}" has a non-finite baseline value.`);
    }
  }

  return problems;
}
