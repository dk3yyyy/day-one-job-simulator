import { fail, json, newSessionId, readJson } from "@/app/api/_helpers";
import { getScenario, insertSession } from "@/lib/db/repo";
import { createSession } from "@/lib/engine";

export async function POST(request: Request) {
  const parsed = await readJson<{ scenarioId?: string }>(request);
  if (!parsed.ok) return fail("Send JSON with scenarioId.");
  const scenarioId = (parsed.body.scenarioId || "").trim();
  if (!scenarioId) return fail("scenarioId is required.");
  try {
    const scenario = getScenario(scenarioId);
    if (!scenario) return fail("No scenario with that id.", 404);
    const state = createSession(scenario, { sessionId: newSessionId() });
    insertSession(state);
    return json({ sessionId: state.sessionId }, 201);
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Could not start the session", 500);
  }
}
