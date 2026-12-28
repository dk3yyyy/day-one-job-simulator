import type { ScenarioDef } from "@/lib/types";

/**
 * Seed scenario — Growth Analyst, Harbour & Pine (boutique UK walking-trip operator).
 *
 * The day turns on one buried fact: Meta's pixel counts every real booking twice, so the
 * platform sheet overstates Meta's bookings and revenue. See `h-data` (clue "meta-dupe").
 *
 * Sheet maths on "Campaigns — today" (A1 rows are 1-indexed with row 1 = rows[0]):
 *   Google   spend 520  clicks 1120  leads 34  bookings 2  revenue 1120
 *   Meta     spend 430  clicks  980  leads 41  bookings 2  revenue 1560   <- 2 bookings = ONE customer, counted twice
 *   Email    spend  90  clicks  640  leads  8  bookings 1  revenue  620
 *   Partner  spend 160  clicks  210  leads  3  bookings 0  revenue    0
 *   Total    spend 1200 clicks 2950  leads 86  bookings 5  revenue 3300
 *   Checks   B6 = Meta cost per booking (true) = 430 / 1 = 430
 *
 *   True bookings = 4 (5 reported, 1 duplicate removed). True revenue = 3300 - 780 = 2520.
 *   Blended ROAS = 2520 / 1200 = 2.1x.  Cost per lead = 1200 / 86 = 13.95.
 *   Open pipeline = 1980 + 1890 + 2340 + 2520 = 8730 (L-101, L-102, L-103, L-105).
 *
 * Clues: "meta-dupe" (Friday data note), "cac-ceiling" (Q3 pricing memo),
 *        "partner-flaky" (Nia, last week).
 */
export const harbourPineScenario: ScenarioDef = {
  id: "harbour-pine-analytics",
  title: "Growth Analyst — Harbour & Pine",
  role: "Growth Analyst",
  roleFamily: "analytics",
  origin: "seed",

  company: {
    name: "Harbour & Pine",
    oneLiner: "Boutique UK travel company selling curated week-long walking and coastal trips.",
    industry: "Travel",
    isReal: false,
    size: "9 people",
  },

  brief:
    "You're the growth analyst at Harbour & Pine, a nine-person travel company that sells just under 1,400 curated walking trips a year. You own the Monday numbers: what each channel really costs, which campaigns deserve tomorrow's budget, and whether today's spend is working. Leah, the Head of Growth, wants a clean read before her 13:00 one-to-one — and the platform totals on the sheet have been flattering Meta.",

  recruiterBlurb:
    "Tests whether a candidate reads the data before moving money: spots a duplicated conversion count, prices Meta on real cost per booking rather than platform ROAS, and holds the week's spend under pressure from a persuasive colleague.",

  colleagues: [
    { id: "leah", name: "Leah Bergström", role: "Head of Growth", initials: "LB", tint: "#b45309" },
    { id: "owen", name: "Owen Pritchard", role: "Paid Acquisition", initials: "OP", tint: "#0369a1" },
    { id: "nia", name: "Nia Osei", role: "Product & Operations", initials: "NO", tint: "#059669" },
    { id: "marcus", name: "Marcus Adeyemi", role: "Data & Analytics (part-time)", initials: "MA", tint: "#7c3aed" },
  ],
  managerId: "leah",
  workdayMinutes: 480,

  metrics: [
    {
      id: "spend",
      label: "Ad spend today",
      value: 1200,
      format: "currency",
      unit: "£",
      higherIsBetter: false,
      hint: "Paid spend on Google and Meta so far today.",
    },
    {
      id: "leads",
      label: "Leads today",
      value: 86,
      format: "number",
      higherIsBetter: true,
      hint: "Form fills and calls across all channels.",
    },
    {
      id: "cpl",
      label: "Cost per lead",
      value: 13.95,
      format: "currency",
      unit: "£",
      higherIsBetter: false,
      hint: "Ad spend ÷ leads.",
    },
    {
      id: "bookings",
      label: "Bookings today",
      value: 4,
      format: "number",
      higherIsBetter: true,
      hint: "Confirmed bookings, duplicate rows removed.",
    },
    {
      id: "roas",
      label: "Blended ROAS",
      value: 2.1,
      format: "score",
      unit: "x",
      higherIsBetter: true,
      hint: "Booking revenue ÷ ad spend, duplicates removed.",
    },
    {
      id: "pipeline",
      label: "Open pipeline",
      value: 8730,
      format: "currency",
      unit: "£",
      higherIsBetter: true,
      hint: "Value of open opportunities in the CRM (new, contacted, quote sent).",
    },
  ],

  tools: {
    sheets: [
      {
        id: "campaigns",
        name: "Campaigns — today",
        columns: [
          { key: "channel", label: "Channel" },
          { key: "spend", label: "Spend (£)" },
          { key: "clicks", label: "Clicks" },
          { key: "leads", label: "Leads" },
          { key: "bookings", label: "Bookings" },
          { key: "revenue", label: "Revenue (£)" },
        ],
        rows: [
          { channel: "Google", spend: 520, clicks: 1120, leads: 34, bookings: 2, revenue: 1120 },
          { channel: "Meta", spend: 430, clicks: 980, leads: 41, bookings: 2, revenue: 1560 },
          { channel: "Email", spend: 90, clicks: 640, leads: 8, bookings: 1, revenue: 620 },
          { channel: "Partner", spend: 160, clicks: 210, leads: 3, bookings: 0, revenue: 0 },
          { channel: "Total", spend: 1200, clicks: 2950, leads: 86, bookings: 5, revenue: 3300 },
          {
            channel: "Meta cost per booking (£)",
            spend: "",
            clicks: "",
            leads: "",
            bookings: "",
            revenue: "",
          },
        ],
        editableCells: ["B6"],
      },
    ],
    files: [],
    crm: [
      {
        id: "leads",
        name: "Leads",
        fields: [
          { key: "name", label: "Name" },
          { key: "source", label: "Source" },
          { key: "stage", label: "Stage" },
          { key: "value", label: "Value (£)" },
          { key: "owner", label: "Owner" },
          { key: "next_action", label: "Next action" },
        ],
        records: [
          {
            id: "L-101",
            name: "Priya Raman",
            source: "Google",
            stage: "Quote sent",
            value: 1980,
            owner: "You",
            next_action: "Chase quote — May dates, two places",
          },
          {
            id: "L-102",
            name: "Tom & Ellie Hart",
            source: "Meta",
            stage: "New",
            value: 1890,
            owner: "Unassigned",
            next_action: "Call back — asked about the May coast trip",
          },
          {
            id: "L-103",
            name: "Grace Okafor",
            source: "Partner",
            stage: "Contacted",
            value: 2340,
            owner: "Owen",
            next_action: "Waiting on dates for the September party",
          },
          {
            id: "L-104",
            name: "Martyn Croft",
            source: "Meta",
            stage: "Booked",
            value: 780,
            owner: "Nia",
            next_action: "Confirm one booking only (see Nia)",
          },
          {
            id: "L-105",
            name: "Aitken party (4)",
            source: "Meta",
            stage: "New",
            value: 2520,
            owner: "Unassigned",
            next_action: "No contact since Friday — biggest open lead",
          },
          {
            id: "L-106",
            name: "Dan Whitcombe",
            source: "Partner",
            stage: "Lost",
            value: 1600,
            owner: "Owen",
            next_action: "Went self-guided elsewhere",
          },
        ],
        editableFields: ["stage", "owner"],
      },
    ],
  },

  threads: [
    { id: "chat-leah", channel: "chat", title: "Leah Bergström", subtitle: "Head of Growth" },
    { id: "chat-owen", channel: "chat", title: "Owen Pritchard", subtitle: "Paid Acquisition" },
    { id: "chat-nia", channel: "chat", title: "Nia Osei", subtitle: "Product & Operations" },
    {
      id: "chat-growth",
      channel: "chat",
      title: "Growth — daily",
      subtitle: "You, Leah, Owen, Nia, Marcus",
    },
    {
      id: "email-pricing",
      channel: "email",
      title: "Q3 pricing review — agreed positions",
      subtitle: "Leah Bergström · Growth team",
    },
    {
      id: "email-data",
      channel: "email",
      title: "Weekly numbers — Meta duplication",
      subtitle: "Marcus Adeyemi · Data",
    },
  ],

  clues: [
    {
      id: "meta-dupe",
      label: "Meta counts every real booking twice",
      where: "Inbox · Weekly numbers — Meta duplication",
    },
    {
      id: "cac-ceiling",
      label: "Cost per booking ceiling £280; blended ROAS floor 2.4x",
      where: "Inbox · Q3 pricing review — agreed positions",
    },
    {
      id: "partner-flaky",
      label: "Partner leads arrive late or unreachable, every week",
      where: "Chat · Nia Osei (last week)",
    },
  ],

  messages: [
    /* ------------------------------------------------------------ history */
    {
      id: "h-pricing",
      threadId: "email-pricing",
      channel: "email",
      from: "Leah Bergström",
      fromName: "Leah Bergström",
      at: -8640,
      clueId: "cac-ceiling",
      text: "All — the numbers we agreed for Q3, so we all quote the same thing. Cost per booking ceiling of £280 across paid; blended ROAS floor of 2.4x. Anything over the ceiling gets paused at the Monday check, not carried to Friday in the hope it turns. Google and Email sit comfortably inside both. Meta has been borderline for weeks. Leah",
    },
    {
      id: "h-partner",
      threadId: "chat-nia",
      channel: "chat",
      from: "nia",
      fromName: "Nia Osei",
      at: -7260,
      clueId: "partner-flaky",
      text: "Partner again: three leads this week, two with no phone number, one arrived after the date they'd asked about. Their £160 goes out every Monday and most weeks I lose a morning chasing numbers. I'm not saying drop them, but their numbers flatter the channel — it isn't one we can scale. Nia",
    },
    {
      id: "h-data",
      threadId: "email-data",
      channel: "email",
      from: "Marcus Adeyemi",
      fromName: "Marcus Adeyemi",
      at: -4380,
      clueId: "meta-dupe",
      text: "Morning — Friday's export has four Meta 'bookings' that are two customers, each counted twice. The pixel fires on landing and again on confirmation, so one real booking arrives as two, revenue included. Until the agency fixes it, halve any Meta count before you price anything off it. The duplicate rows also send customers two confirmation emails. Marcus",
    },
    {
      id: "h-recap-reminder",
      threadId: "chat-growth",
      channel: "chat",
      from: "nia",
      fromName: "Nia Osei",
      at: -1140,
      text: "Reminder for tomorrow: two-line recap in here by end of day — bookings, cost per booking, and the one thing you're fixing. Last week we had three of us quoting three different Meta numbers, so this week let's quote one.",
    },

    /* ------------------------------------------------------------ today */
    {
      id: "m-0915",
      threadId: "chat-leah",
      channel: "chat",
      from: "leah",
      fromName: "Leah Bergström",
      at: 15,
      text: "Morning. Before my 09:30: what are you checking first today? I want to know what baseline you're working from before Owen starts asking me for budget.",
      choice: {
        id: "c1-first-check",
        prompt: "Leah asks what baseline you're working from: what are you checking first today?",
        options: [
          {
            id: "clean-baseline",
            text: "First, Meta's real numbers — the pixel counted Friday's bookings twice, so I'll pull the true booking count before I trust any ROAS, then cost per booking by channel.",
            signal: "strong",
            requiresClue: "meta-dupe",
            costMin: 8,
            effects: [
              { metricId: "cpl", delta: -0.35, note: "You catch the duplication before it colours the day's reading." },
              { metricId: "roas", delta: 0.1, note: "Every figure you quote from here is de-duplicated." },
            ],
            flags: { firstCheck: "meta-true-numbers" },
            timelineLabel: "Start from Meta's true numbers",
            feedback:
              "You start where the error is. Owen gets a real number before he gets a budget, and Leah gets told the truth before the dashboard does.",
          },
          {
            id: "spend-and-cpl",
            text: "Today's spend and cost per booking by channel, checked against the dashboard, then the two campaigns we could move.",
            signal: "sound",
            costMin: 8,
            effects: [
              { metricId: "cpl", delta: -0.1, note: "A sensible sweep of the dashboard catches the obvious gaps." },
            ],
            timelineLabel: "Check spend and cost per booking",
            feedback:
              "A conventional, competent start. You'll get to the Meta question — just after Owen has already asked for the money.",
          },
          {
            id: "platform-roas",
            text: "Yesterday's channel ROAS, to see which one has earned more budget today.",
            signal: "weak",
            costMin: 8,
            effects: [
              { metricId: "cpl", delta: 0.25, note: "Starting from platform ROAS points the day at the wrong channel." },
              { metricId: "roas", delta: -0.08, note: "The inflated number sets the tone for the morning." },
            ],
            timelineLabel: "Start from platform ROAS",
            feedback:
              "You've started on the one metric that's wrong today, and it points straight at the channel that's already over the ceiling.",
          },
          {
            id: "meta-volume",
            text: "Meta — it's sending the most leads by far, so how to give it more.",
            signal: "risky",
            costMin: 8,
            effects: [
              { metricId: "spend", delta: 80, note: "Extra budget goes to Meta before anyone checks what its leads cost." },
              { metricId: "leads", delta: 5, note: "More leads, mostly low intent." },
              { metricId: "bookings", delta: -1, note: "None of the extra leads convert this week." },
              { metricId: "cpl", delta: 0.12, note: "Spend rises faster than reachable leads." },
              { metricId: "roas", delta: -0.15, note: "More spend against the same real revenue." },
            ],
            timelineLabel: "Back Meta on volume",
            feedback:
              "Volume feels like momentum. But Meta's 41 leads produced one real booking for £430 — giving it more is the expensive way to find that out.",
          },
        ],
        unanswered: {
          signal: "weak",
          effects: [{ metricId: "cpl", delta: 0.25, note: "The morning starts without a stated baseline." }],
          feedback:
            "Leah gets no answer before her 09:30 and briefs the founder off the dashboard's Meta number instead.",
        },
      },
    },
    {
      id: "m-0945",
      threadId: "chat-owen",
      channel: "chat",
      from: "owen",
      fromName: "Owen Pritchard",
      at: 45,
      text: "Quick one. Meta's showing 3.6x in Ads Manager, 3.4x yesterday. I'd like to move £400 of today's Google budget to Meta for this afternoon. Can you sanity-check? I'll make the change at 10 if you're happy.",
      choice: {
        id: "c2-budget-shift",
        prompt: "Owen wants to move £400 of today's Google budget to Meta on the back of a 3.6x ROAS reading. What do you tell him?",
        options: [
          {
            id: "do-it",
            text: "Go ahead — shift the £400. At 3.6x Meta's clearly the best use of the budget.",
            signal: "risky",
            costMin: 10,
            effects: [
              { metricId: "bookings", delta: -1, note: "The £400 buys more of the same duplicated conversions." },
              { metricId: "roas", delta: -0.4, note: "Real revenue falls while spend stays level." },
              { metricId: "cpl", delta: 0.6, note: "Google's cheaper leads are replaced by pricier Meta clicks." },
              { metricId: "leads", delta: -4, note: "A quiet channel loses budget to a noisy one." },
            ],
            timelineLabel: "Approve the £400 shift",
            feedback:
              "Owen moves the money. By mid-afternoon the platform still looks fine and the booking count doesn't: the extra spend went to customers the pixel had already counted.",
          },
          {
            id: "hold",
            text: "Hold it for now — give me until after eleven to pull the real numbers.",
            signal: "sound",
            costMin: 8,
            effects: [{ metricId: "cpl", delta: -0.1, note: "Nothing moves while you check." }],
            timelineLabel: "Hold the shift, check first",
            feedback:
              "A reasonable holding position. But Owen is still quoting 3.6x to anyone who'll listen until you replace it with a real number.",
          },
          {
            id: "true-numbers",
            text: "Not at 3.6x — two of those bookings are the same customer counted twice. Meta's really at 1.8x and £430 a booking; give me an hour to send you the figure.",
            signal: "strong",
            requiresClue: "meta-dupe",
            costMin: 14,
            effects: [
              { metricId: "cpl", delta: -0.6, note: "Owen drops the duplicated ad set the moment he sees £430 a booking." },
              { metricId: "spend", delta: -60, note: "The duplicated ad set stops spending." },
              { metricId: "roas", delta: 0.12, note: "Spend comes out of a channel that was over the ceiling." },
            ],
            flags: { metaShift: "blocked" },
            timelineLabel: "Stop the shift with Meta's real numbers",
            feedback:
              "Owen runs the numbers himself, kills the duplicate ad set within the hour, and thanks you for the correction — you brought a figure, not an opinion.",
          },
          {
            id: "half",
            text: "Split the difference — £200 each way and see which wins this afternoon.",
            signal: "weak",
            costMin: 10,
            effects: [
              { metricId: "cpl", delta: 0.4, note: "Half a test still buys duplicate conversions." },
              { metricId: "leads", delta: -2, note: "Google loses budget for a trial that can't settle anything by tonight." },
              { metricId: "roas", delta: -0.08, note: "Spend moves toward the weaker channel." },
            ],
            timelineLabel: "Split the £400",
            feedback:
              "A £200 test won't tell you anything by this evening, and half of it still buys conversions the pixel has already counted.",
          },
        ],
        unanswered: {
          signal: "weak",
          effects: [
            { metricId: "bookings", delta: -1, note: "Owen makes the move without hearing back." },
            { metricId: "roas", delta: -0.3, note: "£400 lands in a channel already over the ceiling." },
          ],
          feedback:
            "Owen makes the change by default. By the time anyone queries it, £400 of Google budget has gone to a channel that costs £430 a booking.",
        },
      },
    },
    {
      id: "m-1030",
      threadId: "chat-nia",
      channel: "chat",
      from: "nia",
      fromName: "Nia Osei",
      at: 90,
      text: "Have you seen Martyn Croft's note? He's rung twice about two confirmations for one trip (Ref HP-4479) and thinks he's been charged twice. Finance says only one payment landed. What do I tell him, and does he get anything back?",
      choice: {
        id: "c3-complaint",
        prompt: "Nia needs an answer for Martyn Croft, who's had two confirmations for one trip and thinks he's been charged twice.",
        options: [
          {
            id: "one-place",
            text: "Same bug as Friday's note: one booking, two rows. Tell him there's one place and one payment, apologise for the second email, and ask Marcus to merge the rows.",
            signal: "strong",
            requiresClue: "meta-dupe",
            costMin: 10,
            effects: [
              { metricId: "bookings", delta: 1, note: "Martyn rebooks for September and adds a place for a friend." },
              { metricId: "roas", delta: 0.4, note: "A second booking lands today off the back of one straight answer." },
            ],
            timelineLabel: "Name the cause, keep the customer",
            feedback:
              "You've explained the cause, not just the symptom. Nia tells him one place, one payment, and the second email is apologised for. Martyn books September before lunch.",
          },
          {
            id: "apology-discount",
            text: "Apologise, confirm only one payment landed, and offer him 10% back for the second email.",
            signal: "sound",
            costMin: 10,
            effects: [{ metricId: "roas", delta: -0.07, note: "10% off a booking that was never doubled." }],
            timelineLabel: "Apologise and give 10% back",
            feedback:
              "He's reassured, but you've given away margin for a mistake that cost him nothing. The cause is still live for the next customer.",
          },
          {
            id: "let-nia",
            text: "It's a booking issue — I'll leave it with Nia and get back to the numbers.",
            signal: "weak",
            costMin: 4,
            effects: [{ metricId: "pipeline", delta: -300, note: "No explanation, no second enquiry, and Martyn tells two friends about it." }],
            timelineLabel: "Leave it with Nia",
            feedback:
              "It is Nia's booking, but it's your conversion bug. Passed around twice, Martyn has had two emails and no explanation.",
          },
          {
            id: "cancel-dupe",
            text: "Cancel the duplicate booking and refund it — safest if he thinks he's been charged twice.",
            signal: "risky",
            costMin: 10,
            effects: [
              { metricId: "bookings", delta: -1, note: "You cancel the only real booking; the duplicate was never a second place." },
              { metricId: "roas", delta: -0.55, note: "One booking refunded and lost." },
            ],
            timelineLabel: "Cancel and refund the 'duplicate'",
            feedback:
              "There was only ever one payment. You've cancelled a real place and refunded it, and Martyn now has to ring a third time to find out why.",
          },
        ],
        unanswered: {
          signal: "weak",
          effects: [{ metricId: "pipeline", delta: -300, note: "A confused customer with no answer." }],
          feedback:
            "Nia tells him what Finance told her. It doesn't explain the second email, and Martyn's September enquiry goes elsewhere.",
        },
      },
    },
    {
      id: "m-1130",
      threadId: "chat-leah",
      channel: "chat",
      from: "leah",
      fromName: "Leah Bergström",
      at: 150,
      text: "If you've got Meta's real cost per booking, put it on 'Campaigns — today' before my 13:00 — cell B6, the row I added. I'd rather look at that than the dashboard. If it's as bad as Friday's numbers suggested, I want to know before I decide anything about the campaign.",
    },
    {
      id: "m-1230",
      threadId: "chat-leah",
      channel: "chat",
      from: "leah",
      fromName: "Leah Bergström",
      at: 210,
      text: "Separate thing: the Aitken party — four people, May dates, £2,520 — came in on Friday and still has no owner in the CRM. Nia's tied up with Croft. Can you take them and ring before half three? Put yourself down as owner so it's clear who's on it.",
    },
    {
      id: "m-1330",
      threadId: "chat-leah",
      channel: "chat",
      from: "leah",
      fromName: "Leah Bergström",
      at: 270,
      text: "Decision for you. It's the last day of the Autumn Coast push, and budget drops to about £450 a day from tomorrow. Meta's 'Autumn Coast' campaign: pause it now, or let it run to the end of the week? I'll do whatever you recommend — just give me the reason in a line.",
      choice: {
        id: "c4-pause",
        prompt: "Leah asks whether to pause Meta's 'Autumn Coast' campaign now or run it to the end of the week.",
        options: [
          {
            id: "pause-meta",
            text: "Pause 'Autumn Coast' only. At £430 a booking it's well over the £280 ceiling, and the pixel won't be fixed until Wednesday — keep Google and Email running.",
            signal: "strong",
            requiresClue: "cac-ceiling",
            costMin: 12,
            effects: [
              { metricId: "spend", delta: -210, note: "Meta's afternoon spend stops." },
              { metricId: "leads", delta: -14, note: "Meta's leads stop with it." },
              { metricId: "cpl", delta: -0.2, note: "The saved spend more than offsets the lost leads." },
              { metricId: "roas", delta: 0.3, note: "Spend comes out of a campaign with no real bookings behind its reported ones." },
            ],
            flags: { autumnCoast: "paused" },
            timelineLabel: "Pause 'Autumn Coast', keep the rest",
            feedback:
              "You name the ceiling rather than the feeling. Leah pauses the campaign at 13:45, Google and Email keep running, and the afternoon's spend goes to channels that are actually inside the bar.",
          },
          {
            id: "decide-later",
            text: "Leave it running for now. Give me until five and I'll come back with a proper read.",
            signal: "sound",
            costMin: 6,
            effects: [
              { metricId: "spend", delta: 60, note: "Another afternoon of Meta spend while you finish the analysis." },
              { metricId: "cpl", delta: 0.3, note: "More spend at the same reachable-lead count." },
            ],
            timelineLabel: "Defer the call to five",
            feedback:
              "It's the last day of the push, so waiting isn't fatal. But you've just funded another afternoon of the campaign you told her you'd price.",
          },
          {
            id: "keep-week",
            text: "Keep it to the end of the week — one bad day isn't a trend.",
            signal: "weak",
            costMin: 6,
            effects: [
              { metricId: "spend", delta: 90, note: "Two more days of Meta at the current rate." },
              { metricId: "cpl", delta: 0.4, note: "Spend rises with nothing to show for it." },
              { metricId: "roas", delta: -0.12, note: "A campaign over the ceiling keeps running." },
            ],
            timelineLabel: "Run it to the end of the week",
            feedback:
              "It isn't a trend, it's unit economics: £430 a booking against a £280 ceiling. Running to Friday funds two more days of it in the hope it improves.",
          },
          {
            id: "pause-all",
            text: "Pause all paid spend until the tracking's fixed — Google and Meta.",
            signal: "risky",
            costMin: 8,
            effects: [
              { metricId: "spend", delta: -320, note: "Google and Meta both stop." },
              { metricId: "leads", delta: -22, note: "Google's leads stop with Meta's." },
              { metricId: "bookings", delta: -2, note: "Google is running at £260 a booking and inside the ceiling." },
              { metricId: "cpl", delta: -0.2, note: "Headline cost per lead falls even as bookings go." },
              { metricId: "roas", delta: -0.6, note: "Revenue drops faster than spend does." },
            ],
            timelineLabel: "Pause all paid spend",
            feedback:
              "You've stopped the best channel too. Google costs £260 a booking and sits inside the ceiling — pausing it to punish the pixel costs two bookings this afternoon.",
          },
        ],
        unanswered: {
          signal: "weak",
          effects: [
            { metricId: "spend", delta: 90, note: "With no recommendation, the campaign runs as it is." },
            { metricId: "roas", delta: -0.1, note: "Another afternoon of £430-a-booking spend." },
          ],
          feedback:
            "No answer arrives, so Leah leaves the campaign running 'until we've had a proper look'. It runs all afternoon.",
        },
      },
    },
    {
      id: "m-1440",
      threadId: "chat-owen",
      channel: "chat",
      from: "owen",
      fromName: "Owen Pritchard",
      at: 340,
      text: "I'm locking tomorrow's £450 at 16:00. Send me the split you'd back, and anything you want paused, before then. I'm happy to be told I'm wrong if there's a number behind it.",
    },
    {
      id: "m-1540",
      threadId: "chat-owen",
      channel: "chat",
      from: "owen",
      fromName: "Owen Pritchard",
      at: 400,
      text: "Partner's invoice is in — £160 for the week, three 'leads', same as last week. Two had no phone number. Are we paying it or dropping them? Honestly I'd rather put the £160 into retargeting.",
      choice: {
        id: "c5-partner",
        prompt: "Owen asks whether to pay Partner's £160 invoice or drop the channel.",
        options: [
          {
            id: "drop-partner",
            text: "Don't renew. Three Partner leads again, two without a number and one after its date — that's every week. Hold the £160 and put it into retargeting.",
            signal: "strong",
            requiresClue: "partner-flaky",
            costMin: 10,
            effects: [
              { metricId: "spend", delta: -160, note: "The Partner fee isn't paid." },
              { metricId: "leads", delta: -3, note: "Partner's three leads go with it." },
              { metricId: "cpl", delta: -1.4, note: "Spend falls by more than reachable leads do." },
              { metricId: "roas", delta: 0.25, note: "£160 moves to retargeting, where it can be measured." },
            ],
            flags: { partner: "dropped" },
            timelineLabel: "Drop Partner, move £160 to retargeting",
            feedback:
              "You bring the history, not just this week: Partner leads are late or unreachable most weeks. Owen holds the invoice and moves the money somewhere it can be read.",
          },
          {
            id: "hold-invoice",
            text: "Ask for lead-level timestamps and a refund on the unreachable ones before we pay.",
            signal: "sound",
            costMin: 10,
            effects: [
              { metricId: "spend", delta: -80, note: "Half the invoice held back pending proof." },
              { metricId: "cpl", delta: -0.9, note: "Some of the spend comes back." },
            ],
            timelineLabel: "Challenge the invoice",
            feedback:
              "A fair challenge, and you may recover half. But you'll be chasing the same report next Monday, and the leads will still be late.",
          },
          {
            id: "pay-it",
            text: "Pay it — it's only £160 and we don't want to lose the channel.",
            signal: "weak",
            costMin: 6,
            effects: [
              { metricId: "cpl", delta: 0.12, note: "Another £160 for leads nobody can reach." },
            ],
            timelineLabel: "Pay the invoice",
            feedback:
              "It is only £160 — every week, for leads that mostly can't be contacted. That's how a small leak becomes a line item.",
          },
          {
            id: "double-down",
            text: "Renew for another month and ask them to double the volume.",
            signal: "risky",
            costMin: 8,
            effects: [
              { metricId: "spend", delta: 160, note: "A month's fee paid up front." },
              { metricId: "leads", delta: 3, note: "Twice the volume of leads nobody answers." },
              { metricId: "cpl", delta: 0.3, note: "More spend, no more reachable leads." },
              { metricId: "roas", delta: -0.2, note: "Partner has never produced a booking this quarter." },
            ],
            timelineLabel: "Renew and double the volume",
            feedback:
              "Doubling the volume of leads that arrive late is an efficient way to waste £640 a month. Nobody checked whether the last ones converted.",
          },
        ],
        unanswered: {
          signal: "weak",
          effects: [{ metricId: "cpl", delta: 0.12, note: "The invoice is paid by default." }],
          feedback:
            "Owen pays it to keep the peace. The £160 leaves and the leads arrive late again next Monday.",
        },
      },
    },
  ],

  tasks: [
    {
      id: "t-monday-recap",
      title: "Post the Monday recap in Growth — daily",
      detail:
        "Two lines in 'Growth — daily' by 16:40: today's bookings, cost per booking, and the one thing you're fixing this week. Use the corrected numbers — Marcus's note explains why Meta's revenue isn't what the sheet says.",
      priority: "medium",
      arrivedAt: 0,
      dueAt: 460,
      tool: "none",
      completion: { type: "manual" },
      reward: [{ metricId: "roas", delta: 0.05, note: "The corrected number is on the record before the weekly review." }],
      onMiss: [{ metricId: "roas", delta: -0.05, note: "Growth goes into Tuesday still quoting the platform's number." }],
      doneLine: "Recap posted with the corrected number.",
      missedLine: "No recap in 'Growth — daily' by 16:40.",
    },
    {
      id: "t-aitken-owner",
      title: "Take the Aitken party lead",
      detail:
        "The Aitken party — four people, May dates, £2,520 — came in on Friday and still has no owner. Leah wants someone on it before 15:30. In 'Leads', set L-105's owner to You: it's the biggest open opportunity on the list.",
      priority: "high",
      arrivedAt: 120,
      dueAt: 390,
      tool: "crm",
      completion: {
        type: "crm-field",
        collectionId: "leads",
        recordId: "L-105",
        field: "owner",
        expected: "You",
        hint: "Record L-105, the Aitken party — change Owner from Unassigned to You",
      },
      reward: [{ metricId: "pipeline", delta: 300, note: "Aitken party re-engaged: a call set for Tuesday and a £300 upgrade added to the quote." }],
      onMiss: [{ metricId: "pipeline", delta: -2520, note: "No call goes out; the Aitken party books with another operator." }],
      doneLine: "L-105 is yours, and the Aitken party gets a call before three.",
      missedLine: "L-105 is still unassigned at 15:30; the Aitken party goes cold.",
    },
    {
      id: "t-meta-cpb",
      title: "Put Meta's true cost per booking on the sheet",
      detail:
        "Leah wants this before her 13:00. On 'Campaigns — today', Meta's row shows 2 bookings and £1,560 — but Friday's note explains the pixel counts each real booking twice. Use today's Meta spend and the real booking count, and enter the cost per booking as a plain number in cell B6 (the 'Meta cost per booking (£)' row).",
      priority: "high",
      arrivedAt: 150,
      dueAt: 240,
      tool: "spreadsheet",
      completion: {
        type: "spreadsheet-cell",
        sheetId: "campaigns",
        cell: "B6",
        expected: 430,
        tolerance: 5,
        hint: "Meta spend is £430; count Meta's bookings once, not twice",
      },
      reward: [
        { metricId: "cpl", delta: -0.3, note: "The sheet now carries Meta's real cost per booking." },
        { metricId: "roas", delta: 0.1, note: "Leah's 13:00 starts from the corrected figure." },
      ],
      onMiss: [
        { metricId: "cpl", delta: 0.3, note: "The sheet goes into the 13:00 with no real Meta cost per booking." },
        { metricId: "roas", delta: -0.1, note: "The platform number gets quoted in its place." },
      ],
      doneLine: "£430 a booking — the number Leah takes into her 13:00.",
      missedLine: "Leah's 13:00 starts without a real Meta cost per booking.",
    },
    {
      id: "t-numbers-to-owen",
      title: "Send Owen the numbers before he sets tomorrow's budget",
      detail:
        "Owen locks tomorrow's £450 at 16:00. Send him Meta's true cost per booking, the split you'd back for tomorrow, and anything you want paused. A message in 'Owen Pritchard' is fine.",
      priority: "medium",
      arrivedAt: 180,
      dueAt: 420,
      tool: "none",
      completion: { type: "manual" },
      reward: [
        { metricId: "spend", delta: -120, note: "Owen caps Meta at £80 tomorrow and puts the rest behind Google." },
        { metricId: "cpl", delta: -0.35, note: "Tomorrow's budget starts from a real number." },
      ],
      onMiss: [
        { metricId: "spend", delta: 80, note: "Meta keeps its share of tomorrow's £450." },
        { metricId: "cpl", delta: 0.3, note: "The split is set without the corrected figure." },
      ],
      doneLine: "Owen sets tomorrow's budget with the true figure in front of him.",
      missedLine: "Owen sets tomorrow's budget without the corrected number.",
    },
  ],
};
