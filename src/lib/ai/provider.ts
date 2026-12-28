import { hashString } from "@/lib/format";
import { buildTemplateScenario } from "@/lib/scenarios/template";
import { validateScenario } from "@/lib/scenarios/validate";
import type { ScenarioBrief, ScenarioDef } from "@/lib/types";

export interface GeneratorInfo {
  kind: "mock" | "llm";
  label: string;
}

export interface GenerateResult {
  scenario: ScenarioDef;
  generator: GeneratorInfo;
  /** Set when a configured LLM failed and the mock filled in. */
  fallbackReason?: string;
}

/**
 * The outside-service boundary. Everything that would call a model goes through
 * here; with no key configured the mock runs and the UI says so.
 */
export interface ScenarioGenerator {
  info(): GeneratorInfo;
  generate(brief: ScenarioBrief): Promise<GenerateResult>;
}

function env(name: string): string | undefined {
  const v = process.env[name];
  return v && v.trim().length > 0 ? v.trim() : undefined;
}

function llmConfig() {
  const key = env("AI_API_KEY") || env("OPENAI_API_KEY");
  if (!key) return null;
  const baseUrl = (env("AI_BASE_URL") || env("OPENAI_BASE_URL") || "https://api.openai.com/v1").replace(
    /\/+$/,
    "",
  );
  const model = env("AI_MODEL") || "gpt-4o-mini";
  return { key, baseUrl, model };
}

export class MockScenarioGenerator implements ScenarioGenerator {
  info(): GeneratorInfo {
    return { kind: "mock", label: "Offline mock, templated scenario" };
  }

  async generate(brief: ScenarioBrief): Promise<GenerateResult> {
    return { scenario: buildTemplateScenario(brief), generator: this.info() };
  }
}

const LLM_SYSTEM_PROMPT = `You write one playable "job simulator" workday as a single JSON object.
Return ONLY JSON, no markdown fences. The object must match ScenarioDef:
{
  "id": "custom-...", "title": string, "role": string,
  "roleFamily": "support"|"engineering"|"analytics"|"general",
  "company": {"name": string, "oneLiner": string, "industry": string, "isReal": false, "size"?: string},
  "brief": string (2-3 sentences), "simulationNotice": string,
  "colleagues": [{"id": string, "name": string, "role": string}],
  "managerId": string (colleague id), "workdayMinutes": 480,
  "metrics": [{"id": string, "label": string, "value": number, "format": "currency"|"number"|"percent"|"score", "unit"?: string, "higherIsBetter": boolean, "hint"?: string}],
  "tools": {"sheets": [{"id": string, "name": string, "columns": [{"key": string, "label": string}], "rows": [object], "editableCells"?: [string]}], "files": [{"id": string, "filename": string, "language": "ts"|"js"|"py"|"sql"|"json"|"text", "content": string, "editable": boolean}], "crm": [{"id": string, "name": string, "fields": [{"key": string, "label": string}], "records": [{"id": string, ...}], "editableFields"?: [string]}]},
  "threads": [{"id": string, "channel": "chat"|"email", "title": string}],
  "messages": [{"id": string, "threadId": string, "channel": "chat"|"email", "from": string, "fromName"?: string, "at": number (minutes from 09:00, negative = history), "text": string, "clueId"?: string, "choice"?: {"id": string, "prompt": string, "options": [{"id": string, "text": string, "signal": "strong"|"sound"|"weak"|"risky", "effects": [{"metricId": string, "delta": number}], "feedback": string, "requiresClue"?: string, "costMin"?: number}], "unanswered": {"signal": "weak"|"risky", "effects": [{"metricId": string, "delta": number}], "feedback": string}}}],
  "tasks": [{"id": string, "title": string, "detail": string, "priority": "low"|"medium"|"high"|"urgent", "arrivedAt": number, "dueAt"?: number, "tool": "none"|"spreadsheet"|"code"|"crm", "completion": {"type": "manual"} | {"type": "spreadsheet-cell", "sheetId": string, "cell": string, "expected": number, "tolerance"?: number} | {"type": "code-check", "fileId": string, "mustMatch": [string], "mustNotMatch"?: [string]} | {"type": "crm-field", "collectionId": string, "recordId": string, "field": string, "expected": string}, "reward"?: [{"metricId": string, "delta": number}], "onMiss"?: [{"metricId": string, "delta": number}]}],
  "clues": [{"id": string, "label": string, "where": string}],
  "recruiterBlurb": string,
  "origin": "custom"
}
Rules: British English and local currency; 5-6 metrics, 4-5 choices with 3 options each, at least one option with requiresClue pointing at a clue, 3-4 clues, 3-4 tasks, 9-12 messages (2 history with negative at, 5-7 scheduled between 15 and 430). Every metricId, clueId, requiresClue and threadId must exist. Never use a real company's private facts.`;

export class LlmScenarioGenerator implements ScenarioGenerator {
  private cfg: NonNullable<ReturnType<typeof llmConfig>>;

  constructor(cfg: NonNullable<ReturnType<typeof llmConfig>>) {
    this.cfg = cfg;
  }

  info(): GeneratorInfo {
    return { kind: "llm", label: `LLM · ${this.cfg.model}` };
  }

  async generate(brief: ScenarioBrief): Promise<GenerateResult> {
    const mock = new MockScenarioGenerator();
    try {
      const userMsg = `Role: ${brief.role}\nCompany: ${brief.company}${
        brief.note ? `\nExtra context: ${brief.note}` : ""
      }\nCall the scenario id "custom-${hashString(
        `${brief.role}|${brief.company}`.toLowerCase(),
      ).toString(36)}" and set company.name to "${brief.company.replace(/"/g, "'")}".`;
      const res = await fetch(`${this.cfg.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.cfg.key}`,
        },
        body: JSON.stringify({
          model: this.cfg.model,
          temperature: 0.7,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: LLM_SYSTEM_PROMPT },
            { role: "user", content: userMsg },
          ],
        }),
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) throw new Error(`LLM HTTP ${res.status}`);
      const payload = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const raw = payload.choices?.[0]?.message?.content;
      if (!raw) throw new Error("LLM returned no content");
      const parsed = JSON.parse(raw) as ScenarioDef;
      if (!parsed || typeof parsed !== "object") throw new Error("LLM returned non-object JSON");
      if (!Array.isArray(parsed.metrics) || !Array.isArray(parsed.messages)) {
        throw new Error("LLM JSON is missing required fields");
      }
      parsed.origin = "custom";
      // Never trust a model-supplied id: it is a storage key and could collide with a bundled seed.
      parsed.id = `custom-${hashString(
        `${brief.role.trim()}|${brief.company.trim()}`.toLowerCase(),
      ).toString(36)}`;
      const problems = validateScenario(parsed);
      if (problems.length > 0) {
        throw new Error(`LLM scenario invalid: ${problems.slice(0, 3).join("; ")}`);
      }
      return { scenario: parsed, generator: this.info() };
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      const out = await mock.generate(brief);
      return { scenario: out.scenario, generator: mock.info(), fallbackReason: reason };
    }
  }
}

export function getScenarioGenerator(): ScenarioGenerator {
  const cfg = llmConfig();
  return cfg ? new LlmScenarioGenerator(cfg) : new MockScenarioGenerator();
}

export function generatorInfo(): GeneratorInfo {
  return getScenarioGenerator().info();
}

/** Seeds are hand-written; label them honestly instead of as generated templates. */
export function sessionGeneratorInfo(origin: ScenarioDef["origin"]): GeneratorInfo {
  const info = generatorInfo();
  if (origin === "seed") return { kind: info.kind, label: "Handwritten scenario, offline" };
  return info;
}
