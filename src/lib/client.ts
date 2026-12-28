"use client";

import type {
  Results,
  ScenarioBrief,
  ScenarioCardView,
  SessionAction,
  SessionView,
} from "@/lib/types";

export interface GeneratorInfo {
  kind: "mock" | "llm";
  label: string;
}

export interface ScenarioListResponse {
  scenarios: ScenarioCardView[];
  generator: GeneratorInfo;
}

export interface GenerateResponse {
  scenarioId: string;
  card: ScenarioCardView | null;
  generator: GeneratorInfo & { current?: GeneratorInfo };
  fallbackReason?: string;
}

async function request<T>(input: string, init?: RequestInit): Promise<T> {
  const res = await fetch(input, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
  });
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const message =
      data && typeof data === "object" && "error" in data && typeof (data as { error: unknown }).error === "string"
        ? (data as { error: string }).error
        : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export function getScenarios(): Promise<ScenarioListResponse> {
  return request<ScenarioListResponse>("/api/scenarios");
}

export function startSession(scenarioId: string): Promise<{ sessionId: string }> {
  return request<{ sessionId: string }>("/api/sessions", {
    method: "POST",
    body: JSON.stringify({ scenarioId }),
  });
}

export function generateScenario(brief: ScenarioBrief): Promise<GenerateResponse> {
  return request<GenerateResponse>("/api/scenarios/generate", {
    method: "POST",
    body: JSON.stringify(brief),
  });
}

export function getSession(sessionId: string): Promise<{ view: SessionView; results?: Results }> {
  return request<{ view: SessionView; results?: Results }>(`/api/sessions/${sessionId}`);
}

export interface ActionResponse {
  view?: SessionView;
  results?: Results;
  error?: string;
}

export function sendAction(sessionId: string, action: SessionAction): Promise<ActionResponse> {
  return request<ActionResponse>(`/api/sessions/${sessionId}/action`, {
    method: "POST",
    body: JSON.stringify({ action }),
  });
}

export function getResults(sessionId: string): Promise<{ results: Results }> {
  return request<{ results: Results }>(`/api/sessions/${sessionId}/results`);
}
