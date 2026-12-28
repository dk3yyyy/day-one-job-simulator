"use client";

import { useEffect, useMemo, useRef } from "react";
import { Avatar, Badge, EmptyState, cx } from "@/components/ui";
import { formatClock } from "@/lib/format";
import type { MessageView, SessionView } from "@/lib/types";
import { ChoiceBlock } from "./choice-block";
import { FOCUS_RING, type AnswerHandler } from "./helpers";

interface ThreadAppProps {
  channel: "chat" | "email";
  view: SessionView;
  busy: boolean;
  selectedThreadId: string | null;
  onSelectThread: (threadId: string) => void;
  onAnswer: AnswerHandler;
}

export function ThreadApp({
  channel,
  view,
  busy,
  selectedThreadId,
  onSelectThread,
  onAnswer,
}: ThreadAppProps) {
  const threads = useMemo(
    () => view.threads.filter((thread) => thread.channel === channel).sort((a, b) => b.lastAt - a.lastAt),
    [view.threads, channel],
  );
  const colleagueById = useMemo(
    () => new Map(view.scenario.colleagues.map((colleague) => [colleague.id, colleague])),
    [view.scenario.colleagues],
  );
  const pendingByThread = useMemo(() => {
    const map = new Map<string, number>();
    for (const choice of view.choices) {
      if (choice.source !== channel) continue;
      map.set(choice.threadId, (map.get(choice.threadId) ?? 0) + 1);
    }
    return map;
  }, [view.choices, channel]);

  const selected = threads.find((thread) => thread.id === selectedThreadId) ?? threads[0] ?? null;
  const selectedId = selected?.id ?? null;
  const messageCount = selected?.messages.length ?? 0;

  const scrollRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [selectedId, messageCount]);

  if (threads.length === 0) {
    return (
      <EmptyState
        className="min-h-0 flex-1"
        title={channel === "chat" ? "No conversations yet" : "Nothing in your inbox yet"}
        hint={
          channel === "chat"
            ? "Messages from your manager and team will appear here as the day moves."
            : "New mail will arrive here as the day moves. Press Advance to move the clock."
        }
      />
    );
  }

  const manager = view.scenario.colleagues.find((colleague) => colleague.id === view.scenario.managerId);
  const pendingForSelected = selected ? pendingByThread.get(selected.id) ?? 0 : 0;

  function colleagueFor(message: MessageView) {
    return (
      colleagueById.get(message.from) ??
      view.scenario.colleagues.find(
        (colleague) => colleague.name === message.fromName || colleague.name === message.from,
      )
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col md:flex-row">
      {/* Thread list */}
      <div className="flex shrink-0 gap-2 overflow-x-auto border-b border-line p-2 md:w-[252px] md:flex-col md:overflow-x-hidden md:overflow-y-auto md:border-b-0 md:border-r lg:w-[284px]">
        {threads.map((thread) => {
          const isSelected = selected?.id === thread.id;
          const last = thread.messages[thread.messages.length - 1];
          const pending = pendingByThread.get(thread.id) ?? 0;
          const senderName = last ? last.fromName || last.from : thread.title;
          const avatarName = channel === "email" ? senderName : thread.title;
          const colleague = last ? colleagueFor(last) : undefined;
          return (
            <button
              key={thread.id}
              type="button"
              onClick={() => onSelectThread(thread.id)}
              aria-current={isSelected ? "true" : undefined}
              aria-label={`${thread.title}, ${thread.unreadCount} unread message${
                thread.unreadCount === 1 ? "" : "s"
              }${pending ? `, ${pending} decision${pending === 1 ? "" : "s"} waiting` : ""}`}
              className={cx(
                "flex w-full min-w-[230px] shrink-0 flex-col gap-1.5 rounded-xl border p-3 text-left transition-colors md:min-w-0",
                isSelected
                  ? "border-l-2 border-l-accent border-y border-r border-line-strong bg-panel shadow-card"
                  : "border-transparent hover:bg-ink/[0.04]",
                FOCUS_RING,
              )}
            >
              <span className="flex w-full items-center gap-2">
                <Avatar name={avatarName} tint={colleague?.tint} size={24} />
                <span
                  className={cx(
                    "min-w-0 flex-1 truncate text-[13px]",
                    isSelected || thread.unreadCount > 0 ? "font-semibold text-ink" : "font-medium text-ink",
                  )}
                >
                  {thread.title}
                </span>
                <span className="shrink-0 text-[11px] tabular-nums text-muted">
                  {last?.timeLabel ?? formatClock(thread.lastAt)}
                </span>
              </span>
              {channel === "email" && (
                <span className="w-full truncate text-[11px] text-muted">From {senderName}</span>
              )}
              <span className="line-clamp-2 w-full text-[11.5px] leading-snug text-muted">
                {last ? last.text : "No messages yet"}
              </span>
              <span className="flex w-full flex-wrap items-center gap-1.5">
                {thread.unreadCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 text-[12px] font-semibold text-accent-strong">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                    {thread.unreadCount} new
                  </span>
                )}
                {pending > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-warn/30 bg-warn-fill/15 px-2 py-0.5 text-[12px] font-semibold text-warn">
                    {pending} decision{pending === 1 ? "" : "s"}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected thread */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        {selected ? (
          <>
            <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-line px-4">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-ink">{selected.title}</p>
                {(selected.subtitle || channel === "email") && (
                  <p className="truncate text-[11px] text-muted">
                    {selected.subtitle ?? "Email thread"}
                  </p>
                )}
              </div>
              {pendingForSelected > 0 && (
                <Badge tone="warn">
                  {pendingForSelected} waiting
                </Badge>
              )}
            </div>
            <div ref={scrollRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 lg:px-5">
              {selected.messages.length === 0 && (
                <EmptyState
                  title="Nothing in this thread yet"
                  hint="New messages will appear here as the day moves."
                />
              )}
              {selected.messages.map((message) => {
                const colleague = colleagueFor(message);
                const senderName = message.fromName || colleague?.name || message.from;
                const isManager =
                  channel === "chat"
                    ? message.from === view.scenario.managerId
                    : Boolean(manager) && (senderName === manager?.name || message.from === manager?.id);
                const clueNoted = Boolean(message.clueId && message.clueFound);

                if (channel === "chat") {
                  return (
                    <div key={message.id} className="flex gap-3">
                      <Avatar name={senderName} tint={colleague?.tint} size={32} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                          <span className="font-medium text-ink">{senderName}</span>
                          {isManager && <Badge tone="neutral">Manager</Badge>}
                          <span>{message.timeLabel}</span>
                          {message.unread && <span className="text-accent-strong">New</span>}
                          {clueNoted && <span className="text-good">Context noted</span>}
                        </div>
                        <div
                          className={cx(
                            "mt-1.5 max-w-[660px] whitespace-pre-wrap rounded-2xl rounded-tl-md border px-4 py-2.5 text-sm leading-relaxed",
                            message.unread
                              ? "border-accent/30 bg-accent/[0.07] text-ink"
                              : "border-line bg-panel-2 text-ink",
                          )}
                        >
                          {message.text}
                        </div>
                        {message.choice && (
                          <ChoiceBlock
                            className="mt-3 max-w-[660px]"
                            choice={message.choice}
                            busy={busy}
                            onAnswer={onAnswer}
                          />
                        )}
                      </div>
                    </div>
                  );
                }

                return (
                  <article
                    key={message.id}
                    className={cx(
                      "max-w-[780px] rounded-2xl border p-5",
                      message.unread
                        ? "border-line-strong border-l-2 border-l-accent bg-panel"
                        : "border-line bg-panel-2",
                    )}
                  >
                    <header className="flex items-start gap-3">
                      <Avatar name={senderName} tint={colleague?.tint} size={32} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <p className="truncate text-[13px] font-medium text-ink">{senderName}</p>
                          {isManager && <Badge tone="neutral">Manager</Badge>}
                        </div>
                        <p className="truncate text-[12px] text-muted">
                          {message.from !== senderName ? `${message.from} · ` : ""}
                          {message.timeLabel}
                        </p>
                      </div>
                      {message.unread && <Badge tone="accent">New</Badge>}
                    </header>
                    <div className="mt-3 whitespace-pre-wrap text-[15px] leading-[1.7] text-ink">
                      {message.text}
                    </div>
                    {clueNoted && (
                      <p className="mt-2 text-[11px] font-medium text-good">Context noted</p>
                    )}
                    {message.choice && (
                      <ChoiceBlock className="mt-4" choice={message.choice} busy={busy} onAnswer={onAnswer} />
                    )}
                  </article>
                );
              })}
            </div>
          </>
        ) : (
          <EmptyState title="Pick a thread" hint="Choose a conversation on the left to read it." />
        )}
      </div>
    </div>
  );
}
