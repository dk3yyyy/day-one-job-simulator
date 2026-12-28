import { generatorInfo } from "@/lib/ai/provider";
import { listScenarioCards } from "@/lib/db/repo";
import LandingClient from "@/components/landing/LandingClient";
import type { GeneratorLike } from "@/components/landing/types";
import type { ScenarioCardView } from "@/lib/types";

export const dynamic = "force-dynamic";

const FALLBACK_GENERATOR: GeneratorLike = {
  kind: "mock",
  label: "Offline mock · templated scenario",
};

export default function Home() {
  let scenarios: ScenarioCardView[] = [];
  let loadError: string | null = null;

  try {
    scenarios = listScenarioCards();
  } catch (err) {
    loadError = err instanceof Error ? err.message : "Could not read the scenario library.";
  }

  let generator: GeneratorLike = FALLBACK_GENERATOR;
  try {
    generator = generatorInfo();
  } catch {
    generator = FALLBACK_GENERATOR;
  }

  return <LandingClient scenarios={scenarios} generator={generator} loadError={loadError} />;
}
