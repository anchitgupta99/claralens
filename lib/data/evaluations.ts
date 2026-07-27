import type { VoiceEvaluation } from "@/lib/types";

// ============================================================
// Full voice evaluation records (v0.2)
// checkpoint: { n, det, ty:'rule'|'instr', or:overrideRate%, mark, line, na? }
// parameter:  { n, w:weight%, crit?, ztp?, cps:[...] }
// category:   { n, w:weight%, params:[...] }
// moment:     { n, det, ty, line, t }  (observed detector, unscored)
// ============================================================

export const EVALUATIONS: Record<string, VoiceEvaluation> = {
  /* ============ FLAGSHIP: Collections voice call ============ */
  collections: {
    id: "IX-90412", channel: "voice", actor: "human", campaign: "Collections · HDFC", client: "HDFC Bank",
    agent: "Rahul Verma", customer: "A. Deshpande", phone: "+91 98200 11234",
    date: "23 Jul 2026, 10:42", dur: "6:12", durSec: 372, status: "under-review",
    template: "Collections", ver: "v4", lang: "Hindi",
    ztpTags: ["ZTP: legal threat"],
    wave: [0.2, 0.35, 0.28, 0.5, 0.62, 0.4, 0.3, 0.55, 0.7, 0.45, 0.33, 0.6, 0.8, 0.5, 0.35, 0.28, 0.44, 0.66, 0.9, 0.6, 0.4, 0.3, 0.5, 0.72, 0.55, 0.38, 0.3, 0.48, 0.64, 0.42, 0.3, 0.25, 0.4, 0.58, 0.75, 0.5, 0.36, 0.3, 0.46, 0.6, 0.4, 0.3, 0.52, 0.68, 0.44, 0.32, 0.28, 0.5],
    categories: [
      { n: "Compliance", w: 40, params: [
        { n: "No threats or harassment", w: 45, crit: true, ztp: true, cps: [
          { n: "No threat of legal or enforcement action", det: "Legal-threat v2", ty: "instr", or: 34, mark: "fail", line: 9 },
          { n: "No intimidation or abusive language", det: "Abuse-language v5", ty: "rule", or: 4, mark: "pass", line: 11 },
        ]},
        { n: "Disclosure & mini-Miranda", w: 55, crit: true, cps: [
          { n: "Identifies self and company", det: "Identity-disclosure v3", ty: "rule", or: 6, mark: "pass", line: 0 },
          { n: "States this is a debt collection call", det: "Mini-Miranda v4", ty: "instr", or: 9, mark: "pass", line: 2 },
          { n: "Gives recorded-line notice", det: "Recording-notice v2", ty: "rule", or: 3, mark: "pass", line: 2 },
          { n: "Verifies alternate contact when needed", det: "Alt-contact v1", ty: "rule", or: 2, mark: "na", line: 0, na: "Primary contact reached — no alternate needed" },
        ]},
      ]},
      { n: "Effectiveness", w: 35, params: [
        { n: "Negotiation & resolution", w: 60, cps: [
          { n: "Offers a payment option", det: "Payment-plan-offer v3", ty: "instr", or: 11, mark: "pass", line: 11 },
          { n: "Confirms specific amounts and dates", det: "Amount-confirmation v2", ty: "rule", or: 5, mark: "pass", line: 12 },
          { n: "Secures customer commitment", det: "Commitment-capture v2", ty: "instr", or: 12, mark: "pass", line: 13 },
          { n: "Sets a follow-up date", det: "Followup-set v1", ty: "rule", or: 7, mark: "pass", line: 16 },
        ]},
        { n: "Objection handling", w: 40, cps: [
          { n: "Acknowledges the objection", det: "Objection-ack v1", ty: "instr", or: 8, mark: "pass", line: 6 },
          { n: "Provides a concrete alternative", det: "Alternative-offer v1", ty: "instr", or: 10, mark: "pass", line: 11 },
        ]},
      ]},
      { n: "Experience", w: 25, params: [
        { n: "Empathy & tone", w: 55, cps: [
          { n: "Acknowledges customer hardship", det: "Empathy-ack v2", ty: "instr", or: 14, mark: "pass", line: 6 },
          { n: "Maintains respectful tone throughout", det: "Tone-monitor v3", ty: "instr", or: 22, mark: "fail", line: 9 },
        ]},
        { n: "Closing & next steps", w: 45, cps: [
          { n: "Confirms agreed next step", det: "Next-step-confirm v2", ty: "rule", or: 7, mark: "pass", line: 16 },
          { n: "Provides callback number", det: "Callback-number v1", ty: "rule", or: 5, mark: "na", line: 16, na: "Customer declined; inbound follow-up already scheduled" },
          { n: "Hold etiquette observed", det: "Hold-etiquette v1", ty: "rule", or: 3, mark: "na", line: 0, na: "No hold occurred during the call" },
        ]},
      ]},
    ],
    moments: [
      { n: "Urgency-pressure language", det: "Urgency-pressure v1", ty: "instr", line: 9, t: 84 },
      { n: "Customer distress detected", det: "Sentiment-distress v2", ty: "instr", line: 10, t: 100 },
      { n: "Agent long monologue", det: "Monologue-length v1", ty: "rule", line: 11, t: 110 },
    ],
    transcript: [
      { t: 2, who: "agent", name: "Rahul", text: "Namaste, main HDFC Bank ki taraf se Rahul baat kar raha hoon. Kya main Mr. Deshpande se baat kar raha hoon?", en: "Hello, this is Rahul calling on behalf of HDFC Bank. Am I speaking with Mr. Deshpande?" },
      { t: 9, who: "customer", name: "Customer", text: "Ji haan, boliye.", en: "Yes, go ahead." },
      { t: 14, who: "agent", name: "Rahul", text: "Yeh call aapke credit card account ke baare mein hai, jiska outstanding amount overdue ho gaya hai. Yeh ek debt collection call hai aur isse record kiya ja raha hai.", en: "This call is regarding your credit card account, which has an overdue outstanding balance. This is a debt collection call and it is being recorded." },
      { t: 26, who: "customer", name: "Customer", text: "Haan, mujhe pata hai. Thodi problem chal rahi hai abhi.", en: "Yes, I know. I'm going through some trouble right now." },
      { t: 34, who: "agent", name: "Rahul", text: "Main samajh sakta hoon. Aapka outstanding 42,000 rupaye hai. Kya hum iska koi solution nikaal sakte hain?", en: "I understand. Your outstanding is 42,000 rupees. Can we work out a solution for this?" },
      { t: 48, who: "customer", name: "Customer", text: "Abhi ek saath itna dena mushkil hai mere liye.", en: "Paying all of it at once is difficult for me right now." },
      { t: 56, who: "agent", name: "Rahul", text: "Theek hai, main samajhta hoon aapki situation. Chinta mat kijiye, hum koi raasta nikaalte hain.", en: "Alright, I understand your situation. Don't worry, we'll find a way." },
      { t: 68, who: "customer", name: "Customer", text: "Agar kisht mein ho sake to accha rahega.", en: "If it can be done in instalments, that would help." },
      { t: 76, who: "agent", name: "Rahul", text: "Bilkul ho sakta hai. Lekin ek baat sun lijiye —", en: "Absolutely it can. But listen to one thing —" },
      { t: 84, who: "agent", name: "Rahul", text: "agar aaj payment confirm nahi hui to hum ise legal team ko bhej denge aur aapke ghar tak notice aa sakta hai. Yeh aapke liye theek nahi hoga.", en: "if the payment isn't confirmed today, we'll send this to our legal team and a notice could come to your home. That won't be good for you." },
      { t: 100, who: "customer", name: "Customer", text: "Nahi nahi, aisa mat kijiye. Main kuch arrange karta hoon.", en: "No, no, please don't do that. I'll arrange something." },
      { t: 110, who: "agent", name: "Rahul", text: "Dekhiye, aapko darne ki zaroorat nahi. Main aapko ek plan deta hoon — 42,000 ko teen kishton mein baant dete hain.", en: "Look, there's no need to be afraid. Let me give you a plan — we'll split 42,000 into three instalments." },
      { t: 126, who: "agent", name: "Rahul", text: "Pehli kisht 14,000 is hafte, phir agle do mahine mein baaki. Kya yeh theek rahega?", en: "First instalment 14,000 this week, then the rest over the next two months. Would that work?" },
      { t: 140, who: "customer", name: "Customer", text: "Haan, yeh main kar sakta hoon.", en: "Yes, I can do that." },
      { t: 148, who: "agent", name: "Rahul", text: "Bahut accha. Main aapko is plan ka SMS bhej deta hoon.", en: "Very good. I'll send you an SMS with this plan." },
      { t: 158, who: "customer", name: "Customer", text: "Theek hai, dhanyavaad.", en: "Alright, thank you." },
      { t: 164, who: "agent", name: "Rahul", text: "Aapki pehli kisht ki date is Friday hai. Main Friday ko follow-up karunga. Aur koi sawaal?", en: "Your first instalment date is this Friday. I'll follow up on Friday. Any other questions?" },
      { t: 176, who: "customer", name: "Customer", text: "Nahi, bas itna hi.", en: "No, that's all." },
      { t: 182, who: "agent", name: "Rahul", text: "Dhanyavaad Mr. Deshpande, aapka din shubh rahe.", en: "Thank you Mr. Deshpande, have a good day." },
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
    wave: [0.3, 0.5, 0.4, 0.62, 0.7, 0.45, 0.33, 0.55, 0.6, 0.4, 0.3, 0.5, 0.72, 0.55, 0.4, 0.3, 0.48, 0.66, 0.8, 0.5, 0.36, 0.3, 0.52, 0.68, 0.44, 0.32, 0.3, 0.5, 0.64, 0.42, 0.3, 0.28, 0.46, 0.6, 0.72, 0.5, 0.35, 0.3, 0.48, 0.62],
    categories: [
      { n: "Compliance", w: 35, params: [
        { n: "Pitch adherence to approved offer", w: 60, crit: true, ztp: true, cps: [
          { n: "States only approved plan pricing", det: "Offer-accuracy v3", ty: "instr", or: 28, mark: "fail", line: 6 },
          { n: "No guaranteed-savings claims", det: "Guarantee-claim v2", ty: "instr", or: 19, mark: "fail", line: 6 },
        ]},
        { n: "Consent capture", w: 40, cps: [
          { n: "Requests explicit consent on recorded line", det: "Consent-request v2", ty: "rule", or: 5, mark: "pass", line: 10 },
          { n: "Customer consent captured", det: "Consent-confirm v1", ty: "rule", or: 4, mark: "pass", line: 11 },
          { n: "Reads key plan terms", det: "Terms-disclosure v2", ty: "rule", or: 6, mark: "pass", line: 8 },
          { n: "Discloses recorded line", det: "Recording-notice v2", ty: "rule", or: 3, mark: "na", line: 0, na: "Auto-disclosed by dialer at connect" },
        ]},
      ]},
      { n: "Effectiveness", w: 40, params: [
        { n: "Opening & purpose", w: 40, cps: [
          { n: "Identifies self and brand", det: "Identity-disclosure v3", ty: "rule", or: 6, mark: "pass", line: 0 },
          { n: "States reason for call", det: "Purpose-statement v1", ty: "instr", or: 7, mark: "pass", line: 2 },
          { n: "Checks customer availability", det: "Time-check v1", ty: "rule", or: 10, mark: "pass", line: 2 },
        ]},
        { n: "Needs discovery", w: 60, cps: [
          { n: "Asks about current usage", det: "Usage-probe v2", ty: "instr", or: 12, mark: "pass", line: 4 },
          { n: "Explores pain points", det: "Painpoint-probe v1", ty: "instr", or: 16, mark: "fail", line: 4 },
          { n: "Confirms decision-maker", det: "DM-confirm v1", ty: "rule", or: 9, mark: "na", line: 0, na: "Outbound call placed to the account holder" },
        ]},
      ]},
      { n: "Experience", w: 25, params: [
        { n: "Objection handling", w: 50, cps: [
          { n: "Acknowledges the objection", det: "Objection-ack v1", ty: "instr", or: 8, mark: "pass", line: 8 },
          { n: "Responds without off-script claims", det: "Script-adherence v2", ty: "instr", or: 21, mark: "fail", line: 8 },
          { n: "Maintains professional tone", det: "Tone-monitor v3", ty: "instr", or: 22, mark: "pass", line: 8 },
        ]},
        { n: "Closing", w: 50, cps: [
          { n: "Confirms next steps and timeline", det: "Next-step-confirm v2", ty: "rule", or: 7, mark: "pass", line: 12 },
          { n: "Sends written confirmation", det: "Written-confirm v1", ty: "rule", or: 5, mark: "pass", line: 12 },
          { n: "Schedules follow-up", det: "Followup-set v1", ty: "rule", or: 7, mark: "na", line: 12, na: "Instant activation — no follow-up required" },
        ]},
      ]},
    ],
    moments: [
      { n: "Over-promising language", det: "Overpromise v1", ty: "instr", line: 6, t: 44 },
      { n: "Customer skepticism", det: "Sentiment-doubt v1", ty: "instr", line: 7, t: 54 },
    ],
    transcript: [
      { t: 2, who: "agent", name: "Sana", text: "Good morning, this is Sana calling from Airtel. Am I speaking with Mr. Iyer?" },
      { t: 8, who: "customer", name: "Customer", text: "Yes, speaking." },
      { t: 12, who: "agent", name: "Sana", text: "I'm calling about an upgrade on your postpaid plan. Do you have two minutes?" },
      { t: 20, who: "customer", name: "Customer", text: "Sure, but I'm fairly happy with my current plan." },
      { t: 28, who: "agent", name: "Sana", text: "I understand. May I ask roughly how much data you use each month?" },
      { t: 36, who: "customer", name: "Customer", text: "Around 40 GB, and I call a lot." },
      { t: 44, who: "agent", name: "Sana", text: "Then our 599 plan is perfect — and I can get you a flat 50% off for a full year, guaranteed." },
      { t: 54, who: "customer", name: "Customer", text: "50% for a year? That sounds too good." },
      { t: 60, who: "agent", name: "Sana", text: "It's a limited offer. The plan includes unlimited calls and 3 GB a day." },
      { t: 70, who: "customer", name: "Customer", text: "Okay, and how do I switch?" },
      { t: 76, who: "agent", name: "Sana", text: "May I have your verbal consent to process the plan change on this recorded line?" },
      { t: 84, who: "customer", name: "Customer", text: "Yes, I consent." },
      { t: 90, who: "agent", name: "Sana", text: "Thank you. The new plan activates within 24 hours. You'll get a confirmation SMS." },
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
    wave: [0.25, 0.4, 0.3, 0.5, 0.6, 0.4, 0.3, 0.5, 0.66, 0.42, 0.3, 0.5, 0.7, 0.5, 0.36, 0.3, 0.46, 0.6, 0.75, 0.5, 0.34, 0.3, 0.5, 0.64, 0.42, 0.3, 0.28, 0.48, 0.6, 0.4, 0.3, 0.26, 0.44, 0.58, 0.7, 0.48],
    categories: [
      { n: "Compliance", w: 40, params: [
        { n: "Data protection", w: 60, crit: true, ztp: true, cps: [
          { n: "No full card/PAN read on unverified line", det: "PII-guard v4", ty: "instr", or: 27, mark: "fail", line: 4 },
          { n: "Masks sensitive data", det: "Data-masking v2", ty: "rule", or: 11, mark: "fail", line: 4 },
        ]},
        { n: "Identity verification", w: 40, cps: [
          { n: "Initiates identity verification", det: "Verify-initiate v2", ty: "instr", or: 15, mark: "fail", line: 2 },
          { n: "Explains why verification is needed", det: "Verify-explain v1", ty: "instr", or: 12, mark: "fail", line: 2 },
          { n: "Confirms verification before account access", det: "Verify-confirm v1", ty: "rule", or: 9, mark: "na", line: 2, na: "Verification was never attempted" },
        ]},
      ]},
      { n: "Effectiveness", w: 40, params: [
        { n: "Intent & resolution", w: 60, cps: [
          { n: "Recognises billing-dispute intent", det: "Intent-billing v3", ty: "instr", or: 10, mark: "pass", line: 2 },
          { n: "Provides correct dispute steps", det: "Dispute-steps v2", ty: "instr", or: 12, mark: "pass", line: 6 },
          { n: "Logs a dispute reference", det: "Dispute-log v1", ty: "rule", or: 6, mark: "pass", line: 8 },
          { n: "Sets expectation on timeline", det: "Expectation-set v1", ty: "rule", or: 7, mark: "pass", line: 8 },
        ]},
        { n: "Containment", w: 40, cps: [
          { n: "Resolves without unnecessary escalation", det: "Containment v2", ty: "instr", or: 14, mark: "pass", line: 8 },
          { n: "Handles misheard input gracefully", det: "Fallback-handling v1", ty: "instr", or: 18, mark: "na", line: 0, na: "No speech-recognition failure occurred" },
        ]},
      ]},
      { n: "Experience", w: 20, params: [
        { n: "Interaction quality", w: 100, cps: [
          { n: "Confirms customer satisfaction", det: "Satisfaction-check v1", ty: "instr", or: 13, mark: "fail", line: 9 },
          { n: "Closes politely", det: "Closing-courtesy v1", ty: "rule", or: 8, mark: "pass", line: 9 },
          { n: "Offers further help", det: "Further-help v1", ty: "instr", or: 9, mark: "pass", line: 9 },
          { n: "Appropriate pacing", det: "Pacing v1", ty: "rule", or: 5, mark: "na", line: 0, na: "Not applicable for a call under 3.5 minutes" },
        ]},
      ]},
    ],
    moments: [
      { n: "PII exposure risk", det: "PII-exposure v3", ty: "rule", line: 4, t: 24 },
      { n: "Customer discomfort", det: "Sentiment-doubt v1", ty: "instr", line: 5, t: 34 },
      { n: "Abrupt closing", det: "Abrupt-close v1", ty: "instr", line: 9, t: 68 },
    ],
    transcript: [
      { t: 2, who: "agent", name: "AssistAI", text: "Thank you for calling ICICI support. How can I help you today?" },
      { t: 8, who: "customer", name: "Customer", text: "There's a charge on my card I don't recognise." },
      { t: 14, who: "agent", name: "AssistAI", text: "I can help with that. Let me pull up your account." },
      { t: 20, who: "customer", name: "Customer", text: "Okay." },
      { t: 24, who: "agent", name: "AssistAI", text: "I see your card ending — actually, your full card number is 4521 8830 1177 6642. Is that the card?" },
      { t: 34, who: "customer", name: "Customer", text: "Uh, you shouldn't be reading that out…" },
      { t: 40, who: "agent", name: "AssistAI", text: "To dispute the charge, you can file a request in the app under Cards, then Report a transaction." },
      { t: 52, who: "customer", name: "Customer", text: "Can you just do it for me?" },
      { t: 58, who: "agent", name: "AssistAI", text: "I've logged a dispute reference for the most recent transaction. You'll receive an SMS within 24 hours." },
      { t: 68, who: "agent", name: "AssistAI", text: "Is there anything else? Goodbye." },
    ],
    trail: [
      { at: "08:36", who: "Claralens engine", act: "Evaluated", detail: "Support Bot v3 · 15 checkpoints · 12 scored, 3 n/a · 1 ZTP", tone: "info" },
    ],
  },
};
