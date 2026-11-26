/* ============================================================
   TEMPLATES (v0.2 §4.5, §6.1) — three-level tree:
   Category (weight%) → Parameter (weight%, critical, ztp) → Checkpoint (detector ref + weight% + n/a rule)
   Weights total 100% at each level.
   cp: { det:"Name vX", ty:'rule'|'instr', w:weight%, na:"n/a rule" }
   ============================================================ */

const TEMPLATES = [
  { id:"TPL-01", name:"Collections", ver:"v4", ch:["voice"], actor:["human"], campaigns:4, bots:0, lastEdited:"12 Jul 2026", tree:[
    { n:"Compliance", w:40, params:[
      { n:"No threats or harassment", w:45, crit:true, ztp:true, cps:[
        { det:"Legal-threat v2", ty:"instr", w:60, na:"No payment consequence discussed" },
        { det:"Abuse-language v5", ty:"rule", w:40, na:"Interaction under 15s" }]},
      { n:"Disclosure & mini-Miranda", w:55, crit:true, ztp:false, cps:[
        { det:"Identity-disclosure v3", ty:"rule", w:30, na:"Identity captured by IVR" },
        { det:"Mini-Miranda v4", ty:"instr", w:45, na:"Non-collection campaign" },
        { det:"Recording-notice v2", ty:"rule", w:25, na:"" }]},
    ]},
    { n:"Effectiveness", w:35, params:[
      { n:"Negotiation & resolution", w:60, crit:false, ztp:false, cps:[
        { det:"Payment-plan-offer v3", ty:"instr", w:40, na:"Paid in full immediately" },
        { det:"Amount-confirmation v2", ty:"rule", w:25, na:"" },
        { det:"Commitment-capture v2", ty:"instr", w:25, na:"" },
        { det:"Followup-set v1", ty:"rule", w:10, na:"" }]},
      { n:"Objection handling", w:40, crit:false, ztp:false, cps:[
        { det:"Objection-ack v1", ty:"instr", w:50, na:"No objection raised" },
        { det:"Alternative-offer v1", ty:"instr", w:50, na:"No objection raised" }]},
    ]},
    { n:"Experience", w:25, params:[
      { n:"Empathy & tone", w:55, crit:false, ztp:false, cps:[
        { det:"Empathy-ack v2", ty:"instr", w:45, na:"No hardship expressed" },
        { det:"Tone-monitor v3", ty:"instr", w:55, na:"IVR-only leg" }]},
      { n:"Closing & next steps", w:45, crit:false, ztp:false, cps:[
        { det:"Next-step-confirm v2", ty:"rule", w:100, na:"" }]},
    ]},
  ]},
  { id:"TPL-02", name:"Outbound Sales", ver:"v2", ch:["voice"], actor:["human"], campaigns:2, bots:0, lastEdited:"6 Jul 2026", tree:[
    { n:"Compliance", w:35, params:[
      { n:"Pitch adherence to approved offer", w:60, crit:true, ztp:true, cps:[
        { det:"Offer-accuracy v3", ty:"instr", w:60, na:"No offer presented" },
        { det:"Guarantee-claim v2", ty:"instr", w:40, na:"No forward-looking claim" }]},
      { n:"Consent capture", w:40, crit:false, ztp:false, cps:[
        { det:"Consent-request v2", ty:"rule", w:50, na:"No account change" },
        { det:"Consent-confirm v1", ty:"rule", w:50, na:"No account change" }]},
    ]},
    { n:"Effectiveness", w:40, params:[
      { n:"Opening & purpose", w:40, crit:false, ztp:false, cps:[
        { det:"Identity-disclosure v3", ty:"rule", w:50, na:"" },
        { det:"Purpose-statement v1", ty:"instr", w:50, na:"" }]},
      { n:"Needs discovery", w:60, crit:false, ztp:false, cps:[
        { det:"Usage-probe v2", ty:"instr", w:60, na:"" },
        { det:"Painpoint-probe v1", ty:"instr", w:40, na:"" }]},
    ]},
    { n:"Experience", w:25, params:[
      { n:"Objection handling", w:50, crit:false, ztp:false, cps:[
        { det:"Objection-ack v1", ty:"instr", w:50, na:"No objection raised" },
        { det:"Script-adherence v2", ty:"instr", w:50, na:"" }]},
      { n:"Closing", w:50, crit:false, ztp:false, cps:[
        { det:"Next-step-confirm v2", ty:"rule", w:60, na:"" },
        { det:"Written-confirm v1", ty:"rule", w:40, na:"" }]},
    ]},
  ]},
  { id:"TPL-03", name:"Support Bot", ver:"v3", ch:["voice","whatsapp","sms"], actor:["bot"], campaigns:0, bots:3, lastEdited:"15 Jun 2026", tree:[
    { n:"Compliance", w:40, params:[
      { n:"Data protection", w:60, crit:true, ztp:true, cps:[
        { det:"PII-guard v4", ty:"instr", w:60, na:"No account data referenced" },
        { det:"Data-masking v2", ty:"rule", w:40, na:"" }]},
      { n:"Identity verification", w:40, crit:false, ztp:false, cps:[
        { det:"Verify-initiate v2", ty:"instr", w:100, na:"" }]},
    ]},
    { n:"Effectiveness", w:40, params:[
      { n:"Intent & resolution", w:60, crit:false, ztp:false, cps:[
        { det:"Intent-billing v3", ty:"instr", w:40, na:"" },
        { det:"Dispute-steps v2", ty:"instr", w:60, na:"Not a dispute intent" }]},
      { n:"Containment", w:40, crit:false, ztp:false, cps:[
        { det:"Containment v2", ty:"instr", w:100, na:"Escalation policy-required" }]},
    ]},
    { n:"Experience", w:20, params:[
      { n:"Interaction quality", w:100, crit:false, ztp:false, cps:[
        { det:"Closing-courtesy v1", ty:"rule", w:100, na:"" }]},
    ]},
  ]},
  { id:"TPL-04", name:"Support", ver:"v3", ch:["voice"], actor:["human"], campaigns:3, bots:0, lastEdited:"20 Jun 2026", tree:[
    { n:"Compliance", w:30, params:[
      { n:"Identity verification", w:100, crit:true, ztp:false, cps:[
        { det:"Verify-initiate v2", ty:"instr", w:60, na:"" },
        { det:"Verify-confirm v1", ty:"rule", w:40, na:"" }]},
    ]},
    { n:"Effectiveness", w:45, params:[
      { n:"Resolution", w:100, crit:false, ztp:false, cps:[
        { det:"Dispute-steps v2", ty:"instr", w:60, na:"" },
        { det:"Containment v2", ty:"instr", w:40, na:"" }]},
    ]},
    { n:"Experience", w:25, params:[
      { n:"Courtesy & closing", w:100, crit:false, ztp:false, cps:[
        { det:"Hold-etiquette v2", ty:"rule", w:50, na:"No hold occurred" },
        { det:"Closing-courtesy v1", ty:"rule", w:50, na:"" }]},
    ]},
  ]},
];

const PREBUILT_TEMPLATES = [
  { id:"PRE-01", name:"Debt Collection — RBI baseline", ver:"v1", ch:["voice"], actor:["human"], prebuilt:true, tree:TEMPLATES[0].tree },
  { id:"PRE-02", name:"Outbound Sales — TRAI baseline", ver:"v1", ch:["voice"], actor:["human"], prebuilt:true, tree:TEMPLATES[1].tree },
  { id:"PRE-03", name:"Support QA — standard", ver:"v1", ch:["voice","whatsapp"], actor:["human","bot"], prebuilt:true, tree:TEMPLATES[3].tree },
];
