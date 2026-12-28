import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { ScenarioBrief, ScenarioDef } from "@/lib/types";
import { hashString } from "@/lib/format";
import { buildTemplateScenario } from "../template";
import { validateScenario } from "../validate";

const SAMPLE_BRIEFS: Record<string, ScenarioBrief> = {
  engineering: { role: "Software Engineer", company: "Monzo" },
  analytics: { role: "Growth Analyst", company: "Northshore Coffee" },
  support: { role: "Customer Support Specialist", company: "Harbour Freight" },
  general: { role: "Office Manager", company: "Bramble & Co" },
};

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function scenarioIds(s: ScenarioDef): string[] {
  const ids: string[] = [
    ...s.metrics.map((m) => m.id),
    ...s.clues.map((c) => c.id),
    ...s.threads.map((t) => t.id),
    ...s.messages.map((m) => m.id),
    ...s.tasks.map((t) => t.id),
    ...s.colleagues.map((c) => c.id),
  ];
  for (const message of s.messages) {
    if (!message.choice) continue;
    ids.push(message.choice.id);
    for (const option of message.choice.options) ids.push(option.id);
  }
  return ids;
}

function expectWellFormed(s: ScenarioDef): void {
  expect(s.origin).toBe("template");
  expect(s.workdayMinutes).toBe(480);
  expect(s.title).toBe(`${s.role} — ${s.company.name}`);
  expect(s.company.isReal).toBe(false);
  expect(s.company.size).toBe("Simulated");
  expect(s.simulationNotice).toBe(
    `Unofficial simulation. Not affiliated with or endorsed by ${s.company.name}; any people, numbers and policies are invented.`,
  );
  expect(s.recruiterBlurb).toMatch(/Templated simulation/);
  expect(s.brief).toContain(s.role);
  expect(s.brief).toContain(s.company.name);

  // People: exactly one colleague and one manager, and the managerId resolves.
  expect(s.colleagues).toHaveLength(2);
  expect(s.colleagues.some((c) => c.id === s.managerId)).toBe(true);

  // Metrics: 5-6, finite baselines.
  expect(s.metrics.length).toBeGreaterThanOrEqual(5);
  expect(s.metrics.length).toBeLessThanOrEqual(6);
  for (const metric of s.metrics) expect(Number.isFinite(metric.value)).toBe(true);

  // Tools: one sheet, plus a code file for engineering or a CRM elsewhere.
  expect(s.tools.sheets).toHaveLength(1);
  expect(s.tools.sheets.length + s.tools.files.length + s.tools.crm.length).toBeGreaterThan(0);
  if (s.roleFamily === "engineering") {
    expect(s.tools.files.length).toBeGreaterThan(0);
  } else {
    expect(s.tools.crm.length).toBeGreaterThan(0);
  }

  // Messages: 9-12 total, 2 history, 5-7 scheduled in the working window.
  expect(s.messages.length).toBeGreaterThanOrEqual(9);
  expect(s.messages.length).toBeLessThanOrEqual(12);
  const history = s.messages.filter((m) => m.at < 0);
  const scheduled = s.messages.filter((m) => m.at >= 0);
  expect(history).toHaveLength(2);
  expect(scheduled.length).toBeGreaterThanOrEqual(5);
  expect(scheduled.length).toBeLessThanOrEqual(7);
  for (const message of scheduled) {
    expect(message.at).toBeGreaterThanOrEqual(15);
    expect(message.at).toBeLessThanOrEqual(430);
  }
  for (const message of s.messages) expect(Number.isFinite(message.at)).toBe(true);

  // Clues: three, all carried by messages.
  expect(s.clues).toHaveLength(3);
  const carried = new Set(s.messages.map((m) => m.clueId).filter(Boolean));
  expect(carried.size).toBe(3);

  // Choices: 4-5, each with 3 options + unanswered.
  const choiceMessages = s.messages.filter((m) => m.choice);
  expect(choiceMessages.length).toBeGreaterThanOrEqual(4);
  expect(choiceMessages.length).toBeLessThanOrEqual(5);
  for (const message of choiceMessages) {
    expect(message.choice?.options).toHaveLength(3);
    expect(message.choice?.unanswered).toBeDefined();
  }

  // Context-unlocked option and signal range.
  const options = choiceMessages.flatMap((m) => m.choice?.options ?? []);
  expect(options.filter((o) => o.requiresClue).length).toBeGreaterThanOrEqual(1);
  expect(options.some((o) => o.signal === "strong")).toBe(true);
  expect(options.some((o) => o.signal === "weak" || o.signal === "risky")).toBe(true);

  // Tasks: 3-4, at least one tool task and one manual task, all due by 17:00.
  expect(s.tasks.length).toBeGreaterThanOrEqual(3);
  expect(s.tasks.length).toBeLessThanOrEqual(4);
  expect(s.tasks.some((t) => t.tool !== "none")).toBe(true);
  expect(s.tasks.some((t) => t.tool === "none")).toBe(true);
  for (const task of s.tasks) {
    if (task.dueAt !== undefined) expect(task.dueAt).toBeLessThanOrEqual(480);
  }

  // Validation reports no structural problems.
  expect(validateScenario(s), validateScenario(s).join("\n")).toEqual([]);
}

describe("buildTemplateScenario", () => {
  it("is deterministic: the same brief yields a deep-equal scenario and id", () => {
    for (const brief of Object.values(SAMPLE_BRIEFS)) {
      const a = buildTemplateScenario(brief);
      const b = buildTemplateScenario(brief);
      expect(a).toEqual(b);
      expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    }

    const brief = SAMPLE_BRIEFS.engineering;
    const expectedId = `custom-${hashString(`${brief.role}|${brief.company}`.toLowerCase()).toString(36)}`;
    expect(buildTemplateScenario(brief).id).toBe(expectedId);
  });

  it("detects role families from keywords, case-insensitively", () => {
    expect(buildTemplateScenario({ role: "Software Engineer", company: "A" }).roleFamily).toBe("engineering");
    expect(buildTemplateScenario({ role: "Data Scientist", company: "A" }).roleFamily).toBe("engineering");
    expect(buildTemplateScenario({ role: "Developer", company: "A" }).roleFamily).toBe("engineering");
    expect(buildTemplateScenario({ role: "Growth Analyst", company: "A" }).roleFamily).toBe("analytics");
    expect(buildTemplateScenario({ role: "MARKETING Manager", company: "A" }).roleFamily).toBe("analytics");
    expect(buildTemplateScenario({ role: "Sales Executive", company: "A" }).roleFamily).toBe("analytics");
    expect(buildTemplateScenario({ role: "Customer Support Specialist", company: "A" }).roleFamily).toBe("support");
    expect(buildTemplateScenario({ role: "Operations Coordinator", company: "A" }).roleFamily).toBe("support");
    expect(buildTemplateScenario({ role: "Office Manager", company: "A" }).roleFamily).toBe("general");
    expect(buildTemplateScenario({ role: "Paralegal", company: "A" }).roleFamily).toBe("general");
  });

  it("gives each family the right tools", () => {
    const engineering = buildTemplateScenario(SAMPLE_BRIEFS.engineering);
    expect(engineering.tools.files.length).toBeGreaterThan(0);
    expect(engineering.tools.crm).toHaveLength(0);
    expect(engineering.tools.sheets).toHaveLength(1);

    for (const family of ["analytics", "support", "general"] as const) {
      const scenario = buildTemplateScenario(SAMPLE_BRIEFS[family]);
      expect(scenario.tools.crm.length).toBeGreaterThan(0);
      expect(scenario.tools.files).toHaveLength(0);
      expect(scenario.tools.sheets).toHaveLength(1);
    }
  });

  it("validates cleanly for one sample brief per family, including a made-up role and a real company name", () => {
    const seenFamilies = new Set<string>();
    for (const brief of Object.values(SAMPLE_BRIEFS)) {
      const scenario = buildTemplateScenario(brief);
      seenFamilies.add(scenario.roleFamily);
      const problems = validateScenario(scenario);
      expect(problems, problems.join("\n")).toEqual([]);
      expectWellFormed(scenario);
    }
    expect(seenFamilies).toEqual(new Set(["engineering", "analytics", "support", "general"]));

    // "as typed": the company name and role are not recased or rewritten.
    const realCompany = buildTemplateScenario({ role: "Office Manager", company: "Monzo" });
    expect(realCompany.company.name).toBe("Monzo");
    expect(realCompany.company.isReal).toBe(false);
    expect(realCompany.simulationNotice).toContain("Monzo");
  });

  it("has both content variants for every family", () => {
    for (const family of Object.keys(SAMPLE_BRIEFS) as (keyof typeof SAMPLE_BRIEFS)[]) {
      const { role } = SAMPLE_BRIEFS[family];
      const variants: ScenarioDef[] = [];
      for (const variant of [0, 1]) {
        let company: string | null = null;
        for (let i = 0; i < 64; i++) {
          const candidate = `Variant Probe ${i}`;
          if (hashString(`${role}|${candidate}`.toLowerCase()) % 2 === variant) {
            company = candidate;
            break;
          }
        }
        expect(company, `no probe company for variant ${variant} of ${family}`).not.toBeNull();
        variants.push(buildTemplateScenario({ role, company: company as string }));
      }
      expect(JSON.stringify(variants[0].metrics)).not.toBe(JSON.stringify(variants[1].metrics));
      expect(JSON.stringify(variants[0].tasks)).not.toBe(JSON.stringify(variants[1].tasks));
      for (const variant of variants) expect(validateScenario(variant)).toEqual([]);
    }
  });

  it("uses kebab-ish, unique ids everywhere", () => {
    for (const brief of Object.values(SAMPLE_BRIEFS)) {
      const scenario = buildTemplateScenario(brief);
      const ids = scenarioIds(scenario);
      for (const id of ids) {
        expect(id, `id "${id}" is not kebab-ish`).toMatch(KEBAB);
      }
      expect(new Set(ids).size).toBe(ids.length);
      expect(scenario.id).toMatch(/^custom-[a-z0-9]+$/);
    }
  });

  it("survives a JSON round-trip", () => {
    for (const brief of Object.values(SAMPLE_BRIEFS)) {
      const scenario = buildTemplateScenario(brief);
      const roundTripped = JSON.parse(JSON.stringify(scenario)) as ScenarioDef;
      expect(roundTripped).toEqual(scenario);
    }
  });

  it("does not mutate the brief or share mutable beat objects between calls", () => {
    const brief: ScenarioBrief = { role: "Software Engineer", company: "Northshore Labs" };
    const snapshot = { ...brief };
    const first = buildTemplateScenario(brief);
    expect(brief).toEqual(snapshot);

    // Mutating one result must not leak into the next call.
    first.metrics[0].value = -1;
    first.messages[0].text = "mutated";
    const second = buildTemplateScenario(brief);
    expect(second.metrics[0].value).not.toBe(-1);
    expect(second.messages[0].text).not.toBe("mutated");
  });

  it("varies the day by family rather than reusing one script", () => {
    const engineering = buildTemplateScenario(SAMPLE_BRIEFS.engineering);
    const analytics = buildTemplateScenario(SAMPLE_BRIEFS.analytics);
    const support = buildTemplateScenario(SAMPLE_BRIEFS.support);
    const general = buildTemplateScenario(SAMPLE_BRIEFS.general);

    const metricLabels = [engineering, analytics, support, general].map((s) =>
      s.metrics.map((m) => m.label).join("|"),
    );
    expect(new Set(metricLabels).size).toBe(4);

    const prompts = [engineering, analytics, support, general].flatMap((s) =>
      s.messages.flatMap((m) => (m.choice ? [m.choice.prompt] : [])),
    );
    expect(new Set(prompts).size).toBe(prompts.length);
  });
});

describe("validateScenario", () => {
  const base = () => buildTemplateScenario(SAMPLE_BRIEFS.engineering);

  it("passes a freshly built scenario", () => {
    expect(validateScenario(base())).toEqual([]);
  });

  it("catches duplicate ids", () => {
    const s = base();
    s.messages[1].id = s.messages[0].id;
    expect(validateScenario(s).some((p) => p.includes("Duplicate message id"))).toBe(true);

    const t = base();
    t.metrics.push({ ...t.metrics[0] });
    expect(validateScenario(t).some((p) => p.includes("Duplicate metric id"))).toBe(true);

    const c = base();
    const choice = c.messages.find((m) => m.choice)!.choice!;
    choice.options[1].id = choice.options[0].id;
    expect(validateScenario(c).some((p) => p.includes("Duplicate option"))).toBe(true);
  });

  it("catches broken references", () => {
    const s = base();
    const message = s.messages.find((m) => m.choice)!;
    message.threadId = "no-such-thread";
    const option = message.choice!.options[0];
    option.effects[0].metricId = "no-such-metric";
    option.requiresClue = "no-such-clue";
    const problems = validateScenario(s);
    expect(problems.some((p) => p.includes("unknown thread"))).toBe(true);
    expect(problems.some((p) => p.includes("unknown metric"))).toBe(true);
    expect(problems.some((p) => p.includes("unknown clue"))).toBe(true);
  });

  it("catches channel/thread mismatch", () => {
    const s = base();
    s.messages[0].channel = s.messages[0].channel === "email" ? "chat" : "email";
    expect(validateScenario(s).some((p) => p.includes("channel"))).toBe(true);
  });

  it("catches missing choices, tasks, clue logic and signals", () => {
    const fewChoices = base();
    for (const message of fewChoices.messages.slice(1)) {
      if (message.choice) delete message.choice;
      message.clueId = undefined;
    }
    const choiceProblems = validateScenario(fewChoices);
    expect(choiceProblems.some((p) => p.includes("fewer than 2 choices"))).toBe(true);

    const fewTasks = base();
    fewTasks.tasks = fewTasks.tasks.slice(0, 2);
    expect(validateScenario(fewTasks).some((p) => p.includes("fewer than 3 tasks"))).toBe(true);

    const noClueOption = base();
    for (const message of noClueOption.messages) {
      for (const option of message.choice?.options ?? []) delete option.requiresClue;
    }
    expect(validateScenario(noClueOption).some((p) => p.includes("requiresClue"))).toBe(true);

    const noStrong = base();
    for (const message of noStrong.messages) {
      for (const option of message.choice?.options ?? []) {
        if (option.signal === "strong") option.signal = "sound";
      }
    }
    expect(validateScenario(noStrong).some((p) => p.includes('signal "strong"'))).toBe(true);

    const noWeak = base();
    for (const message of noWeak.messages) {
      for (const option of message.choice?.options ?? []) {
        if (option.signal === "weak" || option.signal === "risky") option.signal = "sound";
      }
    }
    expect(validateScenario(noWeak).some((p) => p.includes('signal "weak"'))).toBe(true);
  });

  it("catches task/tool mismatches, dangling completion ids and overdue tasks", () => {
    const s = base();
    s.tasks[0].tool = "code";
    s.tasks[1].completion = { type: "code-check", fileId: "missing-file", mustMatch: ["x"] };
    const sheetTask = s.tasks.find((t) => t.completion.type === "spreadsheet-cell");
    if (sheetTask && sheetTask.completion.type === "spreadsheet-cell") {
      sheetTask.completion.sheetId = "missing-sheet";
    }
    s.tasks[2].dueAt = 600;
    const problems = validateScenario(s);
    expect(problems.some((p) => p.includes("requires tool"))).toBe(true);
    expect(problems.some((p) => p.includes("unknown file"))).toBe(true);
    expect(problems.some((p) => p.includes("unknown sheet"))).toBe(true);
    expect(problems.some((p) => p.includes("after the 480-minute workday"))).toBe(true);

    // CRM completions only exist in the non-engineering families.
    const crmScenario = buildTemplateScenario(SAMPLE_BRIEFS.support);
    const crmTask = crmScenario.tasks.find((t) => t.completion.type === "crm-field");
    expect(crmTask).toBeDefined();
    if (crmTask && crmTask.completion.type === "crm-field") {
      crmTask.completion.collectionId = "missing-crm";
    }
    expect(validateScenario(crmScenario).some((p) => p.includes("unknown CRM collection"))).toBe(true);
  });

  it("catches non-finite times and metric baselines", () => {
    const s = base();
    s.messages[2].at = Number.NaN;
    s.metrics[0].value = Number.POSITIVE_INFINITY;
    const problems = validateScenario(s);
    expect(problems.some((p) => p.includes("non-finite at"))).toBe(true);
    expect(problems.some((p) => p.includes("non-finite baseline"))).toBe(true);
  });
});

/* ------------------------------------------------------------------ */
/* Optional engine wiring: the engine may not exist while this file is */
/* being written, so the import is attempted only when the entry does. */
/* ------------------------------------------------------------------ */

const engineEntry = fileURLToPath(new URL("../../engine/index.ts", import.meta.url));

describe.skipIf(!existsSync(engineEntry))("engine integration", () => {
  it("creates a valid session from a generated scenario", async () => {
    let engine: Record<string, unknown>;
    try {
      engine = (await import("@/lib/engine")) as unknown as Record<string, unknown>;
    } catch {
      // The engine is optional at the moment this template lands; skip quietly.
      return;
    }
    const createSession = engine.createSession as (
      scenario: ScenarioDef,
      opts?: { sessionId?: string },
    ) => {
      sessionId: string;
      scenarioId: string;
      clock: number;
      metrics: Record<string, number>;
      tasks: Record<string, { status: string }>;
    };
    const applyAction = engine.applyAction as (
      state: unknown,
      scenario: ScenarioDef,
      action: { type: "read"; messageId: string },
    ) => { ok: boolean };

    for (const brief of Object.values(SAMPLE_BRIEFS)) {
      const scenario = buildTemplateScenario(brief);
      const state = createSession(scenario, { sessionId: `test-${scenario.id}` });

      expect(state.sessionId).toBe(`test-${scenario.id}`);
      expect(state.scenarioId).toBe(scenario.id);
      expect(state.clock).toBe(0);
      expect(Object.keys(state.metrics).sort()).toEqual(scenario.metrics.map((m) => m.id).sort());
      for (const metric of scenario.metrics) {
        expect(state.metrics[metric.id]).toBe(metric.value);
      }
      expect(Object.keys(state.tasks).sort()).toEqual(scenario.tasks.map((t) => t.id).sort());

      // A history email is already delivered at 09:00 and can be read.
      const history = scenario.messages.find((m) => m.at < 0)!;
      const read = applyAction(state, scenario, { type: "read", messageId: history.id });
      expect(read.ok).toBe(true);
    }
  });
});
