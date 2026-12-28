import type { ScenarioDef } from "@/lib/types";

/**
 * Seed scenario: Support & Operations Associate at Bean & Bloom.
 *
 * Today is Monday 14 September. The 11 September renewal run double-charged a
 * handful of subscribers and resurrected six cancelled mandates (a gateway
 * migration). Context that changes the right answer lives in old mail and in
 * two messages that land mid-morning.
 */
export const beanBloomScenario: ScenarioDef = {
  id: "bean-bloom-support",
  title: "Support & Operations Associate — Bean & Bloom",
  role: "Support & Operations Associate",
  roleFamily: "support",
  origin: "seed",
  company: {
    name: "Bean & Bloom",
    oneLiner:
      "Speciality coffee subscription, roasted in Bristol and posted monthly to 2,480 subscribers.",
    industry: "DTC subscription retail",
    isReal: false,
    size: "10 people",
  },
  brief:
    "Bean & Bloom is a ten-person speciality coffee subscription with 2,480 subscribers and about £34k a month in recurring revenue. It's your first day owning the support queue: eleven open tickets, a refund log to total up, a roastery about to run short of its flagship Ethiopian lot, and a growth team that wants a win-back list by the afternoon.",
  recruiterBlurb:
    "Tests triage under a live queue, policy-versus-goodwill judgement on refunds, and whether the candidate reads supplier and ops context before promising customers a date.",
  colleagues: [
    {
      id: "maya",
      name: "Maya Okafor",
      role: "Head of Customer Experience",
      initials: "MO",
      tint: "amber",
    },
    {
      id: "tom",
      name: "Tom Ellery",
      role: "Roastery Operations",
      initials: "TE",
      tint: "teal",
    },
    {
      id: "priya",
      name: "Priya Raman",
      role: "Growth Lead",
      initials: "PR",
      tint: "violet",
    },
  ],
  managerId: "maya",
  workdayMinutes: 480,

  metrics: [
    {
      id: "activeSubscribers",
      label: "Active subscribers",
      value: 2480,
      format: "number",
      higherIsBetter: true,
      hint: "Paying subscribers on the last dispatch.",
    },
    {
      id: "mrr",
      label: "MRR",
      value: 34200,
      format: "currency",
      unit: "£",
      higherIsBetter: true,
      hint: "Monthly recurring revenue from active plans.",
    },
    {
      id: "refundsIssued",
      label: "Refunds issued today",
      value: 0,
      format: "currency",
      unit: "£",
      higherIsBetter: false,
      hint: "Money returned to card or bank today, including goodwill credits.",
    },
    {
      id: "atRiskAccounts",
      label: "At-risk accounts",
      value: 3,
      format: "number",
      higherIsBetter: false,
      hint: "Accounts with two missed deliveries or payments in the last 14 days that support hasn't taken on.",
    },
    {
      id: "csat",
      label: "CSAT",
      value: 82,
      format: "percent",
      higherIsBetter: true,
      hint: "Rolling seven-day score from post-ticket surveys.",
    },
    {
      id: "openTickets",
      label: "Open tickets",
      value: 11,
      format: "number",
      higherIsBetter: false,
      hint: "Inbox conversations still waiting on a first reply.",
    },
  ],

  tools: {
    sheets: [
      {
        id: "sheet-refunds",
        name: "Refund requests — today",
        columns: [
          { key: "ticket", label: "Ticket" },
          { key: "customer", label: "Customer" },
          { key: "plan", label: "Plan" },
          { key: "reason", label: "Reason" },
          { key: "amount", label: "Amount (£)" },
          { key: "myCall", label: "My call" },
        ],
        rows: [
          {
            ticket: "BB-1042",
            customer: "Helen Marsh",
            plan: "Cafe — 4 bags",
            reason: "Charged twice on 11 Sep",
            amount: 74.8,
            myCall: "",
          },
          {
            ticket: "BB-1043",
            customer: "Daniel Osei",
            plan: "Duo — 2 bags",
            reason: "Bag damaged in transit",
            amount: 19.5,
            myCall: "",
          },
          {
            ticket: "BB-1044",
            customer: "Priyanka Shah",
            plan: "Duo — 2 bags",
            reason: "Charged twice on 11 Sep",
            amount: 39,
            myCall: "",
          },
          {
            ticket: "BB-1045",
            customer: "Marcus Webb",
            plan: "Cafe — 4 bags",
            reason: "Plan paused, still charged",
            amount: 74.8,
            myCall: "",
          },
          {
            ticket: "BB-1046",
            customer: "Erin Walsh",
            plan: "Solo — 1 bag",
            reason: "Two skipped weeks, pro-rata",
            amount: 5.25,
            myCall: "",
          },
          {
            ticket: "BB-1047",
            customer: "Geoff Barnes",
            plan: "Duo — 2 bags",
            reason: "Duplicate order placed by mistake",
            amount: 39,
            myCall: "",
          },
          {
            ticket: "TOTAL",
            customer: "",
            plan: "",
            reason: "Refunds I can approve myself",
            amount: "",
            myCall: "",
          },
        ],
        editableCells: ["F1", "F2", "F3", "F4", "F5", "F6", "E7"],
      },
    ],
    files: [],
    crm: [
      {
        id: "crm-subscribers",
        name: "Subscribers",
        fields: [
          { key: "name", label: "Name" },
          { key: "plan", label: "Plan" },
          { key: "mrr", label: "MRR (£)" },
          { key: "status", label: "Status" },
          { key: "risk_flag", label: "Risk flag" },
          { key: "priority", label: "Priority" },
        ],
        records: [
          {
            id: "sub-2041",
            name: "Helen Marsh",
            plan: "Cafe — 4 bags",
            mrr: 37.4,
            status: "active",
            risk_flag: "none",
            priority: "normal",
          },
          {
            id: "sub-2077",
            name: "Daniel Osei",
            plan: "Duo — 2 bags",
            mrr: 19.5,
            status: "active",
            risk_flag: "none",
            priority: "normal",
          },
          {
            id: "sub-2103",
            name: "Aisha Bello",
            plan: "Duo — 2 bags",
            mrr: 19.5,
            status: "active",
            risk_flag: "none",
            priority: "normal",
          },
          {
            id: "sub-2118",
            name: "Geoff Barnes",
            plan: "Duo — 2 bags",
            mrr: 19.5,
            status: "active",
            risk_flag: "watch",
            priority: "normal",
          },
          {
            id: "sub-2126",
            name: "Marcus Webb",
            plan: "Cafe — 4 bags",
            mrr: 37.4,
            status: "paused",
            risk_flag: "watch",
            priority: "normal",
          },
          {
            id: "sub-2130",
            name: "Ruth Adeyemi",
            plan: "Solo — 1 bag",
            mrr: 10.5,
            status: "cancelled",
            risk_flag: "none",
            priority: "normal",
          },
        ],
        editableFields: ["risk_flag", "priority"],
      },
    ],
  },

  clues: [
    {
      id: "clue-refund-policy",
      label: "Refund limits: under £60 you approve alone, £60+ needs Maya",
      where: "Inbox · Refund policy — quick refresher",
    },
    {
      id: "clue-guji-date",
      label: "Guji lot lands 22 Sept, roastery 23rd — nothing else Ethiopian till October",
      where: "Inbox · Guji Washed lot — delivery schedule",
    },
    {
      id: "clue-churn-threshold",
      label: "At-risk = two failed deliveries or payments in 14 days; a save call, not a template",
      where: "Chat · Maya Okafor, 12:00",
    },
    {
      id: "clue-mandate-run",
      label: "Six cancelled mandates came back live and were charged on 11 Sept",
      where: "Chat · Maya Okafor, 13:30",
    },
  ],

  threads: [
    {
      id: "th-maya",
      channel: "chat",
      title: "Maya Okafor",
      subtitle: "Head of Customer Experience",
    },
    {
      id: "th-team",
      channel: "chat",
      title: "Roastery & Ops",
      subtitle: "Tom Ellery · Priya Raman",
    },
    {
      id: "th-supplier",
      channel: "email",
      title: "Guji Washed lot — delivery schedule",
      subtitle: "Ardent Green Coffee · Ravi Menon",
    },
    {
      id: "th-policy",
      channel: "email",
      title: "Refund policy — quick refresher",
      subtitle: "Maya Okafor · sent to support@beanandbloom.co.uk",
    },
    {
      id: "th-helen",
      channel: "email",
      title: "Charged twice for September",
      subtitle: "helen.marsh@gmail.com",
    },
    {
      id: "th-ruth",
      channel: "email",
      title: "Cancelled in August — charged in September",
      subtitle: "ruth.adeyemi@gmail.com",
    },
  ],

  messages: [
    /* ---------------------------- history ---------------------------- */
    {
      id: "m-guji-chase",
      threadId: "th-supplier",
      channel: "email",
      from: "tom@beanandbloom.co.uk",
      fromName: "Tom Ellery",
      at: -7200,
      text: "Hi Ravi, Chasing the Guji Washed — we've 18kg left and the Ethiopian slot on the rota is Monday 21st. The lot was due into Felixstowe on Tuesday 15th; is it still on track? If it's slipped I need to know before I lock the roast plan. Cheers, Tom",
    },
    {
      id: "m-policy",
      threadId: "th-policy",
      channel: "email",
      from: "maya@beanandbloom.co.uk",
      fromName: "Maya Okafor",
      at: -3840,
      clueId: "clue-refund-policy",
      text: "Team — a reminder now that you're issuing refunds without me copied in. Under £60: approve it and issue it yourself, same day, no need to ask. £60 or over: message me the order number before anything goes out; I approve within the hour unless I'm in cupping, in which case Tom has the logins. 'Same day' means same day — don't tell a customer it's done until it's actually back on their card. And if a customer says they cancelled and was still charged, treat it as a complaint, not a refund request: flag it to me. Maya",
    },
    {
      id: "m-guji-date",
      threadId: "th-supplier",
      channel: "email",
      from: "ravi@ardentgreen.co.uk",
      fromName: "Ravi Menon",
      at: -4020,
      clueId: "clue-guji-date",
      text: "Hi Tom, Update on contract AG-4471: the Guji Washed (12 x 60kg) now lands at Felixstowe on Tuesday 22 September — it was transshipped in Djibouti after the vessel change. We'll have it to the roastery on Wednesday 23rd. Nothing else Ethiopian arrives before the Yirgacheffe on 6 October, so plan on this being your only Ethiopian lot for a while. Sorry for the short notice. Ravi",
    },

    /* -------------------------- morning ----------------------------- */
    {
      id: "m-0920",
      threadId: "th-maya",
      channel: "chat",
      from: "maya",
      fromName: "Maya Okafor",
      at: 20,
      text: "Morning! Proper first shift on the queue today — 11 open tickets and I'm in cupping till 11. Priya's chasing a win-back list for this afternoon and Tom's two down in the roastery, so expect the day to pull you three ways. Before it starts pulling: how are you going to run it?",
      choice: {
        id: "choice-run-the-day",
        prompt: "Maya wants your plan before the day starts pulling. How do you run the queue?",
        options: [
          {
            id: "plan-revenue-risk",
            text: "Rank by revenue at risk: failed deliveries and the over-limit refunds first, then the rest by age. I'll tell you which two need your sign-off before 11.",
            signal: "strong",
            timelineLabel: "Triaged the queue by revenue at risk",
            effects: [
              {
                metricId: "openTickets",
                delta: -2,
                note: "Triage moves the queue, not just the clock",
              },
              {
                metricId: "csat",
                delta: 1,
                note: "The loud tickets get a proper first reply",
              },
            ],
            feedback:
              "Right order of operations. Eleven tickets isn't a first-come problem: a Cafe subscriber charged twice and anyone on a second missed delivery outrank a late-bag grumble, and you've given Maya the exceptions before she's back at her desk.",
            costMin: 10,
          },
          {
            id: "plan-sweep-then-order",
            text: "One sweep for anything urgent, then work the rest oldest-first. I'll keep an eye out for the refunds as they come in.",
            signal: "sound",
            timelineLabel: "Swept for urgent tickets, then worked oldest-first",
            effects: [
              {
                metricId: "openTickets",
                delta: -1,
                note: "A steady pass through the queue",
              },
              {
                metricId: "csat",
                delta: 1,
              },
            ],
            feedback:
              "Solid, and 'urgent' will catch the obvious ones. It's a looser net than ranking by revenue at risk, though — the quiet Cafe account on its second wrong charge doesn't look urgent at 9:20.",
            costMin: 10,
          },
          {
            id: "plan-answer-everything",
            text: "Answer every chat and email the moment it lands, so nobody's waiting on us.",
            signal: "weak",
            timelineLabel: "Answered everything as it landed",
            effects: [
              {
                metricId: "openTickets",
                delta: -1,
              },
              {
                metricId: "csat",
                delta: 1,
                note: "Quick replies on the small stuff",
              },
              {
                metricId: "atRiskAccounts",
                delta: 1,
                note: "The second missed delivery goes unowned",
              },
            ],
            feedback:
              "Responsive, not prioritised. You'll close a few small tickets and every interrupter sets the agenda — which is how a second missed delivery and a £74.80 duplicate charge are still sitting there when Maya looks up.",
          },
          {
            id: "plan-start-with-growth",
            text: "Get Priya's win-back list done first — growth is where the money is, and the inbox isn't going anywhere.",
            signal: "risky",
            timelineLabel: "Started on the win-back list, left the queue",
            effects: [
              {
                metricId: "openTickets",
                delta: 1,
                note: "The queue waits while the list gets built",
              },
              {
                metricId: "csat",
                delta: -1,
              },
              {
                metricId: "atRiskAccounts",
                delta: 1,
                note: "Nobody picks up the saves",
              },
            ],
            feedback:
              "Growth likes the enthusiasm; the queue doesn't. Two refunds breach the one-day promise, nothing gets triaged, and a win-back list compiled before anyone's spoken to a customer is just a spreadsheet. You can help Priya at 2.",
          },
        ],
        unanswered: {
          signal: "weak",
          effects: [
            { metricId: "openTickets", delta: 1 },
            { metricId: "csat", delta: -1 },
          ],
          feedback:
            "Maya gets no answer, assumes you're firefighting, and starts chasing you for status by 11. The queue gets your time but not your judgement.",
        },
      },
    },
    {
      id: "m-1000",
      threadId: "th-helen",
      channel: "email",
      from: "helen.marsh@gmail.com",
      fromName: "Helen Marsh",
      at: 60,
      text: "Hi, I ordered my usual Cafe box on Friday 11 September and it's been taken from my account twice — two payments of £37.40, £74.80 altogether. I've got the statement in front of me. I'd like the duplicate refunded, please. I don't need an apology, I just want the money back. Helen Marsh (account 2041)",
      choice: {
        id: "choice-double-charge",
        prompt:
          "Helen has been charged twice for her Cafe box. How do you handle the £74.80?",
        options: [
          {
            id: "refund-escalate-flag",
            requiresClue: "clue-refund-policy",
            text: "Reply within the hour: confirmed duplicate, £74.80, order number to Maya for sign-off, refund out today — and flag the duplicate mandate to finance so it can't charge her twice again.",
            signal: "strong",
            timelineLabel: "Escalated Helen's £74.80 for sign-off, promised same-day",
            effects: [
              {
                metricId: "refundsIssued",
                delta: 74.8,
                note: "Owed to Helen, issued through the proper route",
              },
              {
                metricId: "csat",
                delta: 2,
                note: "A date, not a holding line",
              },
              {
                metricId: "openTickets",
                delta: -1,
              },
            ],
            feedback:
              "Owed, over your limit, and handled in the right order: the sign-off goes to Maya with the order number, Helen still gets a same-day promise, and the mandate behind the second charge is reported. That last bit is what stops it happening to her again in October.",
            costMin: 15,
          },
          {
            id: "refund-escalate-silent",
            text: "Send the order number to Maya for sign-off and tell Helen it's in hand — without promising a date I can't control.",
            signal: "sound",
            timelineLabel: "Escalated for sign-off, gave Helen no date",
            effects: [
              {
                metricId: "refundsIssued",
                delta: 74.8,
              },
              {
                metricId: "csat",
                delta: 1,
              },
              {
                metricId: "openTickets",
                delta: -1,
              },
            ],
            feedback:
              "Compliant, and it will get done today. The gap is the customer: 'in hand' with no date is the reply that buys you a second email at four o'clock. You know Maya approves within the hour — say so.",
            costMin: 10,
          },
          {
            id: "refund-quote-terms",
            text: "Reply that subscription charges are taken on dispatch and we don't refund boxes that have already been dispatched.",
            signal: "weak",
            timelineLabel: "Quoted the T&Cs at a double-charged customer",
            effects: [
              {
                metricId: "csat",
                delta: -4,
                note: "Helen takes it to her bank and to Trustpilot",
              },
              {
                metricId: "openTickets",
                delta: -1,
              },
              {
                metricId: "atRiskAccounts",
                delta: 1,
              },
            ],
            feedback:
              "Wrong on the facts: a duplicate authorisation isn't a subscription charge. Quoting T&Cs at someone who's been overcharged £74.80 turns a ticket into a chargeback, a £12 fee and a review that says Bean & Bloom took £74.80 for one box of coffee.",
          },
          {
            id: "refund-bypass",
            text: "Refund the £74.80 now and tell her it's on its way back — she's clearly owed it, and it's one less thing waiting on Maya.",
            signal: "risky",
            timelineLabel: "Refunded £74.80 without sign-off",
            effects: [
              {
                metricId: "refundsIssued",
                delta: 74.8,
              },
              {
                metricId: "csat",
                delta: 2,
              },
              {
                metricId: "openTickets",
                delta: -1,
              },
              {
                metricId: "atRiskAccounts",
                delta: 1,
                note: "Duplicate mandate left live",
              },
            ],
            feedback:
              "She's owed it and she'll be pleased today — but you've gone over Maya's limit on the day she told you where it sits, and the duplicate mandate is still live, so there's a fair chance Helen is back in this inbox in October. A two-minute message to Maya was the whole cost of doing it properly.",
            flags: { signOffBypassed: true },
            costMin: 5,
          },
        ],
        unanswered: {
          signal: "weak",
          effects: [
            { metricId: "csat", delta: -2 },
            { metricId: "openTickets", delta: 1 },
            { metricId: "atRiskAccounts", delta: 1 },
          ],
          feedback:
            "Helen hears nothing all day. By the evening she's filed a chargeback with her bank and posted the statement on Trustpilot — the £74.80 is still owed, plus the fee, plus the damage.",
        },
      },
    },
    {
      id: "m-1045",
      threadId: "th-team",
      channel: "chat",
      from: "tom",
      fromName: "Tom Ellery",
      at: 105,
      text: "Morning. Guji problem: we're down to 18kg, which covers today's roast and nothing after. Next Ethiopian slot on the rota is Monday 21st, and the new lot is somewhere between the port and us — Ravi's emailed an update I haven't read yet. I've got 24kg of Yirgacheffe in the warehouse and two ways to go: put Yirgacheffe in the Guji bags for the 21st dispatch and switch back when the lot lands, or hold the slot and tell Guji subscribers their bag is late. You own the subscriber message. Which way?",
      choice: {
        id: "choice-guji-dispatch",
        prompt:
          "Tom needs your call on the 21 September Ethiopian slot. What do you tell him?",
        options: [
          {
            id: "guji-one-week-sub",
            requiresClue: "clue-guji-date",
            text: "One dispatch, not a fortnight: the lot reaches the roastery on the 23rd. Yirgacheffe in the Guji bags for the 21st, Guji back on the 28th — and I'll email subscribers the exact dates today.",
            signal: "strong",
            timelineLabel: "Yirgacheffe for one dispatch, Guji back on the 28th",
            effects: [
              {
                metricId: "csat",
                delta: 2,
                note: "A good Ethiopian and a date to hold them to",
              },
              {
                metricId: "openTickets",
                delta: -1,
                note: "Nobody has to write in to ask when",
              },
            ],
            feedback:
              "You've read Ravi's email and priced the gap correctly: one dispatch, then Guji is back. Yirgacheffe is a decent Ethiopian stand-in rather than a silent switch to something else, and because you can give a date, nobody needs to email you for one.",
            costMin: 10,
          },
          {
            id: "guji-sub-open-ended",
            text: "Run the Yirgacheffe from the 21st and switch back once the lot's actually on the roastery floor — don't promise a date we don't have.",
            signal: "sound",
            timelineLabel: "Yirgacheffe substitution with no switch-back date",
            effects: [
              { metricId: "csat", delta: 1 },
              {
                metricId: "openTickets",
                delta: 1,
                note: "'Any news?' replies start arriving",
              },
            ],
            feedback:
              "Honest and safe: a good Ethiopian rather than an empty letterbox, and no date you can't stand behind. The missing date is what costs you — 'we'll let you know' turns into a week of 'any news?' replies, and those land on you.",
          },
          {
            id: "guji-hold-slot",
            text: "Hold the Ethiopian slot and put nothing in the Guji bags this week — better to be late than to put Yirgacheffe in a flagship bag.",
            signal: "weak",
            timelineLabel: "Held the slot, left subscribers without a bag",
            effects: [
              { metricId: "csat", delta: -2 },
              {
                metricId: "openTickets",
                delta: 2,
                note: "Empty letterboxes, lots of email",
              },
              {
                metricId: "atRiskAccounts",
                delta: 1,
                note: "A missed dispatch is a failed delivery",
              },
            ],
            feedback:
              "Purist, and wrong. You've held a slot to protect a name while subscribers get an empty letterbox — and a missed dispatch counts against us the same way a missed payment does. Under our own at-risk line, a second miss makes them a save call.",
          },
          {
            id: "guji-promise-next-week",
            text: "Tell them the Guji is back next week and run the Yirgacheffe on the 21st — people cope with a week, they don't cope with silence.",
            signal: "risky",
            timelineLabel: "Promised a Guji return date that can't be met",
            effects: [
              {
                metricId: "csat",
                delta: -3,
                note: "Subscribers told to expect Guji on the 28th",
              },
              {
                metricId: "openTickets",
                delta: 2,
              },
            ],
            feedback:
              "It won't be back next week: it lands on the 22nd and reaches the roastery on the 23rd. Subscribers told to expect Guji on the 28th get another Yirgacheffe instead, and the ones who took you at your word are exactly the ones who cancel.",
          },
        ],
        unanswered: {
          signal: "weak",
          effects: [
            { metricId: "csat", delta: -1 },
            { metricId: "openTickets", delta: 1 },
            { metricId: "atRiskAccounts", delta: 1 },
          ],
          feedback:
            "Tom waits, then locks the rota without you and holds the slot by default. Guji subscribers get no bag on the 21st and no explanation, and two of them write in to ask whether we've gone under.",
        },
      },
    },
    {
      id: "m-1200",
      threadId: "th-maya",
      channel: "chat",
      from: "maya",
      fromName: "Maya Okafor",
      at: 180,
      clueId: "clue-churn-threshold",
      text: "Before Priya's export: the at-risk line we use is two failed deliveries or failed payments in the last 14 days, or a cancellation we haven't processed. One slip is normal; two is a save call, not a template. When you take one on, set risk_flag to 'at-risk' so Priya's list and my Friday report agree. Priya pulls the list at 3, so anything you flag before then is on it.",
    },
    {
      id: "m-1230",
      threadId: "th-team",
      channel: "chat",
      from: "tom",
      fromName: "Tom Ellery",
      at: 210,
      text: "Just off the phone with Aisha Bello — second delivery in a row hasn't turned up. She was calm, but she asked me straight whether she should just cancel, and I don't think she was fishing. I've re-sequenced her Duo for tomorrow's van. Ticket's still open on my side. Want it back, or shall I close it?",
      choice: {
        id: "choice-aisha-save",
        prompt:
          "Aisha Bello has had a second missed delivery and is asking whether to cancel. What do you do?",
        options: [
          {
            id: "aisha-call-save",
            requiresClue: "clue-churn-threshold",
            text: "I'll take the ticket and ring her before 3 — apology, a free bag in tomorrow's van, and her record set to at-risk. Two misses is a save call — she's £234 a year and she asked for someone to talk to.",
            signal: "strong",
            timelineLabel: "Took Aisha's ticket, called her, flagged at-risk",
            effects: [
              {
                metricId: "csat",
                delta: 2,
                note: "A save call, not a template",
              },
              {
                metricId: "atRiskAccounts",
                delta: -1,
                note: "Aisha is taken on before the export",
              },
            ],
            feedback:
              "That's the definition used properly: two misses means a save call, and a customer asking 'should I cancel?' is usually asking to be talked out of it. Taking the ticket yourself before Priya's export keeps her off the churn list and on the save list.",
            costMin: 25,
          },
          {
            id: "aisha-template-credit",
            text: "Send the apology template with a £10 credit and free delivery on the next bag — the re-sequenced parcel is already on its way.",
            signal: "sound",
            timelineLabel: "Sent the template, a £10 credit and free delivery",
            effects: [
              { metricId: "csat", delta: 1 },
              { metricId: "openTickets", delta: -1 },
            ],
            feedback:
              "Not wrong, and the credit is a reasonable gesture. But she's had two misses and asked a direct question about cancelling, and a template answers a different question. At £19.50 a month she's worth a phone call, and Tom was halfway there on the phone anyway.",
          },
          {
            id: "aisha-leave-with-tom",
            text: "Leave it with Tom — he's re-sequenced the bag, so the problem's solved. Close the ticket.",
            signal: "weak",
            timelineLabel: "Closed the ticket and left it with Tom",
            effects: [
              { metricId: "csat", delta: -2 },
              {
                metricId: "activeSubscribers",
                delta: -1,
                note: "Aisha cancels the following week",
              },
              { metricId: "mrr", delta: -19.5 },
            ],
            feedback:
              "The parcel is fixed; the relationship isn't. She asked whether to cancel and got a re-sequenced delivery instead of a reply. A week later the cancellation email arrives and the £19.50 a month goes with it — after a save call would have cost you twenty minutes.",
          },
          {
            id: "aisha-cancel-it",
            text: "Cancel the account and refund the two missed bags — she's given us two chances and we can't keep throwing coffee at a bad address.",
            signal: "risky",
            timelineLabel: "Read it as a cancellation and closed the account",
            effects: [
              { metricId: "csat", delta: -1 },
              {
                metricId: "activeSubscribers",
                delta: -1,
                note: "A two-year subscriber closed",
              },
              { metricId: "mrr", delta: -19.5 },
            ],
            feedback:
              "You've read 'should I just cancel?' as a cancellation. It's an invitation to be talked out of one — her address has been fine for two years; our courier missed it twice. Closing a two-year account is the one move on this list you can't undo.",
          },
        ],
        unanswered: {
          signal: "weak",
          effects: [
            { metricId: "csat", delta: -1 },
            { metricId: "openTickets", delta: 1 },
          ],
          feedback:
            "Tom closes the ticket as he suggested. Aisha hears nothing back from support, which answers her question for her.",
        },
      },
    },
    {
      id: "m-1330",
      threadId: "th-maya",
      channel: "chat",
      from: "maya",
      fromName: "Maya Okafor",
      at: 270,
      clueId: "clue-mandate-run",
      text: "Finance have been through the 11 September renewal run: six mandates cancelled over the summer came back live and were charged. Same migration mess as the duplicate charges. Tom's pulling the list. If an ex-subscriber tells you they've been charged since cancelling, you can refund it today without waiting for me — and if they ask whether they're the only one, they aren't. Full wording and the fix go out tomorrow morning.",
    },
    {
      id: "m-1400",
      threadId: "th-team",
      channel: "chat",
      from: "priya",
      fromName: "Priya Raman",
      at: 300,
      text: "Win-back time. I've got 20% off for three months going out at 4:30 — audience is everyone who's cancelled or lapsed in the last 90 days plus anyone flagged at-risk, about 60 people. Can you confirm the audience and the code? I'll take the names from your CRM flags.",
      choice: {
        id: "choice-winback-audience",
        prompt:
          "Priya wants 20% off for three months to about 60 people at 4:30. What do you confirm?",
        options: [
          {
            id: "winback-split",
            requiresClue: "clue-mandate-run",
            text: "Take the six people charged after cancelling off the send — they need a refund and an apology, not 20% off. Priya's exit reasons split the rest: code to the price-led lapsed, and I'll ring the at-risk ones myself.",
            signal: "strong",
            timelineLabel: "Split the send: code to price-led lapsed, calls for at-risk",
            effects: [
              {
                metricId: "activeSubscribers",
                delta: 6,
                note: "Six lapsed subscribers reactivate",
              },
              {
                metricId: "mrr",
                delta: 90,
                note: "About £90/mo back even at 20% off",
              },
              {
                metricId: "atRiskAccounts",
                delta: -1,
                note: "A call does what a coupon can't",
              },
            ],
            feedback:
              "The right audience, split three ways. A discount can't fix a charge taken after cancellation — sending one to someone who's just been wrongly billed reads as a ransom note. The price-led lapsed are the only group a code actually moves (six back, about £90 a month even at 20% off), and the delivery-led at-risk get a call instead.",
            costMin: 15,
          },
          {
            id: "winback-all-60",
            text: "Send it to all 60 as planned — a 20% code is cheap against losing someone, and I don't want to lose the momentum.",
            signal: "sound",
            timelineLabel: "Approved the full 60-person send",
            effects: [
              {
                metricId: "mrr",
                delta: -190,
                note: "Discount spread across all 60",
              },
              {
                metricId: "csat",
                delta: -1,
                note: "The wrongly-charged six get marketed at",
              },
            ],
            feedback:
              "Cheap-ish and broadly harmless, but it's a blank net: it lands on the six who were charged after cancelling, a day before their refunds, and the delivery-led at-risk get a coupon where they needed an apology. About £190 of margin a month, and at least one reply that begins 'I cancelled on 7 August…'",
          },
          {
            id: "winback-at-risk-only",
            text: "Send it to the flagged at-risk accounts only — the lapsed lot left for a reason, and we shouldn't be discounting people who've already gone.",
            signal: "weak",
            timelineLabel: "Restricted the send to at-risk accounts",
            effects: [
              {
                metricId: "mrr",
                delta: -40,
                note: "Discount spent on the wrong segment",
              },
            ],
            feedback:
              "Wrong end of the list. The at-risk accounts are still paying and still missing deliveries — 20% off a box that doesn't arrive fixes nothing. The lapsed-on-price are exactly who a code wins back, and you've written them off.",
          },
          {
            id: "winback-whole-base",
            text: "Send the 20% code to the whole base so nobody at-risk gets missed — 2,480 people, and we can stop worrying about picking the list.",
            signal: "risky",
            timelineLabel: "Sent 20% off to all 2,480 subscribers",
            effects: [
              {
                metricId: "mrr",
                delta: -400,
                note: "Margin given away across the whole base",
              },
            ],
            feedback:
              "Twenty per cent to 2,480 people to reach about forty. Even at a one-in-ten redemption that's roughly £400 a month of margin gone on customers who'd have paid full price, and the wrongly-charged six get a coupon the day before their refunds. Segmentation isn't politeness; it's the difference between a £190 send and a £400 leak.",
          },
        ],
        unanswered: {
          signal: "weak",
          effects: [
            { metricId: "mrr", delta: -190 },
            { metricId: "csat", delta: -1 },
          ],
          feedback:
            "Priya confirms the audience herself and sends to all 60 at 4:30. The six who were charged after cancelling get 20% off the day before their refunds go out, and two of them reply to ask what on earth is going on.",
        },
      },
    },
    {
      id: "m-1530",
      threadId: "th-ruth",
      channel: "email",
      from: "ruth.adeyemi@gmail.com",
      fromName: "Ruth Adeyemi",
      at: 390,
      text: "Hello, I cancelled my subscription on 7 August and had an email confirming it. On 11 September £10.50 was taken from my account. I rang the number on your website and got no answer, so I've asked my bank to block you. Please refund the £10.50, and please tell me how many other people this has happened to. Ruth Adeyemi",
      choice: {
        id: "choice-cancelled-charge",
        prompt:
          "Ruth Adeyemi was charged after cancelling in August. How do you reply?",
        options: [
          {
            id: "ruth-refund-honest",
            requiresClue: "clue-mandate-run",
            text: "Refund the £10.50 today under my own limit, confirm her mandate is cancelled in writing, and tell her plainly she isn't the only one — six cancelled mandates were charged on the 11th, and we're fixing it.",
            signal: "strong",
            timelineLabel: "Refunded Ruth same day and told her about the six",
            effects: [
              {
                metricId: "refundsIssued",
                delta: 10.5,
                note: "Inside your limit, so it goes back today",
              },
              {
                metricId: "csat",
                delta: 3,
                note: "Straight answer to the question she asked",
              },
              { metricId: "openTickets", delta: -1 },
            ],
            feedback:
              "Right on every count: it's inside your £60 limit so it goes back today without waiting for Maya, the mandate is confirmed cancelled in writing, and you answered the question she actually asked — six, not one. She's already been to her bank; being told the truth quickly is the only thing left that might stop her telling everyone.",
            costMin: 15,
          },
          {
            id: "ruth-refund-vague",
            text: "Refund the £10.50 today and apologise; say we're looking into how it happened and I'll come back on the wider picture.",
            signal: "sound",
            timelineLabel: "Refunded today but dodged the 'how many others' question",
            effects: [
              { metricId: "refundsIssued", delta: 10.5 },
              { metricId: "csat", delta: 1 },
              { metricId: "openTickets", delta: -1 },
            ],
            feedback:
              "The refund is right and fast. But she asked how many others, and 'we're looking into it' is a non-answer about something you already know: six accounts, one migration, fix going out tomorrow. You don't have to publish the list to answer honestly.",
          },
          {
            id: "ruth-quote-terms",
            text: "Reply that cancellations take 30 days to take effect, so the September charge was valid.",
            signal: "weak",
            timelineLabel: "Told her the charge was valid",
            effects: [
              {
                metricId: "csat",
                delta: -4,
                note: "Chargeback plus a public complaint",
              },
              { metricId: "openTickets", delta: -1 },
            ],
            feedback:
              "That's not what happened: she cancelled on 7 August and got confirmation, and the 11 September run took the money because the migration left her mandate live. She's already asked her bank to block the debit — a chargeback costs the £10.50, a £12 fee and a complaint note, and your reply is a screenshot waiting to happen.",
          },
          {
            id: "ruth-buy-peace",
            text: "Refund the £10.50 and send £30 by way of apology to smooth it over — don't go into the other accounts, just get her off the review pages.",
            signal: "risky",
            timelineLabel: "Paid £40.50 to make it go away",
            effects: [
              {
                metricId: "refundsIssued",
                delta: 40.5,
                note: "£30 of it wasn't owed to anyone",
              },
              { metricId: "csat", delta: 2 },
              { metricId: "openTickets", delta: -1 },
            ],
            feedback:
              "£40.50 of goodwill and no answer to her question. She asked how many other people were charged; £30 doesn't say, and she's already telling people on Trustpilot. You've also bought nothing: the six will surface next week, and then the question is why support knew and stayed quiet.",
            flags: { quietFix: true },
          },
        ],
        unanswered: {
          signal: "weak",
          effects: [
            { metricId: "csat", delta: -3 },
            { metricId: "openTickets", delta: 1 },
          ],
          feedback:
            "Ruth gets nothing back. Her bank's block goes through, the chargeback lands at £10.50 plus a £12 fee, and she posts the cancellation email alongside the charge on Trustpilot with 'support never replied'.",
        },
      },
    },
  ],

  tasks: [
    {
      id: "task-refund-log",
      title: "Complete the refund exposure for finance",
      detail:
        "Finance closes this morning's refund position at 11:30. Add up the requests on the Refund requests sheet that fall inside your sign-off limit and put the total in the TOTAL row ('Refunds I can approve myself').",
      priority: "high",
      arrivedAt: 0,
      dueAt: 150,
      tool: "spreadsheet",
      completion: {
        type: "spreadsheet-cell",
        sheetId: "sheet-refunds",
        cell: "E7",
        expected: 102.75,
        tolerance: 0.01,
        hint: "Four of the six requests are inside your limit — the two £74.80 Cafe cases aren't. Total the other four (19.50 + 39.00 + 5.25 + 39.00).",
      },
      reward: [
        {
          metricId: "openTickets",
          delta: -1,
          note: "The within-limit total is with finance before the cut-off",
        },
      ],
      onMiss: [
        {
          metricId: "openTickets",
          delta: 1,
          note: "The 11:30 position went without the total",
        },
        { metricId: "csat", delta: -1 },
      ],
      doneLine: "Refund exposure logged — finance has the within-limit total of £102.75.",
      missedLine: "The 11:30 payment check ran without your refund total.",
    },
    {
      id: "task-guji-note",
      title: "Send Guji subscribers their next-bag note",
      detail:
        "Tom needs to lock the Monday roast plan, so the subscriber note has to be out today. Whatever you've agreed with him, email the Guji subscribers from the support address and explain what's in their next bag.",
      priority: "high",
      arrivedAt: 105,
      dueAt: 165,
      tool: "none",
      completion: { type: "manual" },
      reward: [
        {
          metricId: "openTickets",
          delta: -1,
          note: "The Guji email goes out before anyone has to ask",
        },
      ],
      onMiss: [
        {
          metricId: "csat",
          delta: -1,
          note: "Guji subscribers heard nothing until they asked",
        },
        { metricId: "openTickets", delta: 1 },
      ],
      doneLine: "Note sent to Guji subscribers — dates and contents spelled out.",
      missedLine: "Guji subscribers heard nothing until they wrote in to ask.",
    },
    {
      id: "task-flag-aisha",
      title: "Flag Aisha Bello as at-risk",
      detail:
        "Aisha Bello (Duo, £19.50) has had a second missed delivery this morning and her record still shows risk_flag 'none'. Set it so she's on Priya's export and the save list.",
      priority: "urgent",
      arrivedAt: 180,
      dueAt: 300,
      tool: "crm",
      completion: {
        type: "crm-field",
        collectionId: "crm-subscribers",
        recordId: "sub-2103",
        field: "risk_flag",
        expected: "at-risk",
        hint: "Open Subscribers, find Aisha Bello, and set Risk flag to 'at-risk'.",
      },
      reward: [
        {
          metricId: "openTickets",
          delta: -1,
          note: "Aisha's ticket is off the queue and on the save list",
        },
      ],
      onMiss: [
        {
          metricId: "csat",
          delta: -1,
          note: "Aisha chased again before anyone picked her up",
        },
        { metricId: "openTickets", delta: 1 },
      ],
      doneLine: "Aisha's record is flagged at-risk — Priya's export has her.",
      missedLine: "Priya's export ran without Aisha on it.",
    },
    {
      id: "task-priya-names",
      title: "Reply to Priya about the win-back list",
      detail:
        "Priya pulls her win-back export at 3. Send her the at-risk names you want on it.",
      priority: "medium",
      arrivedAt: 180,
      dueAt: 360,
      tool: "none",
      completion: { type: "manual" },
      reward: [
        {
          metricId: "openTickets",
          delta: -1,
          note: "Priya's list is settled and the send isn't blocked",
        },
      ],
      onMiss: [
        { metricId: "csat", delta: -1 },
        {
          metricId: "openTickets",
          delta: 1,
          note: "Priya chased for names while the send waited",
        },
      ],
      doneLine: "Names and exclusions sent to Priya ahead of the export.",
      missedLine: "Priya built the audience herself, and guessed wrong.",
    },
  ],
};
