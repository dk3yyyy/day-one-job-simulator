"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { AppWindow, ArrowRight, Briefcase, LineChart, type LucideIcon } from "lucide-react";
import { Badge, BrandMark } from "@/components/ui";
import type { ScenarioCardView } from "@/lib/types";
import CustomBuilder from "./CustomBuilder";
import ScenarioPicker from "./ScenarioPicker";
import WorkdayPreview from "./WorkdayPreview";
import type { GeneratorLike } from "./types";

interface LandingClientProps {
  scenarios: ScenarioCardView[];
  generator: GeneratorLike;
  loadError?: string | null;
}

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-paper";

const PRIMARY_CTA = `inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 text-[15px] font-semibold text-accent-ink shadow-accent transition-colors hover:bg-accent-hover sm:w-auto ${FOCUS}`;

const GHOST_CTA = `inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-line-strong bg-panel px-5 text-[15px] font-medium text-ink transition-colors hover:bg-ink/[0.04] sm:w-auto ${FOCUS}`;

const STEPS: { n: string; title: string; copy: string; Icon: LucideIcon }[] = [
  {
    n: "01",
    title: "Pick a job",
    copy: "Choose a role at a company, or invent one, and your desk is ready at 09:00.",
    Icon: Briefcase,
  },
  {
    n: "02",
    title: "Work the day",
    copy: "Answer your manager, dig through the inbox, finish the tasks and use the tools of the job.",
    Icon: AppWindow,
  },
  {
    n: "03",
    title: "Read the consequences",
    copy: "At 17:00, see what your calls did to the numbers and what a recruiter would ask about.",
    Icon: LineChart,
  },
];

const TRUST = ["No sign-up", "Runs offline on your machine", "About ten minutes to play"];

function SectionHead({
  title,
  copy,
  aside,
}: {
  title: string;
  copy?: string;
  aside?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
      <div className="max-w-[38rem]">
        <h2 className="text-balance text-[30px] font-semibold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[40px]">
          {title}
        </h2>
        {copy && <p className="mt-3 max-w-[46ch] text-[15px] leading-relaxed text-muted">{copy}</p>}
      </div>
      {aside}
    </div>
  );
}

export default function LandingClient({
  scenarios,
  generator,
  loadError = null,
}: LandingClientProps) {
  const seedCount = scenarios.filter((s) => s.origin === "seed").length;
  const customCount = scenarios.length - seedCount;
  const libraryNote =
    scenarios.length === 0
      ? "No workdays seeded yet"
      : customCount > 0
        ? `${seedCount} seeded, ${customCount} custom`
        : `${seedCount} seeded workdays`;

  return (
    <div className="min-h-screen">
      {/* ------------------------------------------------------------ nav */}
      <header className="sticky top-0 z-40 border-b border-line bg-paper">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-5 sm:px-6">
          <Link href="/" aria-label="Day One home" className={`rounded-lg ${FOCUS}`}>
            <BrandMark />
          </Link>
          <nav className="flex items-center gap-1 sm:gap-2" aria-label="Primary">
            <a
              href="#how"
              className={`hidden rounded-lg px-3 py-2 text-[13px] text-muted transition-colors hover:text-ink md:inline-flex ${FOCUS}`}
            >
              How it works
            </a>
            <a
              href="#scenarios"
              className={`hidden rounded-lg px-3 py-2 text-[13px] text-muted transition-colors hover:text-ink md:inline-flex ${FOCUS}`}
            >
              Scenarios
            </a>
            <Badge className="shrink-0">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-good" />
              <span className="sm:hidden">Runs locally</span>
              <span className="hidden sm:inline">Runs locally</span>
            </Badge>
          </nav>
        </div>
      </header>

      <main>
        {/* ---------------------------------------------------------- hero */}
        <section className="relative lg:flex lg:min-h-[calc(100svh-4rem)] lg:items-center">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pb-16 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,540px)] lg:gap-14 lg:pb-14 lg:pt-10">
            <div>
              <h1 className="text-[clamp(2.6rem,5.4vw,4.4rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-ink">
                <span className="block">A first job</span>
                <span className="block">you can finish</span>
                <span className="block">in an afternoon.</span>
              </h1>

              <p className="mt-6 max-w-[44ch] text-pretty text-[16px] leading-[1.65] text-muted">
                Pick any role at any company and work one compressed day inside a simulated
                desktop: your manager’s chat, an inbox with history, a task board, the tools of
                the job and a dashboard that moves as you decide.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a href="#scenarios" className={PRIMARY_CTA}>
                  Pick a job <ArrowRight className="h-4 w-4" />
                </a>
                <a href="#custom" className={GHOST_CTA}>
                  Invent a job
                </a>
              </div>

              <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-muted">
                {TRUST.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <WorkdayPreview />
          </div>
        </section>

        {/* ----------------------------------------------------------- how */}
        <section id="how" className="scroll-mt-20 border-t border-line py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
            <SectionHead
              title="One workday, three moves"
              copy="No sign-up, no setup. There is a manager who needs answers, an inbox with history buried in it, and a clock that only moves when you do."
            />
            <div className="grid gap-x-10 gap-y-8 md:grid-cols-3">
              {STEPS.map(({ n, title, copy, Icon }) => (
                <article key={n} className="border-t border-line-strong pt-5">
                  <span className="font-mono text-[12px] font-medium text-accent-strong">{n}</span>
                  <h3 className="mt-4 flex items-center gap-2 text-[19px] font-semibold tracking-[-0.02em] text-ink">
                    <Icon className="h-4 w-4 shrink-0 text-muted" />
                    {title}
                  </h3>
                  <p className="mt-2 max-w-[34ch] text-[14.5px] leading-relaxed text-muted">{copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------- scenarios */}
        <section id="scenarios" className="scroll-mt-20 border-t border-line py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
            <SectionHead
              title="Pick your first day"
              copy="Every card is a full workday: inbox history, a manager, a task board and a dashboard that reacts to what you do."
              aside={<p className="shrink-0 text-[13px] text-muted">{libraryNote}</p>}
            />
            <ScenarioPicker scenarios={scenarios} loadError={loadError} />
          </div>
        </section>

        {/* -------------------------------------------------------- custom */}
        <section id="custom" className="scroll-mt-20 border-t border-line py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
            <CustomBuilder initialGenerator={generator} />
          </div>
        </section>
      </main>

      {/* ---------------------------------------------------------- footer */}
      <footer className="border-t border-line py-10">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-5 sm:px-6 md:flex-row md:items-start md:justify-between">
          <BrandMark />
          <div className="max-w-[44ch] space-y-1.5 text-[12.5px] leading-relaxed text-muted md:text-right">
            <p>
              Day One is a simulation. Fictional companies are invented; real names produce
              unofficial simulations.
            </p>
            <p>Runs locally on SQLite with an offline generator. No account required.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
