import { fail, json, readJson } from "@/app/api/_helpers";
import { sessionGeneratorInfo } from "@/lib/ai/provider";
import { getScenario, getSession, saveSession } from "@/lib/db/repo";
import { applyAction, buildView, computeResults } from "@/lib/engine";
import type { SessionAction } from "@/lib/types";

const ALLOWED = new Set([
  "advance",
  "read",
  "answer",
  "complete-task",
  "edit-sheet",
  "edit-file",
  "edit-crm",
  "end-day",
]);

export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const parsed = await readJson<{ action?: SessionAction }>(request);
  if (!parsed.ok || !parsed.body.action || typeof parsed.body.action !== "object") {
    return fail("Send JSON: { action: { type: ... } }.");
  }
  const action = parsed.body.action;
  if (!ALLOWED.has(action.type)) return fail("Unknown action type.", 400);

  try {
    const row = getSession(id);
    if (!row) return fail("That session no longer exists.", 404);
    const scenario = getScenario(row.state.scenarioId);
    if (!scenario) return fail("The scenario for this session is missing.", 404);

    const result = applyAction(row.state, scenario, action);
    if (!result.ok) return json({ error: result.error }, 400);

    saveSession(result.state);
    const view = { ...buildView(result.state, scenario), generator: sessionGeneratorInfo(scenario.origin) };
    const results = result.state.finished ? computeResults(result.state, scenario) : undefined;
    return json({ view, results });
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Could not apply the action", 500);
  }
}
