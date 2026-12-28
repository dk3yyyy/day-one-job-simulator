"use client";

import { FastForward } from "lucide-react";
import { Glass, Spinner, cx } from "@/components/ui";
import type { SessionView } from "@/lib/types";
import { APP_META, FOCUS_RING, type AppId } from "./helpers";

interface DockProps {
  view: SessionView;
  activeApp: AppId;
  onSelectApp: (app: AppId) => void;
  busy: boolean;
  onAdvance: () => void;
}

export function Dock({ view, activeApp, onSelectApp, busy, onAdvance }: DockProps) {
  const chatUnread = view.threads
    .filter((thread) => thread.channel === "chat")
    .reduce((total, thread) => total + thread.unreadCount, 0);
  const inboxUnread = view.threads
    .filter((thread) => thread.channel === "email")
    .reduce((total, thread) => total + thread.unreadCount, 0);
  const counts: Record<AppId, { count: number; countLabel: string; pending: number }> = {
    chat: {
      count: chatUnread,
      countLabel: "unread",
      pending: view.choices.filter((choice) => choice.source === "chat").length,
    },
    inbox: {
      count: inboxUnread,
      countLabel: "unread",
      pending: view.choices.filter((choice) => choice.source === "email").length,
    },
    tasks: {
      count: view.tasks.filter((task) => task.status === "todo").length,
      countLabel: "to do",
      pending: 0,
    },
    workspace: { count: 0, countLabel: "", pending: 0 },
    dashboard: { count: 0, countLabel: "", pending: 0 },
  };
  const nextLabel = view.nextEventLabel ? `to ${view.nextEventLabel}` : "to end of day";

  return (
    <div className="flex w-[84px] shrink-0 flex-col gap-3 lg:w-[96px]">
      <Glass as="aside" className="flex min-h-0 flex-1 flex-col p-1.5 lg:p-2">
        <nav aria-label="Desktop apps" className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
          {APP_META.map((app) => {
            const active = activeApp === app.id;
            const { count, countLabel, pending } = counts[app.id];
            const Icon = app.Icon;
            const label = `${app.label}${count > 0 ? `, ${count} ${countLabel}` : ""}${
              pending > 0 ? `, ${pending} decision${pending === 1 ? "" : "s"} waiting` : ""
            }`;
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => onSelectApp(app.id)}
                aria-current={active ? "page" : undefined}
                aria-label={label}
                title={label}
                className={cx(
                  "relative flex w-full shrink-0 flex-col items-center gap-1 rounded-xl px-1 py-2.5 text-[11px] font-medium transition-colors",
                  active
                    ? "bg-ink text-panel"
                    : "text-muted hover:bg-panel-2 hover:text-ink",
                  FOCUS_RING,
                )}
              >
                <span className="relative inline-flex">
                  <Icon size={19} strokeWidth={active ? 2.1 : 1.8} aria-hidden />
                  {(count > 0 || pending > 0) && (
                    <span className="pointer-events-none absolute -right-3.5 -top-1.5 flex items-center gap-0.5">
                      {count > 0 && (
                        <span className="min-w-[16px] rounded-full bg-accent px-1 text-center text-[12px] font-bold leading-4 text-accent-ink">
                          {count > 99 ? "99+" : count}
                        </span>
                      )}
                      {pending > 0 && (
                        <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-warn-fill px-1 text-[12px] font-bold leading-4 text-ink">
                          {pending}
                        </span>
                      )}
                    </span>
                  )}
                </span>
                <span className="leading-none">{app.label}</span>
              </button>
            );
          })}
        </nav>
      </Glass>

      <Glass className="p-1.5 lg:p-2">
        <button
          type="button"
          onClick={onAdvance}
          disabled={busy}
          aria-label={`Advance ${nextLabel}`}
          className={cx(
            "flex w-full flex-col items-center justify-center rounded-xl bg-accent px-1.5 py-2.5 text-accent-ink shadow-accent transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-45",
            FOCUS_RING,
          )}
        >
          <span className="flex items-center gap-1.5 text-[13px] font-semibold leading-none">
            {busy ? <Spinner className="h-3.5 w-3.5" /> : <FastForward size={14} aria-hidden />}
            Advance
          </span>
          <span className="mt-1.5 max-w-full truncate text-[11px] font-medium leading-none text-accent-ink/80">
            {nextLabel}
          </span>
        </button>
      </Glass>
    </div>
  );
}
