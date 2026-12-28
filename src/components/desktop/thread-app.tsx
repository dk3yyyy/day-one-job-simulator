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
      <div className="flex shrink-0 gap-2 overflow-x-auto border-b border-white/10 p-2 md:w-[252px] md:flex-col md:overflow-x-hidden md:overflow-y-auto md:border-b-0 md:border-r lg:w-[284px]">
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
                  ? "border-[#7aa7ff]/30 bg-[#7aa7ff]/[0.1]"
                  : "border-transparent hover:bg-white/[0.05]",
                FOCUS_RING,
              )}
            >
              <span className="flex w-full items-center gap-2">
                <Avatar name={avatarName} tint={colleague?.tint} size={24} />
                <span
                  className={cx(
                    "min-w-0 flex-1 truncate text-[13px]",
                    isSelected || thread.unreadCount > 0 ? "font-semibold text-white" : "font-medium text-white/80",
                  )}
                >
                  {thread.title}
                </span>
                <span className="shrink-0 text-[10px] tabular-nums text-[#8b93a7]">
                  {last?.timeLabel ?? formatClock(thread.lastAt)}
                </span>
              </span>
              {channel === "email" && (
                <span className="w-full truncate text-[11px] text-white/50">From {senderName}</span>
              )}
              <span className="line-clamp-2 w-full text-[11.5px] leading-snug text-[#8b93a7]">
                {last ? last.text : "No messages yet"}
              </span>
              <span className="flex w-full flex-wrap items-center gap-1.5">
                {thread.unreadCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#7aa7ff]/15 px-2 py-0.5 text-[10px] font-semibold text-[#a9c4ff]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#7aa7ff]" aria-hidden />
                    {thread.unreadCount} new
                  </span>
                )}
                {pending > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#ffc86b]/25 bg-[#ffc86b]/[0.12] px-2 py-0.5 text-[10px] font-semibold text-[#ffd48f]">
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
            <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4">
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-white/90">{selected.title}</p>
                {(selected.subtitle || channel === "email") && (
                  <p className="truncate text-[11px] text-[#8b93a7]">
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
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#8b93a7]">
                          <span className="font-medium text-white/85">{senderName}</span>
                          {isManager && <Badge tone="accent">Manager</Badge>}
                          <span>{message.timeLabel}</span>
                          {message.unread && <span className="text-[#a9c4ff]">New</span>}
                          {clueNoted && <span className="text-[#8bf0c0]">Context noted</span>}
                        </div>
                        <div
                          className={cx(
                            "mt-1.5 max-w-[660px] whitespace-pre-wrap rounded-2xl rounded-tl-md border px-4 py-2.5 text-sm leading-relaxed",
                            message.unread
                              ? "border-[#7aa7ff]/25 bg-[#7aa7ff]/[0.07] text-white/90"
                              : "border-white/10 bg-white/[0.05] text-white/85",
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
                      "max-w-[780px] rounded-2xl border p-4",
                      message.unread
                        ? "border-[#7aa7ff]/25 bg-[#7aa7ff]/[0.06]"
                        : "border-white/10 bg-white/[0.04]",
                    )}
                  >
                    <header className="flex items-start gap-3">
                      <Avatar name={senderName} tint={colleague?.tint} size={32} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <p className="truncate text-[13px] font-medium text-white/90">{senderName}</p>
                          {isManager && <Badge tone="accent">Manager</Badge>}
                        </div>
                        <p className="truncate text-[11px] text-[#8b93a7]">
                          {message.from !== senderName ? `${message.from} · ` : ""}
                          {message.timeLabel}
                        </p>
                      </div>
                      {message.unread && <Badge tone="accent">New</Badge>}
                    </header>
                    <div className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-white/85">
                      {message.text}
                    </div>
                    {clueNoted && (
                      <p className="mt-2 text-[11px] font-medium text-[#8bf0c0]">Context noted</p>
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
