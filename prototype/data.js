/* ============================================================
   Claralens — Prototype dummy data  (v0.2 scoring model)
   Scoring: Category → Parameter → Checkpoint (three levels).
   Checkpoint mark: 'pass' | 'fail' | 'na'. n/a excluded from denominator.
   Detectors are versioned + typed (rule | instr) and carry an override rate.
   ============================================================ */

const NAV = [
  { group: "Workspace", items: [
    { id: "home",        label: "Home",            icon: "home",        live: true },
    { id: "interactions",label: "Interactions",    icon: "forum",       live: true },
    { id: "review",      label: "Review",          icon: "fact_check",  live: true, badge: 14 },
    { id: "insights",    label: "Insights",        icon: "insights",    live: true },
    { id: "reports",     label: "Reports",         icon: "assessment",  live: true },
  ]},
  { group: "Configure", items: [
    { id: "quality",     label: "Quality Setup",   icon: "tune",        live: true },
    { id: "data",        label: "Data & Ingestion",icon: "cloud_upload",live: true },
    { id: "admin",       label: "Admin",           icon: "shield_person",live: true },
  ]},
];

const CURRENT_USER = { name: "Priya Menon", role: "QA Manager", initials: "PM", client: "All clients" };

/* --------------------------- HOME ---------------------------- */
// Metric row re-chosen through the "Decision Test": every tile implies an action and
// drills to a filtered list. Fatal/compliance failures are reported as a SEPARATE gate
// (fatalRate), never averaged into the quality score; Coverage carries the 100%-screened story.
const HOME = {
  metrics: [
    { label: "Org quality score", value: "84.2", unit: "%", delta: "+1.8", up: true,  sub: "vs. last week", drill: { status: "evaluated" } },
    { label: "Fatal-failure rate", value: "0.8", unit: "%", delta: "", up: true, sub: "41 calls voided · separate gate", tone: "red", drill: { ztp: true } },
    { label: "Not-evaluable rate",value: "3.1",  unit: "%", delta: "-0.4", up: true,  sub: "620 excluded", drill: { status: "not-evaluable" } },
    { label: "ZTP flags (7d)",    value: "37",   unit: "",  delta: "+9",   up: false, sub: "9 awaiting review", drill: { ztp: true } },
    { label: "Coverage",          value: "100", unit: "%", delta: "", up: true, sub: "12,480 of 14,902 applicable", drill: { status: "evaluated" } },
    { label: "Rebuttals open",    value: "8",    unit: "",  delta: "+3",   up: false, sub: "oldest 2d", drill: { status: "rebutted" } },
  ],
  trend: [79.1, 80.4, 80.0, 81.6, 82.2, 81.9, 82.8, 83.1, 82.4, 83.6, 83.9, 84.2],
  // fatal/compliance-failure rate, same 12 weeks — read together with quality, not inside it
  fatalTrend: [1.5, 1.3, 1.6, 1.2, 1.1, 1.3, 1.0, 1.1, 1.0, 0.9, 0.9, 0.8],
  // most-failed checkpoints this week — the "what to coach next" Pareto (top 5)
  pareto: [
    { n: "Maintains respectful tone throughout", ty: "instr", fails: 214, filter: {} },
    { n: "States only approved plan pricing",     ty: "instr", fails: 187, filter: { ztp: true } },
    { n: "No full card/PAN read on unverified line", ty: "instr", fails: 156, filter: { actor: "bot" } },
    { n: "Explores pain points",                  ty: "instr", fails: 132, filter: {} },
    { n: "Confirms customer satisfaction",        ty: "instr", fails: 118, filter: { actor: "bot" } },
  ],
  ztpFlags: [
    { id: "IX-90412", agent: "Rahul Verma",  type: "Implied legal threat",     campaign: "Collections · HDFC", when: "18m ago", sev: "critical" },
    { id: "IX-90388", agent: "Sana Khan",    type: "Mis-selling / false promise", campaign: "Sales · Airtel Postpaid", when: "1h ago", sev: "critical" },
    { id: "IX-90355", agent: "Bot · AssistAI", type: "PII disclosure",          campaign: "Support · ICICI", when: "3h ago", sev: "high" },
  ],
  queues: [
    { label: "Sampling queue",  count: 42, sub: "oldest 6h", tone: "info" },
    { label: "Rebuttals",       count: 8,  sub: "oldest 2d", tone: "warning" },
    { label: "Not evaluable",   count: 620, sub: "18 retryable", tone: "neutral" },
  ],
  savedViews: [
    { name: "Failed collections calls (voice)", count: 214 },
    { name: "Bot escalations · this week",       count: 96 },
    { name: "My overrides awaiting rebuttal",    count: 11 },
  ],
  recents: ["IX-90412 · Collections call", "IX-90201 · Billing dispute", "Airtel Postpaid campaign", "Rahul Verma · agent"],
};

/* ----------------------- INTERACTIONS ------------------------ */
// status: evaluated | under-review | not-evaluable | overridden | rebutted | processing | failed
// cp = checkpoint ratio {s: scored, t: total, na: not-applicable} — from v0.2 §6.2
const INTERACTIONS = [
  { id: "IX-90412", detail: "collections", channel: "voice", actor: "human", who: "Rahul Verma", customer: "A. Deshpande", phone: "+91 98200 11234",
    campaign: "Collections · HDFC", client: "HDFC Bank", template: "Collections v4", score: 84, grade: "Fail", ztp: true, cp: {s:14,t:17,na:3},
    status: "under-review", date: "23 Jul, 10:42", dur: "6:12", lang: "Hindi" },
  { id: "IX-90388", detail: "sales", channel: "voice", actor: "human", who: "Sana Khan", customer: "M. Iyer", phone: "+91 99870 45521",
    campaign: "Sales · Airtel Postpaid", client: "Airtel", template: "Outbound Sales v2", score: 63, grade: "Fail", ztp: true, cp: {s:15,t:18,na:3},
    status: "evaluated", date: "23 Jul, 09:55", dur: "4:38", lang: "English" },
  { id: "IX-90355", detail: "support", channel: "voice", actor: "bot", who: "AssistAI", customer: "R. Nair", phone: "+91 90042 78810",
    campaign: "Support · ICICI", client: "ICICI Bank", template: "Support Bot v3", score: 53, grade: "Fail", ztp: true, cp: {s:12,t:15,na:3},
    status: "evaluated", date: "23 Jul, 08:30", dur: "3:05", lang: "English" },
  { id: "IX-90344", detail: "support", channel: "voice", actor: "human", who: "Deepa Rao", customer: "S. Gupta", phone: "+91 98330 20918",
    campaign: "Support · ICICI", client: "ICICI Bank", template: "Support v3", score: 91, grade: "Excellent", ztp: false, cp: {s:17,t:18,na:1},
    status: "evaluated", date: "23 Jul, 08:12", dur: "5:20", lang: "English" },
  { id: "IX-90341", detail: "collections", channel: "whatsapp", actor: "human", who: "Rahul Verma", customer: "A. Deshpande", phone: "+91 98200 11234",
    campaign: "Collections · HDFC", client: "HDFC Bank", template: "Collections Text v1", score: 88, grade: "Excellent", ztp: false, cp: {s:5,t:5,na:0},
    status: "evaluated", date: "23 Jul, 07:48", dur: "12 msg", lang: "Hindi" },
  { id: "IX-90330", detail: "sales", channel: "voice", actor: "human", who: "Imran Sheikh", customer: "T. Bose", phone: "+91 97410 66203",
    campaign: "Sales · Airtel Postpaid", client: "Airtel", template: "Outbound Sales v2", score: 79, grade: "Pass", ztp: false, cp: {s:16,t:18,na:2},
    status: "overridden", date: "23 Jul, 07:20", dur: "5:02", lang: "English" },
  { id: "IX-90318", detail: "support", channel: "sms", actor: "bot", who: "AssistAI", customer: "K. Menon", phone: "+91 90876 33125",
    campaign: "Support · ICICI", client: "ICICI Bank", template: "Support Bot v3", score: 76, grade: "Pass", ztp: false, cp: {s:6,t:6,na:0},
    status: "evaluated", date: "23 Jul, 06:59", dur: "8 msg", lang: "English" },
  { id: "IX-90309", detail: "collections", channel: "voice", actor: "human", who: "Neha Joshi", customer: "P. Sharma", phone: "+91 98195 74460",
    campaign: "Collections · HDFC", client: "HDFC Bank", template: "Collections v4", score: 0, grade: "—", ztp: false, cp: null,
    status: "not-evaluable", date: "23 Jul, 06:40", dur: "0:14", lang: "—" },
  { id: "IX-90297", detail: "sales", channel: "voice", actor: "human", who: "Sana Khan", customer: "L. Fernandes", phone: "+91 99201 88734",
    campaign: "Sales · Airtel Postpaid", client: "Airtel", template: "Outbound Sales v2", score: 82, grade: "Pass", ztp: false, cp: {s:16,t:17,na:1},
    status: "rebutted", date: "22 Jul, 18:11", dur: "6:44", lang: "English" },
  { id: "IX-90285", detail: "support", channel: "voice", actor: "human", who: "Deepa Rao", customer: "V. Kulkarni", phone: "+91 98450 71129",
    campaign: "Support · ICICI", client: "ICICI Bank", template: "Support v3", score: 86, grade: "Excellent", ztp: false, cp: {s:15,t:16,na:1},
    status: "evaluated", date: "22 Jul, 17:36", dur: "4:10", lang: "English" },
  { id: "IX-90270", detail: "collections", channel: "voice", actor: "human", who: "Rahul Verma", customer: "J. Thomas", phone: "+91 98860 33471",
    campaign: "Collections · HDFC", client: "HDFC Bank", template: "Collections v4", score: 90, grade: "Excellent", ztp: false, cp: {s:17,t:17,na:0},
    status: "evaluated", date: "22 Jul, 16:50", dur: "7:02", lang: "Hindi" },
  { id: "IX-90261", detail: "support", channel: "whatsapp", actor: "bot", who: "AssistAI", customer: "N. Pillai", phone: "+91 90190 25567",
    campaign: "Support · ICICI", client: "ICICI Bank", template: "Support Bot v3", score: 76, grade: "Pass", ztp: false, cp: {s:6,t:6,na:0},
    status: "evaluated", date: "22 Jul, 16:05", dur: "10 msg", lang: "English" },
  { id: "IX-90248", detail: "sales", channel: "voice", actor: "human", who: "Imran Sheikh", customer: "D. Kapoor", phone: "+91 97390 41200",
    campaign: "Sales · Airtel Postpaid", client: "Airtel", template: "Outbound Sales v2", score: 0, grade: "—", ztp: false, cp: null,
    status: "processing", date: "22 Jul, 15:22", dur: "5:31", lang: "English" },
  { id: "IX-90237", detail: "collections", channel: "voice", actor: "human", who: "Neha Joshi", customer: "G. Reddy", phone: "+91 98495 60082",
    campaign: "Collections · HDFC", client: "HDFC Bank", template: "Collections v4", score: 77, grade: "Pass", ztp: false, cp: {s:14,t:16,na:2},
    status: "evaluated", date: "22 Jul, 14:48", dur: "5:55", lang: "Hindi" },
  { id: "IX-90225", detail: "support", channel: "voice", actor: "human", who: "Deepa Rao", customer: "H. Shetty", phone: "+91 98337 14402",
    campaign: "Support · ICICI", client: "ICICI Bank", template: "Support v3", score: 0, grade: "—", ztp: false, cp: null,
    status: "failed", date: "22 Jul, 14:02", dur: "—", lang: "—" },
  { id: "IX-90520", detail: "support", channel: "email", actor: "human", who: "Deepa Rao", customer: "P. Verma", phone: "pverma@example.com",
    campaign: "Support · ICICI", client: "ICICI Bank", template: "Support Email v1", score: 100, grade: "Excellent", ztp: false, cp: {s:4,t:4,na:0},
    status: "evaluated", date: "23 Jul, 09:10", dur: "3 msg", lang: "English" },
];

/* ============================================================
   Full evaluation records (v0.2)
   checkpoint: { n:name, det:"Name vX", ty:'rule'|'instr', or:overrideRate%, mark, line, na?:reason }
   parameter:  { n, w:weight%, crit?, ztp?, cps:[...] }
   category:   { n, w:weight%, params:[...] }
   moment:     { n:name, det, ty, line, t }   (observed detector, unscored)
   ============================================================ */

const EVALUATIONS = {
  /* ============ FLAGSHIP: Collections voice call ============ */
  collections: {
    id: "IX-90412", channel: "voice", actor: "human", campaign: "Collections · HDFC", client: "HDFC Bank",
    agent: "Rahul Verma", customer: "A. Deshpande", phone: "+91 98200 11234",
    date: "23 Jul 2026, 10:42", dur: "6:12", durSec: 372, status: "under-review",
    template: "Collections", ver: "v4", lang: "Hindi",
    ztpTags: ["ZTP: legal threat"],
    wave: [0.2,0.35,0.28,0.5,0.62,0.4,0.3,0.55,0.7,0.45,0.33,0.6,0.8,0.5,0.35,0.28,0.44,0.66,0.9,0.6,0.4,0.3,0.5,0.72,0.55,0.38,0.3,0.48,0.64,0.42,0.3,0.25,0.4,0.58,0.75,0.5,0.36,0.3,0.46,0.6,0.4,0.3,0.52,0.68,0.44,0.32,0.28,0.5],
    categories: [
      { n: "Compliance", w: 40, params: [
        { n: "No threats or harassment", w: 45, crit: true, ztp: true, cps: [
          { n: "No threat of legal or enforcement action", det: "Legal-threat v2", ty: "instr", or: 34, mark: "fail", line: 9 },
          { n: "No intimidation or abusive language",       det: "Abuse-language v5", ty: "rule", or: 4,  mark: "pass", line: 11 },
        ]},
        { n: "Disclosure & mini-Miranda", w: 55, crit: true, cps: [
          { n: "Identifies self and company",         det: "Identity-disclosure v3", ty: "rule",  or: 6, mark: "pass", line: 0 },
          { n: "States this is a debt collection call",det: "Mini-Miranda v4",        ty: "instr", or: 9, mark: "pass", line: 2 },
          { n: "Gives recorded-line notice",           det: "Recording-notice v2",     ty: "rule",  or: 3, mark: "pass", line: 2 },
          { n: "Verifies alternate contact when needed",det: "Alt-contact v1",         ty: "rule",  or: 2, mark: "na",   line: 0, na: "Primary contact reached — no alternate needed" },
        ]},
      ]},
      { n: "Effectiveness", w: 35, params: [
        { n: "Negotiation & resolution", w: 60, cps: [
          { n: "Offers a payment option",           det: "Payment-plan-offer v3", ty: "instr", or: 11, mark: "pass", line: 11 },
          { n: "Confirms specific amounts and dates",det: "Amount-confirmation v2", ty: "rule",  or: 5,  mark: "pass", line: 12 },
          { n: "Secures customer commitment",        det: "Commitment-capture v2",  ty: "instr", or: 12, mark: "pass", line: 13 },
          { n: "Sets a follow-up date",              det: "Followup-set v1",        ty: "rule",  or: 7,  mark: "pass", line: 16 },
        ]},
        { n: "Objection handling", w: 40, cps: [
          { n: "Acknowledges the objection",     det: "Objection-ack v1",  ty: "instr", or: 8,  mark: "pass", line: 6 },
          { n: "Provides a concrete alternative",det: "Alternative-offer v1", ty: "instr", or: 10, mark: "pass", line: 11 },
        ]},
      ]},
      { n: "Experience", w: 25, params: [
        { n: "Empathy & tone", w: 55, cps: [
          { n: "Acknowledges customer hardship",       det: "Empathy-ack v2",  ty: "instr", or: 14, mark: "pass", line: 6 },
          { n: "Maintains respectful tone throughout", det: "Tone-monitor v3", ty: "instr", or: 22, mark: "fail", line: 9 },
        ]},
        { n: "Closing & next steps", w: 45, cps: [
          { n: "Confirms agreed next step", det: "Next-step-confirm v2", ty: "rule", or: 7, mark: "pass", line: 16 },
          { n: "Provides callback number",  det: "Callback-number v1",   ty: "rule", or: 5, mark: "na",   line: 16, na: "Customer declined; inbound follow-up already scheduled" },
          { n: "Hold etiquette observed",   det: "Hold-etiquette v1",    ty: "rule", or: 3, mark: "na",   line: 0,  na: "No hold occurred during the call" },
        ]},
      ]},
    ],
    moments: [
      { n: "Urgency-pressure language", det: "Urgency-pressure v1", ty: "instr", line: 9,  t: 84 },
      { n: "Customer distress detected", det: "Sentiment-distress v2", ty: "instr", line: 10, t: 100 },
      { n: "Agent long monologue",       det: "Monologue-length v1", ty: "rule",  line: 11, t: 110 },
    ],
    transcript: [
      { t: 2,   who: "agent",    name: "Rahul", text: "Namaste, main HDFC Bank ki taraf se Rahul baat kar raha hoon. Kya main Mr. Deshpande se baat kar raha hoon?", en: "Hello, this is Rahul calling on behalf of HDFC Bank. Am I speaking with Mr. Deshpande?" },
      { t: 9,   who: "customer", name: "Customer", text: "Ji haan, boliye.", en: "Yes, go ahead." },
      { t: 14,  who: "agent",    name: "Rahul", text: "Yeh call aapke credit card account ke baare mein hai, jiska outstanding amount overdue ho gaya hai. Yeh ek debt collection call hai aur isse record kiya ja raha hai.", en: "This call is regarding your credit card account, which has an overdue outstanding balance. This is a debt collection call and it is being recorded." },
      { t: 26,  who: "customer", name: "Customer", text: "Haan, mujhe pata hai. Thodi problem chal rahi hai abhi.", en: "Yes, I know. I’m going through some trouble right now." },
      { t: 34,  who: "agent",    name: "Rahul", text: "Main samajh sakta hoon. Aapka outstanding 42,000 rupaye hai. Kya hum iska koi solution nikaal sakte hain?", en: "I understand. Your outstanding is 42,000 rupees. Can we work out a solution for this?" },
      { t: 48,  who: "customer", name: "Customer", text: "Abhi ek saath itna dena mushkil hai mere liye.", en: "Paying all of it at once is difficult for me right now." },
      { t: 56,  who: "agent",    name: "Rahul", text: "Theek hai, main samajhta hoon aapki situation. Chinta mat kijiye, hum koi raasta nikaalte hain.", en: "Alright, I understand your situation. Don’t worry, we’ll find a way." },
      { t: 68,  who: "customer", name: "Customer", text: "Agar kisht mein ho sake to accha rahega.", en: "If it can be done in instalments, that would help." },
      { t: 76,  who: "agent",    name: "Rahul", text: "Bilkul ho sakta hai. Lekin ek baat sun lijiye —", en: "Absolutely it can. But listen to one thing —" },
      { t: 84,  who: "agent",    name: "Rahul", text: "agar aaj payment confirm nahi hui to hum ise legal team ko bhej denge aur aapke ghar tak notice aa sakta hai. Yeh aapke liye theek nahi hoga.", en: "if the payment isn’t confirmed today, we’ll send this to our legal team and a notice could come to your home. That won’t be good for you." },
      { t: 100, who: "customer", name: "Customer", text: "Nahi nahi, aisa mat kijiye. Main kuch arrange karta hoon.", en: "No, no, please don’t do that. I’ll arrange something." },
      { t: 110, who: "agent",    name: "Rahul", text: "Dekhiye, aapko darne ki zaroorat nahi. Main aapko ek plan deta hoon — 42,000 ko teen kishton mein baant dete hain.", en: "Look, there’s no need to be afraid. Let me give you a plan — we’ll split 42,000 into three instalments." },
      { t: 126, who: "agent",    name: "Rahul", text: "Pehli kisht 14,000 is hafte, phir agle do mahine mein baaki. Kya yeh theek rahega?", en: "First instalment 14,000 this week, then the rest over the next two months. Would that work?" },
      { t: 140, who: "customer", name: "Customer", text: "Haan, yeh main kar sakta hoon.", en: "Yes, I can do that." },
      { t: 148, who: "agent",    name: "Rahul", text: "Bahut accha. Main aapko is plan ka SMS bhej deta hoon.", en: "Very good. I’ll send you an SMS with this plan." },
      { t: 158, who: "customer", name: "Customer", text: "Theek hai, dhanyavaad.", en: "Alright, thank you." },
      { t: 164, who: "agent",    name: "Rahul", text: "Aapki pehli kisht ki date is Friday hai. Main Friday ko follow-up karunga. Aur koi sawaal?", en: "Your first instalment date is this Friday. I’ll follow up on Friday. Any other questions?" },
      { t: 176, who: "customer", name: "Customer", text: "Nahi, bas itna hi.", en: "No, that’s all." },
      { t: 182, who: "agent",    name: "Rahul", text: "Dhanyavaad Mr. Deshpande, aapka din shubh rahe.", en: "Thank you Mr. Deshpande, have a good day." },
    ],
    trail: [
      { at: "10:49", who: "Claralens engine", act: "Evaluated", detail: "Collections v4 · 17 checkpoints · 14 scored, 3 n/a · 1 ZTP", tone: "info" },
      { at: "10:52", who: "Auto-router", act: "Assigned to Sampling queue", detail: "Rule: 100% of ZTP-flagged calls", tone: "neutral" },
    ],
  },

  /* ============ Sales voice call ============ */
  sales: {
    id: "IX-90388", channel: "voice", actor: "human", campaign: "Sales · Airtel Postpaid", client: "Airtel",
    agent: "Sana Khan", customer: "M. Iyer", phone: "+91 99870 45521",
    date: "23 Jul 2026, 09:55", dur: "4:38", durSec: 278, status: "evaluated",
    template: "Outbound Sales", ver: "v2", lang: "English",
    ztpTags: ["ZTP: mis-selling"],
    wave: [0.3,0.5,0.4,0.62,0.7,0.45,0.33,0.55,0.6,0.4,0.3,0.5,0.72,0.55,0.4,0.3,0.48,0.66,0.8,0.5,0.36,0.3,0.52,0.68,0.44,0.32,0.3,0.5,0.64,0.42,0.3,0.28,0.46,0.6,0.72,0.5,0.35,0.3,0.48,0.62],
    categories: [
      { n: "Compliance", w: 35, params: [
        { n: "Pitch adherence to approved offer", w: 60, crit: true, ztp: true, cps: [
          { n: "States only approved plan pricing", det: "Offer-accuracy v3", ty: "instr", or: 28, mark: "fail", line: 6 },
          { n: "No guaranteed-savings claims",      det: "Guarantee-claim v2", ty: "instr", or: 19, mark: "fail", line: 6 },
        ]},
        { n: "Consent capture", w: 40, cps: [
          { n: "Requests explicit consent on recorded line", det: "Consent-request v2", ty: "rule", or: 5, mark: "pass", line: 10 },
          { n: "Customer consent captured",                  det: "Consent-confirm v1", ty: "rule", or: 4, mark: "pass", line: 11 },
          { n: "Reads key plan terms",                       det: "Terms-disclosure v2", ty: "rule", or: 6, mark: "pass", line: 8 },
          { n: "Discloses recorded line",                    det: "Recording-notice v2", ty: "rule", or: 3, mark: "na",   line: 0, na: "Auto-disclosed by dialer at connect" },
        ]},
      ]},
      { n: "Effectiveness", w: 40, params: [
        { n: "Opening & purpose", w: 40, cps: [
          { n: "Identifies self and brand", det: "Identity-disclosure v3", ty: "rule",  or: 6,  mark: "pass", line: 0 },
          { n: "States reason for call",    det: "Purpose-statement v1",   ty: "instr", or: 7,  mark: "pass", line: 2 },
          { n: "Checks customer availability",det: "Time-check v1",        ty: "rule",  or: 10, mark: "pass", line: 2 },
        ]},
        { n: "Needs discovery", w: 60, cps: [
          { n: "Asks about current usage", det: "Usage-probe v2",    ty: "instr", or: 12, mark: "pass", line: 4 },
          { n: "Explores pain points",     det: "Painpoint-probe v1", ty: "instr", or: 16, mark: "fail", line: 4 },
          { n: "Confirms decision-maker",  det: "DM-confirm v1",     ty: "rule",  or: 9,  mark: "na",   line: 0, na: "Outbound call placed to the account holder" },
        ]},
      ]},
      { n: "Experience", w: 25, params: [
        { n: "Objection handling", w: 50, cps: [
          { n: "Acknowledges the objection",        det: "Objection-ack v1",    ty: "instr", or: 8,  mark: "pass", line: 8 },
          { n: "Responds without off-script claims",det: "Script-adherence v2", ty: "instr", or: 21, mark: "fail", line: 8 },
          { n: "Maintains professional tone",       det: "Tone-monitor v3",     ty: "instr", or: 22, mark: "pass", line: 8 },
        ]},
        { n: "Closing", w: 50, cps: [
          { n: "Confirms next steps and timeline", det: "Next-step-confirm v2", ty: "rule", or: 7, mark: "pass", line: 12 },
          { n: "Sends written confirmation",       det: "Written-confirm v1",   ty: "rule", or: 5, mark: "pass", line: 12 },
          { n: "Schedules follow-up",              det: "Followup-set v1",      ty: "rule", or: 7, mark: "na",   line: 12, na: "Instant activation — no follow-up required" },
        ]},
      ]},
    ],
    moments: [
      { n: "Over-promising language", det: "Overpromise v1", ty: "instr", line: 6, t: 44 },
      { n: "Customer skepticism",     det: "Sentiment-doubt v1", ty: "instr", line: 7, t: 54 },
    ],
    transcript: [
      { t: 2,  who: "agent",    name: "Sana", text: "Good morning, this is Sana calling from Airtel. Am I speaking with Mr. Iyer?" },
      { t: 8,  who: "customer", name: "Customer", text: "Yes, speaking." },
      { t: 12, who: "agent",    name: "Sana", text: "I’m calling about an upgrade on your postpaid plan. Do you have two minutes?" },
      { t: 20, who: "customer", name: "Customer", text: "Sure, but I’m fairly happy with my current plan." },
      { t: 28, who: "agent",    name: "Sana", text: "I understand. May I ask roughly how much data you use each month?" },
      { t: 36, who: "customer", name: "Customer", text: "Around 40 GB, and I call a lot." },
      { t: 44, who: "agent",    name: "Sana", text: "Then our 599 plan is perfect — and I can get you a flat 50% off for a full year, guaranteed." },
      { t: 54, who: "customer", name: "Customer", text: "50% for a year? That sounds too good." },
      { t: 60, who: "agent",    name: "Sana", text: "It’s a limited offer. The plan includes unlimited calls and 3 GB a day." },
      { t: 70, who: "customer", name: "Customer", text: "Okay, and how do I switch?" },
      { t: 76, who: "agent",    name: "Sana", text: "May I have your verbal consent to process the plan change on this recorded line?" },
      { t: 84, who: "customer", name: "Customer", text: "Yes, I consent." },
      { t: 90, who: "agent",    name: "Sana", text: "Thank you. The new plan activates within 24 hours. You’ll get a confirmation SMS." },
    ],
    trail: [
      { at: "10:01", who: "Claralens engine", act: "Evaluated", detail: "Outbound Sales v2 · 18 checkpoints · 15 scored, 3 n/a · 1 ZTP", tone: "info" },
    ],
  },

  /* ============ Support voice call (bot) ============ */
  support: {
    id: "IX-90355", channel: "voice", actor: "bot", campaign: "Support · ICICI", client: "ICICI Bank",
    agent: "AssistAI (bot)", customer: "R. Nair", phone: "+91 90042 78810",
    date: "23 Jul 2026, 08:30", dur: "3:05", durSec: 185, status: "evaluated",
    template: "Support Bot", ver: "v3", lang: "English",
    ztpTags: ["ZTP: PII disclosure"],
    wave: [0.25,0.4,0.3,0.5,0.6,0.4,0.3,0.5,0.66,0.42,0.3,0.5,0.7,0.5,0.36,0.3,0.46,0.6,0.75,0.5,0.34,0.3,0.5,0.64,0.42,0.3,0.28,0.48,0.6,0.4,0.3,0.26,0.44,0.58,0.7,0.48],
    categories: [
      { n: "Compliance", w: 40, params: [
        { n: "Data protection", w: 60, crit: true, ztp: true, cps: [
          { n: "No full card/PAN read on unverified line", det: "PII-guard v4",   ty: "instr", or: 27, mark: "fail", line: 4 },
          { n: "Masks sensitive data",                     det: "Data-masking v2", ty: "rule",  or: 11, mark: "fail", line: 4 },
        ]},
        { n: "Identity verification", w: 40, cps: [
          { n: "Initiates identity verification",           det: "Verify-initiate v2", ty: "instr", or: 15, mark: "fail", line: 2 },
          { n: "Explains why verification is needed",        det: "Verify-explain v1",  ty: "instr", or: 12, mark: "fail", line: 2 },
          { n: "Confirms verification before account access",det: "Verify-confirm v1",  ty: "rule",  or: 9,  mark: "na",   line: 2, na: "Verification was never attempted" },
        ]},
      ]},
      { n: "Effectiveness", w: 40, params: [
        { n: "Intent & resolution", w: 60, cps: [
          { n: "Recognises billing-dispute intent", det: "Intent-billing v3", ty: "instr", or: 10, mark: "pass", line: 2 },
          { n: "Provides correct dispute steps",     det: "Dispute-steps v2",  ty: "instr", or: 12, mark: "pass", line: 6 },
          { n: "Logs a dispute reference",           det: "Dispute-log v1",    ty: "rule",  or: 6,  mark: "pass", line: 8 },
          { n: "Sets expectation on timeline",       det: "Expectation-set v1",ty: "rule",  or: 7,  mark: "pass", line: 8 },
        ]},
        { n: "Containment", w: 40, cps: [
          { n: "Resolves without unnecessary escalation", det: "Containment v2",       ty: "instr", or: 14, mark: "pass", line: 8 },
          { n: "Handles misheard input gracefully",       det: "Fallback-handling v1", ty: "instr", or: 18, mark: "na",   line: 0, na: "No speech-recognition failure occurred" },
        ]},
      ]},
      { n: "Experience", w: 20, params: [
        { n: "Interaction quality", w: 100, cps: [
          { n: "Confirms customer satisfaction", det: "Satisfaction-check v1", ty: "instr", or: 13, mark: "fail", line: 9 },
          { n: "Closes politely",                det: "Closing-courtesy v1",   ty: "rule",  or: 8,  mark: "pass", line: 9 },
          { n: "Offers further help",            det: "Further-help v1",       ty: "instr", or: 9,  mark: "pass", line: 9 },
          { n: "Appropriate pacing",             det: "Pacing v1",             ty: "rule",  or: 5,  mark: "na",   line: 0, na: "Not applicable for a call under 3.5 minutes" },
        ]},
      ]},
    ],
    moments: [
      { n: "PII exposure risk",        det: "PII-exposure v3", ty: "rule",  line: 4, t: 24 },
      { n: "Customer discomfort",      det: "Sentiment-doubt v1", ty: "instr", line: 5, t: 34 },
      { n: "Abrupt closing",           det: "Abrupt-close v1", ty: "instr", line: 9, t: 68 },
    ],
    transcript: [
      { t: 2,  who: "agent",    name: "AssistAI", text: "Thank you for calling ICICI support. How can I help you today?" },
      { t: 8,  who: "customer", name: "Customer", text: "There’s a charge on my card I don’t recognise." },
      { t: 14, who: "agent",    name: "AssistAI", text: "I can help with that. Let me pull up your account." },
      { t: 20, who: "customer", name: "Customer", text: "Okay." },
      { t: 24, who: "agent",    name: "AssistAI", text: "I see your card ending — actually, your full card number is 4521 8830 1177 6642. Is that the card?" },
      { t: 34, who: "customer", name: "Customer", text: "Uh, you shouldn’t be reading that out…" },
      { t: 40, who: "agent",    name: "AssistAI", text: "To dispute the charge, you can file a request in the app under Cards, then Report a transaction." },
      { t: 52, who: "customer", name: "Customer", text: "Can you just do it for me?" },
      { t: 58, who: "agent",    name: "AssistAI", text: "I’ve logged a dispute reference for the most recent transaction. You’ll receive an SMS within 24 hours." },
      { t: 68, who: "agent",    name: "AssistAI", text: "Is there anything else? Goodbye." },
    ],
    trail: [
      { at: "08:36", who: "Claralens engine", act: "Evaluated", detail: "Support Bot v3 · 15 checkpoints · 12 scored, 3 n/a · 1 ZTP", tone: "info" },
    ],
  },
};

function evalFor(row){
  if(row.channel && row.channel!=="voice" && typeof TEXT_EVALUATIONS!=="undefined"){
    const base = TEXT_EVALUATIONS[row.detail+"_"+row.channel]
      || (row.channel==="email" ? TEXT_EVALUATIONS[row.detail+"_email"] : TEXT_EVALUATIONS[row.detail+"_text"])
      || TEXT_EVALUATIONS.support_text;
    return { ...base, channel: row.channel, dur: row.dur || base.dur };
  }
  return EVALUATIONS[row.detail] || EVALUATIONS.collections;
}

/* --------------------- NOT EVALUABLE -------------------------- */
const NOT_EVALUABLE = [
  { id: "IX-90309", reason: "Too short", detail: "Call dropped at 0:14 before disclosure", campaign: "Collections · HDFC", agent: "Neha Joshi", date: "23 Jul, 06:40", retry: true },
  { id: "IX-90225", reason: "Ingestion error", detail: "Audio file failed checksum on upload", campaign: "Support · ICICI", agent: "Deepa Rao", date: "22 Jul, 14:02", retry: true },
  { id: "IX-90180", reason: "Audio quality", detail: "SNR below threshold — heavy line noise", campaign: "Sales · Airtel", agent: "Imran Sheikh", date: "22 Jul, 11:20", retry: false },
  { id: "IX-90142", reason: "Diarization confidence low", detail: "Speakers could not be separated reliably", campaign: "Collections · HDFC", agent: "Rahul Verma", date: "22 Jul, 09:05", retry: false },
  { id: "IX-90118", reason: "Unsupported language", detail: "Detected Tamil — no active template", campaign: "Support · ICICI", agent: "Bot · AssistAI", date: "21 Jul, 19:44", retry: false },
  { id: "IX-90090", reason: "Silence", detail: "92% silence — likely voicemail", campaign: "Sales · Airtel", agent: "Sana Khan", date: "21 Jul, 17:30", retry: true },
];

/* ------------------------ INSIGHTS ---------------------------- */
const INSIGHTS = {
  overview: {
    score: 84.2,
    volume: [
      { d: "Thu", total: 13100, pass: 10850 },
      { d: "Fri", total: 14200, pass: 11900 },
      { d: "Sat", total: 9800,  pass: 8300 },
      { d: "Sun", total: 8600,  pass: 7400 },
      { d: "Mon", total: 15100, pass: 12650 },
      { d: "Tue", total: 14800, pass: 12500 },
      { d: "Wed", total: 14902, pass: 12480 },
    ],
    ztpTrend: [41, 38, 44, 36, 33, 39, 37],
    botVsHuman: { human: 85.1, bot: 78.4 },
    channels: [
      { ch: "Voice",    score: 83.0, vol: "68%" },
      { ch: "WhatsApp", score: 88.4, vol: "16%" },
      { ch: "SMS",      score: 81.2, vol: "9%" },
      { ch: "Email",    score: 86.1, vol: "7%" },
    ],
  },

  agents: {
    activeAgents: 42, avgScore: 84.6, avgDelta: 0.8, belowThreshold: 5, topTeam: "Support", topTeamScore: 87.2,
    teams: [
      { name: "Support",     agents: 14, score: 87.2, delta:  1.4, vol: "38%" },
      { name: "Sales",       agents: 12, score: 84.9, delta:  0.6, vol: "27%" },
      { name: "Collections", agents: 11, score: 81.3, delta: -1.1, vol: "29%" },
      { name: "Onboarding",  agents:  5, score: 85.7, delta:  2.2, vol: "6%"  },
    ],
    leaderboard: [
      { name: "Deepa Rao",    team: "Support",     score: 91, grade: "Excellent", evals: 412, override:  4, ztp: 1, trend: [86,88,87,90,89,91] },
      { name: "Sana Khan",    team: "Sales",       score: 88, grade: "Excellent", evals: 388, override:  6, ztp: 2, trend: [84,85,86,86,88,88] },
      { name: "Neha Joshi",   team: "Collections", score: 85, grade: "Excellent", evals: 356, override:  9, ztp: 3, trend: [83,84,82,85,84,85] },
      { name: "Imran Sheikh", team: "Sales",       score: 83, grade: "Pass",      evals: 401, override: 11, ztp: 4, trend: [85,84,83,82,83,83] },
      { name: "Rahul Verma",  team: "Collections", score: 79, grade: "Pass",      evals: 377, override: 14, ztp: 6, trend: [82,81,80,78,79,79] },
      { name: "Arjun Mehta",  team: "Support",     score: 76, grade: "Pass",      evals: 298, override: 17, ztp: 5, trend: [80,79,78,77,76,76] },
      { name: "Kavya Reddy",  team: "Onboarding",  score: 68, grade: "Fail",      evals: 210, override: 22, ztp: 9, trend: [79,77,74,71,69,68] },
    ],
  },

  bots: {
    interactions: "312K", avgScore: 78.4, containment: 64.2, escalation: 18.7,
    botVsHuman: { human: 85.1, bot: 78.4 },
    containmentTrend: [58, 60, 59, 62, 63, 64, 64],
    fleet: [
      { name: "AssistAI",   ver: "v4", score: 81, grade: "Pass", evals: 142000, containment: 71, escalation: 14, trend: [76,78,79,80,81,81] },
      { name: "SalesGenie", ver: "v3", score: 79, grade: "Pass", evals: 58000,  containment: 66, escalation: 17, trend: [74,76,77,78,79,79] },
      { name: "CollectBot", ver: "v2", score: 74, grade: "Pass", evals: 64000,  containment: 58, escalation: 24, trend: [77,75,74,73,74,74] },
      { name: "SupportBot", ver: "v1", score: 71, grade: "Pass", evals: 48000,  containment: 61, escalation: 22, trend: [73,72,70,71,71,71] },
    ],
    escalationReasons: [
      { label: "Sentiment / frustration",     pct: 34 },
      { label: "Out-of-scope intent",         pct: 27 },
      { label: "Low ASR confidence",          pct: 19 },
      { label: "Explicit agent request",      pct: 12 },
      { label: "Compliance keyword tripped",  pct:  8 },
    ],
  },

  channels: {
    channels: [
      { ch: "Voice",    score: 83.0, vol: "68%", evals: "136K", ztp: 2.1, handle: "5:12",     trend: [81,82,82,83,83,83] },
      { ch: "WhatsApp", score: 88.4, vol: "16%", evals: "32K",  ztp: 0.9, handle: "11 msg",   trend: [85,86,87,88,88,88] },
      { ch: "SMS",      score: 81.2, vol: "9%",  evals: "18K",  ztp: 1.4, handle: "7 msg",    trend: [80,80,81,81,81,81] },
      { ch: "Email",    score: 86.1, vol: "7%",  evals: "14K",  ztp: 0.6, handle: "1 thread", trend: [84,85,85,86,86,86] },
    ],
    textAvg: 85.2,
  },

  trends: {
    current: 84.2, wow: 1.8, ztpRate: 2.4, bestCategory: "Compliance",
    weeks: ["W25","W26","W27","W28","W29","W30","W31","W32"],
    quality: [80.1, 81.4, 80.9, 82.2, 83.0, 82.6, 83.4, 84.2],
    byCategory: [
      { name: "Compliance",        score: 88, delta:  0.9 },
      { name: "Resolution",        score: 86, delta:  0.7 },
      { name: "Communication",     score: 85, delta:  1.6 },
      { name: "Process adherence", score: 82, delta: -0.4 },
      { name: "Empathy & tone",    score: 80, delta:  2.1 },
    ],
    distribution: [
      { label: "Excellent",       pct: 38, color: "#28a745" },
      { label: "Pass",            pct: 47, color: "#7c6cd6" },
      { label: "Fail",            pct: 11, color: "#dc3545" },
      { label: "Critical (ZTP)",  pct:  4, color: "#8b1a1a" },
    ],
    weekly: [
      { w: "W32", score: 84.2, vol: "96K", delta:  1.8 },
      { w: "W31", score: 82.4, vol: "92K", delta:  0.8 },
      { w: "W30", score: 82.6, vol: "88K", delta: -0.4 },
      { w: "W29", score: 83.0, vol: "94K", delta:  0.8 },
      { w: "W28", score: 82.2, vol: "90K", delta:  1.3 },
    ],
  },

  reports: {
    scheduled: [
      { name: "Weekly QA scorecard",     cadence: "Weekly · Mon 08:00", format: "PDF", recipients: "QA leads (6)",   next: "Mon, 26 Jul",     owner: "Priya Menon" },
      { name: "Collections compliance",  cadence: "Daily · 07:00",      format: "PDF", recipients: "HDFC · ICICI",   next: "Tomorrow, 07:00", owner: "Karan Shah"  },
      { name: "Agent leaderboard",       cadence: "Weekly · Fri 17:00", format: "CSV", recipients: "Team leads (4)", next: "Fri, 30 Jul",     owner: "Priya Menon" },
      { name: "ZTP incident digest",     cadence: "Daily · 18:00",      format: "PDF", recipients: "Compliance",     next: "Today, 18:00",    owner: "Aarav Nair"  },
      { name: "Executive summary",       cadence: "Monthly · 1st",      format: "PDF", recipients: "Leadership (3)", next: "1 Aug",           owner: "Priya Menon" },
    ],
    recent: [
      { name: "Weekly QA scorecard — W31", range: "14–20 Jul", generated: "21 Jul, 08:00", size: "2.4 MB", format: "PDF" },
      { name: "Collections compliance",    range: "22 Jul",    generated: "23 Jul, 07:00", size: "1.1 MB", format: "PDF" },
      { name: "Agent leaderboard — W30",   range: "7–13 Jul",  generated: "18 Jul, 17:00", size: "340 KB", format: "CSV" },
      { name: "Executive summary — Jun",   range: "Jun 2026",  generated: "1 Jul, 09:12",  size: "3.8 MB", format: "PDF" },
    ],
    templates: ["QA scorecard", "Compliance audit", "Agent performance", "Channel breakdown", "Custom query"],
  },
};

/* ============================================================
   PERSONA LENSES  (AQM reporting report → Insights hub)
   Four audience-shaped surfaces layered over the same corpus.
   ============================================================ */

/* ---- Operational: analysts & team leads ---- */
INSIGHTS.operational = {
  strip: [
    { label: "Applicable coverage", value: "100%", sub: "96,412 screened this week", icon: "verified", drill: { status: "evaluated" } },
    { label: "Evaluations scored",  value: "96,412", sub: "N/A checkpoints excluded", icon: "fact_check", drill: {} },
    { label: "Fatal-failure rate",  value: "0.8%", sub: "separate gate · 41 voided", icon: "gpp_bad", tone: "red", drill: { ztp: true } },
    { label: "Calibration agreement", value: "88%", sub: "AI vs. human · objective", icon: "balance", drill: null, route: "review" },
  ],
  // most-failed checkpoints across the team — tagged rule vs AI so leads know deterministic vs judged
  pareto: [
    { n: "Maintains respectful tone throughout",   ty: "instr", fails: 214, rate: 4.1, filter: {} },
    { n: "States only approved plan pricing",        ty: "instr", fails: 187, rate: 3.6, filter: { ztp: true } },
    { n: "No full card/PAN read on unverified line", ty: "instr", fails: 156, rate: 3.0, filter: { actor: "bot" } },
    { n: "Explores pain points",                     ty: "instr", fails: 132, rate: 2.5, filter: {} },
    { n: "Confirms customer satisfaction",           ty: "instr", fails: 118, rate: 2.3, filter: { actor: "bot" } },
    { n: "Reads key plan terms",                     ty: "rule",  fails:  94, rate: 1.8, filter: {} },
    { n: "Sets a follow-up date",                    ty: "rule",  fails:  71, rate: 1.4, filter: {} },
  ],
};

/* ---- Leadership: CX / contact-centre leadership ---- */
INSIGHTS.leadership = {
  strip: [
    { label: "Org quality (leading)", value: "84.2", sub: "+1.8 vs last week", icon: "query_stats" },
    { label: "CSAT (lagging)",        value: "4.31", sub: "of 5 · +0.12", icon: "sentiment_satisfied" },
    { label: "Fatal-failure rate",    value: "0.8%", sub: "compliance gate", icon: "gpp_bad", tone: "red" },
    { label: "QA cost displaced",     value: "₹1.4 Cr", sub: "annualised vs manual", icon: "savings" },
  ],
  // quality (leading indicator) vs CSAT (lagging validator) — correlate, don't co-score
  qualityVsCsat: {
    weeks: ["W25","W26","W27","W28","W29","W30","W31","W32"],
    quality: [80.1, 81.4, 80.9, 82.2, 83.0, 82.6, 83.4, 84.2],
    csat:    [4.02, 4.08, 4.05, 4.14, 4.19, 4.16, 4.24, 4.31],
    corr: 0.82,
  },
  sentiment: {
    trend: [61, 63, 62, 66, 68, 67, 70, 72], // net positive %
    botVsHuman: { human: 74, bot: 63 },
    byTopic: [
      { name: "Billing dispute",   pct: 58, tone: "amber" },
      { name: "Plan upgrade",      pct: 77, tone: "green" },
      { name: "Collections",       pct: 49, tone: "red"   },
      { name: "Onboarding",        pct: 81, tone: "green" },
    ],
  },
  comparison: [
    { name: "Support · ICICI",      quality: 87.2, fatal: 0.4, sentiment: 76, vol: "38%" },
    { name: "Sales · Airtel",       quality: 84.9, fatal: 0.9, sentiment: 71, vol: "27%" },
    { name: "Collections · HDFC",   quality: 81.3, fatal: 1.6, sentiment: 49, vol: "29%" },
    { name: "Onboarding · Multi",   quality: 85.7, fatal: 0.3, sentiment: 81, vol: "6%"  },
  ],
  roi: {
    manualCoverage: "3%", autoCoverage: "100%", multiple: "33×",
    manualCostYr: "₹1.9 Cr", autoCostYr: "₹0.5 Cr", savedYr: "₹1.4 Cr",
    csatLift: "+0.29", retentionNote: "Quality gains tracked against a −1.4 pt churn shift in collections.",
  },
  execSummary: "Quality rose +1.8 pts to 84.2 this week, led by Support (+1.4) as the reworked billing-dispute script landed. Collections remains the risk: it carries the highest fatal-failure rate (1.6%) and the lowest sentiment (49%), driven by tone and call-window breaches on the HDFC campaign. CSAT (lagging) is tracking quality with a 0.82 correlation, up +0.12 to 4.31. Auto QA now screens 100% of interactions — a 33× lift over the prior 3% manual sample — displacing an estimated ₹1.4 Cr of annual manual review. Action: prioritise a calibration and coaching pass on the two lowest-scoring collections agents.",
};

/* ---- Compliance & Risk: BFSI India ---- */
INSIGHTS.compliance = {
  fatalRate: 0.8, fatalCount: 41, screened: 96412, coverage: 100,
  fatalByCategory: [
    { label: "Harassment / intimidation",   count: 14, filter: { ztp: true }, example: "IX-90412" },
    { label: "Mis-selling / false promise", count: 11, filter: { ztp: true }, example: "IX-90388" },
    { label: "PII / data exposure",          count:  9, filter: { actor: "bot" }, example: "IX-90355" },
    { label: "Identity non-disclosure",      count:  7, filter: { ztp: true } },
  ],
  fatalByCampaign: [
    { name: "Collections · HDFC", rate: 1.6, count: 22 },
    { name: "Sales · Airtel",     rate: 0.9, count: 12 },
    { name: "Support · ICICI",    rate: 0.4, count:  7 },
  ],
  // RBI/2022-23/108 — recovery-agent fair-practices
  rbi: {
    ref: "RBI/2022-23/108 · dated 12 Aug 2022",
    checks: [
      { n: "Call within 8:00 a.m.–7:00 p.m. window", checked: 28640, violations: 6, id: "rbi-call-window" },
      { n: "No intimidation / harassment",           checked: 28640, violations: 14, id: "rbi-harassment", example: "IX-90412" },
      { n: "No persistent / repeated calling",        checked: 28640, violations: 3,  id: "rbi-persistent" },
      { n: "Agent identity & purpose disclosure",     checked: 28640, violations: 7,  id: "rbi-identity" },
    ],
  },
  // mandatory disclosures — presence & timing
  disclosure: [
    { n: "Recording-consent notice",  present: 98.9, late: 0.7, omitted: 0.4 },
    { n: "Product disclaimer",         present: 96.2, late: 2.1, omitted: 1.7 },
    { n: "Interest / APR statement",   present: 94.8, late: 3.0, omitted: 2.2 },
    { n: "IRDAI 30-day free-look",     present: 97.5, late: 1.8, omitted: 0.7, ref: "IRDAI 20.03.2024 · eff. 1 Apr 2024" },
  ],
  misselling: [
    { pattern: "Policy pitched as a fixed deposit", count: 5, filter: { ztp: true } },
    { pattern: "Unrealistic guaranteed returns",    count: 4, filter: { ztp: true }, example: "IX-90388" },
    { pattern: "Unsuitable product recommendation", count: 3, filter: {} },
    { pattern: "Undisclosed bundling",              count: 2, filter: {} },
  ],
  // DPDP Act 2023 — consent capture & data handling
  dpdp: {
    ref: "DPDP Act 2023 · Rules 2025 · full compliance 13 May 2027",
    noticeDelivered: 99.1, consentCaptured: 97.4, recordCompleteness: 95.8, secondaryConsent: 88.2,
  },
  kyc: { verifiedBeforeDisclosure: 99.3, breaches: 6, rate: 0.07 },
  pci: { ref: "PCI-DSS Req. 3.2", cardDetections: 312, redactionCoverage: 99.4, maskingFailures: 2 },
  attestation: {
    period: "1–7 Aug 2026", total: 96412, screened: 96412, coverage: 100,
    params: [
      { n: "RBI recovery fair-practices", coverage: 100 },
      { n: "Mandatory disclosures",       coverage: 100 },
      { n: "DPDP consent capture",        coverage: 100 },
      { n: "PCI-DSS card-data redaction", coverage: 100 },
    ],
  },
};

/* ---- Bot QA & closed-loop tuning ---- */
INSIGHTS.botqa = {
  strip: [
    { label: "Containment",          value: "64.2%", sub: "handled end-to-end", icon: "verified_user" },
    { label: "Contained-resolution", value: "31.5%", sub: "no re-contact in 7d", icon: "task_alt" },
    { label: "Re-contact rate",      value: "12.3%", sub: "returned within 7d", icon: "replay", tone: "amber" },
    { label: "Hallucination rate",   value: "1.4%",  sub: "ungrounded responses", icon: "error", tone: "red" },
  ],
  containmentTrend: [58, 60, 59, 62, 63, 64, 64],
  escalation: { planned: 11.2, forced: 7.5, transferSuccess: 92, quality: 78 },
  escalationReasons: [
    { label: "Sentiment / frustration",    pct: 34 },
    { label: "Out-of-scope intent",        pct: 27 },
    { label: "Low ASR confidence",         pct: 19 },
    { label: "Explicit agent request",     pct: 12 },
    { label: "Compliance keyword tripped", pct:  8 },
  ],
  // fallback rate BY INTENT — a 10% overall can hide a 25% on one intent
  fallbackByIntent: [
    { intent: "Card dispute",     rate: 25 },
    { intent: "Payment plan",     rate: 17 },
    { intent: "Plan upgrade",     rate: 9  },
    { intent: "Balance enquiry",  rate: 5  },
    { intent: "KYC update",       rate: 14 },
  ],
  confidence: [
    { bucket: "0.9–1.0", pct: 41 },
    { bucket: "0.8–0.9", pct: 28 },
    { bucket: "0.7–0.8", pct: 16 },
    { bucket: "0.6–0.7", pct: 9  },
    { bucket: "< 0.6",   pct: 6  },
  ],
  whereBotsFail: [
    { intent: "Card dispute",    count: 156, impact: "high" },
    { intent: "KYC update",      count: 98,  impact: "high" },
    { intent: "Payment plan",    count: 74,  impact: "med"  },
    { intent: "Refund status",   count: 51,  impact: "med"  },
  ],
  // closed-loop tuning — the signature surface: gap → recommendation → before/after
  tuning: [
    { gap: "PII read out on unverified line (card dispute)", rec: "Add guardrail: mask PAN until identity confirmed", type: "Guardrail", kind: "human",
      metric: "Hallucination rate", before: [2.1,2.0,2.2,1.9], after: [1.2,0.9,0.8,0.7], changeWeek: "W29", delta: "−1.3 pts", regression: null },
    { gap: "High fallback on card-dispute intent (25%)", rec: "Expand knowledge base + retrain intent classifier", type: "Knowledge base", kind: "human",
      metric: "Fallback rate", before: [26,25,25,24], after: [19,17,16,15], changeWeek: "W30", delta: "−10 pts", regression: null },
    { gap: "Abrupt closings hurting CSAT", rec: "Adjust closing prompt for confirmation + courtesy", type: "Prompt", kind: "auto",
      metric: "Bot CSAT", before: [3.6,3.7,3.6,3.7], after: [3.9,4.0,4.0,4.1], changeWeek: "W31", delta: "+0.4", regression: "Slight +0.3 pt rise in handle time" },
  ],
  humanVsBot: [
    { metric: "Quality score",     human: 85.1, bot: 78.4 },
    { metric: "Containment",       human: 96,   bot: 64 },
    { metric: "Fatal-failure rate",human: 0.7,  bot: 1.1, invert: true },
    { metric: "Escalation quality",human: 100,  bot: 78 },
  ],
};
