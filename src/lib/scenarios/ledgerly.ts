import type { ScenarioDef } from "@/lib/types";

/**
 * The code the player opens in the code tool. Deliberately contains the real
 * bug: `lineVat` rounds VAT per unit (to whole pounds) before multiplying by
 * quantity, instead of rounding the net line once and applying VAT to that.
 */
const INVOICE_TOTAL_SOURCE = `/**
 * Invoice line maths for Ledgerly.
 *
 * Money is held as pounds (number) until it is rendered. Every amount that
 * leaves this module is rounded to whole pence. UK VAT is calculated on the
 * net line amount and rounded once:
 *
 *   1. net = roundPence(unitPrice * quantity)
 *   2. vat = roundPence(net * vatRate)
 *
 * Do not round before multiplying by quantity. On a 40-hour line a half
 * penny per unit is £0.20, and per-unit VAT rounding drifts much further.
 *
 * History: #412 (2.14.0) split VAT out per line so mixed-rate invoices can
 * carry 20%, 5% and 0% lines. The tests in that PR only used round prices.
 */

export interface InvoiceLine {
  /** Shown on the invoice PDF. */
  description: string;
  quantity: number;
  /** Pounds, excluding VAT. */
  unitPrice: number;
  /** 0.2 standard, 0.05 reduced, 0 zero-rated. */
  vatRate: number;
}

export interface InvoiceTotals {
  subtotal: number;
  vat: number;
  total: number;
}

/** Round pounds to the nearest penny, killing float dust like 11.990000001. */
export function roundPence(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Net (ex-VAT) amount for one line: the unit price across the quantity. */
export function lineNet(line: InvoiceLine): number {
  return roundPence(line.unitPrice * line.quantity);
}

/** VAT for one line, rounded to the nearest penny. */
export function lineVat(line: InvoiceLine): number {
  // 2.14.0: each line carries its own rate, so work out VAT per unit first.
  const unitVat = Math.round(line.unitPrice * line.vatRate);
  return roundPence(unitVat * line.quantity);
}

/** Sum the rounded lines. Rounding happens per line, never at the total. */
export function invoiceTotals(lines: InvoiceLine[]): InvoiceTotals {
  const subtotal = roundPence(lines.reduce((sum, line) => sum + lineNet(line), 0));
  const vat = roundPence(lines.reduce((sum, line) => sum + lineVat(line), 0));
  return { subtotal, vat, total: roundPence(subtotal + vat) };
}
`;

export const ledgerlyScenario: ScenarioDef = {
  id: "ledgerly-engineering",
  title: "Junior Software Engineer — Ledgerly",
  role: "Junior Software Engineer",
  roleFamily: "engineering",
  origin: "seed",
  company: {
    name: "Ledgerly",
    oneLiner: "Invoicing and accounting software for UK freelancers and small businesses",
    industry: "SaaS · invoicing and accounting",
    isReal: false,
    size: "~90 people · 14 engineers",
  },
  brief:
    "You have just joined Ledgerly's invoicing squad, and this morning's 2.14 release is producing invoices with the wrong VAT. Support has one angry customer, a product manager wants to add a feature to the fix, and the release policy exists because of what happened in March. Today is about deciding what to do before you decide what to type.",
  recruiterBlurb:
    "Watching how a junior engineer handles a live billing defect: whether they reproduce before patching, protect the release boundary, and use the paper trail — a postmortem, a release checklist, a colleague's note — to make a risk call under customer pressure.",

  colleagues: [
    { id: "sam", name: "Sam Rivera", role: "Engineering Manager", initials: "SR", tint: "#7c3aed" },
    { id: "ana", name: "Ana Torres", role: "Senior Software Engineer", initials: "AT", tint: "#0d9488" },
    { id: "marcus", name: "Marcus Chen", role: "Product Manager", initials: "MC", tint: "#d97706" },
    { id: "jo", name: "Jo Adeyemi", role: "Customer Success Lead", initials: "JA", tint: "#e11d48" },
    { id: "priya", name: "Priya Nair", role: "Release Captain", initials: "PN", tint: "#2563eb" },
  ],
  managerId: "sam",
  workdayMinutes: 480,

  metrics: [
    {
      id: "invoice-errors",
      label: "Invoice errors per 1,000",
      value: 6.2,
      format: "number",
      higherIsBetter: false,
      hint: "Invoices issued with a wrong tax line, per 1,000. 2.14 is producing them since 08:30.",
    },
    {
      id: "p1-incidents",
      label: "Open P1 incidents",
      value: 1,
      format: "number",
      higherIsBetter: false,
      hint: "INC-216 — VAT variance on invoices after 2.14.0, raised at 08:45.",
    },
    {
      id: "payment-conversion",
      label: "Invoice payment conversion",
      value: 41.2,
      format: "percent",
      higherIsBetter: true,
      hint: "Invoices opened through a payment link that are paid within 7 days.",
    },
    {
      id: "support-tickets",
      label: "Open support tickets",
      value: 24,
      format: "number",
      higherIsBetter: false,
      hint: "Unresolved tickets at 09:00. VAT reports are landing on top.",
    },
    {
      id: "rollbacks",
      label: "Deploy rollbacks (7 days)",
      value: 0,
      format: "number",
      higherIsBetter: false,
      hint: "Production rollbacks in the last seven days. Any rollback today changes this.",
    },
    {
      id: "team-trust",
      label: "Team trust",
      value: 72,
      format: "score",
      unit: "pts",
      higherIsBetter: true,
      hint: "How far the squad trusts your judgement and your word.",
    },
  ],

  tools: {
    sheets: [
      {
        id: "error-log-sample",
        name: "Error log sample",
        columns: [
          { key: "invoice", label: "Invoice" },
          { key: "customer", label: "Customer" },
          { key: "qty", label: "Qty" },
          { key: "unitPrice", label: "Unit price (£)" },
          { key: "vatRate", label: "VAT rate" },
          { key: "vatBilled", label: "VAT billed (£)" },
          { key: "vatCorrect", label: "VAT if on net (£)" },
          { key: "variance", label: "Variance (£)" },
        ],
        rows: [
          { invoice: "INV-2041", customer: "Bramble Creative", qty: 40, unitPrice: 82.53, vatRate: 0.2, vatBilled: 680, vatCorrect: "", variance: "" },
          { invoice: "INV-2042", customer: "Hollis & Ward", qty: 12, unitPrice: 147.6, vatRate: 0.2, vatBilled: 360, vatCorrect: "", variance: "" },
          { invoice: "INV-2043", customer: "Northfield Cycles", qty: 15, unitPrice: 212.5, vatRate: 0.05, vatBilled: 165, vatCorrect: "", variance: "" },
          { invoice: "INV-2044", customer: "Calder Interiors", qty: 3, unitPrice: 47.53, vatRate: 0.2, vatBilled: 30, vatCorrect: "", variance: "" },
          { invoice: "INV-2045", customer: "Meadow & Sons", qty: 8, unitPrice: 97.6, vatRate: 0.2, vatBilled: 160, vatCorrect: "", variance: "" },
          { invoice: "INV-2046", customer: "Little & Co", qty: 25, unitPrice: 58.4, vatRate: 0.2, vatBilled: 300, vatCorrect: "", variance: "" },
          { invoice: "INV-2047", customer: "Ardent Studios", qty: 6, unitPrice: 127.6, vatRate: 0.2, vatBilled: 156, vatCorrect: "", variance: "" },
          { invoice: "INV-2048", customer: "Pennine Legal", qty: 10, unitPrice: 74, vatRate: 0, vatBilled: 0, vatCorrect: "", variance: "" },
          { invoice: "TOTAL", customer: "8 invoices in sample", qty: "", unitPrice: "", vatRate: "", vatBilled: 1851, vatCorrect: "", variance: "" },
        ],
        editableCells: [
          "G1", "H1", "G2", "H2", "G3", "H3", "G4", "H4",
          "G5", "H5", "G6", "H6", "G7", "H7", "G8", "H8",
          "G9", "H9",
        ],
      },
    ],
    files: [
      {
        id: "invoice-total",
        filename: "src/invoices/total.ts",
        language: "ts",
        content: INVOICE_TOTAL_SOURCE,
        note: "main · last changed in 2.14.0 (#412)",
        editable: true,
      },
    ],
    crm: [],
  },

  threads: [
    { id: "dm-sam", channel: "chat", title: "Sam Rivera", subtitle: "Engineering Manager" },
    { id: "dm-ana", channel: "chat", title: "Ana Torres", subtitle: "Senior Software Engineer" },
    { id: "squad", channel: "chat", title: "Invoicing squad", subtitle: "Sam, Ana, Marcus, Jo & Priya" },
    { id: "inbox-postmortem", channel: "email", title: "Postmortem: INC-214 — March VAT regression", subtitle: "Sam Rivera" },
    { id: "inbox-release", channel: "email", title: "2.14 release notes — what is in tomorrow's train", subtitle: "Priya Nair" },
    { id: "inbox-customer", channel: "email", title: "Wrong VAT total on INV-2041", subtitle: "Gemma Hartley · Bramble Creative" },
  ],

  clues: [
    { id: "rounding-rule", label: "Ana's note: round the net once, then VAT", where: "Chat · Ana Torres · yesterday 11:00" },
    { id: "postmortem", label: "Postmortem: INC-214 — the March VAT regression", where: "Inbox · Postmortem: INC-214" },
    { id: "release-policy", label: "Release checklist: money-path hotfixes", where: "Chat · Invoicing squad · 10:00" },
    { id: "live-impact", label: "Customer complaint: INV-2041 is £19.76 over on VAT", where: "Inbox · Wrong VAT total on INV-2041" },
  ],

  messages: [
    /* ---------------------------- history ---------------------------- */
    {
      id: "ana-rounding-note",
      threadId: "dm-ana",
      channel: "chat",
      from: "ana",
      at: -1320,
      clueId: "rounding-rule",
      text: "Morning! One thing for when you pick up the invoicing code: we round once, at line level. Net = roundPence(unit price × quantity), then VAT on that net. We used to round VAT per unit and it drifted badly on any invoice with quantity > 1 — that's why lineNet exists. If a total looks off, check whether something is rounding before it multiplies.",
    },
    {
      id: "sam-postmortem",
      threadId: "inbox-postmortem",
      channel: "email",
      from: "Sam Rivera <sam@ledgerly.example>",
      fromName: "Sam Rivera",
      at: -14400,
      clueId: "postmortem",
      text: "Postmortem for INC-214 is on the wiki. Short version: a hotfix to the annual-plan VAT display shipped on one review, with no failing test, and it quietly changed how VAT was rounded. It ran for eleven days before a customer's accountant spotted it. Action items: every money-path hotfix needs a failing regression case before it ships, one reviewer who did not author the change, and a flag so support can dark-launch the fix. None of this is about who wrote the code — it is about what made rushing feel safe.",
    },
    {
      id: "priya-release-notes",
      threadId: "inbox-release",
      channel: "email",
      from: "Priya Nair <priya@ledgerly.example>",
      fromName: "Priya Nair",
      at: -1380,
      text: "2.14.0 goes out at 08:30 tomorrow. In the train: #412 per-line VAT rates for mixed-rate invoices, the payment-webhook retry fix, and the new invoice PDF footer. Not in this train: #418 dunning emails — it missed the cut-off and is queued for the next one. Tomorrow's hotfix window is 14:30 only; after that the next window is Thursday. Please read the checklist before asking me for one.",
    },

    /* --------------------------- today --------------------------- */
    {
      id: "sam-approach",
      threadId: "dm-sam",
      channel: "chat",
      from: "sam",
      at: 20,
      choice: {
        id: "approach",
        prompt: "Sam wants to know how you'll approach the VAT report before you touch anything.",
        options: [
          {
            id: "c1-line-level",
            text: "Reproduce INV-2041, then walk every caller of lineVat. Ana's note says the net is rounded once and VAT goes on that — I'll confirm the fix against it before I commit.",
            signal: "strong",
            effects: [
              { metricId: "team-trust", delta: 3, note: "Sam got a plan they could hold you to." },
              { metricId: "invoice-errors", delta: -0.3, note: "The rule in hand stops a half-fix." },
            ],
            feedback:
              "You gave Sam a plan they could hold you to, and Ana's note gave it a rule to check against: round the net, then VAT. That is the difference between closing the error and narrowing it.",
            timelineLabel: "Reproduce, then check against Ana's rule",
            costMin: 10,
            requiresClue: "rounding-rule",
            flags: { approach: "reproduce-and-check" },
          },
          {
            id: "c1-evidence",
            text: "Before I touch code: reproduce it on the sample invoices, find what changed in 2.14, and work out the blast radius.",
            signal: "strong",
            effects: [{ metricId: "team-trust", delta: 2, note: "An evidence-first plan." }],
            feedback:
              "Sam wanted an approach, not a patch. Reproducing on real invoices and finding the change is the right opening move — it just takes a little longer to reach a rule you can trust.",
            timelineLabel: "Reproduce and find the change",
            costMin: 10,
            flags: { approach: "reproduce" },
          },
          {
            id: "c1-patch",
            text: "It looks like a rounding slip — I'll write the one-line fix now and confirm with the customer once it's out.",
            signal: "risky",
            effects: [
              { metricId: "invoice-errors", delta: 0.4, note: "A guess that has to be re-done." },
              { metricId: "team-trust", delta: -2, note: "You skipped the question Sam asked." },
            ],
            feedback:
              "You skipped reproduction, and a one-line change nobody can justify is exactly what Ana sends back. Your guess was close; the morning it cost you was not.",
            timelineLabel: "Patch first, confirm after",
            costMin: 5,
          },
          {
            id: "c1-wait",
            text: "I'll wait for Ana to confirm the VAT rule before I change anything.",
            signal: "weak",
            effects: [
              { metricId: "team-trust", delta: -1, note: "Waiting is not a plan." },
              { metricId: "invoice-errors", delta: 0.2, note: "Invoices keep going out." },
            ],
            feedback:
              "Asking Ana was sensible; waiting for her before doing anything you could check yourself was not. Invoices kept going out while you sat on the question.",
            timelineLabel: "Waited for Ana to confirm",
            costMin: 15,
          },
        ],
        unanswered: {
          signal: "weak",
          effects: [
            { metricId: "team-trust", delta: -2, note: "Sam had to make the approach call alone." },
            { metricId: "invoice-errors", delta: 0.3, note: "The 09:30 batch went out with the bad calculation." },
          ],
          feedback:
            "Sam got no plan from you and made the call alone. Meanwhile the 09:30 batch went out with the same bad calculation.",
        },
      },
      text: "Morning, and welcome to the rota. Jo has flagged a VAT complaint on INV-2041 and I can see 2.14 went out with the per-line VAT change. Before you dive in: how do you want to approach this? I'd rather you spend fifteen minutes understanding it than guess at a patch. Tell me your plan.",
    },
    {
      id: "gemma-complaint",
      threadId: "inbox-customer",
      channel: "email",
      from: "Gemma Hartley <gemma@bramblecreative.example>",
      fromName: "Gemma Hartley",
      at: 50,
      clueId: "live-impact",
      text: "Hi Ledgerly team, Our accountant has queried invoice INV-2041, dated this morning. It's 40 hours at £82.53 with 20% VAT. We were charged £680.00 in VAT, for a total of £3,981.20. 20% of £3,301.20 should be £660.24, so the invoice looks £19.76 too high. Can you check the calculation and send a corrected invoice? We have three more invoices to query if this turns out to be a pattern. Thanks, Gemma Hartley, Bramble Creative",
    },
    {
      id: "priya-checklist",
      threadId: "squad",
      channel: "chat",
      from: "priya",
      at: 60,
      clueId: "release-policy",
      text: "Reminder before anyone asks me for a window: a money-path hotfix needs (1) a failing regression case committed in the PR, (2) one reviewer who did not write the change, and (3) a flag request so we can turn it on for 10% of accounts first. Rollback stays the default if we can't name the blast radius within 30 minutes. My 14:30 window is yours if the checklist is met.",
    },
    {
      id: "marcus-feature",
      threadId: "squad",
      channel: "chat",
      from: "marcus",
      at: 100,
      choice: {
        id: "feature-scope",
        prompt: "Marcus wants to add the dunning-email change to today's VAT hotfix.",
        options: [
          {
            id: "c2-hold",
            text: "Not in this hotfix. Today's release already has one money-path bug — #418 goes out with the next train, and I'll help test it after the fix is live.",
            signal: "strong",
            effects: [{ metricId: "team-trust", delta: 2, note: "Held the release boundary." }],
            feedback:
              "Marcus wasn't wrong that #418 is ready; you were right that today's release had already spent its risk budget. He grumbled, then agreed. The hotfix stayed one change you could reason about.",
            timelineLabel: "Held #418 for the next train",
            costMin: 10,
          },
          {
            id: "c2-flag",
            text: "Only if #418 goes behind its own flag and Ana reviews it — separate from the VAT fix, and off by default.",
            signal: "sound",
            effects: [{ metricId: "team-trust", delta: 1, note: "A defensible compromise." }],
            feedback:
              "You met Marcus halfway without bending the release: a flag and a proper review make #418 defensible, just not on today's branch. A reasonable compromise — it still leaves the decision to tomorrow.",
            timelineLabel: "Agreed a flagged, reviewed #418",
            costMin: 15,
          },
          {
            id: "c2-slip",
            text: "It's copy, not logic — fine, bundle #418 into my hotfix so we only ship once.",
            signal: "risky",
            effects: [
              { metricId: "rollbacks", delta: 1, note: "The bundled release rolled back at 15:05." },
              { metricId: "invoice-errors", delta: 0.6, note: "The VAT fix had to be re-cut." },
              { metricId: "team-trust", delta: -2, note: "You made the incident harder to read." },
            ],
            feedback:
              "Copy is still code on a release branch. 2.14.1 rolled back at 15:05 when the dunning template failed its smoke test; the VAT fix was re-cut and went out at 16:40 with #418 stripped, back in the queue where it started.",
            timelineLabel: "Bundled #418 into the hotfix",
            costMin: 5,
          },
          {
            id: "c2-sam",
            text: "I'll ask Sam — scope is their call.",
            signal: "weak",
            effects: [{ metricId: "team-trust", delta: -1, note: "The decision bounced back to Sam." }],
            feedback:
              "Sam is there to set direction, not to make your scope call every time. The question came back to you as 'what do you recommend?', and the hotfix waited while it bounced.",
            timelineLabel: "Passed the scope call to Sam",
            costMin: 5,
          },
        ],
        unanswered: {
          signal: "risky",
          effects: [
            { metricId: "rollbacks", delta: 1, note: "2.14.1 rolled back on the dunning template." },
            { metricId: "invoice-errors", delta: 0.6, note: "The VAT fix had to be re-cut." },
            { metricId: "team-trust", delta: -2, note: "Silence read as a yes." },
          ],
          feedback:
            "Marcus took the silence as a yes and pushed #418 onto the release branch. 2.14.1 rolled back at 15:05 on the dunning template, and the VAT fix was re-cut without it.",
        },
      },
      text: "@you — quick one before your fix goes out. The dunning-email copy (#418) is ready and waiting on review; it's the change that should lift payment conversion. Can it ride with your VAT hotfix today? It's only copy, and I don't want it sitting until tomorrow's train if we can ship both today.",
    },
    {
      id: "ana-review",
      threadId: "dm-ana",
      channel: "chat",
      from: "ana",
      at: 150,
      choice: {
        id: "pr-review",
        prompt: "Ana needs a review on #418, and March is on everyone's mind. What do you tell her?",
        options: [
          {
            id: "c3-swap",
            text: "Can you review my fix first? I'll add the failing case before the PR goes up — March's action items were explicit. I'll review #418 straight after the hotfix is live.",
            signal: "strong",
            effects: [{ metricId: "team-trust", delta: 2, note: "A sequence Ana could agree to." }],
            feedback:
              "You answered Ana's request with a sequence she could agree to: she reviews your fix, the regression case goes in before the PR, and #418 gets its review after the incident. Two things moved because you named the order.",
            timelineLabel: "Ana reviews the fix; #418 after",
            costMin: 10,
            requiresClue: "postmortem",
            flags: { regressionCase: true },
          },
          {
            id: "c3-test-first",
            text: "I'll write the failing case into the regression suite now, then review #418 while the fix waits for a reviewer.",
            signal: "strong",
            effects: [{ metricId: "team-trust", delta: 1, note: "Test first, as March taught." }],
            feedback:
              "The test-first instinct is right and Priya's checklist will thank you. It took longer than asking Ana to swap reviews, and #418 still needs a reader before the end of the day.",
            timelineLabel: "Wrote the failing case, then reviewed",
            costMin: 15,
            flags: { regressionCase: true },
          },
          {
            id: "c3-review-now",
            text: "I'll read #418 now — it's small — then get straight back to the fix.",
            signal: "sound",
            effects: [{ metricId: "team-trust", delta: 1, note: "Ana got her review." }],
            feedback:
              "Ana appreciated the quick review, and the copy was fine. But the regression case went unwritten while you read, and Priya will ask for it the moment you request the window.",
            timelineLabel: "Reviewed #418 before the fix",
            costMin: 15,
          },
          {
            id: "c3-ignore",
            text: "Leave #418 unread for now and say nothing — the incident comes first.",
            signal: "weak",
            effects: [{ metricId: "team-trust", delta: -2, note: "Ana had to chase you." }],
            feedback:
              "Being heads-down is not the same as being clear. Ana had to chase you twice, and nobody had agreed what the fix still needed.",
            timelineLabel: "Left #418 unreviewed",
            costMin: 0,
          },
        ],
        unanswered: {
          signal: "weak",
          effects: [
            { metricId: "team-trust", delta: -2, note: "Ana's request sat unanswered." },
            { metricId: "invoice-errors", delta: 0.2, note: "The fix waited for a checklist item." },
          ],
          feedback:
            "Ana's request sat unanswered and the regression case went unwritten. When the hotfix PR went up, Priya sent it back for the missing checklist.",
        },
      },
      text: "PR #418 (dunning emails) is ready when you get a minute — small copy change, I think it's fine. Also, on the VAT fix: Priya's checklist now wants a failing regression case committed before a money-path hotfix ships. You remember March. How are you sequencing this?",
    },
    {
      id: "sam-escalation",
      threadId: "dm-sam",
      channel: "chat",
      from: "sam",
      at: 270,
      choice: {
        id: "incident-call",
        prompt: "The incident is now customer-visible and Sam needs a decision. What do you recommend?",
        options: [
          {
            id: "c4-flagged-hotfix",
            text: "Hotfix forward at 14:30: failing test first, Ana as independent reviewer, and a flag so we dark-launch to 10%. Rollback would take mixed-rate invoicing off customers already using it.",
            signal: "strong",
            effects: [
              { metricId: "invoice-errors", delta: -1.8, note: "2.14.1 stops new bad invoices at 14:52." },
              { metricId: "p1-incidents", delta: -1, note: "INC-216 closed after the 10% check." },
              { metricId: "team-trust", delta: 2, note: "You used the checklist instead of improvising." },
            ],
            feedback:
              "You matched the decision to the policy instead of improvising under pressure. 2.14.1 went out at 14:52, first to 10% of accounts, all clear by 16:00 — and nobody rolled anything back.",
            timelineLabel: "Tested, flagged hotfix at 14:30",
            costMin: 15,
            requiresClue: "release-policy",
            flags: { hotfixPath: "flagged-fix-forward" },
          },
          {
            id: "c4-rollback",
            text: "Roll back 2.14 now. Get the bad build off production, then fix forward tomorrow with a clear head.",
            signal: "sound",
            effects: [
              { metricId: "invoice-errors", delta: -0.8, note: "Rollback stops new bad invoices." },
              { metricId: "p1-incidents", delta: -1, note: "The bleeding stops." },
              { metricId: "rollbacks", delta: 1, note: "One rollback on the week." },
              { metricId: "payment-conversion", delta: -0.2, note: "Mixed-rate invoicing goes offline for the afternoon." },
              { metricId: "team-trust", delta: 1, note: "Safe, if not the cheapest path." },
            ],
            feedback:
              "A rollback always stops the bleeding, and Priya would have done it without argument. But it took mixed-rate invoicing offline for the afternoon and put a rollback on the week; the tested fix went out at 15:40, later than a flagged hotfix would have been.",
            timelineLabel: "Rolled back 2.14",
            costMin: 10,
          },
          {
            id: "c4-unreviewed",
            text: "Push the one-line fix now and ask Ana to review after. Every hour we wait costs us customers.",
            signal: "risky",
            effects: [
              { metricId: "invoice-errors", delta: 0.4, note: "The deploy slipped while the checklist was met." },
              { metricId: "team-trust", delta: -3, note: "You asked Priya to break the March rule." },
            ],
            feedback:
              "Priya would not open the 14:30 window without the checklist met, so the deploy slipped while she and Ana went through your patch. It was live by 15:20 — but you asked the release captain to break the rule March was written for, and she had to say no in front of the squad.",
            timelineLabel: "Pushed a fix without review",
            costMin: 5,
          },
          {
            id: "c4-gather",
            text: "Hold for an hour. I want the full blast radius before choosing between a hotfix and a rollback.",
            signal: "weak",
            effects: [
              { metricId: "invoice-errors", delta: 0.5, note: "Another hour of invoices going out wrong." },
              { metricId: "team-trust", delta: -1, note: "You had enough to act on." },
            ],
            feedback:
              "By 13:30 you had the sample and the checklist; another hour bought nothing. Sam chased Ana for a read and the fix did not reach production until 15:50. The incident stayed open an extra hour.",
            timelineLabel: "Held for another hour of evidence",
            costMin: 15,
          },
        ],
        unanswered: {
          signal: "weak",
          effects: [
            { metricId: "invoice-errors", delta: 0.5, note: "The call was made without you." },
            { metricId: "rollbacks", delta: 1, note: "Sam rolled back 2.14 at 14:40." },
            { metricId: "team-trust", delta: -3, note: "Nobody had briefed support." },
          ],
          feedback:
            "Sam made the call without you: rollback at 14:40, then a fix forward when Ana freed up. It worked, but the hotfix missed the 14:30 window and nobody had briefed support.",
        },
      },
      text: "Jo's just come off the phone with Bramble — they're holding payment on £14k of open invoices until we confirm what went wrong. That's 11 tickets since 09:30, four accounts, and the 08:30–12:00 run sent about 190 invoices; support reckons a dozen more are wrong even where nobody has written in. I need a call from you: hotfix now, roll back 2.14 to yesterday's build, or keep gathering? Priya can give us a deploy window at 14:30, but only if the change meets the checklist. What do you want to do?",
    },
    {
      id: "jo-comms",
      threadId: "squad",
      channel: "chat",
      from: "jo",
      at: 360,
      choice: {
        id: "customer-comms",
        prompt: "Jo asks what to tell customers who already received a wrong invoice.",
        options: [
          {
            id: "c5-proactive",
            text: "Write to everyone who was billed wrong: the corrected invoice, the exact VAT difference, an apology, and a credit note without being asked. Better they hear it from us than from their accountant.",
            signal: "strong",
            effects: [
              { metricId: "support-tickets", delta: -4, note: "A script and a list beat ticket-by-ticket." },
              { metricId: "payment-conversion", delta: 0.2, note: "Bramble unfroze payment after Jo's call." },
              { metricId: "team-trust", delta: 2, note: "You treated the silent twelve like customers." },
            ],
            feedback:
              "You treated the quiet twelve like customers, not like tickets. Support had a script and a list by 16:15, Bramble unfroze payment after Jo's call, and 'they told us before we asked' was said in the incident review.",
            timelineLabel: "Proactive correction to every affected customer",
            costMin: 20,
            requiresClue: "live-impact",
          },
          {
            id: "c5-hold",
            text: "Reply to the four now with an apology and a corrected invoice, and tell them we'll follow up once the postmortem is written.",
            signal: "sound",
            effects: [
              { metricId: "support-tickets", delta: -1, note: "The four got an answer." },
              { metricId: "team-trust", delta: 1, note: "Honest, if slow." },
            ],
            feedback:
              "Honest and careful with the four, and the apology is the right tone. It leaves the silent twelve in the same place until someone has time to write the follow-up — which is to say, it depends on someone remembering.",
            timelineLabel: "Answered the four, deferred the rest",
            costMin: 10,
          },
          {
            id: "c5-complainants",
            text: "Answer the four who have written in with a correction. Don't wake the rest — if they haven't noticed, we can fix it quietly when they ask.",
            signal: "weak",
            effects: [
              { metricId: "support-tickets", delta: 2, note: "The silent dozen write in later." },
              { metricId: "payment-conversion", delta: -0.2, note: "Trust in the invoice link slips." },
              { metricId: "team-trust", delta: -2, note: "A quiet fix is how March grew." },
            ],
            feedback:
              "Quiet fixes are how March became eleven days of bad invoices. The dozen who had not opened their invoice yet heard nothing; when one compared notes with their accountant on Thursday, the story became 'they knew and did not say'.",
            timelineLabel: "Corrected only the complainants",
            costMin: 5,
          },
          {
            id: "c5-downplay",
            text: "Send a short note saying a rounding issue has been fixed and the invoice is now correct. No numbers, no alarm.",
            signal: "risky",
            effects: [
              { metricId: "support-tickets", delta: 2, note: "Two customers asked for the incident report." },
              { metricId: "payment-conversion", delta: -0.1, note: "Evasive wording costs confidence." },
              { metricId: "team-trust", delta: -2, note: "Jo spent the afternoon repairing the note." },
            ],
            feedback:
              "Customers who had already done the sums read 'rounding issue' as evasive. Two replied asking for a copy of the incident report, and Jo spent the afternoon repairing what the note implied.",
            timelineLabel: "Sent a vague 'rounding issue' note",
            costMin: 10,
          },
        ],
        unanswered: {
          signal: "weak",
          effects: [
            { metricId: "support-tickets", delta: 2, note: "Nobody contacted the silent twelve." },
            { metricId: "payment-conversion", delta: -0.1, note: "Affected customers stayed in the dark." },
            { metricId: "team-trust", delta: -2, note: "Jo waited for a decision that never came." },
          ],
          feedback:
            "Jo sent the four who wrote in a holding reply and waited for a decision that never came. Nobody contacted the dozen who had not noticed yet.",
        },
      },
      text: "@you — 2.14.1 is live, so invoices from now on are right. What do I tell the customers who already got a bad one? Four have written in. Do I proactively correct everyone else, or only answer the ones who have complained? I don't want to start a panic, but I don't want someone finding out from their accountant either.",
    },
    {
      id: "priya-freeze",
      threadId: "squad",
      channel: "chat",
      from: "priya",
      at: 420,
      choice: {
        id: "release-freeze",
        prompt: "Priya wants to know whether to ship the dunning-email PR tonight now that the hotfix is out.",
        options: [
          {
            id: "c6-hold",
            text: "Hold it. Today's release has already had one money-path failure; #418 goes out on tomorrow's 10:00 train with a normal test pass. March started with a second change riding a hotfix.",
            signal: "strong",
            effects: [{ metricId: "team-trust", delta: 1, note: "Held the line a second time." }],
            feedback:
              "You held the line a second time. #418 is good work and it will convert just as well after a normal night's test pass — and it will not be the change someone blames when the next thing breaks.",
            timelineLabel: "Held #418 for tomorrow's train",
            costMin: 5,
            requiresClue: "postmortem",
            flags: { releaseFrozen: true },
          },
          {
            id: "c6-flag",
            text: "Take it, but behind its own flag — off for everyone until tomorrow morning's check.",
            signal: "sound",
            effects: [
              { metricId: "payment-conversion", delta: 0.1, note: "A flagged start for the dunning copy." },
              { metricId: "team-trust", delta: 1, note: "A careful yes." },
            ],
            feedback:
              "A separate flag keeps the blast radius small enough for Priya to accept, and tomorrow's check catches what tonight's would not. It still leaves two changes on a branch that carried an incident today.",
            timelineLabel: "Took #418 behind its own flag",
            costMin: 10,
          },
          {
            id: "c6-ship",
            text: "Take it — the fix is verified and #418 is only copy. Let's not lose the week.",
            signal: "risky",
            effects: [
              { metricId: "rollbacks", delta: 1, note: "The dunning job forced a rollback at 18:10." },
              { metricId: "invoice-errors", delta: 1.2, note: "The rollback took the VAT fix with it." },
              { metricId: "payment-conversion", delta: 0.1, note: "A short-lived gain before rollback." },
              { metricId: "team-trust", delta: -2, note: "Priya was on the phone to Marcus by 18:30." },
            ],
            feedback:
              "Two changes on one branch, on the day the first one broke. At 18:10 the dunning job started sending duplicate reminders; the only safe move was a rollback, and it took the VAT fix with it. Priya was on the phone to Marcus by 18:30.",
            timelineLabel: "Shipped #418 on the hotfix",
            costMin: 5,
          },
          {
            id: "c6-marcus",
            text: "Ask Marcus — it's their feature, they should decide whether it ships tonight.",
            signal: "weak",
            effects: [{ metricId: "team-trust", delta: -1, note: "The owner of the fix didn't make the call." }],
            feedback:
              "Marcus would have said ship. Priya ended up making the call herself and held the branch; the freeze went out without an answer from the person who owned the fix.",
            timelineLabel: "Left the call to Marcus",
            costMin: 5,
          },
        ],
        unanswered: {
          signal: "weak",
          effects: [{ metricId: "team-trust", delta: -2, note: "The branch froze without a decision from you." }],
          feedback:
            "Priya read the silence as a no and held #418. Marcus chased you both for an answer that never came, and the branch froze at 17:00 without a decision from the fix owner.",
        },
      },
      text: "We're on 2.14.1 at 100% now and the sample invoices are reconciled; I'm freezing the release branch at 17:00. Marcus is asking whether #418 can still go out tonight on the back of the hotfix — you owned the fix, so it's your call: should I take it, or hold it for tomorrow's 10:00 train?",
    },
  ],

  tasks: [
    {
      id: "fix-vat-calculation",
      title: "Fix the VAT calculation in src/invoices/total.ts",
      detail:
        "INV-2041 was billed £680.00 VAT on a £3,301.20 net; the customer expects £660.24. 2.14's per-line VAT change is the suspect. Fix src/invoices/total.ts so VAT is calculated from the rounded net line, then submit the file.",
      priority: "urgent",
      arrivedAt: 0,
      dueAt: 150,
      tool: "code",
      completion: {
        type: "code-check",
        fileId: "invoice-total",
        mustMatch: ["lineNet\\(line\\)\\s*\\*\\s*line\\.vatRate|line\\.vatRate\\s*\\*\\s*lineNet\\(line\\)"],
        mustNotMatch: ["Math\\.round\\(\\s*line\\.unitPrice", "unitVat\\s*\\*\\s*line\\.quantity"],
        hint: "lineVat should use the existing lineNet helper: round the net line once, then apply line.vatRate and round to pence. The per-unit rounding is the bug.",
      },
      reward: [
        { metricId: "invoice-errors", delta: -2.1, note: "VAT is calculated on the net again." },
        { metricId: "support-tickets", delta: -2, note: "Support can point at a fix." },
      ],
      onMiss: [
        { metricId: "invoice-errors", delta: 1.5, note: "The bad calculation stayed on main." },
        { metricId: "support-tickets", delta: 3, note: "Tickets keep arriving." },
        { metricId: "team-trust", delta: -2, note: "Priya had to chase the fix." },
      ],
      doneLine: "VAT is calculated on the rounded net line again — the way the module header says it should be.",
      missedLine: "The bad VAT calculation stayed on main; Priya held the hotfix branch.",
    },
    {
      id: "quantify-exposure",
      title: "Quantify the VAT exposure from the error log sample",
      detail:
        "Support needs a number for the incident call. In 'Error log sample', work out the correct VAT for each of the 8 invoices (on the rounded net line) and enter the total overcharge — billed minus correct — in the TOTAL row. Positive variance means the customer was overcharged.",
      priority: "high",
      arrivedAt: 30,
      dueAt: 180,
      tool: "spreadsheet",
      completion: {
        type: "spreadsheet-cell",
        sheetId: "error-log-sample",
        cell: "H9",
        expected: 47.34,
        tolerance: 0.01,
        hint: "For each row: net = round(qty × unit price to pence); correct VAT = round(net × rate to pence). Add up billed minus correct for all eight rows and put the total in H9 (the TOTAL variance cell).",
      },
      reward: [
        { metricId: "team-trust", delta: 2, note: "Support had a number, not a hunch." },
        { metricId: "support-tickets", delta: -2, note: "The sample script answered repeat questions." },
      ],
      onMiss: [
        { metricId: "team-trust", delta: -2, note: "Sam went into the 13:30 call without a figure." },
        { metricId: "support-tickets", delta: 2, note: "Support kept working ticket by ticket." },
      ],
      doneLine: "£47.34 across the eight sampled invoices — support has a number for the incident call.",
      missedLine: "The sample was never totalled; support kept working ticket by ticket.",
    },
    {
      id: "regression-case",
      title: "Add the failing case to the pricing regression suite",
      detail:
        "Priya's checklist wants a failing case committed before a money-path hotfix ships: 40 × £82.53 at 20% should bill £660.24 VAT, not £680.00. Add it to the pricing regression suite, then mark this done.",
      priority: "high",
      arrivedAt: 90,
      dueAt: 180,
      tool: "none",
      completion: { type: "manual" },
      reward: [{ metricId: "team-trust", delta: 2, note: "The March action item, actually done." }],
      onMiss: [
        { metricId: "team-trust", delta: -2, note: "The hotfix PR went up without its regression case." },
        { metricId: "rollbacks", delta: 1, note: "An untested money path earns a rollback risk." },
      ],
      doneLine: "The failing case is in the regression suite — 40 × £82.53 at 20% now asserts £660.24.",
      missedLine: "No regression case was committed; Priya flagged the hotfix PR as incomplete.",
    },
    {
      id: "incident-postmortem",
      title: "Write the INC-216 postmortem note",
      detail:
        "Write the INC-216 postmortem note: what happened, how many invoices went out wrong before the fix, and the process change that stops a repeat. Blameless — name the missing check, not a person. Post it in #incidents, then mark this done.",
      priority: "medium",
      arrivedAt: 180,
      dueAt: 420,
      tool: "none",
      completion: { type: "manual" },
      reward: [{ metricId: "team-trust", delta: 2, note: "A blameless write-up the squad could use." }],
      onMiss: [{ metricId: "team-trust", delta: -2, note: "INC-216 sat on the board without a write-up." }],
      doneLine: "INC-216 postmortem posted: a missing regression check on a money-path refactor, and one process fix to close it.",
      missedLine: "No postmortem was posted for INC-216; the incident stays open on the board.",
    },
  ],
};
