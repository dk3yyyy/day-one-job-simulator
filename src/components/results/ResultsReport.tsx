import { Sparkles } from "lucide-react";
import { Badge, Glass } from "@/components/ui";
import type { Results } from "@/lib/types";
import BusinessImpact from "./BusinessImpact";
import DecisionsSection from "./DecisionsSection";
import RecruiterView from "./RecruiterView";
import StatsRow from "./StatsRow";

function formatFinishedAt(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const day = date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const time = date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${day} · ${time}`;
}

export default function ResultsReport({ results }: { results: Results }) {
  const finished = formatFinishedAt(results.finishedAt);
  const title = results.title.toLowerCase();
  const titleNamesRoleAndCompany =
    title.includes(results.role.toLowerCase()) && title.includes(results.company.toLowerCase());

  return (
    <main className="mx-auto w-full max-w-5xl px-5 pb-24 pt-10 sm:px-6 sm:pt-14 print:max-w-none print:p-0">
      <header>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7aa7ff]/75">
            Workday results
          </p>
          {finished && (
            <span className="ml-auto font-mono text-[11px] text-white/35">{finished}</span>
          )}
        </div>

        <h1 className="mt-3 text-[26px] font-semibold leading-tight tracking-[-0.025em] text-white sm:text-[32px]">
          {results.title}
        </h1>
        {!titleNamesRoleAndCompany && (
          <p className="mt-1.5 text-sm text-white/50">
            {results.role} <span className="text-white/25">·</span> {results.company}
          </p>
        )}

        {results.simulationNotice && (
          <div className="mt-3 flex flex-wrap items-start gap-2">
            <Badge tone="warn">Simulation</Badge>
            <p className="max-w-3xl text-xs leading-relaxed text-white/40">
              {results.simulationNotice}
            </p>
          </div>
        )}

        <Glass className="mt-6 overflow-hidden p-6 sm:p-8 print:break-inside-avoid">
          <Badge tone="accent">
            <Sparkles className="h-3 w-3" />
            {results.profileLabel}
          </Badge>
          <p className="mt-4 text-balance text-[24px] font-medium leading-[1.18] tracking-[-0.02em] text-white sm:text-[30px]">
            {results.headline}
          </p>
        </Glass>
      </header>

      <div className="mt-12 space-y-14 sm:mt-14">
        <BusinessImpact metrics={results.metrics} />
        <StatsRow stats={results.stats} />
        <DecisionsSection decisions={results.decisions} />
        <RecruiterView results={results} />
      </div>
    </main>
  );
}
