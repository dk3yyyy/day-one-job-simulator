import { getScenarioGenerator, generatorInfo } from "@/lib/ai/provider";
import { upsertScenario, listScenarioCards } from "@/lib/db/repo";
import { fail, json, readJson } from "@/app/api/_helpers";

export async function POST(request: Request) {
  const parsed = await readJson<Record<string, unknown>>(request);
  if (!parsed.ok) return fail("Send JSON with role and company.");
  const { role: rawRole, company: rawCompany, note: rawNote } = parsed.body;
  if (rawRole !== undefined && typeof rawRole !== "string") return fail("Role must be text.");
  if (rawCompany !== undefined && typeof rawCompany !== "string") return fail("Company must be text.");
  if (rawNote !== undefined && typeof rawNote !== "string") return fail("Note must be text.");
  const role = (typeof rawRole === "string" ? rawRole : "").trim();
  const company = (typeof rawCompany === "string" ? rawCompany : "").trim();
  const note = (typeof rawNote === "string" ? rawNote : "").trim() || undefined;

  if (role.length < 2 || role.length > 80) return fail("Role must be 2–80 characters.");
  if (company.length < 2 || company.length > 80) return fail("Company must be 2–80 characters.");
  if (note && note.length > 500) return fail("Note must be 500 characters or fewer.");

  try {
    const generator = getScenarioGenerator();
    const result = await generator.generate({ role, company, note });
    upsertScenario(result.scenario);
    return json(
      {
        scenarioId: result.scenario.id,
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
