import { Check, Clock, KeyRound } from "lucide-react";
import { Avatar, Glass } from "@/components/ui";

/**
 * A still life of the simulated desktop: chat, a call being made, a task,
 * a clue and two live metrics. Decorative — every word here is illustrative.
 */
export default function WorkdayPreview() {
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-[460px] lg:max-w-none">
      <div className="pointer-events-none absolute -inset-10 rounded-[3rem] bg-[radial-gradient(closest-side,rgba(122,167,255,0.20),transparent)] blur-2xl" />
      <Glass className="relative overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-white/[0.025] px-4 py-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-white/15" />
            <span className="h-2 w-2 rounded-full bg-white/15" />
            <span className="h-2 w-2 rounded-full bg-white/15" />
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
            Workday · 09:24
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-white/45">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5fe3a1]" />
            desk open
          </span>
        </div>

        <div className="space-y-3.5 p-4 sm:p-5">
          <div className="flex gap-3">
            <Avatar name="Maya Khan" size={30} />
            <div className="min-w-0">
              <p className="text-[11px] text-white/40">
                Maya · your manager <span className="text-white/20">· 09:21</span>
              </p>
              <div className="mt-1.5 rounded-2xl rounded-tl-md border border-white/[0.08] bg-white/[0.055] px-3.5 py-2.5 text-[13px] leading-relaxed text-white/80">
                Morning. That pricing email came in at 08:40 — can you send the reply before
                the 11:00 call?
              </div>
            </div>
          </div>

          <div className="ml-[42px] rounded-xl border border-[#7aa7ff]/30 bg-[#7aa7ff]/[0.08] px-3.5 py-2.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#a9c4ff]">
              Your call
            </p>
            <p className="mt-1 flex items-start gap-2 text-[13px] leading-snug text-white/85">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5fe3a1]" />
              Hold the increase — the supplier thread says costs are down.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.035] p-3">
              <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
                <Clock className="h-3 w-3" /> Task · 11:00
              </p>
              <p className="mt-1.5 text-[12px] leading-snug text-white/70">
                Reconcile Friday’s churn sheet
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.035] p-3">
              <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
                <KeyRound className="h-3 w-3" /> Clue found
              </p>
              <p className="mt-1.5 text-[12px] leading-snug text-white/70">
                Old thread: supplier delivery dates
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.035] p-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
                Revenue
              </p>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="text-[18px] font-semibold leading-none tracking-tight text-white">
                  £12,480
                </span>
                <span className="rounded-full border border-[#5fe3a1]/25 bg-[#5fe3a1]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#8bf0c0]">
                  +£1,240
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.035] p-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
                Gross margin
              </p>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="text-[18px] font-semibold leading-none tracking-tight text-white">
                  42.5%
                </span>
                <span className="rounded-full border border-[#5fe3a1]/25 bg-[#5fe3a1]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#8bf0c0]">
                  +1.8 pts
                </span>
              </div>
            </div>
          </div>
        </div>
      </Glass>
    </div>
  );
}
