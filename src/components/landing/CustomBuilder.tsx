"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { Badge, Button, ErrorBanner, Glass, Spinner } from "@/components/ui";
import { generateScenario, startSession } from "@/lib/client";
import type { GeneratorLike } from "./types";

const INPUT =
  "mt-1.5 h-11 w-full rounded-xl border border-field bg-panel px-3.5 text-sm text-ink placeholder:text-faint outline-none transition focus:border-accent/60 focus:bg-panel-2 focus:ring-2 focus:ring-accent/25";

const MAX_ROLE = 80;
const MAX_COMPANY = 80;
const MAX_NOTE = 160;

export default function CustomBuilder({ initialGenerator }: { initialGenerator: GeneratorLike }) {
  const router = useRouter();
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generator, setGenerator] = useState<GeneratorLike>(initialGenerator);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const cleanRole = role.trim();
    const cleanCompany = company.trim();
    const cleanNote = note.trim();

    if (cleanRole.length < 2) {
      setError("Add a role first, at least two characters.");
      return;
    }
    if (cleanCompany.length < 2) {
      setError("Add a company first, at least two characters.");
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const res = await generateScenario({
        role: cleanRole,
        company: cleanCompany,
        note: cleanNote || undefined,
      });
      setGenerator(
        res.generator.current ?? { kind: res.generator.kind, label: res.generator.label },
      );
      // generateScenario saves the scenario; a playable day is a session on that scenario.
      const { sessionId } = await startSession(res.scenarioId);
      router.push(`/play/${sessionId}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not draft that workday. Try again.",
      );
      setBusy(false);
    }
  }

  return (
    <Glass className="overflow-hidden">
      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[0.88fr_1.12fr] lg:gap-12">
        <div>
          <p className="text-[13px] font-medium text-accent-strong">Make your own</p>
          <h2 className="mt-2.5 text-balance text-[28px] font-semibold leading-[1.1] tracking-[-0.025em] text-ink sm:text-[34px]">
            Or invent the job
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted">
            Type a role and a company. A job that doesn’t exist yet is fine: we draft the
            whole workday: colleagues, inbox history, metrics, tasks and the tools of the
            trade, then open the desk at 09:00.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="min-w-0">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="custom-role" className="text-xs font-medium text-muted">
                Role
              </label>
              <input
                id="custom-role"
                name="role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Marketing Associate"
                autoComplete="off"
                maxLength={MAX_ROLE}
                aria-invalid={error?.includes("role") ? true : undefined}
                className={INPUT}
              />
            </div>
            <div>
              <label htmlFor="custom-company" className="text-xs font-medium text-muted">
                Company
              </label>
              <input
                id="custom-company"
                name="company"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. a neighbourhood bakery"
                autoComplete="off"
                maxLength={MAX_COMPANY}
                aria-invalid={error?.includes("company") ? true : undefined}
                className={INPUT}
              />
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="custom-note" className="text-xs font-medium text-muted">
              Extra context{" "}
              <span className="font-normal text-faint">(optional, used when an AI model is connected)</span>
            </label>
            <input
              id="custom-note"
              name="note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. a six-person team, weekend rush"
              autoComplete="off"
              maxLength={MAX_NOTE}
              className={INPUT}
            />
          </div>

          <div className="mt-5">
            {error && <ErrorBanner message={error} className="mb-4" />}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                type="submit"
                size="lg"
                disabled={busy}
                aria-busy={busy}
                className="w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper sm:w-auto"
              >
                {busy ? (
                  <>
                    <Spinner /> Drafting your workday…
                  </>
                ) : (
                  <>
                    Draft my workday <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
              <p className="text-xs text-faint">
                Takes a moment. No account, nothing to install.
              </p>
            </div>
          </div>
        </form>
      </div>

      <div className="space-y-2 border-t border-line bg-panel-2 px-6 py-5 sm:px-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5 text-[12px] text-muted">
            <Sparkles className="h-3 w-3" /> Generator
          </span>
          <Badge tone={generator.kind === "llm" ? "accent" : "neutral"}>
            {generator.label}
          </Badge>
        </div>
        <p className="text-xs leading-relaxed text-muted">
          No key configured means a deterministic offline template; add AI_API_KEY to .env
          for an LLM-drafted day.
        </p>
        <p className="text-xs leading-relaxed text-muted">
          Companies you type are unofficial simulations, not affiliated with or endorsed by
          them.
        </p>
        <p className="flex items-center gap-1.5 pt-1 text-[12px] text-faint">
          <Check className="h-3 w-3 text-good" /> On the offline template, the same
          inputs give the same workday, replayable and shareable.
        </p>
      </div>
    </Glass>
  );
}
