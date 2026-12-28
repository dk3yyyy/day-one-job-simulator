import { beanBloomScenario } from "./bean-bloom";
import { ledgerlyScenario } from "./ledgerly";
import { harbourPineScenario } from "./harbour-pine";
import type { ScenarioDef } from "@/lib/types";

export { beanBloomScenario } from "./bean-bloom";
export { ledgerlyScenario } from "./ledgerly";
export { harbourPineScenario } from "./harbour-pine";
export { buildTemplateScenario } from "./template";
export { validateScenario } from "./validate";

export const seedScenarios: ScenarioDef[] = [
  beanBloomScenario,
  ledgerlyScenario,
  harbourPineScenario,
];

export function getSeedScenario(id: string): ScenarioDef | undefined {
  return seedScenarios.find((s) => s.id === id);
}
