/** Small shared contracts for the landing surface. */
export interface GeneratorLike {
  kind: "mock" | "llm";
  label: string;
}
