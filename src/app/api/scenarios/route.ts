import { generatorInfo } from "@/lib/ai/provider";
import { listScenarioCards } from "@/lib/db/repo";
import { fail, json } from "@/app/api/_helpers";

export async function GET() {
  try {
    return json({ scenarios: listScenarioCards(), generator: generatorInfo() });
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Could not load scenarios", 500);
  }
}
