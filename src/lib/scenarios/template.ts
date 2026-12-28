import type {
  ChoiceFallback,
  ChoiceOption,
  ClueDef,
  Colleague,
  MessageDef,
  MetricDef,
  MetricEffect,
  RoleFamily,
  ScenarioBrief,
  ScenarioDef,
  Signal,
  TaskDef,
  ThreadDef,
  ToolWorkspace,
} from "@/lib/types";
import { hashString, initialsFor } from "@/lib/format";

/**
 * Deterministic "make your own" scenario builder.
 *
 * A brief (role + company) is hashed once. The hash picks a family-specific
 * beat (small step-by-step storyline) and the people around the player, so an
 * identical brief always produces a deep-equal scenario and no network or
 * randomness is involved. The content is invented: every beat is written for
 * a fictional employer.
 */

interface FamilyBeat {
  industry: string;
  tagline: string;
  metrics: MetricDef[];
  tools: ToolWorkspace;
  clues: ClueDef[];
  threads: ThreadDef[];
  messages: MessageDef[];
  tasks: TaskDef[];
}

const fx = (metricId: string, delta: number, note?: string): MetricEffect =>
  note ? { metricId, delta, note } : { metricId, delta };

function opt(
  id: string,
  text: string,
  signal: Signal,
  effects: MetricEffect[],
  feedback: string,
  extra: Partial<ChoiceOption> = {},
): ChoiceOption {
  return { id, text, signal, effects, feedback, ...extra };
}

function unanswered(signal: Signal, effects: MetricEffect[], feedback: string): ChoiceFallback {
  return { signal, effects, feedback };
}

const ROLE_FAMILY_KEYWORDS: { family: RoleFamily; pattern: RegExp }[] = [
  { family: "engineering", pattern: /engineer|developer|software|data scien/i },
  { family: "analytics", pattern: /analyst|growth|marketing|sales/i },
  { family: "support", pattern: /support|customer|ops|operations|success/i },
];

/** Keyword-based role family detection, checked in the order above. */
function detectFamily(role: string): RoleFamily {
  for (const entry of ROLE_FAMILY_KEYWORDS) {
    if (entry.pattern.test(role)) return entry.family;
  }
  return "general";
}

const MANAGER_POOL = [
  { name: "Priya Shah", tint: "#7c3aed" },
  { name: "Daniel Okafor", tint: "#0d9488" },
  { name: "Mei Chen", tint: "#db2777" },
  { name: "Tom Whitaker", tint: "#2563eb" },
  { name: "Aisha Rahman", tint: "#b45309" },
  { name: "Lena Fischer", tint: "#4d7c0f" },
];

const COLLEAGUE_POOL = [
  { name: "Jonas Patel", tint: "#0369a1" },
  { name: "Ella Byrne", tint: "#9333ea" },
  { name: "Marcus Lee", tint: "#be123c" },
  { name: "Sofia Novak", tint: "#15803d" },
  { name: "Ravi Menon", tint: "#c2410c" },
  { name: "Hannah Price", tint: "#1d4ed8" },
];

const MANAGER_ROLE: Record<RoleFamily, string> = {
  engineering: "Engineering Manager",
  analytics: "Head of Growth",
  support: "Support Team Lead",
  general: "Operations Manager",
};

const COLLEAGUE_ROLE: Record<RoleFamily, string> = {
  engineering: "Senior Developer",
  analytics: "Marketing Executive",
  support: "Senior Support Agent",
  general: "Office Coordinator",
};

const BRIEF_TEXT: Record<
  RoleFamily,
  (role: string, company: string, manager: string, managerRole: string, colleague: string) => string
> = {
  engineering: (role, company, manager, managerRole, colleague) =>
    `It is your first Monday as ${role} at ${company}. ${manager} (${managerRole}) owns the release calendar and ${colleague} knows where the bodies are buried in the codebase. By 17:00 you will have cleared a sprint board, fixed a small piece of code and made the calls that keep a release honest.`,
  analytics: (role, company, manager, managerRole, colleague) =>
    `It is your first Monday as ${role} at ${company}. ${manager} (${managerRole}) wants a clear read on this morning's numbers and ${colleague} has the campaign detail. By 17:00 you will have made calls on budget, leads and what the business reports.`,
  support: (role, company, manager, managerRole, colleague) =>
    `It is your first Monday as ${role} at ${company}. ${manager} (${managerRole}) is watching the queue and ${colleague} is on shift with you. By 17:00 you will have triaged the backlog, fixed what you can and made the calls that protect customers.`,
  general: (role, company, manager, managerRole, colleague) =>
    `It is your first Monday as ${role} at ${company}. ${manager} (${managerRole}) runs the office and ${colleague} knows which supplier and which meeting room is which. By 17:00 you will have sorted the day's requests, the paperwork and the people waiting for answers.`,
};

/* ------------------------------------------------------------------ */
/* Beat: engineering                                                   */
/* ------------------------------------------------------------------ */

const ENGINEERING_BEATS: FamilyBeat[] = [
  {
    industry: "Software",
    tagline: "a small payments squad shipping a release with too few hours in the day",
    metrics: [
      {
        id: "sprint",
        label: "Sprint velocity",
        value: 34,
        format: "number",
        unit: "pts",
        higherIsBetter: true,
        hint: "Story points completed this sprint; planned capacity is 34.",
      },
      {
        id: "bugs",
        label: "Open P1 bugs",
        value: 6,
        format: "number",
        higherIsBetter: false,
        hint: "Severity-1 defects still open.",
      },
      {
        id: "deploy",
        label: "Deploy success rate",
        value: 91,
        format: "percent",
        higherIsBetter: true,
        hint: "Successful releases as a share of attempts.",
      },
      {
        id: "cloud",
        label: "Cloud spend (month)",
        value: 7400,
        format: "currency",
        unit: "£",
        higherIsBetter: false,
        hint: "Monthly hosting bill against a £7,000 budget.",
      },
      {
        id: "releases",
        label: "On-time releases",
        value: 68,
        format: "percent",
        higherIsBetter: true,
        hint: "Releases that shipped inside their booked window.",
      },
    ],
    tools: {
      sheets: [
        {
          id: "sheet-sprint",
          name: "Sprint board",
          columns: [
            { key: "key", label: "Ticket" },
            { key: "feature", label: "Feature" },
            { key: "owner", label: "Owner" },
            { key: "points", label: "Points" },
            { key: "status", label: "Status" },
          ],
          rows: [
            { key: "PAY-142", feature: "Retry failed card payments", owner: "You", points: 5, status: "In progress" },
            { key: "PAY-147", feature: "Saved cards in wallet", owner: "Mara", points: 8, status: "In review" },
            { key: "PAY-151", feature: "Duplicate refund webhook", owner: "You", points: 3, status: "In progress" },
            { key: "PAY-133", feature: "3-D Secure retries", owner: "Sam", points: 6, status: "Ready" },
            { key: "PAY-155", feature: "Decline-code logging", owner: "You", points: 5, status: "Ready" },
          ],
          editableCells: ["D3"],
        },
      ],
      files: [
        {
          id: "file-tax",
          filename: "src/tax.ts",
          language: "ts",
          note: "VAT helper used by the invoice run.",
          editable: true,
          content: `export const VAT_RATE = 0.2;

/** Add VAT to a net amount in pence. */
export function grossFromNet(netPence: number): number {
  // Finance flagged this: the 0.2p on odd amounts is being lost.
  return netPence + Math.floor(netPence * VAT_RATE);
}
`,
        },
      ],
      crm: [],
    },
    clues: [
      { id: "clue-1", label: "Old thread: PAY-151 is a two-pointer", where: "Inbox · Re: PAY-151 estimate" },
      { id: "clue-2", label: "Finance note: VAT must round half up", where: "Inbox · Finance notes — VAT and cloud" },
      { id: "clue-3", label: "Staging: load test holds four nodes awake", where: "Chat · colleague" },
    ],
    threads: [
      { id: "email-handover", channel: "email", title: "Friday handover — payments squad", subtitle: "Handover" },
      { id: "email-estimate", channel: "email", title: "Re: PAY-151 estimate", subtitle: "Old thread" },
      { id: "email-finance", channel: "email", title: "Finance notes — VAT and cloud", subtitle: "Finance" },
      { id: "email-partner", channel: "email", title: "Release 4.12 — partner maintenance window", subtitle: "Payments partner" },
    ],
    messages: [
      {
        id: "msg-history-1",
        threadId: "email-handover",
        channel: "email",
        from: "manager",
        at: -1440,
        text: "Monday handover: release 4.12 is booked for 15:00, five tickets are in play on the sprint board, and Finance want the VAT helper fixed before the cut. The Sprint board sheet and src/tax.ts are on your desktop.",
      },
      {
        id: "msg-history-2",
        threadId: "email-estimate",
        channel: "email",
        from: "colleague",
        at: -2880,
        text: "For the record: PAY-151, the duplicate refund webhook, is a two-pointer, not three. I sized it before we found the shared idempotency key. I updated my notes but not the board.",
        clueId: "clue-1",
      },
      {
        id: "msg-15",
        threadId: "chat-manager",
        channel: "chat",
        from: "manager",
        at: 15,
        text: "Morning! Release 4.12 is still aiming for 15:00. PAY-138 (Apple Pay) is ready and pulling it in after the current tickets makes the sprint one point over capacity. Do we make room, hold it, or drop something?",
        choice: {
          id: "choice-1",
          prompt: "PAY-138 (Apple Pay, 8 points) is ready. The sprint is at 27 of 34 points. What do you do?",
          options: [
            opt(
              "opt-c1-a",
              "Pull PAY-138 in and correct PAY-151 to 2 points — that fits inside 34 points.",
              "strong",
              [fx("sprint", 4, "A full sprint with the refund fix still in scope"), fx("releases", 2, "Apple Pay lands in 4.12")],
              "Right call. Re-sizing PAY-151 to its real two points makes room for Apple Pay without blowing the sprint; the old thread has the original estimate.",
              { requiresClue: "clue-1" },
            ),
            opt(
              "opt-c1-b",
              "Hold PAY-138 for next sprint and leave the board as it is.",
              "sound",
              [fx("releases", 1, "No scope risk to 4.12")],
              "Safe and sensible. The release stays small and predictable, though a ready feature waits and a point of capacity sits unused.",
            ),
            opt(
              "opt-c1-c",
              "Pull PAY-138 in and quietly drop the refund webhook fix.",
              "risky",
              [fx("bugs", 2, "Duplicate refunds stay live"), fx("releases", -2, "Scope churn on release day")],
              "Risky. The refund webhook is fixing live duplicate refunds; dropping it for Apple Pay trades a customer-facing bug for a nice-to-have.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("sprint", -1), fx("releases", -1)],
            "No answer meant the sprint stayed at its old scope; Apple Pay slipped and PAY-151 stayed oversized.",
          ),
        },
      },
      {
        id: "msg-45",
        threadId: "email-finance",
        channel: "email",
        from: "Bethan Cole (Finance)",
        at: 45,
        text: "Before anyone touches the VAT helper: our tax adviser's note says VAT must be rounded half up to the nearest penny. The current helper truncates, which is why the December invoice run came out 3p light on three invoices.",
        clueId: "clue-2",
      },
      {
        id: "msg-90",
        threadId: "chat-colleague",
        channel: "chat",
        from: "colleague",
        at: 90,
        text: "Finance's note about the VAT helper just landed in the shared inbox. Do we patch it before the 15:00 cut, or leave it for next sprint?",
        choice: {
          id: "choice-2",
          prompt: "The VAT helper truncates instead of rounding. How do you handle it before the 15:00 release cut?",
          options: [
            opt(
              "opt-c2-a",
              "Patch it to Math.round and add a penny-check test before the cut.",
              "strong",
              [fx("bugs", -1, "VAT rounding defect closed"), fx("releases", 2, "Finance sign-off unblocked")],
              "Good. Half-up rounding matches the finance note, the penny-check test stops it regressing, and the fix is small enough to review before the cut.",
              { requiresClue: "clue-2" },
            ),
            opt(
              "opt-c2-b",
              "Leave it for next sprint and raise a ticket.",
              "weak",
              [fx("bugs", 1, "Known finance defect stays open")],
              "Weak. It is pennies per invoice, but it is a known compliance defect finance has already flagged.",
            ),
            opt(
              "opt-c2-c",
              "Rewrite the whole invoice module today and squeeze it into 4.12.",
              "risky",
              [fx("sprint", -4, "Team pulled onto a rewrite"), fx("releases", -2, "Release window at risk")],
              "Risky. A rewrite on release morning adds far more risk than the three-pence rounding error.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("bugs", 1, "Known VAT defect ships")],
            "No answer left the truncation in place; Finance's invoice run stays wrong for another fortnight.",
          ),
        },
      },
      {
        id: "msg-140",
        threadId: "email-partner",
        channel: "email",
        from: "Sam Okafor (Payments partner)",
        at: 140,
        text: "Heads-up: our maintenance window is 15:00–16:00 today. If 4.12 goes out at 15:00, some checkout retries will hit our window and fail. We can be back by 16:15.",
        choice: {
          id: "choice-3",
          prompt: "The payments partner has a maintenance window from 15:00 to 16:00 — the same hour 4.12 is booked. What do you do?",
          options: [
            opt(
              "opt-c3-a",
              "Move the release to 16:15, tell support, and use the hour for a final check.",
              "strong",
              [fx("deploy", 2, "Release avoids the partner outage"), fx("releases", 1, "Window agreed with support")],
              "Sound. You avoided shipping into a known outage window, gave support time to prepare and used the gap for a final check.",
            ),
            opt(
              "opt-c3-b",
              "Ship at 15:00 as booked and hope retries are light.",
              "risky",
              [fx("deploy", -2, "Failed retries during the partner window"), fx("bugs", 1, "Retry failures land in support")],
              "Risky. You know the partner is down; failed checkout retries will land in the support queue within minutes.",
            ),
            opt(
              "opt-c3-c",
              "Push the release to tomorrow morning.",
              "weak",
              [fx("releases", -2, "Release slips a day"), fx("sprint", -1)],
              "Overcautious. There was a clean 16:15 window today; delaying a day costs momentum for no added safety.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("deploy", -1, "Release ran into the partner window"), fx("releases", -1)],
            "No answer meant 4.12 went out at 15:00 into the partner outage.",
          ),
        },
      },
      {
        id: "msg-190",
        threadId: "chat-colleague",
        channel: "chat",
        from: "colleague",
        at: 190,
        text: "I went through the staging logs for Finance. The nightly load test is the only thing keeping the four big staging nodes alive, and the test finishes on Friday anyway. That £400 a month is basically a test schedule.",
        clueId: "clue-3",
      },
      {
        id: "msg-260",
        threadId: "email-finance",
        channel: "email",
        from: "Bethan Cole (Finance)",
        at: 260,
        text: "Finance's ask for Monday: cloud spend is £7,400 against a £7,000 budget. We need a decision today on where to cut. The options on the table are the nightly load test, staging nodes or a budget increase.",
        choice: {
          id: "choice-4",
          prompt: "Cloud spend is £7,400 against a £7,000 budget and the month closes on Wednesday. What do you cut?",
          options: [
            opt(
              "opt-c4-a",
              "Stop the nightly load test and downsize staging to two nodes.",
              "strong",
              [fx("cloud", -420, "Idle staging nodes switched off")],
              "Good. The load test ends this week anyway and staging only needs two nodes; this is the saving that does not touch production.",
            ),
            opt(
              "opt-c4-b",
              "Delete the oldest production logs to save the storage cost.",
              "risky",
              [fx("cloud", -300, "Log retention cut"), fx("bugs", 1, "Audit trail for the refund incident lost")],
              "Risky. Those logs are the audit trail for the duplicate refunds you are already investigating.",
            ),
            opt(
              "opt-c4-c",
              "Ask Finance for a £400 budget increase.",
              "weak",
              [],
              "Weak. Asking for more budget leaves the overspend in place and uses up goodwill before month-end.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("cloud", 60, "Overspend rolls into next month")],
            "No answer left the overspend to roll into next month with no plan.",
          ),
        },
      },
      {
        id: "msg-360",
        threadId: "chat-manager",
        channel: "chat",
        from: "manager",
        at: 360,
        text: "4.12 is staged. Final go/no-go is at 16:30 and I want the honest status: scope, VAT fix, refund webhook and rollback plan. Send me one paragraph before then.",
      },
    ],
    tasks: [
      {
        id: "task-sprint-estimate",
        title: "Correct PAY-151's estimate",
        detail:
          "The Sprint board still carries the old three-point estimate for PAY-151. Set its points to the agreed figure before the 10:00 stand-up.",
        priority: "high",
        arrivedAt: 0,
        dueAt: 120,
        tool: "spreadsheet",
        completion: {
          type: "spreadsheet-cell",
          sheetId: "sheet-sprint",
          cell: "D3",
          expected: 2,
          tolerance: 0,
          hint: "The old estimate thread has the real size: PAY-151 is a two-pointer.",
        },
        reward: [fx("sprint", 2, "Board matches the agreed estimate")],
        onMiss: [fx("sprint", -2, "Capacity plan stays wrong")],
        doneLine: "PAY-151 now reads 2 points and the board adds up.",
        missedLine: "The board still says three points, so the sprint looks fuller than it is.",
      },
      {
        id: "task-vat-rounding",
        title: "Fix VAT rounding in src/tax.ts",
        detail:
          "Finance need VAT rounded half up to the nearest penny before the release cut, not truncated. Update the helper and submit the file.",
        priority: "high",
        arrivedAt: 30,
        dueAt: 210,
        tool: "code",
        completion: {
          type: "code-check",
          fileId: "file-tax",
          mustMatch: ["Math.round", "VAT_RATE"],
          mustNotMatch: ["Math.floor"],
          hint: "Replace the truncation with Math.round and keep using the named VAT_RATE.",
        },
        reward: [fx("bugs", -1, "VAT defect closed"), fx("releases", 1, "Finance sign-off secured")],
        onMiss: [fx("bugs", 1, "Known VAT defect ships")],
        doneLine: "VAT now rounds half up and the penny test passes.",
        missedLine: "The helper still truncates; Finance's invoice run stays wrong.",
      },
      {
        id: "task-release-status",
        title: "Post the release status paragraph",
        detail:
          "Post one paragraph to the engineering channel before 11:30: scope, VAT fix, refund webhook, partner window and rollback plan.",
        priority: "medium",
        arrivedAt: 60,
        dueAt: 150,
        tool: "none",
        completion: { type: "manual" },
        reward: [fx("releases", 2, "Support and sales know the plan")],
        onMiss: [fx("releases", -2, "People are guessing about the release")],
        doneLine: "Status posted; support and sales have the same picture.",
        missedLine: "No status went out; people are guessing about the release.",
      },
    ],
  },
  {
    industry: "Software",
    tagline: "a reporting pipeline that everybody trusts until the numbers move",
    metrics: [
      {
        id: "uptime",
        label: "Pipeline uptime",
        value: 96.4,
        format: "percent",
        higherIsBetter: true,
        hint: "Share of scheduled runs that completed in the last seven days.",
      },
      {
        id: "rows",
        label: "Rows loaded (daily)",
        value: 1240000,
        format: "number",
        higherIsBetter: true,
        hint: "A full day should load about 1.34m rows once solar export is restored.",
      },
      {
        id: "spend",
        label: "Cloud spend (month)",
        value: 9100,
        format: "currency",
        unit: "£",
        higherIsBetter: false,
        hint: "Monthly cloud bill against an £8,500 budget.",
      },
      {
        id: "incidents",
        label: "Open P1 incidents",
        value: 2,
        format: "number",
        higherIsBetter: false,
        hint: "Severity-1 incidents still open.",
      },
      {
        id: "trust",
        label: "Dashboard trust score",
        value: 62,
        format: "score",
        unit: "pts",
        higherIsBetter: true,
        hint: "Internal poll of the ops teams who use the dashboard.",
      },
    ],
    tools: {
      sheets: [
        {
          id: "sheet-load",
          name: "Daily load summary",
          columns: [
            { key: "table", label: "Table" },
            { key: "rows", label: "Rows loaded" },
            { key: "expected", label: "Expected" },
            { key: "status", label: "Status" },
          ],
          rows: [
            { table: "smart_meter_reads", rows: 842100, expected: 840000, status: "Loaded" },
            { table: "solar_export", rows: 0, expected: 96400, status: "Failed" },
            { table: "tariff_changes", rows: 12400, expected: 12400, status: "Loaded" },
            { table: "billing_adjustments", rows: 3180, expected: 3200, status: "Partial" },
          ],
          editableCells: ["B2"],
        },
      ],
      files: [
        {
          id: "file-loader",
          filename: "pipelines/load_usage.py",
          language: "py",
          note: "Daily usage loader. API retries can emit a reading twice.",
          editable: true,
          content: `import pandas as pd


def load_usage(path: str) -> pd.DataFrame:
    rows = pd.read_csv(path)
    # API retries can return the same meter reading more than once.
    return rows
`,
        },
      ],
      crm: [],
    },
    clues: [
      { id: "clue-1", label: "Old email: exec totals marked provisional", where: "Inbox · Exec pack — provisional totals" },
      { id: "clue-2", label: "Vendor API caps each page at 5,000 rows", where: "Inbox · Vendor API pagination change" },
      { id: "clue-3", label: "Pipeline note: solar export is 96,400 rows", where: "Inbox · Solar export load note" },
    ],
    threads: [
      { id: "email-handover", channel: "email", title: "Friday handover — usage pipeline", subtitle: "Handover" },
      { id: "email-old", channel: "email", title: "Exec pack — provisional totals", subtitle: "Old thread" },
      { id: "email-platform", channel: "email", title: "Vendor API pagination change", subtitle: "Platform team" },
      { id: "email-finance", channel: "email", title: "Cloud spend — backfill request", subtitle: "Finance" },
      { id: "email-solar", channel: "email", title: "Solar export load note", subtitle: "Platform team" },
    ],
    messages: [
      {
        id: "msg-history-1",
        threadId: "email-handover",
        channel: "email",
        from: "manager",
        at: -1440,
        text: "Monday handover: the 07:00 usage run failed on the solar_export table, so the dashboard is showing zero for it. Sales are quoting the total in a 09:30 client call. The Daily load summary sheet and pipelines/load_usage.py are on your desktop.",
      },
      {
        id: "msg-history-2",
        threadId: "email-old",
        channel: "email",
        from: "colleague",
        at: -2880,
        text: "FYI: Friday's exec pack went out with a footnote saying dashboard totals are provisional until the pipeline migration finishes. If the numbers move, point people back to that footnote.",
        clueId: "clue-1",
      },
      {
        id: "msg-15",
        threadId: "chat-manager",
        channel: "chat",
        from: "manager",
        at: 15,
        text: "The 07:00 dashboard run is down and Sales will quote the total in a client call at 09:30. Do we publish the gap or hold the whole dashboard?",
        choice: {
          id: "choice-1",
          prompt: "The 07:00 dashboard run failed and Sales are about to quote the total in a 09:30 client call. What do you publish?",
          options: [
            opt(
              "opt-c1-a",
              "Publish with a banner that solar export is missing, and brief Sales on the gap before the call.",
              "strong",
              [fx("trust", 3, "Readers know exactly what is missing")],
              "Right call. A visible gap protects trust far better than a silently wrong total, and Sales get the caveat before they quote it.",
            ),
            opt(
              "opt-c1-b",
              "Publish as normal; nobody checks the solar export line.",
              "weak",
              [fx("trust", -2, "A visibly wrong number stays live")],
              "Weak. Someone will spot the zero; publishing a known gap as fact is how trust in a dashboard disappears.",
            ),
            opt(
              "opt-c1-c",
              "Remove the solar export row until the pipeline recovers.",
              "risky",
              [fx("trust", -3, "A missing row looks like a cover-up")],
              "Risky. Hiding the row makes the dashboard look fine while the number is wrong underneath; that is worse than a banner.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("trust", -1, "Sales quoted a total nobody had qualified")],
            "No answer meant the dashboard went out unchanged and Sales quoted the gap.",
          ),
        },
      },
      {
        id: "msg-45",
        threadId: "email-platform",
        channel: "email",
        from: "Platform team",
        at: 45,
        text: "Reminder: the smart-meter vendor now returns at most 5,000 rows per page and puts the cursor in next_cursor. Our current load script assumes one response contains everything.",
        clueId: "clue-2",
      },
      {
        id: "msg-90",
        threadId: "chat-colleague",
        channel: "chat",
        from: "colleague",
        at: 90,
        text: "The load job is timing out at 06:40. Platform say the vendor's API changed. How do we get tomorrow's run green?",
        choice: {
          id: "choice-2",
          prompt: "The load job is timing out at 06:40 and Platform say the vendor API changed. How do we get tomorrow's run green?",
          options: [
            opt(
              "opt-c2-a",
              "Page through the API in 5,000-row batches and checkpoint every page.",
              "strong",
              [fx("uptime", 2.5, "Load job fits its window again"), fx("rows", 96400, "Solar export loads in full")],
              "Good. The vendor caps each response at 5,000 rows; paging with checkpoints matches the API and lets a retry pick up where it stopped.",
              { requiresClue: "clue-2" },
            ),
            opt(
              "opt-c2-b",
              "Raise the job timeout from 30 minutes to 90.",
              "weak",
              [fx("uptime", 0.4)],
              "Weak. The job is not short of time; it asks for one page and receives at most 5,000 rows.",
            ),
            opt(
              "opt-c2-c",
              "Run three loaders in parallel to catch up.",
              "risky",
              [fx("incidents", 1, "Parallel loaders double-count readings")],
              "Risky. Parallel loaders will double-count readings and could duplicate billing adjustments.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("uptime", -1, "Another failed run on the board")],
            "No answer left the job timing out; the dashboard stays wrong for another day.",
          ),
        },
      },
      {
        id: "msg-140",
        threadId: "email-finance",
        channel: "email",
        from: "Hannah Wu (Finance)",
        at: 140,
        text: "Cloud spend is £9,100 against an £8,500 budget, and a full-month backfill would add about £220. I can approve a targeted backfill today; a full re-run needs a purchase order.",
        choice: {
          id: "choice-3",
          prompt: "Cloud spend is already £600 over budget and a full-month backfill would add about £220. Finance can approve a targeted backfill today. What do you do?",
          options: [
            opt(
              "opt-c3-a",
              "Backfill only the solar export table and switch off the idle demo cluster.",
              "strong",
              [fx("spend", -380, "Targeted backfill plus idle demo cluster retired")],
              "Good. A targeted backfill fixes the number customers see today, and retiring the demo cluster pays for it without a purchase order.",
            ),
            opt(
              "opt-c3-b",
              "Approve the full-month backfill and sort the budget next month.",
              "weak",
              [fx("spend", 220, "Full re-run adds spend above budget")],
              "Weak. The full-month run adds cost you do not need to fix this morning's dashboard.",
            ),
            opt(
              "opt-c3-c",
              "Skip the backfill and wait for the next scheduled run.",
              "risky",
              [fx("rows", -96400, "Dashboard stays short"), fx("trust", -2, "Sales keep quoting the gap")],
              "Risky. The dashboard would stay wrong for weeks and Sales would keep quoting the missing rows.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("trust", -1, "The gap stayed live all day")],
            "No answer meant the backfill did not happen and the dashboard stayed short.",
          ),
        },
      },
      {
        id: "msg-190",
        threadId: "email-solar",
        channel: "email",
        from: "Platform team",
        at: 190,
        text: "Friday's pipeline note: solar export should load 96,400 rows for a full day. The job skipped the table because the export_wh field arrived with the schema change. It is not zero.",
        clueId: "clue-3",
      },
      {
        id: "msg-260",
        threadId: "chat-manager",
        channel: "chat",
        from: "manager",
        at: 260,
        text: "The board pack goes out tomorrow with a total that is now about 5% too high. How do we handle the correction?",
        choice: {
          id: "choice-4",
          prompt: "The board pack goes out tomorrow with a total that is now about 5% too high. How do you handle the correction?",
          options: [
            opt(
              "opt-c4-a",
              "Send a correction that cites the provisional footnote, restates the number and gives a fix date.",
              "strong",
              [fx("trust", 3, "A clean correction protects confidence")],
              "Right. The pack already flagged the total as provisional; a correction that points at that footnote, gives the restated number and a fix date is how you keep trust.",
              { requiresClue: "clue-1" },
            ),
            opt(
              "opt-c4-b",
              "Fix it quietly in next week's pack and hope nobody asks.",
              "weak",
              [fx("trust", -3, "Readers spot an unexplained move")],
              "Weak. Numbers that change without a note look like a mistake or something worse.",
            ),
            opt(
              "opt-c4-c",
              "Change the number in the pack with no note to avoid noise.",
              "risky",
              [fx("trust", -4, "Silent edit in a board paper")],
              "Risky. Editing a board number silently is the one thing that turns a data issue into a governance issue.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("trust", -2, "The pack went out with the old total")],
            "No answer meant the board pack went out with the uncorrected total and no explanation.",
          ),
        },
      },
      {
        id: "msg-360",
        threadId: "chat-manager",
        channel: "chat",
        from: "manager",
        at: 360,
        text: "Good progress today. Send me the pipeline status before you log off: rows loaded, backfill status, and when the exec correction goes out.",
      },
    ],
    tasks: [
      {
        id: "task-solar-rows",
        title: "Backfill solar export rows",
        detail:
          "The Daily load summary says solar_export loaded zero rows. Use Friday's pipeline note to set the correct daily row count.",
        priority: "high",
        arrivedAt: 0,
        dueAt: 320,
        tool: "spreadsheet",
        completion: {
          type: "spreadsheet-cell",
          sheetId: "sheet-load",
          cell: "B2",
          expected: 96400,
          tolerance: 0,
          hint: "The pipeline note gives the figure: 96,400 rows for a full day.",
        },
        reward: [fx("rows", 96400, "Solar export rows restored"), fx("trust", 1, "Dashboard total is credible again")],
        onMiss: [fx("trust", -2, "Dashboard still shows zero solar export")],
        doneLine: "B2 now shows 96,400 rows and the daily total adds up.",
        missedLine: "The sheet still says zero rows for solar export.",
      },
      {
        id: "task-dedupe-loader",
        title: "Deduplicate the usage loader",
        detail:
          "API retries can emit the same (meter_id, read_at) pair twice. Deduplicate the frame in pipelines/load_usage.py before it is returned.",
        priority: "high",
        arrivedAt: 30,
        dueAt: 200,
        tool: "code",
        completion: {
          type: "code-check",
          fileId: "file-loader",
          mustMatch: ["drop_duplicates", "meter_id", "read_at"],
          hint: "pandas has drop_duplicates; use meter_id and read_at as the subset.",
        },
        reward: [fx("incidents", -1, "Duplicate-readings incident closed"), fx("uptime", 1, "Loader finishes cleanly")],
        onMiss: [fx("incidents", 1, "Duplicate readings reach billing")],
        doneLine: "The loader now drops repeat readings before loading.",
        missedLine: "The loader still returns raw retries, so readings can double up.",
      },
      {
        id: "task-client-brief",
        title: "Brief the 09:30 client-call owner",
        detail:
          "Send the account owner a two-line note before 09:30: solar export is missing from this morning's total and what the number should be.",
        priority: "urgent",
        arrivedAt: 15,
        dueAt: 75,
        tool: "none",
        completion: { type: "manual" },
        reward: [fx("trust", 2, "The client hears the caveat before the call")],
        onMiss: [fx("trust", -2, "Sales quoted the gap without warning")],
        doneLine: "Account owner briefed before the call.",
        missedLine: "The call went ahead without the caveat.",
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Beat: analytics                                                     */
/* ------------------------------------------------------------------ */

const ANALYTICS_BEATS: FamilyBeat[] = [
  {
    industry: "Retail & consumer",
    tagline: "a direct-to-consumer brand where the weekly numbers are already in and the plan is already behind",
    metrics: [
      {
        id: "revenue",
        label: "Weekly revenue",
        value: 48500,
        format: "currency",
        unit: "£",
        higherIsBetter: true,
        hint: "Online shop revenue for the last seven days; plan was £52,000.",
      },
      {
        id: "cac",
        label: "Cost per acquisition",
        value: 34,
        format: "currency",
        unit: "£",
        higherIsBetter: false,
        hint: "Blended paid-media spend per new customer; target is £30.",
      },
      {
        id: "conv",
        label: "Checkout conversion",
        value: 2.4,
        format: "percent",
        higherIsBetter: true,
        hint: "Sessions that complete checkout.",
      },
      {
        id: "leads",
        label: "Qualified leads",
        value: 182,
        format: "number",
        higherIsBetter: true,
        hint: "Leads passed to Sales this week.",
      },
      {
        id: "roas",
        label: "Blended ROAS",
        value: 2.8,
        format: "score",
        unit: "×",
        higherIsBetter: true,
        hint: "Revenue returned per £1 of paid media.",
      },
    ],
    tools: {
      sheets: [
        {
          id: "sheet-budget",
          name: "Campaign budget",
          columns: [
            { key: "channel", label: "Channel" },
            { key: "spend", label: "Spend (£)" },
            { key: "signups", label: "Signups" },
            { key: "cac", label: "CAC (£)" },
            { key: "status", label: "Status" },
          ],
          rows: [
            { channel: "Meta prospecting", spend: 6400, signups: 210, cac: 30.48, status: "Scaling" },
            { channel: "Google brand", spend: 1900, signups: 160, cac: 11.88, status: "On plan" },
            { channel: "TikTok creative test", spend: 2400, signups: 78, cac: 30.77, status: "Under review" },
            { channel: "Programmatic display", spend: 1800, signups: 21, cac: 85.71, status: "Paused" },
          ],
          editableCells: ["B4"],
        },
      ],
      files: [],
      crm: [
        {
          id: "crm-leads",
          name: "Campaign leads",
          fields: [
            { key: "company", label: "Company" },
            { key: "contact", label: "Contact" },
            { key: "source", label: "Source" },
            { key: "stage", label: "Stage" },
            { key: "value", label: "Annual value" },
          ],
          records: [
            { id: "L-2038", company: "Lumen Dental", contact: "Dr Amira Patel", source: "Webinar", stage: "Qualified", value: 1800 },
            { id: "L-2041", company: "Harbour & Co", contact: "Elena Marsh", source: "Referral", stage: "New", value: 5400 },
            { id: "L-2044", company: "Bracken Foods", contact: "Jo Kemp", source: "Webinar", stage: "New", value: 2400 },
            { id: "L-2050", company: "Studio North", contact: "Evan Lloyd", source: "Paid social", stage: "Contacted", value: 1200 },
          ],
          editableFields: ["stage"],
        },
      ],
    },
    clues: [
      { id: "clue-1", label: "Old email: Harbour & Co confirmed budget", where: "Inbox · Harbour & Co — annual plan" },
      { id: "clue-2", label: "TikTok fatigue: frequency 6.2, CTR down 38%", where: "Inbox · Creative fatigue — TikTok test" },
      { id: "clue-3", label: "Finance: display under £1,000 needs no PO", where: "Inbox · Month-end: display spend" },
    ],
    threads: [
      { id: "email-handover", channel: "email", title: "Friday handover — growth numbers", subtitle: "Handover" },
      { id: "email-harbour", channel: "email", title: "Harbour & Co — annual plan", subtitle: "Old thread" },
      { id: "email-creative", channel: "email", title: "Creative fatigue — TikTok test", subtitle: "Paid social" },
      { id: "email-sales", channel: "email", title: "Harbour & Co — proposal deadline", subtitle: "Sales" },
      { id: "email-finance", channel: "email", title: "Month-end: display spend", subtitle: "Finance" },
    ],
    messages: [
      {
        id: "msg-history-1",
        threadId: "email-handover",
        channel: "email",
        from: "manager",
        at: -1440,
        text: "Monday handover: weekly revenue came in at £48,500 against a £52,000 plan. Meta prospecting is our best CAC at £30.48, TikTok creative is fading and Programmatic display is paused but still carrying committed spend. The Campaign budget sheet and Campaign leads CRM are on your desktop.",
      },
      {
        id: "msg-history-2",
        threadId: "email-harbour",
        channel: "email",
        from: "colleague",
        at: -2880,
        text: "Harbour & Co confirmed on Friday that they have budget for the annual plan and want a 12-month term. I have not touched their record yet — please mark them Qualified so Sales can pick it up.",
        clueId: "clue-1",
      },
      {
        id: "msg-15",
        threadId: "chat-manager",
        channel: "chat",
        from: "manager",
        at: 15,
        text: "Morning numbers: Meta prospecting CAC is £30.48 and scaling; TikTok's test is at £30.77 with the Summer Iced creative tiring. We planned £2,400 for TikTok this week. Move budget or let it run?",
        choice: {
          id: "choice-1",
          prompt: "TikTok's creative test is at a £30.77 CAC while Meta prospecting converts at £30.48. What do you do with this week's budget?",
          options: [
            opt(
              "opt-c1-a",
              "Move £400 from TikTok into Meta prospecting and brief new creative for Friday.",
              "strong",
              [fx("cac", -1.5, "More budget on the cheaper channel"), fx("roas", 0.2, "Spend follows conversion")],
              "Good. You followed the CAC and gave the creative team a deadline instead of hoping a tired ad recovers on its own.",
            ),
            opt(
              "opt-c1-b",
              "Leave both running and review again on Wednesday.",
              "sound",
              [],
              "Reasonable. You have not wasted money yet, but TikTok's creative is still tiring and Wednesday is two days of spend away.",
            ),
            opt(
              "opt-c1-c",
              "Double TikTok to £4,800 to give the creative a fair test.",
              "risky",
              [fx("cac", 4, "More spend on a tiring creative")],
              "Risky. You are scaling a creative that is already fading; a bigger budget buys more of the same result.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("cac", 0.8, "Budget drifted on the tiring channel")],
            "No answer meant the planned TikTok spend ran on unchanged.",
          ),
        },
      },
      {
        id: "msg-45",
        threadId: "email-creative",
        channel: "email",
        from: "colleague",
        at: 45,
        text: "I pulled the TikTok data: the Summer Iced ad has a frequency of 6.2 and CTR is down 38% week on week. The audience is seeing it, they are just done with it.",
        clueId: "clue-2",
      },
      {
        id: "msg-90",
        threadId: "chat-colleague",
        channel: "chat",
        from: "colleague",
        at: 90,
        text: "TikTok's numbers are in the inbox. What do you want me to do with the live creative before we spend more?",
        choice: {
          id: "choice-2",
          prompt: "TikTok's Summer Iced creative is tired. What do you do with the live campaign?",
          options: [
            opt(
              "opt-c2-a",
              "Pause Summer Iced and launch three new hooks to the same audience on Friday.",
              "strong",
              [fx("cac", -1, "Fresh creative brings the cost down"), fx("conv", 0.1, "New hooks hold attention")],
              "Right. A frequency of 6.2 and a 38% CTR drop say fatigue, not a bad audience; new creative is the fix.",
              { requiresClue: "clue-2" },
            ),
            opt(
              "opt-c2-b",
              "Refresh the caption and keep the same creative running.",
              "weak",
              [fx("cac", 0.6, "Same ad, same fatigue")],
              "Weak. A new caption does not reset a frequency of 6.2; the audience has already decided about this ad.",
            ),
            opt(
              "opt-c2-c",
              "Raise the frequency cap to 8 and keep the spend.",
              "risky",
              [fx("cac", 1.2, "More impressions on a tired creative"), fx("conv", -0.1, "Same faces, lower response")],
              "Risky. Pushing the same ad at the same people eight times will raise cost and annoy the audience.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("cac", 0.4)],
            "No answer left the tiring creative live through the afternoon.",
          ),
        },
      },
      {
        id: "msg-140",
        threadId: "email-sales",
        channel: "email",
        from: "Sam Okafor (Sales)",
        at: 140,
        text: "Harbour & Co want a decision by 14:00. They have confirmed a 12-month term but are pushing for 20% off; they say the budget is approved at the full price. What can I offer?",
        choice: {
          id: "choice-3",
          prompt: "Harbour & Co have approved budget for a 12-month plan but are asking for 20% off. What do you offer?",
          options: [
            opt(
              "opt-c3-a",
              "Hold the list price and offer a joint case study instead.",
              "strong",
              [fx("revenue", 1200, "Full-rate annual contract signed"), fx("leads", 3, "Case study brings in referrals")],
              "Confident and evidence-based. They confirmed budget at full price; a case study costs you nothing and protects the rate card.",
            ),
            opt(
              "opt-c3-b",
              "Offer 10% for a 12-month term and hold the rest of the price.",
              "sound",
              [fx("revenue", 400, "Annual contract signed at a small discount")],
              "A reasonable compromise. You closed the deal, though you gave away margin that their approved budget did not require.",
            ),
            opt(
              "opt-c3-c",
              "Give the 20% discount and add free onboarding to close it today.",
              "risky",
              [fx("revenue", -800, "Margin given away unnecessarily"), fx("roas", -0.1)],
              "Risky. They approved budget at full price; you discounted before testing their resolve and threw in onboarding too.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("revenue", -600, "Deal stalled at the discount ask")],
            "No answer meant Sales went back with nothing and the deal slipped past the 14:00 deadline.",
          ),
        },
      },
      {
        id: "msg-190",
        threadId: "email-finance",
        channel: "email",
        from: "Bethan Cole (Finance)",
        at: 190,
        text: "Month-end note: display spend above £1,000 needs a purchase order and takes five days. Below £1,000 it sits inside the manager's limit and can be moved today. Programmatic display is sitting at £1,800 for the month.",
        clueId: "clue-3",
      },
      {
        id: "msg-260",
        threadId: "chat-manager",
        channel: "chat",
        from: "manager",
        at: 260,
        text: "Finance's month-end email explains the display limit. Programmatic display is at £1,800 and paused — what do you want me to move today?",
        choice: {
          id: "choice-4",
          prompt: "Programmatic display is paused at £1,800 and Finance's month-end note explains the display limit. What do you move today?",
          options: [
            opt(
              "opt-c4-a",
              "Cut Programmatic display to £1,000 and move the £800 into retargeting.",
              "strong",
              [fx("cac", -2, "Idle display budget reallocated to converting traffic"), fx("roas", 0.3)],
              "Good. £1,000 stays inside the manager's limit, so no purchase order is needed and the saving goes where it actually converts.",
              { requiresClue: "clue-3" },
            ),
            opt(
              "opt-c4-b",
              "Pause display entirely and leave the £1,800 unspent.",
              "weak",
              [fx("roas", -0.2, "Working budget sits idle")],
              "Weak. Stopping spend is tidy, but retargeting was converting and you left the budget doing nothing.",
            ),
            opt(
              "opt-c4-c",
              "Leave it at £1,800; the month ends on Friday.",
              "risky",
              [fx("cac", 1.5, "Overpriced display spend continues")],
              "Risky. Display is your worst CAC and it is paused; leaving £1,800 committed wastes the month-end budget.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("cac", 0.6, "Display budget left unmanaged")],
            "No answer left the display budget untouched at its worst CAC.",
          ),
        },
      },
      {
        id: "msg-360",
        threadId: "chat-manager",
        channel: "chat",
        from: "manager",
        at: 360,
        text: "Before you go: send me the Monday read on CAC, the Harbour decision and what we are doing with display. One short message is fine.",
      },
    ],
    tasks: [
      {
        id: "task-display-budget",
        title: "Cut Programmatic display to £1,000",
        detail:
          "The Campaign budget sheet still shows £1,800 for Programmatic display. Update the spend line to the figure Finance allows without a purchase order.",
        priority: "high",
        arrivedAt: 0,
        dueAt: 320,
        tool: "spreadsheet",
        completion: {
          type: "spreadsheet-cell",
          sheetId: "sheet-budget",
          cell: "B4",
          expected: 1000,
          tolerance: 0,
          hint: "Finance's month-end note gives the limit: £1,000.",
        },
        reward: [fx("cac", -1.5, "Overspend pulled back from a poor channel")],
        onMiss: [fx("cac", 1, "Display commitment stays at the old level")],
        doneLine: "Programmatic display now reads £1,000 and stays inside the no-PO limit.",
        missedLine: "The sheet still commits £1,800 to Programmatic display.",
      },
      {
        id: "task-qualify-harbour",
        title: "Qualify Harbour & Co",
        detail:
          "Harbour & Co confirmed budget for the annual plan on Friday. Move their lead record to Qualified so Sales can pick it up.",
        priority: "high",
        arrivedAt: 10,
        dueAt: 180,
        tool: "crm",
        completion: {
          type: "crm-field",
          collectionId: "crm-leads",
          recordId: "L-2041",
          field: "stage",
          expected: "Qualified",
          hint: "Harbour & Co is record L-2041; the old email confirms budget.",
        },
        reward: [fx("revenue", 1200, "Harbour & Co enters the forecast")],
        onMiss: [fx("leads", -3, "A warm lead sits unworked")],
        doneLine: "Harbour & Co now reads Qualified and Sales have been notified.",
        missedLine: "Harbour & Co is still marked New.",
      },
      {
        id: "task-growth-read",
        title: "Post the Monday growth read",
        detail:
          "Post one short update to the growth channel before 15:00: CAC by channel, the Harbour decision and the display plan.",
        priority: "medium",
        arrivedAt: 90,
        dueAt: 330,
        tool: "none",
        completion: { type: "manual" },
        reward: [fx("conv", 0.1, "Faster decisions across the team")],
        onMiss: [fx("conv", -0.1, "Team works without the Monday read")],
        doneLine: "Growth read posted; the channel has the same numbers.",
        missedLine: "No read went out, so people are working from different numbers.",
      },
    ],
  },
  {
    industry: "B2B software",
    tagline: "a cyber-security business where every lead from Friday's webinar is being counted twice",
    metrics: [
      {
        id: "pipeline",
        label: "Qualified pipeline",
        value: 186000,
        format: "currency",
        unit: "£",
        higherIsBetter: true,
        hint: "Open opportunities created in the last 30 days; plan is £210,000.",
      },
      {
        id: "mql",
        label: "Marketing qualified leads",
        value: 64,
        format: "number",
        higherIsBetter: true,
        hint: "Leads counted as marketing-qualified this week, including webinar sign-ups.",
      },
      {
        id: "cpl",
        label: "Cost per lead",
        value: 46,
        format: "currency",
        unit: "£",
        higherIsBetter: false,
        hint: "Blended spend per lead; target is £40.",
      },
      {
        id: "demo",
        label: "Demo bookings",
        value: 18,
        format: "number",
        higherIsBetter: true,
        hint: "Technical demos booked for next week; target is 20.",
      },
      {
        id: "winrate",
        label: "Lead-to-demo rate",
        value: 28,
        format: "percent",
        higherIsBetter: true,
        hint: "Leads that book a demo.",
      },
    ],
    tools: {
      sheets: [
        {
          id: "sheet-webinar",
          name: "Webinar follow-up",
          columns: [
            { key: "segment", label: "Segment" },
            { key: "leads", label: "Leads" },
            { key: "booked", label: "Demos booked" },
            { key: "rate", label: "Rate" },
            { key: "owner", label: "Owner" },
          ],
          rows: [
            { segment: "Enterprise security", leads: 24, booked: 7, rate: "29.2%", owner: "You" },
            { segment: "Mid-market ops", leads: 31, booked: 5, rate: "16.1%", owner: "You" },
            { segment: "Public sector", leads: 9, booked: 2, rate: "22.2%", owner: "You" },
          ],
          editableCells: ["C2"],
        },
      ],
      files: [],
      crm: [
        {
          id: "crm-pipeline",
          name: "Lead list",
          fields: [
            { key: "company", label: "Company" },
            { key: "contact", label: "Contact" },
            { key: "source", label: "Source" },
            { key: "stage", label: "Stage" },
            { key: "employees", label: "Employees" },
          ],
          records: [
            { id: "LD-118", company: "Bracken Health", contact: "Dr Priya Nair", source: "Webinar", stage: "New", employees: 240 },
            { id: "LD-121", company: "Copperline Studio", contact: "Maya Ford", source: "LinkedIn", stage: "Contacted", employees: 18 },
            { id: "LD-126", company: "Teasdale Group", contact: "Kim Moss", source: "Referral", stage: "New", employees: 410 },
            { id: "LD-130", company: "Harrow & Finch", contact: "Leo Grant", source: "Webinar", stage: "Qualified", employees: 95 },
          ],
          editableFields: ["stage"],
        },
      ],
    },
    clues: [
      { id: "clue-1", label: "Old email: Bracken Health is qualified", where: "Inbox · Bracken Health — follow-up" },
      { id: "clue-2", label: "Only 38 MQLs came from the invite list", where: "Inbox · Attribution check — webinar" },
      { id: "clue-3", label: "Four extra mid-market demos this weekend", where: "Inbox · Mid-market ops — weekend bookings" },
    ],
    threads: [
      { id: "email-handover", channel: "email", title: "Friday handover — webinar results", subtitle: "Handover" },
      { id: "email-bracken", channel: "email", title: "Bracken Health — follow-up", subtitle: "Old thread" },
      { id: "email-attribution", channel: "email", title: "Attribution check — webinar", subtitle: "Marketing ops" },
      { id: "email-webinar", channel: "email", title: "Mid-market ops — second session?", subtitle: "Sales" },
      { id: "email-midmarket", channel: "email", title: "Mid-market ops — weekend bookings", subtitle: "Sales ops" },
    ],
    messages: [
      {
        id: "msg-history-1",
        threadId: "email-handover",
        channel: "email",
        from: "manager",
        at: -1440,
        text: "Monday handover: Friday's webinar produced 214 registrants and 64 MQLs. Demo bookings are 18 against a target of 20. The Webinar follow-up sheet and Lead list CRM are on your desktop, and Sales want the lead list before their 09:30 call.",
      },
      {
        id: "msg-history-2",
        threadId: "email-bracken",
        channel: "email",
        from: "colleague",
        at: -2880,
        text: "Bracken Health's CISO confirmed on Friday that they have budget and want a technical demo. I have not updated their record — please mark them Qualified.",
        clueId: "clue-1",
      },
      {
        id: "msg-15",
        threadId: "chat-manager",
        channel: "chat",
        from: "manager",
        at: 15,
        text: "The webinar list is ready. Do we send the follow-up sequence now or wait for Sales to triage the 64 MQLs?",
        choice: {
          id: "choice-1",
          prompt: "Friday's webinar produced 214 registrants and 64 MQLs. Do you send the follow-up sequence now or wait for Sales to triage?",
          options: [
            opt(
              "opt-c1-a",
              "Send it now, segmented by attendance and pipeline stage.",
              "strong",
              [fx("demo", 2, "Relevant follow-ups book demos"), fx("mql", 2, "Engaged attendees reply")],
              "Good. A segmented follow-up treats a hot enterprise lead differently from a no-show, and it goes out while the webinar is still fresh.",
            ),
            opt(
              "opt-c1-b",
              "Send one generic follow-up to all 214 registrants.",
              "sound",
              [fx("demo", 1, "Some generic replies convert")],
              "Fine as a baseline, but a generic note treats an enterprise lead the same as someone who registered and never turned up.",
            ),
            opt(
              "opt-c1-c",
              "Send the demo calendar link to all 214 contacts twice today.",
              "risky",
              [fx("mql", -2, "Contacts mark the follow-up as spam")],
              "Risky. Two blasts to the whole list will annoy the people you most want to hear from.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("mql", -1, "Warm webinar registrants go cold")],
            "No answer meant the follow-up did not go out and the webinar leads waited a day.",
          ),
        },
      },
      {
        id: "msg-45",
        threadId: "email-attribution",
        channel: "email",
        from: "colleague",
        at: 45,
        text: "I checked the webinar traffic. The recording page has 214 views but only 38 came from the invite list; the rest came from LinkedIn and were never tagged. The 64 MQL count includes both.",
        clueId: "clue-2",
      },
      {
        id: "msg-90",
        threadId: "chat-colleague",
        channel: "chat",
        from: "colleague",
        at: 90,
        text: "Sales are quoting 64 MQLs in the pipeline call, but the attribution looks off. What do we tell them?",
        choice: {
          id: "choice-2",
          prompt: "Sales are quoting 64 MQLs in the pipeline call, but the attribution looks off. What do you tell them?",
          options: [
            opt(
              "opt-c2-a",
              "Re-state webinar MQLs at 38 and tag the LinkedIn traffic separately from now on.",
              "strong",
              [fx("mql", -26, "Honest webinar MQL count"), fx("winrate", 2, "Sales works the right leads")],
              "Right. The number is smaller but honest: 38 came from the invite list, and the LinkedIn traffic can be nurtured under its own tag.",
              { requiresClue: "clue-2" },
            ),
            opt(
              "opt-c2-b",
              "Leave the 64 on the dashboard; it is only an attribution detail.",
              "weak",
              [fx("winrate", -2, "Sales chases untagged leads")],
              "Weak. Sales will spend the week on 26 leads that were never on the invite list and the number stays wrong.",
            ),
            opt(
              "opt-c2-c",
              "Delete the LinkedIn leads from the CRM to tidy the report.",
              "risky",
              [fx("mql", -26, "Leads removed rather than tagged"), fx("pipeline", -6000, "Real interest discarded")],
              "Risky. The LinkedIn traffic is real interest; deleting it hides the attribution problem and loses pipeline.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("winrate", -1, "The inflated count is used again")],
            "No answer meant Sales kept quoting 64 MQLs into the pipeline call.",
          ),
        },
      },
      {
        id: "msg-140",
        threadId: "email-webinar",
        channel: "email",
        from: "Sam Okafor (Sales)",
        at: 140,
        text: "Mid-market ops had the lowest show rate — five of 31 booked. Should we run another session for them, or drop the segment?",
        choice: {
          id: "choice-3",
          prompt: "Mid-market ops was the weakest segment: 31 leads, five demo bookings. What do you do for them?",
          options: [
            opt(
              "opt-c3-a",
              "Run a 30-minute mid-market-only session on Thursday with two customer stories.",
              "strong",
              [fx("demo", 3, "Focused session fills the mid-market gap"), fx("mql", 4, "Relevant registrations from the segment")],
              "Good. Mid-market had the interest but not the relevance; a short session built for that segment is cheaper than writing it off.",
            ),
            opt(
              "opt-c3-b",
              "Send them the recording and wait for requests.",
              "sound",
              [fx("demo", 1, "A few recording viewers book")],
              "Acceptable, though passive follow-up rarely lifts a segment that just showed a 16% booking rate.",
            ),
            opt(
              "opt-c3-c",
              "Drop mid-market from next quarter's webinars.",
              "weak",
              [fx("pipeline", -5000, "A whole segment written off")],
              "Weak. You are abandoning a segment that produced 31 leads over one weak show rate.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("demo", -1)],
            "No answer meant mid-market got no follow-up plan at all.",
          ),
        },
      },
      {
        id: "msg-190",
        threadId: "email-midmarket",
        channel: "email",
        from: "colleague",
        at: 190,
        text: "Four more mid-market ops customers booked demos over the weekend after Friday's reminder email. That takes them from five to nine, but nobody has updated the sheet.",
        clueId: "clue-3",
      },
      {
        id: "msg-260",
        threadId: "chat-manager",
        channel: "chat",
        from: "manager",
        at: 260,
        text: "The quarter review deck at 16:00 still shows five mid-market demo bookings. The weekend changed that. What goes in the deck?",
        choice: {
          id: "choice-4",
          prompt: "The quarter review deck still shows five mid-market demo bookings, but the weekend changed that. What goes in the deck?",
          options: [
            opt(
              "opt-c4-a",
              "Change the sheet to nine and show the corrected source rows in the deck.",
              "strong",
              [fx("demo", 4, "Mid-market demos counted accurately"), fx("winrate", 1, "The segment converts better than reported")],
              "Right. Nine is the real number and updating the sheet fixes the source of truth, not just the slide.",
              { requiresClue: "clue-3" },
            ),
            opt(
              "opt-c4-b",
              "Leave the sheet at five and mention the extra four verbally.",
              "weak",
              [fx("winrate", -1, "The deck and the sheet disagree")],
              "Weak. A verbal footnote leaves the system of record wrong and the next report inherits the error.",
            ),
            opt(
              "opt-c4-c",
              "Round the segment up to 12 to show momentum.",
              "risky",
              [fx("winrate", -3, "A number nobody can source")],
              "Risky. Inventing bookings destroys trust in the whole deck when someone asks for the rows.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("winrate", -1)],
            "No answer meant the deck went out with the stale mid-market figure.",
          ),
        },
      },
      {
        id: "msg-360",
        threadId: "chat-manager",
        channel: "chat",
        from: "manager",
        at: 360,
        text: "Send me your end-of-day note: the MQL restatement, demo bookings and one thing to fix in the follow-up process.",
      },
    ],
    tasks: [
      {
        id: "task-midmarket-bookings",
        title: "Update mid-market demo bookings",
        detail:
          "The Webinar follow-up sheet still shows five bookings for mid-market ops. Update it from the weekend note.",
        priority: "high",
        arrivedAt: 0,
        dueAt: 320,
        tool: "spreadsheet",
        completion: {
          type: "spreadsheet-cell",
          sheetId: "sheet-webinar",
          cell: "C2",
          expected: 9,
          tolerance: 0,
          hint: "Four more booked over the weekend; that makes nine.",
        },
        reward: [fx("demo", 2, "Bookings counted in the sheet"), fx("winrate", 1)],
        onMiss: [fx("demo", -2, "Mid-market bookings stay understated")],
        doneLine: "Mid-market ops now reads nine demos booked.",
        missedLine: "The sheet still shows five mid-market bookings.",
      },
      {
        id: "task-qualify-bracken",
        title: "Mark Bracken Health qualified",
        detail:
          "The CISO confirmed budget on Friday and wants a technical demo. Update their lead record before the 10:00 pipeline call.",
        priority: "high",
        arrivedAt: 10,
        dueAt: 150,
        tool: "crm",
        completion: {
          type: "crm-field",
          collectionId: "crm-pipeline",
          recordId: "LD-118",
          field: "stage",
          expected: "Qualified",
          hint: "Bracken Health is record LD-118; the old thread confirms budget.",
        },
        reward: [fx("pipeline", 6000, "Bracken Health enters the forecast")],
        onMiss: [fx("pipeline", -3000, "A warm account waits another day")],
        doneLine: "Bracken Health now reads Qualified.",
        missedLine: "Bracken Health is still marked New.",
      },
      {
        id: "task-sdr-briefing",
        title: "Brief the SDR team on the follow-up sequence",
        detail:
          "Send the SDR team a short note before 10:30: who gets the technical demo link, who gets the recording, and who owns Bracken Health.",
        priority: "medium",
        arrivedAt: 20,
        dueAt: 90,
        tool: "none",
        completion: { type: "manual" },
        reward: [fx("mql", 2, "The team works one sequence")],
        onMiss: [fx("mql", -2, "SDRs improvise their own follow-ups")],
        doneLine: "SDR team briefed with clear ownership.",
        missedLine: "No briefing went out and the follow-ups are inconsistent.",
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Beat: support                                                       */
/* ------------------------------------------------------------------ */

const SUPPORT_BEATS: FamilyBeat[] = [
  {
    industry: "Consumer retail",
    tagline: "a direct-to-consumer brand with a weekend backlog and a courier who has just admitted fault",
    metrics: [
      {
        id: "csat",
        label: "Customer satisfaction",
        value: 86,
        format: "percent",
        higherIsBetter: true,
        hint: "Share of surveyed customers satisfied with their last contact.",
      },
      {
        id: "tickets",
        label: "Open tickets",
        value: 142,
        format: "number",
        higherIsBetter: false,
        hint: "Tickets still open across chat and email.",
      },
      {
        id: "response",
        label: "First-response time",
        value: 2.6,
        format: "score",
        unit: "h",
        higherIsBetter: false,
        hint: "Median hours to first reply; target is 2.0h.",
      },
      {
        id: "refunds",
        label: "Refund spend (week)",
        value: 4180,
        format: "currency",
        unit: "£",
        higherIsBetter: false,
        hint: "Refunds issued in the last seven days.",
      },
      {
        id: "renewals",
        label: "Renewal rate",
        value: 78,
        format: "percent",
        higherIsBetter: true,
        hint: "Accounts renewed in the last quarter.",
      },
    ],
    tools: {
      sheets: [
        {
          id: "sheet-refunds",
          name: "Refund log",
          columns: [
            { key: "order", label: "Order" },
            { key: "customer", label: "Customer" },
            { key: "amount", label: "Amount (£)" },
            { key: "reason", label: "Reason" },
            { key: "status", label: "Status" },
          ],
          rows: [
            { order: "SO-4821", customer: "Michael Osei", amount: 84, reason: "Damaged in transit", status: "Pending" },
            { order: "SO-4830", customer: "Priya Nair", amount: 39, reason: "Wrong size", status: "Pending" },
            { order: "SO-4837", customer: "Tom Hale", amount: 120, reason: "Late delivery", status: "Pending" },
            { order: "SO-4842", customer: "Aisha Bello", amount: 0, reason: "Duplicate charge", status: "Pending" },
          ],
          editableCells: ["C4"],
        },
      ],
      files: [],
      crm: [
        {
          id: "crm-accounts",
          name: "Customer accounts",
          fields: [
            { key: "company", label: "Company" },
            { key: "contact", label: "Contact" },
            { key: "plan", label: "Plan" },
            { key: "mrr", label: "MRR (£)" },
            { key: "status", label: "Status" },
            { key: "risk", label: "Renewal risk" },
          ],
          records: [
            { id: "AC-104", company: "Harbour Freight", contact: "Dee Walsh", plan: "Growth", mrr: 480, status: "Active", risk: "Medium" },
            { id: "AC-112", company: "Lumen Dental", contact: "Dr Amira Patel", plan: "Starter", mrr: 120, status: "Active", risk: "Low" },
            { id: "AC-118", company: "Bracken Foods", contact: "Jo Kemp", plan: "Scale", mrr: 1250, status: "At risk", risk: "Medium" },
            { id: "AC-121", company: "Studio North", contact: "Evan Lloyd", plan: "Growth", mrr: 640, status: "Active", risk: "Low" },
          ],
          editableFields: ["status", "risk"],
        },
      ],
    },
    clues: [
      { id: "clue-1", label: "Old email: Bracken Foods' champion left", where: "Inbox · Bracken Foods — champion left" },
      { id: "clue-2", label: "Courier admits route fault; refund all three", where: "Inbox · Courier claim — damaged route" },
      { id: "clue-3", label: "Duplicate charge: one £55 refund owed on SO-4842", where: "Inbox · Duplicate charge — SO-4842" },
    ],
    threads: [
      { id: "email-handover", channel: "email", title: "Friday handover — support queue", subtitle: "Handover" },
      { id: "email-bracken", channel: "email", title: "Bracken Foods — champion left", subtitle: "Old thread" },
      { id: "email-courier", channel: "email", title: "Courier claim — damaged route", subtitle: "Courier claims" },
      { id: "email-escalation", channel: "email", title: "Ticket #4821 — second chase", subtitle: "Harbour Freight" },
      { id: "email-billing", channel: "email", title: "Duplicate charge — SO-4842", subtitle: "Billing" },
    ],
    messages: [
      {
        id: "msg-history-1",
        threadId: "email-handover",
        channel: "email",
        from: "manager",
        at: -1440,
        text: "Monday handover: 142 open tickets after the weekend, two agents off sick and three damaged-in-transit refunds waiting. Bracken Foods missed their Friday check-in. The Refund log sheet and Customer accounts CRM are on your desktop.",
      },
      {
        id: "msg-history-2",
        threadId: "email-bracken",
        channel: "email",
        from: "colleague",
        at: -2880,
        text: "Bracken Foods' champion, Jo Kemp, left on Friday and nobody else there has taken the renewal. I did not want to change their record without a second pair of eyes, but they should be High risk.",
        clueId: "clue-1",
      },
      {
        id: "msg-15",
        threadId: "chat-manager",
        channel: "chat",
        from: "manager",
        at: 15,
        text: "Morning. We are at 142 open tickets with two agents off. Where do you want the team's time in the first hour?",
        choice: {
          id: "choice-1",
          prompt: "The queue is at 142 open tickets with two agents off. Where does the team spend the first hour?",
          options: [
            opt(
              "opt-c1-a",
              "Clear the 18 breach-risk tickets first, then the refund queue.",
              "strong",
              [fx("response", -0.4, "Breach-risk tickets answered first"), fx("csat", 1, "Angriest customers heard early")],
              "Good. Breach-risk tickets are the ones that turn into complaints; clearing them first stops the queue getting worse.",
            ),
            opt(
              "opt-c1-b",
              "Work the newest tickets to protect first-response time.",
              "sound",
              [fx("response", -0.1, "Median reply time edges down")],
              "Reasonable. Newest-first keeps the median reply time down, though the oldest customers wait another day.",
            ),
            opt(
              "opt-c1-c",
              "Pause the inbox and finish the weekly report.",
              "risky",
              [fx("response", 0.5, "Inbox left unattended"), fx("csat", -2, "Customers wait for any reply")],
              "Risky. The report can wait; a queue with two agents down cannot.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("csat", -1, "Queue drifted without a plan")],
            "No answer meant the team picked tickets ad hoc and the oldest waited.",
          ),
        },
      },
      {
        id: "msg-45",
        threadId: "email-courier",
        channel: "email",
        from: "Neil Fraser (Courier claims)",
        at: 45,
        text: "We have traced all three damaged parcels to the same route and the courier has admitted the delay. Please refund the customers in full; we will settle the claim as one batch.",
        clueId: "clue-2",
      },
      {
        id: "msg-90",
        threadId: "chat-colleague",
        channel: "chat",
        from: "colleague",
        at: 90,
        text: "Three damaged-in-transit refunds are open. The courier claim is still pending — what do I tell the customers?",
        choice: {
          id: "choice-2",
          prompt: "Three damaged-in-transit refunds are open and the courier claim is pending. What do you do?",
          options: [
            opt(
              "opt-c2-a",
              "Refund all three now and file one batch claim with the courier.",
              "strong",
              [fx("refunds", 243, "Three full refunds issued"), fx("csat", 4, "Customers made whole without chasing")],
              "Right. The courier has admitted the route fault, so the customers should not wait for the claim; one batch claim recovers the cost.",
              { requiresClue: "clue-2" },
            ),
            opt(
              "opt-c2-b",
              "Offer store credit only until the courier settles.",
              "weak",
              [fx("csat", -2, "Customers pushed onto credit they did not ask for")],
              "Weak. They paid for goods that arrived damaged; store credit shifts the courier's problem onto them.",
            ),
            opt(
              "opt-c2-c",
              "Hold the refunds until the courier pays us.",
              "risky",
              [fx("csat", -4, "Damaged orders left uncompensated"), fx("renewals", -1, "Repeat customers look elsewhere")],
              "Risky. Making customers wait for your courier claim is how a delivery problem becomes a lost customer.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("csat", -2, "Customers still waiting on damaged orders")],
            "No answer left three damaged orders unresolved for another day.",
          ),
        },
      },
      {
        id: "msg-140",
        threadId: "email-escalation",
        channel: "email",
        from: "Dee Walsh (Harbour Freight)",
        at: 140,
        text: "This is my second chase on ticket #4821. Your team says the fix is two days away and I have had no date. I need an answer today.",
        choice: {
          id: "choice-3",
          prompt: "Dee Walsh at Harbour Freight has chased ticket #4821 twice; the fix is two days away. How do you respond?",
          options: [
            opt(
              "opt-c3-a",
              "Call Dee today with a dated fix plan and a service credit on the account.",
              "strong",
              [fx("csat", 2, "A second chase answered with a call"), fx("renewals", 2, "Account feels looked after")],
              "Good. A second chase deserves a conversation, a date she can hold you to and a gesture that recognises the hassle.",
            ),
            opt(
              "opt-c3-b",
              "Reply by email with the same two-day timeline.",
              "sound",
              [],
              "Acceptable. Dee gets an answer, but a second chase deserved a call and a firm date rather than the same line again.",
            ),
            opt(
              "opt-c3-c",
              "Close the ticket to protect response time and reopen it if they chase again.",
              "risky",
              [fx("csat", -3, "Customer feels brushed off"), fx("renewals", -2, "Account starts shopping around")],
              "Risky. Closing a live complaint to game a metric is exactly what turns a frustrated customer into a lost account.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("csat", -1)],
            "No answer left Dee Walsh's second chase unanswered.",
          ),
        },
      },
      {
        id: "msg-190",
        threadId: "email-billing",
        channel: "email",
        from: "Marta Nowak (Billing)",
        at: 190,
        text: "Order SO-4842 was charged twice at £55 because the retry fired after the checkout timed out. The customer is owed one refund of £55 — please do not refund both.",
        clueId: "clue-3",
      },
      {
        id: "msg-260",
        threadId: "chat-colleague",
        channel: "chat",
        from: "colleague",
        at: 260,
        text: "The duplicate-charge customer has emailed again. Billing's note is in the shared inbox — what do you want me to do?",
        choice: {
          id: "choice-4",
          prompt: "The duplicate-charge customer has emailed again and Billing's note is in the shared inbox. What do you do?",
          options: [
            opt(
              "opt-c4-a",
              "Refund the single £55 and send the confirmation today.",
              "strong",
              [fx("refunds", 55, "One correct refund issued"), fx("csat", 2, "Customer has a clear answer")],
              "Right. SO-4842 was charged twice; one £55 refund makes it whole without overpaying and closes the loop today.",
              { requiresClue: "clue-3" },
            ),
            opt(
              "opt-c4-b",
              "Refund £110 to be safe and close it.",
              "weak",
              [fx("refunds", 110, "Both charges refunded")],
              "Weak. Only one charge was a duplicate; refunding both gives away £55 and hides the real error.",
            ),
            opt(
              "opt-c4-c",
              "Tell the customer to raise a chargeback with their bank.",
              "risky",
              [fx("csat", -2, "Customer sent to their bank"), fx("refunds", 55, "Chargeback instead of a refund")],
              "Risky. You know billing double-charged them; punting a clear refund to a chargeback adds fees and weeks.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("csat", -1, "Duplicate charge still unresolved")],
            "No answer left the duplicate charge unresolved and the customer chasing again.",
          ),
        },
      },
      {
        id: "msg-360",
        threadId: "chat-manager",
        channel: "chat",
        from: "manager",
        at: 360,
        text: "Before you log off: the renewal forecast goes to the board tomorrow. Send me the Bracken Foods position and anything else that should be flagged.",
      },
    ],
    tasks: [
      {
        id: "task-duplicate-refund",
        title: "Record the duplicate-order refund",
        detail:
          "The Refund log still shows £0 against the duplicate order SO-4842. Enter the correct refund amount from Billing's note.",
        priority: "high",
        arrivedAt: 0,
        dueAt: 300,
        tool: "spreadsheet",
        completion: {
          type: "spreadsheet-cell",
          sheetId: "sheet-refunds",
          cell: "C4",
          expected: 55,
          tolerance: 0,
          hint: "Billing's note says SO-4842 was charged twice at £55, so one refund of £55 is owed.",
        },
        reward: [fx("csat", 1, "Refund log matches the decision")],
        onMiss: [fx("csat", -2, "Duplicate order still sits unresolved")],
        doneLine: "SO-4842 now shows a £55 refund.",
        missedLine: "The Refund log still shows £0 for the duplicate charge.",
      },
      {
        id: "task-bracken-risk",
        title: "Raise Bracken Foods' renewal risk",
        detail:
          "Bracken Foods lost their champion on Friday and missed the check-in. Update their risk before the board forecast.",
        priority: "high",
        arrivedAt: 10,
        dueAt: 180,
        tool: "crm",
        completion: {
          type: "crm-field",
          collectionId: "crm-accounts",
          recordId: "AC-118",
          field: "risk",
          expected: "High",
          hint: "Bracken Foods is account AC-118; the old email explains why the risk changed.",
        },
        reward: [fx("renewals", 1, "Early flag gives the team time to save the account")],
        onMiss: [fx("renewals", -3, "An at-risk account goes unworked")],
        doneLine: "Bracken Foods is now flagged High risk.",
        missedLine: "Bracken Foods is still marked Medium risk.",
      },
      {
        id: "task-call-harbour",
        title: "Call Harbour Freight back today",
        detail:
          "Ring Dee Walsh at Harbour Freight before 11:30 with a dated fix plan for ticket #4821 and confirm the service credit.",
        priority: "high",
        arrivedAt: 60,
        dueAt: 165,
        tool: "none",
        completion: { type: "manual" },
        reward: [fx("csat", 2, "Second chase closed with a call")],
        onMiss: [fx("csat", -3, "Second chase ignored")],
        doneLine: "Dee Walsh called back with a date and a credit.",
        missedLine: "Harbour Freight is still waiting for a call.",
      },
    ],
  },
  {
    industry: "B2B software",
    tagline: "a growing software business where every renewal sits with someone whose calendar you cannot see",
    metrics: [
      {
        id: "csat",
        label: "Customer satisfaction",
        value: 81,
        format: "percent",
        higherIsBetter: true,
        hint: "Share of surveyed customers satisfied with their last contact.",
      },
      {
        id: "tickets",
        label: "Open tickets",
        value: 96,
        format: "number",
        higherIsBetter: false,
        hint: "Tickets still open across all queues.",
      },
      {
        id: "response",
        label: "First-response time",
        value: 3.1,
        format: "score",
        unit: "h",
        higherIsBetter: false,
        hint: "Median hours to first reply; target is 2.0h.",
      },
      {
        id: "churn",
        label: "Accounts at risk",
        value: 7,
        format: "number",
        higherIsBetter: false,
        hint: "Renewal accounts flagged Medium or High risk.",
      },
      {
        id: "nps",
        label: "Net promoter score",
        value: 31,
        format: "score",
        unit: "pts",
        higherIsBetter: true,
        hint: "Rolling score from the monthly customer survey.",
      },
    ],
    tools: {
      sheets: [
        {
          id: "sheet-sla",
          name: "SLA dashboard",
          columns: [
            { key: "queue", label: "Queue" },
            { key: "open", label: "Open" },
            { key: "oldest", label: "Oldest (h)" },
            { key: "breaches", label: "SLA breaches" },
            { key: "owner", label: "Owner" },
          ],
          rows: [
            { queue: "Billing", open: 22, oldest: 9.5, breaches: 2, owner: "You" },
            { queue: "Onboarding", open: 34, oldest: 6, breaches: 4, owner: "You" },
            { queue: "Bug triage", open: 18, oldest: 14, breaches: 5, owner: "You" },
            { queue: "Cancellations", open: 9, oldest: 3, breaches: 0, owner: "You" },
            { queue: "Returns", open: 13, oldest: 4, breaches: 1, owner: "You" },
          ],
          editableCells: ["D1"],
        },
      ],
      files: [],
      crm: [
        {
          id: "crm-renewals",
          name: "Renewal watchlist",
          fields: [
            { key: "company", label: "Company" },
            { key: "contact", label: "Contact" },
            { key: "plan", label: "Plan" },
            { key: "risk", label: "Risk" },
            { key: "nextStep", label: "Next step" },
          ],
          records: [
            { id: "R-71", company: "Copperline Studio", contact: "Maya Ford", plan: "Pro", risk: "Medium", nextStep: "Check in" },
            { id: "R-74", company: "Harrow & Finch", contact: "Leo Grant", plan: "Team", risk: "High", nextStep: "Save call booked" },
            { id: "R-78", company: "Brightwell Labs", contact: "Ana Ruiz", plan: "Pro", risk: "Low", nextStep: "Nothing due" },
            { id: "R-81", company: "Teasdale Group", contact: "Kim Moss", plan: "Enterprise", risk: "Medium", nextStep: "Paused" },
          ],
          editableFields: ["risk", "nextStep"],
        },
      ],
    },
    clues: [
      { id: "clue-1", label: "Old email: Teasdale paused onboarding", where: "Inbox · Teasdale Group — onboarding pause" },
      { id: "clue-2", label: "Five of 18 bug-triage tickets are one SSO timeout", where: "Inbox · SSO timeout — fix at 14:00" },
      { id: "clue-3", label: "Five billing tickets have breached SLA, not two", where: "Inbox · SLA report — billing queue" },
    ],
    threads: [
      { id: "email-handover", channel: "email", title: "Friday handover — support queues", subtitle: "Handover" },
      { id: "email-teasdale", channel: "email", title: "Teasdale Group — onboarding pause", subtitle: "Old thread" },
      { id: "email-engineering", channel: "email", title: "SSO timeout — fix at 14:00", subtitle: "Engineering" },
      { id: "email-sla", channel: "email", title: "SLA report — billing queue", subtitle: "Reporting" },
    ],
    messages: [
      {
        id: "msg-history-1",
        threadId: "email-handover",
        channel: "email",
        from: "manager",
        at: -1440,
        text: "Monday handover: 96 open tickets and one agent down. Cancellations has nine requests; Bug triage has 18 and Engineering say an SSO fix goes out today. The SLA dashboard sheet and Renewal watchlist CRM are on your desktop.",
      },
      {
        id: "msg-history-2",
        threadId: "email-teasdale",
        channel: "email",
        from: "colleague",
        at: -2880,
        text: "Teasdale Group paused their onboarding on Friday after their IT director left. Nobody has changed the record yet, but they should be High risk until the new starter is in seat.",
        clueId: "clue-1",
      },
      {
        id: "msg-15",
        threadId: "chat-manager",
        channel: "chat",
        from: "manager",
        at: 15,
        text: "Morning. 96 open tickets, one agent down. Where do we spend the first hour?",
        choice: {
          id: "choice-1",
          prompt: "The queue is at 96 open tickets with one agent down. Where do we spend the first hour?",
          options: [
            opt(
              "opt-c1-a",
              "Triage the nine cancellation requests and the billing escalations first.",
              "strong",
              [fx("churn", -1, "Cancellation requests caught early"), fx("tickets", -6, "Escalations closed at the door")],
              "Good. Cancellations and billing escalations are where a ticket becomes lost revenue; they earn the first hour.",
            ),
            opt(
              "opt-c1-b",
              "Work oldest-first across every queue.",
              "sound",
              [fx("tickets", -3, "Oldest tickets start moving")],
              "Fine. Oldest-first stops the backlog ageing, though it leaves the cancellations queue waiting.",
            ),
            opt(
              "opt-c1-c",
              "Auto-close everything older than 48 hours.",
              "risky",
              [fx("csat", -3, "Customers receive closure notices, not answers"), fx("churn", 1, "Angry customers escalate")],
              "Risky. Auto-closing old tickets makes the dashboard look better and the customers angrier.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("csat", -1)],
            "No answer meant nobody owned the first hour and the oldest tickets kept ageing.",
          ),
        },
      },
      {
        id: "msg-45",
        threadId: "email-engineering",
        channel: "email",
        from: "Devon Clarke (Engineering)",
        at: 45,
        text: "The bug-triage tickets are mostly one thing: the SSO timeout. Five of the 18 open tickets are the same issue and the fix ships at 14:00.",
        clueId: "clue-2",
      },
      {
        id: "msg-90",
        threadId: "chat-colleague",
        channel: "chat",
        from: "colleague",
        at: 90,
        text: "Bug triage is at 18 tickets and customers are chasing. Engineering say a fix is coming today. What do we tell people?",
        choice: {
          id: "choice-2",
          prompt: "Bug triage is at 18 tickets and customers are chasing. Engineering say a fix is coming today. What do we tell people?",
          options: [
            opt(
              "opt-c2-a",
              "Group the five SSO tickets and tell those customers the fix lands at 14:00.",
              "strong",
              [fx("response", -0.5, "One clear reply replaces five chases"), fx("csat", 2, "Customers get a real ETA")],
              "Right. Five of the 18 tickets are the same SSO timeout; one accurate update to those customers beats 18 generic holding replies.",
              { requiresClue: "clue-2" },
            ),
            opt(
              "opt-c2-b",
              "Send one holding reply to all 18 tickets.",
              "sound",
              [fx("response", -0.2, "Everyone gets an acknowledgement")],
              "Acceptable. Everyone hears something, but the five SSO customers still do not know a fix is due at 14:00.",
            ),
            opt(
              "opt-c2-c",
              "Close the five SSO tickets as duplicates without telling customers.",
              "risky",
              [fx("csat", -4, "Customers discover a closed ticket with no fix")],
              "Risky. Quietly closing tickets without telling the customer guarantees they reopen louder.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("response", 0.3, "Customers keep chasing")],
            "No answer meant no reply went out and the queue kept growing.",
          ),
        },
      },
      {
        id: "msg-140",
        threadId: "email-teasdale",
        channel: "email",
        from: "manager",
        at: 140,
        text: "Teasdale Group has paused onboarding after losing their IT director. We have a new IT lead's email but no date for their start. What do you want to do with the account?",
        choice: {
          id: "choice-3",
          prompt: "Teasdale Group has paused onboarding after losing their IT director. What do you do?",
          options: [
            opt(
              "opt-c3-a",
              "Book a 15-minute call with their new IT lead and offer a re-onboarding slot this week.",
              "strong",
              [fx("churn", -2, "Teasdale gets a route back in"), fx("csat", 1, "The new lead is greeted properly")],
              "Good. A short call with the incoming lead costs 15 minutes and keeps an enterprise rollout from drifting.",
            ),
            opt(
              "opt-c3-b",
              "Send a status email and check in on Friday.",
              "sound",
              [],
              "Fine, but a paused onboarding rarely restarts itself; a call with the new lead would have been more direct.",
            ),
            opt(
              "opt-c3-c",
              "Mark them as churned and free the onboarding slot.",
              "risky",
              [fx("churn", 1, "A paused account is written off"), fx("nps", -2, "Word gets round that you gave up")],
              "Risky. Paused is not lost; writing them off after one personnel change throws away a live rollout.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("churn", 1)],
            "No answer left Teasdale paused with nobody reaching out.",
          ),
        },
      },
      {
        id: "msg-190",
        threadId: "email-sla",
        channel: "email",
        from: "Tomasz Nowak (Reporting)",
        at: 190,
        text: "The SLA report I pulled shows two billing breaches, but that export missed the weekend. Five of the 22 open billing tickets are past the 24-hour target.",
        clueId: "clue-3",
      },
      {
        id: "msg-260",
        threadId: "chat-colleague",
        channel: "chat",
        from: "colleague",
        at: 260,
        text: "The ops review deck at 16:00 still says two billing breaches. The SLA report in the inbox has a newer number. What do I put in the deck?",
        choice: {
          id: "choice-4",
          prompt: "The ops review deck still shows two billing breaches, but the SLA report has a newer number. What goes in the deck?",
          options: [
            opt(
              "opt-c4-a",
              "Change the deck to five breaches and move the three unreported ones to the front of the queue.",
              "strong",
              [fx("response", -0.4, "Breached tickets get answered first"), fx("nps", 2, "The report matches reality")],
              "Right. Five is the honest number; fixing the deck and moving the three missed tickets to the front stops the error repeating.",
              { requiresClue: "clue-3" },
            ),
            opt(
              "opt-c4-b",
              "Keep the two headline and mention the rest if asked.",
              "weak",
              [fx("nps", -2, "The report understates the backlog")],
              "Weak. Reporting two when the real figure is five hides the problem from the people who can fix it.",
            ),
            opt(
              "opt-c4-c",
              "Leave billing out of the SLA slide until the backlog clears.",
              "risky",
              [fx("nps", -3, "A queue disappears from the report")],
              "Risky. Dropping an inconvenient queue from the slide looks like a cover-up and leaves it unmanaged.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("nps", -1)],
            "No answer meant the deck went out with the stale breach count.",
          ),
        },
      },
      {
        id: "msg-360",
        threadId: "chat-manager",
        channel: "chat",
        from: "manager",
        at: 360,
        text: "Before you go: send me the queue summary for tomorrow's huddle — closures, SLA breaches and anything on the renewal watchlist.",
      },
    ],
    tasks: [
      {
        id: "task-sla-breaches",
        title: "Correct the Billing breach count",
        detail:
          "The SLA dashboard says two Billing breaches. The weekend export shows the real figure — update the Billing row before the 16:00 review.",
        priority: "high",
        arrivedAt: 0,
        dueAt: 300,
        tool: "spreadsheet",
        completion: {
          type: "spreadsheet-cell",
          sheetId: "sheet-sla",
          cell: "D1",
          expected: 5,
          tolerance: 0,
          hint: "The SLA report email says five of the 22 open Billing tickets breached the target.",
        },
        reward: [fx("nps", 1, "Report matches the real backlog")],
        onMiss: [fx("nps", -2, "The review sees an understated backlog")],
        doneLine: "The Billing row now reads five SLA breaches.",
        missedLine: "The Billing row still says two breaches.",
      },
      {
        id: "task-teasdale-risk",
        title: "Flag Teasdale Group as High risk",
        detail:
          "Teasdale paused onboarding after their IT director left. Update their risk before the renewal forecast.",
        priority: "high",
        arrivedAt: 10,
        dueAt: 180,
        tool: "crm",
        completion: {
          type: "crm-field",
          collectionId: "crm-renewals",
          recordId: "R-81",
          field: "risk",
          expected: "High",
          hint: "Teasdale Group is record R-81; the old email explains the pause.",
        },
        reward: [fx("churn", -1, "At-risk account gets a save plan")],
        onMiss: [fx("churn", 2, "Enterprise renewal slips through")],
        doneLine: "Teasdale Group is now flagged High risk.",
        missedLine: "Teasdale Group is still marked Medium risk.",
      },
      {
        id: "task-queue-summary",
        title: "Post the 09:45 queue summary",
        detail:
          "Post a five-line queue summary to the support huddle channel by 09:45: open tickets, oldest ticket, the SSO batch and who is covering what.",
        priority: "medium",
        arrivedAt: 15,
        dueAt: 50,
        tool: "none",
        completion: { type: "manual" },
        reward: [fx("csat", 1, "The team starts the day with one picture")],
        onMiss: [fx("csat", -2, "Everyone starts from different numbers")],
        doneLine: "Queue summary posted before the huddle.",
        missedLine: "No summary went out before the huddle.",
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Beat: general                                                       */
/* ------------------------------------------------------------------ */

const GENERAL_BEATS: FamilyBeat[] = [
  {
    industry: "Professional services",
    tagline: "a small consultancy keeping the lights on for forty people with a supplier list nobody has read since January",
    metrics: [
      {
        id: "spend",
        label: "Monthly office spend",
        value: 12400,
        format: "currency",
        unit: "£",
        higherIsBetter: false,
        hint: "Recurring supplier and office costs against a £12,000 budget.",
      },
      {
        id: "overdue",
        label: "Overdue invoices",
        value: 6,
        format: "number",
        higherIsBetter: false,
        hint: "Supplier invoices past their payment date.",
      },
      {
        id: "sat",
        label: "Team satisfaction",
        value: 74,
        format: "percent",
        higherIsBetter: true,
        hint: "Monthly pulse survey of the people in the office.",
      },
      {
        id: "enquiries",
        label: "New client enquiries",
        value: 28,
        format: "number",
        higherIsBetter: true,
        hint: "Inbound enquiries received this month.",
      },
      {
        id: "util",
        label: "Desk utilisation",
        value: 61,
        format: "percent",
        higherIsBetter: true,
        hint: "Share of desks in use on an average day.",
      },
    ],
    tools: {
      sheets: [
        {
          id: "sheet-suppliers",
          name: "Supplier spend",
          columns: [
            { key: "supplier", label: "Supplier" },
            { key: "category", label: "Category" },
            { key: "monthly", label: "Monthly (£)" },
            { key: "contract_end", label: "Contract ends" },
            { key: "status", label: "Status" },
          ],
          rows: [
            { supplier: "Brightline Cleaning", category: "Cleaning", monthly: 1850, contract_end: "31 Mar", status: "Renewal due" },
            { supplier: "Fern & Co Catering", category: "Catering", monthly: 2400, contract_end: "30 Jun", status: "On plan" },
            { supplier: "Northgate Print", category: "Print", monthly: 640, contract_end: "31 Jan", status: "Expired" },
            { supplier: "Pulse Telecom", category: "Phones", monthly: 910, contract_end: "31 Dec", status: "On plan" },
            { supplier: "Vantage Plants", category: "Plants", monthly: 220, contract_end: "30 Sep", status: "On plan" },
          ],
          editableCells: ["C3"],
        },
      ],
      files: [],
      crm: [
        {
          id: "crm-suppliers",
          name: "Supplier register",
          fields: [
            { key: "company", label: "Company" },
            { key: "contact", label: "Contact" },
            { key: "category", label: "Category" },
            { key: "risk", label: "Risk" },
            { key: "nextStep", label: "Next step" },
          ],
          records: [
            { id: "S-14", company: "Brightline Cleaning", contact: "Owen Price", category: "Cleaning", risk: "Medium", nextStep: "Renewal quote" },
            { id: "S-19", company: "Northgate Print", contact: "Ruth Adeyemi", category: "Print", risk: "Low", nextStep: "Invoice query" },
            { id: "S-22", company: "Vantage Plants", contact: "Carla Mendes", category: "Plants", risk: "Low", nextStep: "None" },
            { id: "S-27", company: "Pulse Telecom", contact: "Dev Shah", category: "Phones", risk: "Low", nextStep: "None" },
          ],
          editableFields: ["risk", "nextStep"],
        },
      ],
    },
    clues: [
      { id: "clue-1", label: "Old email: Northgate Print contract expired", where: "Inbox · Northgate Print — contract" },
      { id: "clue-2", label: "Plumber at 14:00; downstairs room out until 15:00", where: "Inbox · Facilities — dishwasher leak" },
      { id: "clue-3", label: "Northgate Print agreed rate is £560, not £640", where: "Inbox · Northgate Print invoice" },
    ],
    threads: [
      { id: "email-handover", channel: "email", title: "Friday handover — office and suppliers", subtitle: "Handover" },
      { id: "email-northgate", channel: "email", title: "Northgate Print — contract", subtitle: "Old thread" },
      { id: "email-facilities", channel: "email", title: "Facilities — dishwasher leak", subtitle: "Building manager" },
      { id: "email-people", channel: "email", title: "New starter — Wednesday", subtitle: "People" },
      { id: "email-finance", channel: "email", title: "Northgate Print invoice", subtitle: "Finance" },
    ],
    messages: [
      {
        id: "msg-history-1",
        threadId: "email-handover",
        channel: "email",
        from: "manager",
        at: -1440,
        text: "Monday handover: monthly office spend is £12,400 against a £12,000 budget, six invoices are overdue, and Northgate Print's contract expired in January while they keep invoicing. The Supplier spend sheet and Supplier register CRM are on your desktop.",
      },
      {
        id: "msg-history-2",
        threadId: "email-northgate",
        channel: "email",
        from: "colleague",
        at: -2880,
        text: "Northgate Print's contract expired in January and they have been invoicing without a signed renewal. I have not changed their record — flag them High risk so we can challenge the next invoice.",
        clueId: "clue-1",
      },
      {
        id: "msg-15",
        threadId: "chat-manager",
        channel: "chat",
        from: "manager",
        at: 15,
        text: "Northgate Print are still billing £640 a month on a contract that expired in January. Do we renew, renegotiate or replace them?",
        choice: {
          id: "choice-1",
          prompt: "Northgate Print are still billing £640 a month on a contract that expired in January. Do we renew, renegotiate or replace them?",
          options: [
            opt(
              "opt-c1-a",
              "Ask for a 12-month quote at the agreed rate and get one comparison quote before signing.",
              "strong",
              [fx("spend", -80, "Print rate brought back to the agreed level")],
              "Good. You get a signed contract, test the rate against the market and stop paying an expired price by default.",
            ),
            opt(
              "opt-c1-b",
              "Renew at the current rate for six months to keep it simple.",
              "sound",
              [],
              "Simple, but you left the monthly overcharge on the table and renewed a contract that had already lapsed.",
            ),
            opt(
              "opt-c1-c",
              "Cancel immediately and buy a printer.",
              "risky",
              [fx("spend", 150, "Capital and consumables replace the service"), fx("sat", -1, "Staff now run the print room")],
              "Risky. Dropping the supplier in a morning leaves the office without print and adds a cost nobody has budgeted for.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("spend", 40, "Expired contract rolls on")],
            "No answer meant Northgate kept invoicing on an expired contract.",
          ),
        },
      },
      {
        id: "msg-45",
        threadId: "email-facilities",
        channel: "email",
        from: "Gareth Lyle (Building manager)",
        at: 45,
        text: "The dishwasher leak is a split hose, not the drain. I can have a plumber on site at 14:00 if someone lets him in. The downstairs meeting room will be out of use until 15:00, and the Boardroom is free all afternoon.",
        clueId: "clue-2",
      },
      {
        id: "msg-90",
        threadId: "chat-colleague",
        channel: "chat",
        from: "colleague",
        at: 90,
        text: "The dishwasher is leaking into the downstairs meeting room and we have a client visit at 15:00. What do you want me to do?",
        choice: {
          id: "choice-2",
          prompt: "The dishwasher is leaking into the downstairs meeting room and we have a client visit at 15:00. What do you do?",
          options: [
            opt(
              "opt-c2-a",
              "Book the plumber for 14:00, put a sign on the room, and move the client visit to the Boardroom.",
              "strong",
              [fx("sat", 1, "Office hosts a visit without a wet floor"), fx("enquiries", 1, "Clients see a well-run office")],
              "Good. The plumber can get in at 14:00, the wet room is avoided until 15:00 and the client visit still happens in a dry room.",
              { requiresClue: "clue-2" },
            ),
            opt(
              "opt-c2-b",
              "Put a bucket down and tell the landlord.",
              "weak",
              [fx("sat", -2, "A leaking room stays in use")],
              "Weak. A bucket is not a fix, and staff are left walking past a wet floor before a client visit.",
            ),
            opt(
              "opt-c2-c",
              "Cancel the client visit and deal with the leak.",
              "risky",
              [fx("enquiries", -2, "A client meeting dropped at short notice"), fx("sat", -1)],
              "Risky. There is a dry room available; cancelling the visit costs a client conversation for no reason.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("sat", -1)],
            "No answer meant nobody booked the plumber and the room stayed wet.",
          ),
        },
      },
      {
        id: "msg-140",
        threadId: "email-people",
        channel: "email",
        from: "manager",
        at: 140,
        text: "A new starter joins on Wednesday and the laptop order has not gone in. We have one loan laptop in the cupboard and the reception PC is still on Windows 10.",
        choice: {
          id: "choice-3",
          prompt: "A new starter arrives on Wednesday without a laptop. What do you arrange?",
          options: [
            opt(
              "opt-c3-a",
              "Raise a same-day order and give them the loan laptop for their first week.",
              "strong",
              [fx("sat", 2, "The new starter can work from day one")],
              "Good. The loan laptop covers day one and the order arrives before the week is out; nobody starts on a machine without encryption.",
            ),
            opt(
              "opt-c3-b",
              "Ask them to use their own laptop for the first week.",
              "weak",
              [fx("sat", -1, "A new starter has to bring their own kit")],
              "Weak. Borrowing a personal laptop creates a security question and makes a poor first impression.",
            ),
            opt(
              "opt-c3-c",
              "Give them the old reception PC; it still works.",
              "risky",
              [fx("sat", -2, "Unsupported machine handed over")],
              "Risky. A Windows 10 reception PC is not an acceptable machine to issue a new member of staff.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("sat", -1)],
            "No answer meant the new starter still had no laptop lined up.",
          ),
        },
      },
      {
        id: "msg-190",
        threadId: "email-finance",
        channel: "email",
        from: "Bethan Cole (Finance)",
        at: 190,
        text: "Northgate Print have overcharged us since January. The agreed rate was £560 a month, not £640. Their rep is calling at 15:00.",
        clueId: "clue-3",
      },
      {
        id: "msg-260",
        threadId: "chat-manager",
        channel: "chat",
        from: "manager",
        at: 260,
        text: "Finance's email says Northgate have overcharged us since January. Their rep is on the phone — what do we tell him?",
        choice: {
          id: "choice-4",
          prompt: "Northgate Print have overcharged since January and their rep is on the phone. What do you tell him?",
          options: [
            opt(
              "opt-c4-a",
              "Challenge the £640, ask for £560 going forward and a credit for the overpayment.",
              "strong",
              [fx("spend", -280, "Rate corrected and overpayment credited"), fx("overdue", -2, "Invoice query settled")],
              "Right. The agreed rate is £560 and Finance has the history; fixing the rate and asking for a credit is the whole correction.",
              { requiresClue: "clue-3" },
            ),
            opt(
              "opt-c4-b",
              "Pay the invoice and sort it out next quarter.",
              "weak",
              [fx("spend", 80, "Overcharge continues through another quarter")],
              "Weak. Paying a known overcharge rolls it into next quarter and makes the credit harder to claim.",
            ),
            opt(
              "opt-c4-c",
              "Cancel the direct debit without telling them.",
              "risky",
              [fx("overdue", 2, "Payment terms go into default"), fx("sat", -1, "Print supplies stop unexpectedly")],
              "Risky. A silent cancellation damages your credit standing and stops the office's print without warning.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("spend", 80, "Overcharge accepted by default")],
            "No answer left the overcharge unchallenged.",
          ),
        },
      },
      {
        id: "msg-360",
        threadId: "chat-manager",
        channel: "chat",
        from: "manager",
        at: 360,
        text: "Before you go: send me the Northgate position, the revised client visit plan and anything over budget I should know about.",
      },
    ],
    tasks: [
      {
        id: "task-northgate-rate",
        title: "Correct Northgate Print's monthly cost",
        detail:
          "The Supplier spend sheet still shows Northgate's old monthly rate. Update it to the rate agreed in Finance's email.",
        priority: "high",
        arrivedAt: 0,
        dueAt: 300,
        tool: "spreadsheet",
        completion: {
          type: "spreadsheet-cell",
          sheetId: "sheet-suppliers",
          cell: "C3",
          expected: 560,
          tolerance: 0,
          hint: "The agreed rate is £560 a month, not £640.",
        },
        reward: [fx("spend", -80, "Budget reflects the agreed print rate")],
        onMiss: [fx("spend", 80, "Budget keeps the overcharge")],
        doneLine: "Northgate Print now shows £560 a month.",
        missedLine: "The sheet still shows Northgate at £640 a month.",
      },
      {
        id: "task-northgate-risk",
        title: "Flag Northgate Print as High risk",
        detail:
          "Northgate's contract expired in January and they are still invoicing. Set their supplier risk to High before Finance call them.",
        priority: "high",
        arrivedAt: 10,
        dueAt: 180,
        tool: "crm",
        completion: {
          type: "crm-field",
          collectionId: "crm-suppliers",
          recordId: "S-19",
          field: "risk",
          expected: "High",
          hint: "Northgate Print is record S-19; the old email explains the expired contract.",
        },
        reward: [fx("overdue", -1, "The invoice query gets prioritised")],
        onMiss: [fx("overdue", 2, "An expired contract keeps billing unmanaged")],
        doneLine: "Northgate Print is now flagged High risk.",
        missedLine: "Northgate Print is still marked Low risk.",
      },
      {
        id: "task-client-visit-plan",
        title: "Circulate the revised client visit plan",
        detail:
          "Email the team the revised client visit plan: Boardroom at 15:00, downstairs room closed until 15:00, plumber on site at 14:00.",
        priority: "medium",
        arrivedAt: 80,
        dueAt: 210,
        tool: "none",
        completion: { type: "manual" },
        reward: [fx("sat", 1, "Everyone knows where the visit is")],
        onMiss: [fx("sat", -2, "Staff turn up at the wrong room")],
        doneLine: "Revised visit plan sent to everyone.",
        missedLine: "The team is still working from the old room plan.",
      },
    ],
  },
  {
    industry: "Design & architecture",
    tagline: "a fifty-person studio juggling a board meeting, a client welcome and a certificate that expires on Friday",
    metrics: [
      {
        id: "spend",
        label: "Monthly services spend",
        value: 8900,
        format: "currency",
        unit: "£",
        higherIsBetter: false,
        hint: "Recurring service contracts against an £8,500 budget.",
      },
      {
        id: "overdue",
        label: "Overdue invoices",
        value: 4,
        format: "number",
        higherIsBetter: false,
        hint: "Supplier invoices past their payment date.",
      },
      {
        id: "sat",
        label: "Team satisfaction",
        value: 68,
        format: "percent",
        higherIsBetter: true,
        hint: "Monthly pulse survey of the studio.",
      },
      {
        id: "enquiries",
        label: "New client enquiries",
        value: 41,
        format: "number",
        higherIsBetter: true,
        hint: "Inbound enquiries received this month.",
      },
      {
        id: "util",
        label: "Meeting room utilisation",
        value: 54,
        format: "percent",
        higherIsBetter: true,
        hint: "Share of bookable meeting-room hours actually used.",
      },
    ],
    tools: {
      sheets: [
        {
          id: "sheet-rooms",
          name: "Room bookings",
          columns: [
            { key: "room", label: "Room" },
            { key: "day", label: "Day" },
            { key: "hours", label: "Hours" },
            { key: "owner", label: "Owner" },
            { key: "status", label: "Status" },
          ],
          rows: [
            { room: "Atrium", day: "Tuesday", hours: 3, owner: "You", status: "Confirmed" },
            { room: "Boardroom", day: "Friday", hours: 2, owner: "You", status: "Provisional" },
            { room: "Huddle", day: "Monday", hours: 4, owner: "You", status: "Confirmed" },
            { room: "Huddle", day: "Wednesday", hours: 2, owner: "You", status: "Confirmed" },
          ],
          editableCells: ["C2"],
        },
      ],
      files: [],
      crm: [
        {
          id: "crm-renewals",
          name: "Contract renewals",
          fields: [
            { key: "company", label: "Company" },
            { key: "contact", label: "Contact" },
            { key: "value", label: "Annual value (£)" },
            { key: "risk", label: "Risk" },
            { key: "renewalMonth", label: "Renewal month" },
          ],
          records: [
            { id: "C-09", company: "Larkspur Security", contact: "Ruth Adeyemi", value: 4200, risk: "Low", renewalMonth: "March" },
            { id: "C-12", company: "Brightline Cleaning", contact: "Owen Price", value: 1850, risk: "Medium", renewalMonth: "March" },
            { id: "C-15", company: "Pulse Telecom", contact: "Dev Shah", value: 910, risk: "Low", renewalMonth: "December" },
            { id: "C-18", company: "Fern & Co Catering", contact: "Nina Bell", value: 2400, risk: "Low", renewalMonth: "June" },
          ],
          editableFields: ["risk", "renewalMonth"],
        },
      ],
    },
    clues: [
      { id: "clue-1", label: "Old email: Larkspur certificate expires Friday", where: "Inbox · Larkspur Security — renewal" },
      { id: "clue-2", label: "Atrium AV: wall panel faulty, portable kit works, holds 30", where: "Inbox · Atrium AV fault" },
      { id: "clue-3", label: "Boardroom needs Friday 14:00–16:00; two extra hours", where: "Inbox · Boardroom — Friday extension" },
    ],
    threads: [
      { id: "email-handover", channel: "email", title: "Friday handover — office and contracts", subtitle: "Handover" },
      { id: "email-larkspur", channel: "email", title: "Larkspur Security — renewal", subtitle: "Old thread" },
      { id: "email-atrium", channel: "email", title: "Atrium AV fault", subtitle: "Building manager" },
      { id: "email-people", channel: "email", title: "New starter — desk", subtitle: "People" },
      { id: "email-boardroom", channel: "email", title: "Boardroom — Friday extension", subtitle: "Facilities" },
    ],
    messages: [
      {
        id: "msg-history-1",
        threadId: "email-handover",
        channel: "email",
        from: "manager",
        at: -1440,
        text: "Monday handover: services spend is £8,900 against an £8,500 budget, four invoices are overdue and Larkspur Security still have not returned their signed renewal. The Room bookings sheet and Contract renewals CRM are on your desktop. Tuesday's client welcome has 24 RSVPs.",
      },
      {
        id: "msg-history-2",
        threadId: "email-larkspur",
        channel: "email",
        from: "colleague",
        at: -2880,
        text: "Larkspur Security has not returned the signed contract and their insurance certificate expires on Friday. I have left their record alone — flag them High risk so we can chase or find a backup.",
        clueId: "clue-1",
      },
      {
        id: "msg-15",
        threadId: "chat-manager",
        channel: "chat",
        from: "manager",
        at: 15,
        text: "Larkspur Security's renewal is stuck and their insurance certificate runs out on Friday. Do we chase, escalate or start looking elsewhere?",
        choice: {
          id: "choice-1",
          prompt: "Larkspur Security's renewal is stuck and their insurance certificate runs out on Friday. Do we chase, escalate or start elsewhere?",
          options: [
            opt(
              "opt-c1-a",
              "Call Larkspur today, get conditional approval from Finance, and hold a backup quote.",
              "strong",
              [fx("overdue", -1, "Renewal moved forward with a deadline")],
              "Good. A call gives you a yes or a no before Friday, and the backup quote keeps the studio covered either way.",
            ),
            opt(
              "opt-c1-b",
              "Email a reminder and wait until Thursday.",
              "weak",
              [fx("overdue", 1, "The certificate deadline arrives unfixed")],
              "Weak. An email reminder ignores the Friday deadline and leaves no plan B.",
            ),
            opt(
              "opt-c1-c",
              "Renew them now without the certificate.",
              "risky",
              [fx("overdue", 1, "An uncertified supplier on the books"), fx("sat", -1, "Team worried about site cover")],
              "Risky. Renewing without the insurance certificate leaves the studio exposed the moment someone needs Larkspur on site.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("overdue", 1)],
            "No answer meant the Larkspur renewal drifted past another day.",
          ),
        },
      },
      {
        id: "msg-45",
        threadId: "email-atrium",
        channel: "email",
        from: "Gareth Lyle (Building manager)",
        at: 45,
        text: "About the Atrium AV: the wall panel has a known fault, but the portable speaker and mic work fine. The room holds 30 and is free all day Tuesday.",
        clueId: "clue-2",
      },
      {
        id: "msg-90",
        threadId: "chat-colleague",
        channel: "chat",
        from: "colleague",
        at: 90,
        text: "Tuesday's client welcome has 24 RSVPs and the Atrium's wall panel is dead. What do we do?",
        choice: {
          id: "choice-2",
          prompt: "Tuesday's client welcome has 24 RSVPs and the Atrium's wall panel is dead. What do we do?",
          options: [
            opt(
              "opt-c2-a",
              "Keep it in the Atrium, use the portable speaker and mic, and test it at 08:30.",
              "strong",
              [fx("sat", 1, "The welcome runs in the room that fits everyone"), fx("enquiries", 2, "Clients stay for the whole session")],
              "Good. The panel is the only fault, the portable kit works and the room holds all 24 guests; a quick 08:30 test is the only extra step.",
              { requiresClue: "clue-2" },
            ),
            opt(
              "opt-c2-b",
              "Move it to the Boardroom and cap the guest list at 18.",
              "sound",
              [fx("enquiries", -1, "Six confirmed guests are turned away")],
              "Workable, but you did not need to cap the list at 18; the Atrium has working sound and room for everyone.",
            ),
            opt(
              "opt-c2-c",
              "Hold it in the Atrium and hope the panel comes back.",
              "risky",
              [fx("sat", -2, "Guests arrive to a silent room")],
              "Risky. The fault is known; hoping it fixes itself in front of 24 clients is not a plan.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("enquiries", -1)],
            "No answer left the client welcome without a working AV plan.",
          ),
        },
      },
      {
        id: "msg-140",
        threadId: "email-people",
        channel: "email",
        from: "manager",
        at: 140,
        text: "A new starter joins on Monday and we still have no desk for them. Product have space in the Huddle but it is only set up for two.",
        choice: {
          id: "choice-3",
          prompt: "A new starter begins on Monday and there is no desk allocated. What do you arrange?",
          options: [
            opt(
              "opt-c3-a",
              "Seat them with Product in the Huddle and order a desk for Wednesday delivery.",
              "strong",
              [fx("sat", 2, "A new starter has a seat and a team")],
              "Good. They start with Product where there is room and a desk arrives by Wednesday; nobody hot-desks for a month.",
            ),
            opt(
              "opt-c3-b",
              "Hot-desk them for the first week and review.",
              "sound",
              [fx("sat", 1, "A desk is found day by day")],
              "Fine as a stopgap, though a new starter spending week one hunting for a desk is not a great welcome.",
            ),
            opt(
              "opt-c3-c",
              "Double up the reception desk until a desk arrives.",
              "risky",
              [fx("sat", -2, "Two people share one chair and phone")],
              "Risky. Reception is not a workstation and the new starter cannot take calls there.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("sat", -1)],
            "No answer meant the new starter had nowhere to sit on Monday.",
          ),
        },
      },
      {
        id: "msg-190",
        threadId: "email-boardroom",
        channel: "email",
        from: "Tomasz Nowak (Facilities)",
        at: 190,
        text: "The board's budget review needs the Boardroom until 16:00 on Friday — two hours more than the 14:00 finish currently booked. The room is free after 14:00, so the extension is fine as long as the 15:00 booker is told.",
        clueId: "clue-3",
      },
      {
        id: "msg-260",
        threadId: "chat-manager",
        channel: "chat",
        from: "manager",
        at: 260,
        text: "Facilities' email says the board need the Boardroom until 16:00 on Friday, but the system still shows a two-hour booking. What do we do?",
        choice: {
          id: "choice-4",
          prompt: "The board need the Boardroom until 16:00 on Friday, but the system still shows a two-hour booking. What do you do?",
          options: [
            opt(
              "opt-c4-a",
              "Extend the Boardroom booking to four hours and tell the 15:00 booker.",
              "strong",
              [fx("sat", 1, "Both the board and the 15:00 booker know where they stand"), fx("util", 3, "The room's real use is booked")],
              "Right. Facilities confirmed the room is free after 14:00; extending the booking and telling the 15:00 booker fixes the calendar for everyone.",
              { requiresClue: "clue-3" },
            ),
            opt(
              "opt-c4-b",
              "Tell the board to use the Huddle instead.",
              "weak",
              [fx("sat", -1, "The board squeezed into the wrong room")],
              "Weak. The Boardroom is free after 14:00; moving the board solves a problem you did not have.",
            ),
            opt(
              "opt-c4-c",
              "Leave the booking and let them overrun.",
              "risky",
              [fx("sat", -2, "The 15:00 booker turns up to a full room")],
              "Risky. Leaving the system wrong guarantees a collision with whoever booked the room for 15:00.",
            ),
          ],
          unanswered: unanswered(
            "weak",
            [fx("sat", -1)],
            "No answer left Friday's Boardroom clash unresolved.",
          ),
        },
      },
      {
        id: "msg-360",
        threadId: "chat-manager",
        channel: "chat",
        from: "manager",
        at: 360,
        text: "Before you log off: send me the Larkspur position, the Friday room plan and the month-end spend picture.",
      },
    ],
    tasks: [
      {
        id: "task-boardroom-hours",
        title: "Extend Friday's Boardroom booking",
        detail:
          "The Room bookings sheet still shows two hours for the Boardroom on Friday. Facilities' email asks for four — update the booking.",
        priority: "high",
        arrivedAt: 0,
        dueAt: 300,
        tool: "spreadsheet",
        completion: {
          type: "spreadsheet-cell",
          sheetId: "sheet-rooms",
          cell: "C2",
          expected: 4,
          tolerance: 0,
          hint: "The board need the room until 16:00, two hours beyond the current 14:00 finish.",
        },
        reward: [fx("util", 2, "Room calendar matches actual use")],
        onMiss: [fx("sat", -2, "Friday's room clash stays in the calendar")],
        doneLine: "The Boardroom booking now shows four hours on Friday.",
        missedLine: "The Boardroom booking still shows two hours on Friday.",
      },
      {
        id: "task-larkspur-risk",
        title: "Flag Larkspur Security as High risk",
        detail:
          "Their signed renewal is outstanding and the insurance certificate expires on Friday. Update the risk before the renewal review.",
        priority: "high",
        arrivedAt: 10,
        dueAt: 180,
        tool: "crm",
        completion: {
          type: "crm-field",
          collectionId: "crm-renewals",
          recordId: "C-09",
          field: "risk",
          expected: "High",
          hint: "Larkspur Security is record C-09; the old email has the certificate deadline.",
        },
        reward: [fx("overdue", -1, "The renewal gets chased today")],
        onMiss: [fx("overdue", 2, "A Friday deadline goes unwatched")],
        doneLine: "Larkspur Security is now flagged High risk.",
        missedLine: "Larkspur Security is still marked Low risk.",
      },
      {
        id: "task-welcome-run-sheet",
        title: "Post the client welcome run-sheet",
        detail:
          "Send the team the Tuesday run-sheet by 12:00: Atrium setup at 08:30, portable speaker and mic, 24 guests, and who meets the caterer.",
        priority: "medium",
        arrivedAt: 40,
        dueAt: 180,
        tool: "none",
        completion: { type: "manual" },
        reward: [fx("sat", 2, "The welcome runs from one plan")],
        onMiss: [fx("sat", -2, "Everyone improvises on the day")],
        doneLine: "Run-sheet posted to the team.",
        missedLine: "No run-sheet went out for the client welcome.",
      },
    ],
  },
];

const BEATS: Record<RoleFamily, FamilyBeat[]> = {
  engineering: ENGINEERING_BEATS,
  analytics: ANALYTICS_BEATS,
  support: SUPPORT_BEATS,
  general: GENERAL_BEATS,
};

function cloneBeat<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/**
 * Build a complete, deterministic mini-day for any role + company.
 * Same brief => deep-equal scenario. No dates, randomness or network calls.
 */
export function buildTemplateScenario(brief: ScenarioBrief): ScenarioDef {
  const role = brief.role.trim();
  const company = brief.company.trim();

  const family = detectFamily(role);
  const seed = hashString(`${role}|${company}`.toLowerCase());
  const familyBeats = BEATS[family];
  const beat = cloneBeat(familyBeats[seed % familyBeats.length]);

  const managerPick = MANAGER_POOL[(seed >>> 3) % MANAGER_POOL.length];
  const colleaguePick = COLLEAGUE_POOL[(seed >>> 7) % COLLEAGUE_POOL.length];
  const managerRole = MANAGER_ROLE[family];
  const colleagueRole = COLLEAGUE_ROLE[family];

  const colleagues: Colleague[] = [
    {
      id: "manager",
      name: managerPick.name,
      role: managerRole,
      initials: initialsFor(managerPick.name),
      tint: managerPick.tint,
    },
    {
      id: "colleague",
      name: colleaguePick.name,
      role: colleagueRole,
      initials: initialsFor(colleaguePick.name),
      tint: colleaguePick.tint,
    },
  ];

  const chatThreads: ThreadDef[] = [
    { id: "chat-manager", channel: "chat", title: managerPick.name, subtitle: managerRole },
    { id: "chat-colleague", channel: "chat", title: colleaguePick.name, subtitle: colleagueRole },
  ];

  // Beat messages may say "from": "manager" / "colleague" to mean the
  // generated people. Chat keeps the colleague id; email uses the display name.
  const messages: MessageDef[] = beat.messages.map((message) => {
    let from = message.from;
    if (message.channel === "email") {
      if (from === "manager") from = managerPick.name;
      else if (from === "colleague") from = colleaguePick.name;
    }
    return { ...message, from };
  });

  return {
    id: `custom-${seed.toString(36)}`,
    title: `${role} — ${company}`,
    role,
    roleFamily: family,
    company: {
      name: company,
      oneLiner: `${company} is a fictional ${beat.industry.toLowerCase()} company — ${beat.tagline}.`,
      industry: beat.industry,
      isReal: false,
      size: "Simulated",
    },
    brief: BRIEF_TEXT[family](role, company, managerPick.name, managerRole, colleaguePick.name),
    simulationNotice: `Unofficial simulation. Not affiliated with or endorsed by ${company}; any people, numbers and policies are invented.`,
    colleagues,
    managerId: "manager",
    workdayMinutes: 480,
    metrics: beat.metrics,
    tools: beat.tools,
    threads: [...chatThreads, ...beat.threads],
    messages,
    tasks: beat.tasks,
    clues: beat.clues,
    recruiterBlurb: `Templated simulation for ${role} at ${company}. This day was assembled from the ${family} role-family template and a fixed hash of the title and company, so the same brief always produces the same scenario; the employer and people are invented. Signals describe this simulated day only, not future job performance.`,
    origin: "template",
  };
}
