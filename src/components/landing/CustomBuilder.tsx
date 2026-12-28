"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { Badge, Button, ErrorBanner, Glass, Spinner } from "@/components/ui";
import { generateScenario, startSession } from "@/lib/client";
import type { GeneratorLike } from "./types";

const INPUT =
  "mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-sm text-white placeholder:text-white/30 outline-none transition focus:border-[#7aa7ff]/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-[#7aa7ff]/25";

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
      setError("Add a role first — two characters or more.");
      return;
    }
    if (cleanCompany.length < 2) {
      setError("Add a company first — two characters or more.");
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
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7aa7ff]/75">
            Make your own
          </p>
          <h2 className="mt-3 text-balance text-[28px] font-semibold leading-[1.1] tracking-[-0.025em] text-white sm:text-[34px]">
            Or invent the job
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/55">
            Type a role and a company — a job that doesn’t exist yet is fine. We draft the
            whole workday: colleagues, inbox history, metrics, tasks and the tools of the
            trade, then open the desk at 09:00.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="min-w-0">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="custom-role" className="text-xs font-medium text-white/60">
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
              <label htmlFor="custom-company" className="text-xs font-medium text-white/60">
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
            <label htmlFor="custom-note" className="text-xs font-medium text-white/60">
              Extra context{" "}
              <span className="font-normal text-white/30">· optional</span>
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
                className="w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bcd1ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070b14] sm:w-auto"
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
              <p className="text-xs text-white/35">
                Takes a moment. No account, nothing to install.
              </p>
            </div>
          </div>
        </form>
      </div>

      <div className="space-y-2 border-t border-white/[0.08] bg-white/[0.015] px-6 py-5 sm:px-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-white/45">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
            <Sparkles className="h-3 w-3" /> Generator
          </span>
          <Badge tone={generator.kind === "llm" ? "accent" : "neutral"}>
            {generator.label}
          </Badge>
        </div>
        <p className="text-xs leading-relaxed text-white/45">
          No key configured means a deterministic offline template; add AI_API_KEY to .env
          for an LLM-drafted day.
        </p>
        <p className="text-xs leading-relaxed text-white/45">
          Companies you type are unofficial simulations — not affiliated with or endorsed by
          them.
        </p>
        <p className="flex items-center gap-1.5 pt-1 text-[11px] text-white/30">
          <Check className="h-3 w-3 text-[#5fe3a1]/70" /> On the offline template, the same
          inputs give the same workday — replayable and shareable.
        </p>
      </div>
    </Glass>
  );
}
