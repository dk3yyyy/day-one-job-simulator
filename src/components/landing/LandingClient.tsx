"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  AppWindow,
  ArrowRight,
  Briefcase,
  LineChart,
  type LucideIcon,
} from "lucide-react";
import { Badge, BrandMark, Glass } from "@/components/ui";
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

const PRIMARY_CTA =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#7aa7ff] px-5 text-[15px] font-semibold text-[#071021] shadow-[0_8px_28px_rgba(122,167,255,0.32)] transition-colors hover:bg-[#93b8ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bcd1ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070b14] sm:w-auto";

const GHOST_CTA =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-white/12 px-5 text-[15px] text-white/90 transition-colors hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7aa7ff]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070b14] sm:w-auto";

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7aa7ff]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070b14]";

const STEPS: { n: string; title: string; copy: string; Icon: LucideIcon }[] = [
  {
    n: "01",
    title: "Pick a job",
    copy: "Choose a role at a company — or invent one — and your desk is ready at 09:00.",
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
    copy: "At the end of the day, see what your calls did to the numbers and what a recruiter would ask about.",
    Icon: LineChart,
  },
];

const TRUST = ["No sign-up", "Works without an API key", "About 10 minutes a day"];

function SectionIntro({
  eyebrow,
  title,
  copy,
  aside,
}: {
  eyebrow: string;
  title: string;
  copy?: string;
  aside?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
      <div className="max-w-2xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#7aa7ff]/75">
          {eyebrow}
        </p>
        <h2 className="mt-3 text-balance text-[28px] font-semibold leading-[1.1] tracking-[-0.025em] text-white sm:text-[36px]">
          {title}
        </h2>
        {copy && <p className="mt-3 text-[15px] leading-relaxed text-white/55">{copy}</p>}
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
        ? `${seedCount} seeded · ${customCount} custom`
        : `${seedCount} seeded workdays`;

  return (
    <div className="min-h-screen">
      {/* ------------------------------------------------------------ nav */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#070b14]/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-5 sm:px-6">
          <Link
            href="/"
            aria-label="Day One home"
            className={`rounded-xl ${FOCUS}`}
          >
            <BrandMark />
          </Link>
          <nav className="flex items-center gap-1.5 sm:gap-2" aria-label="Primary">
            <a
              href="#how"
              className={`hidden rounded-lg px-3 py-2 text-[13px] text-white/55 transition-colors hover:text-white md:inline-flex ${FOCUS}`}
            >
              How a day works
            </a>
            <a
              href="#scenarios"
              className={`hidden rounded-lg px-3 py-2 text-[13px] text-white/55 transition-colors hover:text-white md:inline-flex ${FOCUS}`}
            >
              Scenarios
            </a>
            <Badge className="shrink-0">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#5fe3a1]" />
              <span className="sm:hidden">No API key</span>
              <span className="hidden sm:inline">Runs locally · no API key</span>
            </Badge>
          </nav>
        </div>
      </header>

      <main>
        {/* ---------------------------------------------------------- hero */}
        <section className="relative overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div
              className="absolute inset-0 opacity-60"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)",
                backgroundSize: "74px 74px",
                maskImage:
                  "radial-gradient(ellipse 75% 65% at 50% 0%, black, transparent)",
                WebkitMaskImage:
                  "radial-gradient(ellipse 75% 65% at 50% 0%, black, transparent)",
              }}
            />
            <div className="absolute -top-48 left-1/2 h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(122,167,255,0.18),transparent)] blur-2xl" />
          </div>

          <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-5 pb-20 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[1.04fr_0.96fr] lg:gap-12 lg:pb-28 lg:pt-24">
            <div>
              <Badge tone="accent" className="mb-6">
                <span aria-hidden className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#7aa7ff] opacity-60 motion-reduce:animate-none" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#7aa7ff]" />
                </span>
                The job simulator for AI-native freshers
              </Badge>

              <h1 className="text-balance text-[clamp(2.5rem,5.8vw,4.25rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-white">
                A first job you can finish{" "}
                <span className="bg-[linear-gradient(100deg,#e8f0ff_0%,#9fbfff_45%,#7aa7ff_100%)] bg-clip-text text-transparent">
                  in an afternoon.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-[15px] leading-[1.7] text-white/55 sm:text-base">
                Pick any role at any company and work one compressed day inside a simulated
                desktop — manager chat, inbox, task board, the tools of the job and a live
                business dashboard. Then see what your decisions did to the business.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a href="#scenarios" className={PRIMARY_CTA}>
                  Pick a job <ArrowRight className="h-4 w-4" />
                </a>
                <a href="#custom" className={GHOST_CTA}>
                  Invent a job
                </a>
              </div>

              <ul className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/35">
                {TRUST.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span aria-hidden className="h-1 w-1 rounded-full bg-[#7aa7ff]/70" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <WorkdayPreview />
          </div>
        </section>

        {/* ----------------------------------------------------------- how */}
        <section id="how" className="scroll-mt-24 border-t border-white/[0.06] py-20 sm:py-24">
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
            <SectionIntro
              eyebrow="How it works"
              title="How a day works"
              copy="No sign-up, no setup. A manager who needs answers, an inbox with history and a clock that will not wait."
            />
            <div className="grid gap-4 md:grid-cols-3">
              {STEPS.map(({ n, title, copy, Icon }) => (
                <Glass
                  key={n}
                  as="article"
                  className="group relative overflow-hidden p-6"
                >
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-[#7aa7ff]/10 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                  />
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] tracking-[0.2em] text-[#7aa7ff]/80">
                      {n}
                    </span>
                    <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-white/60">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <h3 className="mt-7 text-[17px] font-semibold tracking-tight text-white">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/55">{copy}</p>
                </Glass>
              ))}
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------- scenarios */}
        <section
          id="scenarios"
          className="scroll-mt-24 border-t border-white/[0.06] py-20 sm:py-24"
        >
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
            <SectionIntro
              eyebrow="Scenarios"
              title="Pick your first day"
              copy="Every card is a full workday: inbox history, a manager, a task board and a dashboard that reacts to what you do."
              aside={
                <p className="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-white/30">
                  {libraryNote}
                </p>
              }
            />
            <ScenarioPicker scenarios={scenarios} loadError={loadError} />
          </div>
        </section>

        {/* -------------------------------------------------------- custom */}
        <section
          id="custom"
          className="scroll-mt-24 border-t border-white/[0.06] py-20 sm:py-24"
        >
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
            <CustomBuilder initialGenerator={generator} />
          </div>
        </section>
      </main>

      {/* ---------------------------------------------------------- footer */}
      <footer className="border-t border-white/[0.06] py-10">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-5 sm:px-6 md:flex-row md:items-start md:justify-between">
          <BrandMark />
          <div className="max-w-2xl space-y-1.5 text-xs leading-relaxed text-white/35 md:text-right">
            <p>
              Day One is a simulation. Fictional companies are invented; real names produce
              unofficial simulations.
            </p>
            <p>
              Runs locally on SQLite with an offline mock generator. No account required.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
