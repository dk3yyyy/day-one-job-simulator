import { Check, Inbox, LayoutGrid, ListTodo, MessageSquare, TrendingUp } from "lucide-react";
import { Avatar } from "@/components/ui";

/**
 * A still life of the simulated desktop: the clock, one manager message and the
 * call it asks for, plus two live metrics. Decorative; all copy is illustrative.
 */
export default function WorkdayPreview() {
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-[520px] lg:max-w-none">
      <div className="rounded-[28px] border border-line bg-panel p-2 shadow-lift">
        <div className="overflow-hidden rounded-[20px] border border-line bg-panel-2">
          {/* clock strip */}
          <div className="flex items-center justify-between gap-3 border-b border-line bg-panel px-4 py-3">
            <div className="flex items-center gap-2 text-[12px] font-medium text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Your desk
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[13px] font-medium tabular-nums text-ink">09:20</span>
              <span className="rounded-full border border-line bg-panel-2 px-2.5 py-0.5 text-[12px] font-medium text-muted">
                Next: 10:00
              </span>
            </div>
          </div>

          {/* day strip */}
          <div className="relative mx-4 mt-4 h-1 rounded-full bg-ink/[0.07]">
            <div className="absolute inset-y-0 left-0 w-[12%] rounded-full bg-accent" />
            <div className="absolute -top-1 left-[12%] h-3 w-3 -translate-x-1/2 rounded-full border-2 border-panel bg-accent shadow-sm" />
            <div className="absolute left-0 -bottom-5 text-[12px] font-medium text-muted">09:00</div>
            <div className="absolute right-0 -bottom-5 text-[12px] font-medium text-muted">17:00</div>
          </div>

          <div className="mt-9 grid grid-cols-[44px_minmax(0,1fr)] gap-3 px-4 pb-4">
            {/* dock */}
            <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-panel p-1.5">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-ink text-panel">
                <MessageSquare className="h-4 w-4" />
              </span>
              <span className="grid h-8 w-8 place-items-center rounded-xl text-muted">
                <Inbox className="h-4 w-4" />
              </span>
              <span className="grid h-8 w-8 place-items-center rounded-xl text-muted">
                <ListTodo className="h-4 w-4" />
              </span>
              <span className="grid h-8 w-8 place-items-center rounded-xl text-muted">
                <LayoutGrid className="h-4 w-4" />
              </span>
            </div>

            {/* chat pane */}
            <div className="min-w-0 rounded-2xl border border-line bg-panel p-3.5 shadow-card">
              <div className="flex items-center gap-2.5">
                <Avatar name="Maya Okafor" size={28} tint="amber" />
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-medium text-ink">Maya Okafor</p>
                  <p className="truncate text-[12px] text-muted">Manager, 09:18</p>
                </div>
              </div>

              <p className="mt-3 rounded-2xl rounded-tl-md bg-panel-2 px-3 py-2.5 text-[13px] leading-relaxed text-ink-soft">
                Morning. The Yirgacheffe order comes out of the roastery late again. How do we
                protect the subscribers who paid for it?
              </p>

              <div className="mt-3 rounded-xl border border-accent/30 bg-accent/[0.05] p-2.5">
                <p className="text-[12px] font-medium text-accent-strong">Your call</p>
                <p className="mt-2 flex items-start gap-2 rounded-lg border border-accent/40 bg-panel px-2.5 py-2 text-[12px] font-medium leading-snug text-ink">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-strong" />
                  Run last month’s blend early and email the affected subscribers
                </p>
                <p className="mt-1.5 rounded-lg border border-line bg-panel px-2.5 py-2 text-[12px] leading-snug text-ink-soft">
                  Tell the affected cohort to expect it a week late
                </p>
              </div>
            </div>
          </div>

          {/* metrics */}
          <div className="grid grid-cols-2 gap-px border-t border-line bg-line">
            <div className="bg-panel px-4 py-3">
              <p className="text-[12px] font-medium text-muted">Gross margin</p>
              <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="font-mono text-[17px] font-medium tabular-nums leading-none tracking-tight text-ink">
                  42.5%
                </span>
                <span className="inline-flex items-center gap-0.5 rounded-full bg-good-soft px-1.5 py-0.5 text-[12px] font-medium text-good">
                  <TrendingUp className="h-3 w-3" />
                  1.8 pts
                </span>
              </div>
            </div>
            <div className="bg-panel px-4 py-3">
              <p className="text-[12px] font-medium text-muted">Refunds issued today</p>
              <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="font-mono text-[17px] font-medium tabular-nums leading-none tracking-tight text-ink">
                  £0
                </span>
                <span className="text-[12px] font-medium text-muted">no change</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
