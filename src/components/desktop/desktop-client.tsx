"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Info } from "lucide-react";
import { getSession, sendAction, type ActionResponse } from "@/lib/client";
import type { SessionAction, SessionView, TaskInput, TaskView } from "@/lib/types";
import { BrandMark, ErrorBanner, Glass, cx } from "@/components/ui";
import { DashboardApp } from "./dashboard-app";
import { DesktopSkeleton } from "./loading-desktop";
import { Dock } from "./dock";
import { TasksApp } from "./tasks-app";
import { ThreadApp } from "./thread-app";
import { TopBar } from "./top-bar";
import { WorkspaceApp } from "./workspace-app";
import { FOCUS_RING, appMeta, workspaceTabs, type ActionOutcome, type AppId } from "./helpers";

type LoadState = "loading" | "ready" | "notFound" | "error";

function isMissingSession(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes("no longer exists") ||
    lower.includes("not found") ||
    lower.includes("(404)") ||
    lower.includes("scenario for this session is missing")
  );
}

export function DesktopClient({ sessionId }: { sessionId: string }) {
  const router = useRouter();

  /* ---- Loading ---- */
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  /* ---- Server truth ---- */
  const [view, setView] = useState<SessionView | null>(null);
  const viewRef = useRef<SessionView | null>(null);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const epochRef = useRef(0);
  const readingRef = useRef<string | null>(null);
  const selectedRef = useRef<{ chat: string | null; email: string | null }>({
    chat: null,
    email: null,
  });
  const [actionError, setActionError] = useState<string | null>(null);
  const [briefDismissed, setBriefDismissed] = useState(false);

  /* ---- Desktop UI state ---- */
  const [activeApp, setActiveApp] = useState<AppId>("chat");
  const [chatThreadId, setChatThreadId] = useState<string | null>(null);
  const [inboxThreadId, setInboxThreadId] = useState<string | null>(null);
  const [workspaceTab, setWorkspaceTab] = useState<string | null>(null);
  const [focusRecord, setFocusRecord] = useState<{ collectionId: string; recordId: string } | null>(
    null,
  );

  /* ---- Local (unsaved) tool edits ---- */
  const [sheetEdits, setSheetEdits] = useState<Record<string, Record<string, string>>>({});
  const [fileEdits, setFileEdits] = useState<Record<string, string>>({});
  const [crmEdits, setCrmEdits] = useState<Record<string, Record<string, Record<string, string>>>>({});

  const applyView = useCallback((next: SessionView) => {
    viewRef.current = next;
    setView(next);
  }, []);

  /* ---- Initial load ---- */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await getSession(sessionId);
        if (cancelled) return;
        if (res.results || res.view.finished) {
          applyView(res.view);
          router.replace(`/results/${sessionId}`);
          return;
        }
        applyView(res.view);
        if (
          res.view.threads.every((thread) => thread.channel !== "chat") &&
          res.view.threads.some((thread) => thread.channel === "email")
        ) {
          // Nothing in chat yet: open on the inbox, which already has history to read.
          setActiveApp("inbox");
        }
        setLoadState("ready");
      } catch (err) {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : "Could not load this session.";
        setLoadError(message);
        setLoadState(isMissingSession(message) ? "notFound" : "error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [applyView, reloadKey, router, sessionId]);

  const retryLoad = useCallback(() => {
    setLoadError("");
    setLoadState("loading");
    setReloadKey((key) => key + 1);
  }, []);

  /* ---- Any action: the returned view becomes the truth ---- */
  const runAction = useCallback(
    async (action: SessionAction, options?: { silent?: boolean }): Promise<ActionOutcome> => {
      if (busyRef.current) {
        return { ok: false, error: "Still finishing your last action. Try again in a moment." };
      }
      busyRef.current = true;
      epochRef.current += 1;
      setBusy(true);
      if (!options?.silent) setActionError(null);
      try {
        const res: ActionResponse = await sendAction(sessionId, action);
        if (res.error) {
          if (!options?.silent) setActionError(res.error);
          return { ok: false, error: res.error };
        }
        const nextView = res.view ?? null;
        if (res.results || nextView?.finished) {
          epochRef.current += 1;
          if (nextView) applyView(nextView);
          router.push(`/results/${sessionId}`);
          return { ok: true };
        }
        if (nextView) {
          epochRef.current += 1;
          applyView(nextView);
        }
        return { ok: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : "Something went wrong. Try again.";
        if (!options?.silent) setActionError(message);
        return { ok: false, error: message };
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [applyView, router, sessionId],
  );

  const handleAdvance = useCallback(() => {
    void runAction({ type: "advance" });
  }, [runAction]);

  const handleEndDay = useCallback(
    () => runAction({ type: "end-day" }, { silent: true }),
    [runAction],
  );

  const handleAnswer = useCallback(
    (choiceId: string, optionId: string) => runAction({ type: "answer", choiceId, optionId }, { silent: true }),
    [runAction],
  );

  const handleCompleteTask = useCallback(
    (taskId: string, input?: TaskInput) => {
      const action: SessionAction = input
        ? { type: "complete-task", taskId, input }
        : { type: "complete-task", taskId };
      return runAction(action, { silent: true });
    },
    [runAction],
  );

  /* ---- Opening a thread marks its unread messages read, in order ---- */
  const selectThread = useCallback(
    (channel: "chat" | "email", threadId: string) => {
      if (channel === "chat") setChatThreadId(threadId);
      else setInboxThreadId(threadId);
      selectedRef.current[channel] = threadId;

      const current = viewRef.current;
      const thread = current?.threads.find((candidate) => candidate.id === threadId);
      if (!current || !thread) return;
      const unreadIds = thread.messages
        .filter((message) => message.unread || (message.clueId && !message.clueFound))
        .map((message) => message.id);
      if (unreadIds.length === 0 || readingRef.current === threadId) return;

      readingRef.current = threadId;
      const myEpoch = epochRef.current;
      void (async () => {
        let lastView: SessionView | null = null;
        try {
          for (const messageId of unreadIds) {
            const res = await sendAction(sessionId, { type: "read", messageId });
            if (res.error) break;
            if (res.view) lastView = res.view;
            if (res.results || res.view?.finished) break;
          }
        } catch {
          // Reading is best-effort; the next action returns the authoritative view.
        } finally {
          if (readingRef.current === threadId) readingRef.current = null;
        }
        if (!lastView) return;
        // Ignore a stale read if the user switched threads or another action landed meanwhile.
        if (epochRef.current !== myEpoch || busyRef.current) return;
        if (selectedRef.current[channel] !== threadId) return;
        if (lastView.finished) return;
        applyView(lastView);
      })();
    },
    [applyView, sessionId],
  );

  const handleSelectApp = useCallback((app: AppId) => {
    setActiveApp(app);
    setActionError(null);
  }, []);

  /* ---- Whatever thread is on screen counts as read ---- */
  useEffect(() => {
    if (loadState !== "ready" || !view) return;
    const channel: "chat" | "email" | null =
      activeApp === "inbox" ? "email" : activeApp === "chat" ? "chat" : null;
    if (!channel) return;
    const threads = view.threads
      .filter((thread) => thread.channel === channel)
      .sort((a, b) => b.lastAt - a.lastAt);
    const first = threads[0];
    if (!first) return;
    const chosen = channel === "chat" ? chatThreadId : inboxThreadId;
    // Explicit choice stays; an empty choice adopts the thread already in view.
    if (chosen !== null) return;
    const timer = window.setTimeout(() => selectThread(channel, first.id), 0);
    return () => window.clearTimeout(timer);
  }, [activeApp, chatThreadId, inboxThreadId, loadState, selectThread, view]);

  const handleNeedsYou = useCallback(() => {
    const first = viewRef.current?.choices[0];
    if (!first) return;
    const channel: "chat" | "email" = first.source === "email" ? "email" : "chat";
    setActiveApp(channel === "email" ? "inbox" : "chat");
    selectThread(channel, first.threadId);
  }, [selectThread]);

  const handleOpenWorkspace = useCallback((task: TaskView) => {
    const completion = task.completion;
    if (completion.type === "spreadsheet-cell") {
      setWorkspaceTab(`sheet:${completion.sheetId}`);
      setFocusRecord(null);
    } else if (completion.type === "code-check") {
      setWorkspaceTab(`code:${completion.fileId}`);
      setFocusRecord(null);
    } else if (completion.type === "crm-field") {
      setWorkspaceTab(`crm:${completion.collectionId}`);
      setFocusRecord({ collectionId: completion.collectionId, recordId: completion.recordId });
    }
    setActiveApp("workspace");
  }, []);

  const handleSelectWorkspaceTab = useCallback((key: string) => {
    setWorkspaceTab(key);
    setFocusRecord(null);
  }, []);

  /* ---- Edits save quietly after a pause, so a reload resumes in place ---- */
  const editQueueRef = useRef<SessionAction | null>(null);
  const editTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (editTimerRef.current !== null) window.clearTimeout(editTimerRef.current);
    };
  }, []);

  const queueEditSave = useCallback(
    (action: SessionAction) => {
      editQueueRef.current = action;
      if (editTimerRef.current !== null) window.clearTimeout(editTimerRef.current);
      const attempt = () => {
        const pending = editQueueRef.current;
        if (!pending) return;
        if (busyRef.current) {
          // Another action is in flight; try again shortly rather than dropping the edit.
          editTimerRef.current = window.setTimeout(attempt, 400);
          return;
        }
        editQueueRef.current = null;
        editTimerRef.current = null;
        void runAction(pending, { silent: true });
      };
      editTimerRef.current = window.setTimeout(attempt, 600);
    },
    [runAction],
  );

  const handleSheetEdit = useCallback(
    (sheetId: string, cell: string, value: string) => {
      setSheetEdits((prev) => ({ ...prev, [sheetId]: { ...(prev[sheetId] ?? {}), [cell]: value } }));
      queueEditSave({ type: "edit-sheet", sheetId, cell, value });
    },
    [queueEditSave],
  );

  const handleFileEdit = useCallback(
    (fileId: string, content: string) => {
      setFileEdits((prev) => ({ ...prev, [fileId]: content }));
      queueEditSave({ type: "edit-file", fileId, content });
    },
    [queueEditSave],
  );

  const handleCrmEdit = useCallback(
    (collectionId: string, recordId: string, field: string, value: string) => {
      setCrmEdits((prev) => ({
        ...prev,
        [collectionId]: {
          ...(prev[collectionId] ?? {}),
          [recordId]: { ...(prev[collectionId]?.[recordId] ?? {}), [field]: value },
        },
      }));
      queueEditSave({ type: "edit-crm", collectionId, recordId, field, value });
    },
    [queueEditSave],
  );

  /* ---- Render states ---- */
  if (loadState === "loading") return <DesktopSkeleton />;
  if (loadState === "notFound") return <MissingSession />;
  if (loadState === "error" || !view) {
    return (
      <LoadError message={loadError || "Could not load this session."} onRetry={retryLoad} />
    );
  }

  const activeMeta = appMeta(activeApp);
  const ActiveIcon = activeMeta.Icon;
  const tabs = workspaceTabs(view.tools);
  const activeTab = tabs.find((tab) => tab.key === workspaceTab) ?? tabs[0] ?? null;
  const cluesFound = view.clues.filter((clue) => clue.found).length;

  let context = "";
  if (activeApp === "chat" || activeApp === "inbox") {
    const channel = activeApp === "chat" ? "chat" : "email";
    const channelThreads = view.threads.filter((thread) => thread.channel === channel);
    const unread = channelThreads.reduce((total, thread) => total + thread.unreadCount, 0);
    context = `${channelThreads.length} ${channelThreads.length === 1 ? "thread" : "threads"}${
      unread > 0 ? ` · ${unread} unread` : ""
    }`;
  } else if (activeApp === "tasks") {
    const todo = view.tasks.filter((task) => task.status === "todo").length;
    const done = view.tasks.filter((task) => task.status === "done").length;
    const missed = view.tasks.filter((task) => task.status === "missed").length;
    context = `${todo} to do · ${done} done${missed > 0 ? ` · ${missed} missed` : ""}`;
  } else if (activeApp === "workspace") {
    context = activeTab
      ? `${activeTab.label} · ${tabs.length} ${tabs.length === 1 ? "tab" : "tabs"}`
      : "No tools";
  } else {
    context = `${view.metrics.length} ${view.metrics.length === 1 ? "metric" : "metrics"} live`;
  }

  return (
    <div className="flex h-dvh min-h-[600px] flex-col gap-3 p-3 sm:p-4">
      <TopBar view={view} busy={busy} onEndDay={handleEndDay} onNeedsYou={handleNeedsYou} />

      {view.clock === 0 && !briefDismissed && (
        <div className="flex items-start gap-3 rounded-2xl border border-line bg-panel px-4 py-3 shadow-card">
          <Info size={15} className="mt-0.5 shrink-0 text-accent-strong" aria-hidden />
          <p className="min-w-0 flex-1 text-[13px] leading-relaxed text-ink-soft">
            {view.scenario.brief}{" "}
            <span className="text-muted">
              Press Advance to move the clock
              {view.nextEventLabel ? ` to ${view.nextEventLabel}` : ""}.
            </span>
          </p>
          <button
            type="button"
            onClick={() => setBriefDismissed(true)}
            className={cx(
              "shrink-0 rounded-lg border border-line-strong px-2.5 py-1 text-[12px] font-medium text-ink-soft transition-colors hover:bg-ink/[0.05]",
              FOCUS_RING,
            )}
          >
            Got it
          </button>
        </div>
      )}

      <main className="flex min-h-0 flex-1 flex-col gap-3 md:flex-row">
        <Dock
          view={view}
          activeApp={activeApp}
          onSelectApp={handleSelectApp}
          busy={busy}
          onAdvance={handleAdvance}
        />

        <Glass className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line px-4 lg:px-5">
            <div className="flex min-w-0 items-center gap-2.5">
              <ActiveIcon size={17} className="shrink-0 text-accent-strong" aria-hidden />
              <h1 className="shrink-0 text-sm font-semibold tracking-tight text-ink">
                {activeMeta.label}
              </h1>
              <span className="hidden truncate text-xs text-muted sm:inline">· {context}</span>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              {view.clues.length > 0 && (
                <details className="relative hidden md:block">
                  <summary
                    className={cx(
                      "flex cursor-pointer list-none items-center gap-2 rounded-lg px-2 py-1 text-xs text-muted transition-colors hover:bg-ink/[0.05] [&::-webkit-details-marker]:hidden",
                      FOCUS_RING,
                    )}
                  >
                    <span className="flex items-center gap-1" aria-hidden>
                      {view.clues.map((clue) => (
                        <span
                          key={clue.id}
                          className={cx(
                            "h-1.5 w-1.5 rounded-full",
                            clue.found ? "bg-good" : "bg-ink/15",
                          )}
                        />
                      ))}
                    </span>
                    <span>
                      Clues <span className="font-medium text-ink-soft">{cluesFound}</span>/
                      {view.clues.length}
                    </span>
                  </summary>
                  <div className="absolute right-0 top-full z-30 mt-2 w-80 rounded-2xl border border-line-strong bg-panel p-3.5 shadow-pop">
                    <p className="text-[12px] font-medium text-ink">Context you can use</p>
                    <p className="mt-1 text-[12px] leading-relaxed text-muted">
                      Reading old threads adds extra responses to some decisions.
                    </p>
                    <ul className="mt-3 space-y-2.5">
                      {view.clues.map((clue) => (
                        <li key={clue.id}>
                          <p
                            className={cx(
                              "text-[13px] font-medium leading-snug",
                              clue.found ? "text-ink" : "text-muted",
                            )}
                          >
                            {clue.found ? clue.label : "Not found yet"}
                          </p>
                          <p className="text-[12px] leading-snug text-muted">{clue.where}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </details>
              )}
              <span className="max-w-[160px] truncate text-[11px] text-muted sm:hidden">
                {context}
              </span>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col">
            {actionError && (
              <div className="shrink-0 px-4 pt-3 lg:px-5">
                <ErrorBanner message={actionError} />
              </div>
            )}

            {activeApp === "chat" && (
              <ThreadApp
                channel="chat"
                view={view}
                busy={busy}
                selectedThreadId={chatThreadId}
                onSelectThread={(threadId) => selectThread("chat", threadId)}
                onAnswer={handleAnswer}
              />
            )}
            {activeApp === "inbox" && (
              <ThreadApp
                channel="email"
                view={view}
                busy={busy}
                selectedThreadId={inboxThreadId}
                onSelectThread={(threadId) => selectThread("email", threadId)}
                onAnswer={handleAnswer}
              />
            )}
            {activeApp === "tasks" && (
              <TasksApp
                view={view}
                busy={busy}
                onComplete={handleCompleteTask}
                onOpenWorkspace={handleOpenWorkspace}
              />
            )}
            {activeApp === "workspace" && (
              <WorkspaceApp
                view={view}
                busy={busy}
                activeTabKey={workspaceTab}
                onSelectTab={handleSelectWorkspaceTab}
                focusRecord={focusRecord}
                sheetEdits={sheetEdits}
                onSheetEdit={handleSheetEdit}
                fileEdits={fileEdits}
                onFileEdit={handleFileEdit}
                crmEdits={crmEdits}
                onCrmEdit={handleCrmEdit}
                onComplete={handleCompleteTask}
              />
            )}
            {activeApp === "dashboard" && <DashboardApp view={view} />}
          </div>
        </Glass>
      </main>
    </div>
  );
}

function MissingSession() {
  return (
    <div className="grid min-h-dvh place-items-center p-6">
      <Glass as="section" className="w-full max-w-md p-7 text-center">
        <div className="flex justify-center">
          <BrandMark />
        </div>
        <h1 className="mt-5 text-xl font-semibold tracking-tight text-ink">
          We couldn’t find that session
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          This day may have been removed, or the link is out of date. Head back to the home page to
          pick a role and start a new one.
        </p>
        <Link
          href="/"
          className={cx(
            "mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover",
            FOCUS_RING,
          )}
        >
          <ArrowLeft size={15} aria-hidden />
          Back to Day One
        </Link>
      </Glass>
    </div>
  );
}

function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="grid min-h-dvh place-items-center p-6">
      <Glass as="section" className="w-full max-w-md p-7">
        <div className="flex justify-center">
          <BrandMark />
        </div>
        <h1 className="mt-5 text-center text-lg font-semibold tracking-tight text-ink">
          Your desktop didn’t load
        </h1>
        <ErrorBanner className="mt-4" message={message} onRetry={onRetry} />
        <div className="mt-4 flex justify-center">
          <Link
            href="/"
            className={cx(
              "rounded-md text-xs text-accent-strong underline-offset-4 hover:underline",
              FOCUS_RING,
            )}
          >
            Back to home
          </Link>
        </div>
      </Glass>
    </div>
  );
}
