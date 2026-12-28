import { afterEach, describe, expect, it, vi } from "vitest";
import { getScenarioGenerator, LlmScenarioGenerator, MockScenarioGenerator } from "@/lib/ai/provider";
import { buildTemplateScenario } from "@/lib/scenarios/template";
import type { ScenarioBrief } from "@/lib/types";

const brief: ScenarioBrief = { role: "Marketing Associate", company: "Northside Bakery" };

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("generator boundary", () => {
  it("uses the offline mock when no key is configured", async () => {
    vi.stubEnv("AI_API_KEY", "");
    vi.stubEnv("OPENAI_API_KEY", "");
    const generator = getScenarioGenerator();
    expect(generator).toBeInstanceOf(MockScenarioGenerator);
    const out = await generator.generate(brief);
    expect(out.generator.kind).toBe("mock");
    expect(out.fallbackReason).toBeUndefined();
    expect(out.scenario.origin).toBe("template");
    expect(out.scenario.metrics.length).toBeGreaterThanOrEqual(3);
  });

  it("falls back to the mock with a reason when the LLM call fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("nope", { status: 500 })),
    );
    const generator = new LlmScenarioGenerator({
      key: "test-key",
      baseUrl: "http://llm.invalid/v1",
      model: "test-model",
    });
    expect(generator.info().kind).toBe("llm");
    const out = await generator.generate(brief);
    expect(out.generator.kind).toBe("mock");
    expect(out.fallbackReason).toContain("LLM HTTP 500");
    expect(out.scenario.origin).toBe("template");
  });

  it("returns the LLM scenario when the response validates", async () => {
    const llmScenario = buildTemplateScenario(brief);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({ choices: [{ message: { content: JSON.stringify(llmScenario) } }] }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      ),
    );
    const generator = new LlmScenarioGenerator({
      key: "test-key",
      baseUrl: "http://llm.test/v1",
      model: "test-model",
    });
    const out = await generator.generate(brief);
    expect(out.generator).toEqual({ kind: "llm", label: "LLM · test-model" });
    expect(out.fallbackReason).toBeUndefined();
    expect(out.scenario.title).toBe(llmScenario.title);
  });

  it("falls back when the LLM returns invalid or unparseable JSON", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(JSON.stringify({ choices: [{ message: { content: "{not json" } }] }), {
          status: 200,
        }),
      ),
    );
    const generator = new LlmScenarioGenerator({
      key: "test-key",
      baseUrl: "http://llm.test/v1",
      model: "test-model",
    });
    const out = await generator.generate(brief);
    expect(out.generator.kind).toBe("mock");
    expect(out.fallbackReason).toBeTruthy();
  });
});
