import { fail, json } from "@/app/api/_helpers";
import { getScenario, getSession } from "@/lib/db/repo";
import { computeResults } from "@/lib/engine";

export async function GET(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  try {
    const row = getSession(id);
    if (!row) return fail("That session no longer exists.", 404);
    const scenario = getScenario(row.state.scenarioId);
    if (!scenario) return fail("The scenario for this session is missing.", 404);
    return json({ results: computeResults(row.state, scenario) });
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Could not compute results", 500);
  }
}
