"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Building2,
  Code2,
  Headphones,
  Inbox,
  type LucideIcon,
} from "lucide-react";
import { Badge, Button, ErrorBanner, Glass, Spinner } from "@/components/ui";
import { startSession } from "@/lib/client";
import type { RoleFamily, ScenarioCardView } from "@/lib/types";

const ROLE_FAMILY: Record<RoleFamily, { label: string; Icon: LucideIcon }> = {
  support: { label: "Support & Ops", Icon: Headphones },
  engineering: { label: "Engineering", Icon: Code2 },
  analytics: { label: "Analytics", Icon: BarChart3 },
  general: { label: "General", Icon: Briefcase },
};

const CARD_FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7aa7ff]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070b14]";

export default function ScenarioPicker({
  scenarios,
  loadError,
}: {
  scenarios: ScenarioCardView[];
  loadError?: string | null;
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<{ id: string; message: string } | null>(null);

  // Stable sort: seeded workdays keep their library order, custom ones follow.
  const ordered = [...scenarios].sort(
    (a, b) => Number(a.origin !== "seed") - Number(b.origin !== "seed"),
  );

  async function handleStart(id: string) {
    if (busyId) return;
    setBusyId(id);
    setError(null);
    try {
      const { sessionId } = await startSession(id);
      router.push(`/play/${sessionId}`);
    } catch (err) {
      setError({
        id,
        message: err instanceof Error ? err.message : "Could not start that day. Try again.",
      });
      setBusyId(null);
    }
  }

  if (ordered.length === 0) {
    return (
      <Glass className="p-10 text-center sm:p-12">
        <div className="mx-auto grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-white/50">
          <Inbox className="h-5 w-5" />
        </div>
        <h3 className="mt-4 text-base font-medium text-white/85">No workdays seeded yet</h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-white/50">
          The scenario library is empty. Run the seed script to add the three starter roles,
          then reload this page.
        </p>
        <code className="mt-4 inline-flex items-center rounded-lg border border-white/10 bg-black/25 px-3 py-1.5 font-mono text-xs text-[#a9c4ff]">
          npm run seed
        </code>
        {loadError && (
          <p className="mx-auto mt-4 max-w-md font-mono text-[11px] leading-relaxed text-[#ffb3b3]">
            {loadError}
          </p>
        )}
        <p className="mt-4 text-xs text-white/35">
          npm run dev runs the seed for you on startup.
        </p>
      </Glass>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {ordered.map((card) => {
        const family = ROLE_FAMILY[card.roleFamily] ?? ROLE_FAMILY.general;
        const isSimulation = card.isReal || card.origin !== "seed";
        const busy = busyId === card.id;
        const cardError = error?.id === card.id ? error.message : null;
        return (
          <Glass
            as="article"
            key={card.id}
            className="group flex h-full flex-col p-5 transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.18] hover:bg-white/[0.075] sm:p-6"
          >
            <p
              title={card.industry}
              className="truncate font-mono text-[10px] uppercase tracking-[0.18em] text-white/35"
            >
              {card.industry}
            </p>

            <h3 className="mt-2.5 text-balance text-[19px] font-semibold leading-snug tracking-[-0.01em] text-white">
              {card.title}
            </h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-white/55">{card.oneLiner}</p>

            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <Badge>
                <family.Icon className="h-3 w-3" />
                {family.label}
              </Badge>
              {isSimulation && <Badge tone="warn">Simulation</Badge>}
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
              <span className="inline-flex min-w-0 items-center gap-1.5 text-xs text-white/40">
                <Building2 className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{card.company}</span>
              </span>
              <Button
                size="sm"
                onClick={() => void handleStart(card.id)}
                disabled={busy}
                aria-busy={busy}
                aria-label={busy ? `Starting ${card.title}` : `Start this day: ${card.title}`}
                className={`shrink-0 ${CARD_FOCUS}`}
              >
                {busy ? (
                  <>
                    <Spinner className="h-3.5 w-3.5" /> Starting…
                  </>
                ) : (
                  <>
                    Start this day <ArrowUpRight className="h-3.5 w-3.5" />
                  </>
                )}
              </Button>
            </div>

            {cardError && <ErrorBanner message={cardError} className="mt-3" />}
          </Glass>
        );
      })}
    </div>
  );
}
