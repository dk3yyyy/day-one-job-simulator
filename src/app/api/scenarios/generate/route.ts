import { getScenarioGenerator, generatorInfo } from "@/lib/ai/provider";
import { upsertScenario, listScenarioCards, getScenario } from "@/lib/db/repo";
import { fail, json, readJson } from "@/app/api/_helpers";
import type { ScenarioBrief } from "@/lib/types";

export async function POST(request: Request) {
  const parsed = await readJson<Partial<ScenarioBrief>>(request);
  if (!parsed.ok) return fail("Send JSON with role and company.");
  const role = (parsed.body.role || "").trim();
  const company = (parsed.body.company || "").trim();
  const note = (parsed.body.note || "").trim() || undefined;

  if (role.length < 2 || role.length > 80) return fail("Role must be 2–80 characters.");
  if (company.length < 2 || company.length > 80) return fail("Company must be 2–80 characters.");

  try {
    const generator = getScenarioGenerator();
    const result = await generator.generate({ role, company, note });
    upsertScenario(result.scenario);
    return json(
      {
        scenarioId: result.scenario.id,
        scenario: getScenario(result.scenario.id),
        card: listScenarioCards().find((c) => c.id === result.scenario.id) ?? null,
        generator: { ...result.generator, current: generatorInfo() },
        fallbackReason: result.fallbackReason,
      },
      201,
    );
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Could not generate a scenario", 500);
  }
}
