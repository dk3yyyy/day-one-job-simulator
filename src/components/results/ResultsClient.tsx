"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Copy,
  Hourglass,
  Printer,
  RotateCcw,
} from "lucide-react";
import {
  BrandMark,
  Button,
  Glass,
  Skeleton,
  cx,
} from "@/components/ui";
import { getResults } from "@/lib/client";
import type { Results } from "@/lib/types";
import ResultsReport from "./ResultsReport";
import { useCopy } from "./useCopy";

const PRIMARY_LINK =
  "inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#7aa7ff] px-4 text-sm font-semibold text-[#071021] shadow-[0_8px_28px_rgba(122,167,255,0.32)] transition-colors hover:bg-[#93b8ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bcd1ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070b14]";

const PRIMARY_LINK_SM =
  "inline-flex h-8 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#7aa7ff] px-3 text-[13px] font-semibold text-[#071021] shadow-[0_8px_28px_rgba(122,167,255,0.32)] transition-colors hover:bg-[#93b8ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bcd1ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#070b14]";

const GHOST_BTN =
  "inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/12 px-4 text-sm text-white/90 transition-colors hover:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7aa7ff]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070b14]";

/**
 * Print rules for the results report. Screen colours are white-on-dark; on
 * paper we force ink dark, drop the glass decoration and keep the timeline
 * dots legible.
 */
function PrintStyles() {
  return (
    <style>{`
      @media print {
        @page { margin: 14mm; }
        html, body { background: #ffffff !important; }
        [data-results-print] { color: #0f172a !important; }
        [data-results-print] * {
          color: #0f172a !important;
          border-color: rgba(15, 23, 42, 0.16) !important;
          background-color: transparent !important;
          background-image: none !important;
          box-shadow: none !important;
          text-shadow: none !important;
          -webkit-backdrop-filter: none !important;
          backdrop-filter: none !important;
        }
        [data-results-print] .print-dot { background-color: #0f172a !important; }
        [data-results-print] .print-rule { background-color: #cbd5e1 !important; }
      }
    `}</style>
  );
}

function ResultsSkeleton() {
  return (
    <main
      aria-busy="true"
      aria-live="polite"
      className="mx-auto w-full max-w-5xl px-5 pb-24 pt-10 sm:px-6 sm:pt-14"
    >
      <span className="sr-only">Loading the results of this workday…</span>
      <Skeleton className="h-3.5 w-36" />
      <Skeleton className="mt-4 h-8 w-80 max-w-full" />
      <Skeleton className="mt-3 h-3 w-52" />
      <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
        <Skeleton className="h-5 w-28 rounded-full" />
        <Skeleton className="mt-5 h-8 w-full max-w-xl" />
        <Skeleton className="mt-3 h-3 w-2/3" />
        <Skeleton className="mt-2 h-3 w-1/2" />
      </div>
      <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-32" />
        ))}
      </div>
    </main>
  );
}

function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  const missing = /no longer exists|404/i.test(message);
  return (
    <main className="mx-auto w-full max-w-xl px-5 pb-24 pt-16 sm:px-6 sm:pt-20">
      <Glass className="p-8 text-center sm:p-10">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.05] text-[#ffb3b3]">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h1 className="mt-5 text-balance text-xl font-semibold tracking-tight text-white sm:text-2xl">
          {missing ? "That session no longer exists." : "These results didn’t load."}
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-white/50">
          {missing
            ? "It may have been removed, or it was created in a different copy of the database. Start a fresh day and the results will land here."
            : message}
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
          <button type="button" onClick={onRetry} className={GHOST_BTN}>
            <RotateCcw className="h-4 w-4" /> Try again
          </button>
          <Link href="/" className={PRIMARY_LINK}>
            {missing ? "Back to the start" : "Start a fresh day"}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </Glass>
    </main>
  );
}

function UnfinishedState({ sessionId }: { sessionId: string }) {
  return (
    <main className="mx-auto w-full max-w-xl px-5 pb-24 pt-16 sm:px-6 sm:pt-20">
      <Glass className="p-8 text-center sm:p-10">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.05] text-[#a9c4ff]">
          <Hourglass className="h-5 w-5" />
        </div>
        <h1 className="mt-5 text-xl font-semibold tracking-tight text-white sm:text-2xl">
          This day isn’t over yet
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-white/50">
          The clock is still running. Head back to the desk, finish what is on the board,
          and the numbers will land here.
        </p>
        <div className="mt-7 flex justify-center">
          <Link href={`/play/${sessionId}`} className={PRIMARY_LINK}>
            Back to the day <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </Glass>
    </main>
  );
}

export default function ResultsClient({ sessionId }: { sessionId: string }) {
  const [results, setResults] = useState<Results | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const { state: copyState, copy } = useCopy();

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const data = await getResults(sessionId);
        if (cancelled) return;
        setResults(data.results);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : "Could not load these results. Try again.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sessionId, reloadKey]);

  const retry = useCallback(() => {
    setError(null);
    setLoading(true);
    setReloadKey((key) => key + 1);
  }, []);

  const finished = Boolean(results?.finished);
  const copyLabel =
    copyState === "copied" ? "Copied" : copyState === "failed" ? "Copy failed" : "Copy recruiter summary";

  return (
    <div data-results-print className="min-h-screen">
      <PrintStyles />

      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#070b14]/75 backdrop-blur-xl print:hidden">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6">
          <Link
            href="/"
            aria-label="Day One home"
            className="flex shrink-0 items-center gap-2 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7aa7ff]/60"
          >
            <span className="sm:hidden">
              <BrandMark compact />
            </span>
            <span className="hidden sm:inline-flex">
              <BrandMark />
            </span>
            <span className="ml-1 hidden text-white/20 sm:inline">/</span>
            <span className="hidden text-sm text-white/55 sm:inline">Results</span>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {finished && results && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => void copy(results.recruiterSummary)}
                  className="px-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7aa7ff]/60 sm:px-3"
                >
                  {copyState === "copied" ? (
                    <Check className="h-3.5 w-3.5 text-[#8bf0c0]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span className="hidden lg:inline">{copyLabel}</span>
                  <span className="lg:hidden">
                    {copyState === "copied" ? "Copied" : copyState === "failed" ? "Failed" : "Copy"}
                  </span>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => window.print()}
                  className="px-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7aa7ff]/60 sm:px-3"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span className="hidden lg:inline">Print / save PDF</span>
                  <span className="lg:hidden">Print</span>
                </Button>
              </>
            )}
            <Link href="/" className={cx(PRIMARY_LINK_SM, "px-2.5 sm:px-3")}>
              <span className="hidden sm:inline">Start another day</span>
              <span className="sm:hidden">New day</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
        <span role="status" aria-live="polite" className="sr-only">
          {copyState === "copied"
            ? "Recruiter summary copied to clipboard."
            : copyState === "failed"
              ? "Could not copy the recruiter summary."
              : ""}
        </span>
      </header>

      {loading ? (
        <ResultsSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={retry} />
      ) : !results ? (
        <ErrorState message="Could not load these results. Try again." onRetry={retry} />
      ) : !results.finished ? (
        <UnfinishedState sessionId={sessionId} />
      ) : (
        <ResultsReport results={results} />
      )}
    </div>
  );
}
