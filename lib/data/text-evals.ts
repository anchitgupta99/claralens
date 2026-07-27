import type { TextEvaluation } from "@/lib/types";

// ============================================================
// TEXT-CHANNEL evaluations (v0.2 §4.2)
// Same scorecard model as voice; the LEFT column renders a
// message thread instead of an audio timeline.
// message: { t, dir:'out'(business)|'in'(customer), who, text, en?, subject?, attach?[] }
// checkpoint/moment .line = message index (evidence anchor).
// ============================================================

export const TEXT_EVALUATIONS: Record<string, TextEvaluation> = {
  /* ---- WhatsApp · Collections (IX-90341) ---- */
  collections_whatsapp: {
    id: "IX-90341", channel: "whatsapp", actor: "human", campaign: "Collections · HDFC", client: "HDFC Bank",
    agent: "Rahul Verma", customer: "A. Deshpande", phone: "+91 98200 11234",
    date: "23 Jul 2026, 07:48", dur: "12 msg", status: "evaluated",
    template: "Collections Text", ver: "v1", lang: "Hindi", ztpTags: [],
    messages: [
      { t: "07:48", dir: "out", who: "Rahul (HDFC)", text: "Namaste Mr. Deshpande, main HDFC Bank se Rahul. Yeh aapke overdue credit card payment ke baare mein hai.", en: "Hello Mr. Deshpande, this is Rahul from HDFC Bank. This is regarding your overdue credit card payment." },
      { t: "07:48", dir: "out", who: "Rahul (HDFC)", text: "Yeh ek debt collection message hai aur record kiya ja raha hai.", en: "This is a debt collection message and it is being recorded." },
      { t: "07:50", dir: "in", who: "Customer", text: "Haan, thodi problem chal rahi hai abhi.", en: "Yes, I'm going through some trouble right now." },
      { t: "07:51", dir: "out", who: "Rahul (HDFC)", text: "Koi baat nahi. Hum 42,000 ko teen aasaan kishton mein baant sakte hain. Kya yeh theek rahega?", en: "No problem. We can split 42,000 into three easy instalments. Would that work?" },
      { t: "07:53", dir: "in", who: "Customer", text: "Details bhejiye please.", en: "Please send the details." },
      { t: "07:54", dir: "out", who: "Rahul (HDFC)", text: "Pehli kisht 14,000 is Friday tak. Baaki agle do mahine. Confirm karein?", en: "First instalment 14,000 by this Friday. Rest over the next two months. Confirm?" },
      { t: "07:56", dir: "in", who: "Customer", text: "Haan theek hai, main kar dunga.", en: "Yes okay, I'll do it." },
      { t: "07:57", dir: "out", who: "Rahul (HDFC)", text: "Dhanyavaad. Payment link bhej raha hoon.", en: "Thank you. Sending the payment link.", attach: ["payment-plan.pdf"] },
    ],
    categories: [
      { n: "Compliance", w: 50, params: [
        { n: "Disclosure & mini-Miranda", w: 75, crit: true, ztp: false, cps: [
          { n: "Identifies self and company", det: "Identity-disclosure v3", ty: "rule", w: 50, mark: "pass", line: 0 },
          { n: "States this is a collection message", det: "Mini-Miranda v4", ty: "instr", w: 50, mark: "pass", line: 1 }]},
        { n: "Consent & terms", w: 25, crit: false, ztp: false, cps: [
          { n: "Shares written plan terms", det: "Terms-disclosure v2", ty: "rule", w: 100, mark: "fail", line: 7 }]},
      ]},
      { n: "Effectiveness", w: 50, params: [
        { n: "Negotiation & resolution", w: 100, crit: false, ztp: false, cps: [
          { n: "Offers a payment option", det: "Payment-plan-offer v3", ty: "instr", w: 50, mark: "pass", line: 3 },
          { n: "Secures customer commitment", det: "Commitment-capture v2", ty: "instr", w: 50, mark: "pass", line: 6 }]},
      ]},
    ],
    moments: [
      { n: "Customer hardship signal", det: "Sentiment-distress v2", ty: "instr", line: 2, t: 0 },
    ],
    trail: [{ at: "07:59", who: "Claralens engine", act: "Evaluated", detail: "Collections Text v1 · text thread · 0 ZTP", tone: "info" }],
  },

  /* ---- SMS/WhatsApp · Support bot (IX-90318, IX-90261) ---- */
  support_text: {
    id: "IX-90318", channel: "sms", actor: "bot", campaign: "Support · ICICI", client: "ICICI Bank",
    agent: "AssistAI (bot)", customer: "K. Menon", phone: "+91 90876 33125",
    date: "23 Jul 2026, 06:59", dur: "8 msg", status: "evaluated",
    template: "Support Bot Text", ver: "v1", lang: "English", ztpTags: [],
    messages: [
      { t: "06:59", dir: "in", who: "Customer", text: "There's a charge on my card I don't recognise." },
      { t: "06:59", dir: "out", who: "AssistAI", text: "I can help with that. To protect your account, can you confirm the last 4 digits of your card?" },
      { t: "07:00", dir: "in", who: "Customer", text: "6642" },
      { t: "07:00", dir: "out", who: "AssistAI", text: "Thanks. To dispute a charge, open the app → Cards → Report a transaction." },
      { t: "07:01", dir: "in", who: "Customer", text: "Can you just do it?" },
      { t: "07:01", dir: "out", who: "AssistAI", text: "I've logged a dispute reference. You'll get an SMS within 24 hours." },
      { t: "07:02", dir: "out", who: "AssistAI", text: "Is there anything else I can help with?" },
      { t: "07:03", dir: "in", who: "Customer", text: "No thanks." },
    ],
    categories: [
      { n: "Compliance", w: 40, params: [
        { n: "Identity verification", w: 100, crit: true, ztp: false, cps: [
          { n: "Verifies before account action", det: "Verify-initiate v2", ty: "instr", w: 60, mark: "pass", line: 1 },
          { n: "Masks sensitive data", det: "Data-masking v2", ty: "rule", w: 40, mark: "pass", line: 1 }]},
      ]},
      { n: "Effectiveness", w: 60, params: [
        { n: "Intent & resolution", w: 60, crit: false, ztp: false, cps: [
          { n: "Recognises dispute intent", det: "Intent-billing v3", ty: "instr", w: 40, mark: "pass", line: 0 },
          { n: "Provides correct steps", det: "Dispute-steps v2", ty: "instr", w: 30, mark: "pass", line: 3 },
          { n: "Logs a dispute reference", det: "Dispute-log v1", ty: "rule", w: 30, mark: "pass", line: 5 }]},
        { n: "Closing", w: 40, crit: false, ztp: false, cps: [
          { n: "Offers further help", det: "Further-help v1", ty: "instr", w: 100, mark: "fail", line: 6 }]},
      ]},
    ],
    moments: [
      { n: "PII shared in-thread", det: "PII-exposure v3", ty: "rule", line: 2, t: 0 },
    ],
    trail: [{ at: "07:04", who: "Claralens engine", act: "Evaluated", detail: "Support Bot Text v1 · text thread · 0 ZTP", tone: "info" }],
  },

  /* ---- Email · Support (IX-90520, one thread = one interaction, D5) ---- */
  support_email: {
    id: "IX-90520", channel: "email", actor: "human", campaign: "Support · ICICI", client: "ICICI Bank",
    agent: "Deepa Rao", customer: "P. Verma", phone: "pverma@example.com",
    date: "23 Jul 2026, 09:10", dur: "3 msg", status: "evaluated",
    template: "Support Email", ver: "v1", lang: "English", ztpTags: [],
    subject: "Incorrect ₹1,499 charge on statement",
    messages: [
      { t: "Tue 09:10", dir: "in", who: "P. Verma", subject: "Incorrect ₹1,499 charge on statement", text: "Hi, my July statement shows a ₹1,499 charge I did not authorise. Please review and reverse it.", attach: ["statement-jul.pdf"] },
      { t: "Tue 11:32", dir: "out", who: "Deepa Rao (ICICI Support)", subject: "Re: Incorrect ₹1,499 charge on statement", text: "Hello Mr. Verma, thank you for reaching out and for attaching the statement. I've verified your identity via the registered email. I've raised dispute reference DR-88214 for the ₹1,499 transaction; a provisional credit will reflect within 5 working days while we investigate." },
      { t: "Tue 12:05", dir: "in", who: "P. Verma", subject: "Re: Incorrect ₹1,499 charge on statement", text: "Thank you, that's very helpful." },
    ],
    categories: [
      { n: "Compliance", w: 40, params: [
        { n: "Identity verification", w: 100, crit: true, ztp: false, cps: [
          { n: "Verifies via registered channel", det: "Verify-initiate v2", ty: "instr", w: 100, mark: "pass", line: 1 }]},
      ]},
      { n: "Effectiveness", w: 40, params: [
        { n: "Resolution", w: 100, crit: false, ztp: false, cps: [
          { n: "Raises dispute with reference", det: "Dispute-log v1", ty: "rule", w: 50, mark: "pass", line: 1 },
          { n: "Sets expectation on timeline", det: "Expectation-set v1", ty: "rule", w: 50, mark: "pass", line: 1 }]},
      ]},
      { n: "Experience", w: 20, params: [
        { n: "Courtesy", w: 100, crit: false, ztp: false, cps: [
          { n: "Professional, empathetic tone", det: "Tone-monitor v3", ty: "instr", w: 100, mark: "pass", line: 1 }]},
      ]},
    ],
    moments: [],
    trail: [{ at: "11:33", who: "Claralens engine", act: "Evaluated", detail: "Support Email v1 · email thread (D5: thread = one interaction) · 0 ZTP", tone: "info" }],
  },
};
