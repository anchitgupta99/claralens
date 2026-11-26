/* ============================================================
   Claralens — Reports
   Library landing + detailed reports (agents, campaigns,
   detectors, ZTP, bot performance, compliance, calibration,
   coverage & sampling). Reuses INSIGHTS / DETECTORS /
   CALIBRATION / SAMPLING_RULES / INTERACTIONS / HOME data.
   ============================================================ */

/* ---------- Report catalog (drives the library grid) ---------- */
const REPORTS_CATALOG = [
  { id:"agents",      title:"Agent performance report", desc:"Per-agent quality, fatal flags, coverage and 6-week trend. Team roll-ups with headcount and volume mix.",
    icon:"person",         cat:"performance", tone:"purple", freq:"Weekly", format:"PDF · CSV", lastRun:"21 Jul, 08:00" },
  { id:"campaigns",   title:"Campaign report",           desc:"Quality vs. fatal-failure rate by campaign, sentiment and volume — the pivot leadership actually reviews.",
    icon:"campaign",       cat:"performance", tone:"purple", freq:"Weekly", format:"PDF · CSV", lastRun:"21 Jul, 08:00" },
  { id:"detector",    title:"Detector report",           desc:"Detector inventory, health (unreliable / stale / unused), override drift and the most-overridden checkpoints.",
    icon:"sensors",        cat:"config",      tone:"blue",   freq:"Weekly", format:"PDF",       lastRun:"21 Jul, 09:12" },
  { id:"ztp",         title:"ZTP / Fatal-flag report",   desc:"Zero-tolerance incidents — the compliance gate. Trend, breakdown by type, campaign and agent.",
    icon:"gpp_bad",        cat:"compliance",  tone:"red",    freq:"Daily",  format:"PDF",       lastRun:"Today, 07:00" },
  { id:"bots",        title:"Bot performance report",    desc:"Bot fleet: containment, contained-resolution, escalation reasons and hallucination rate — separated from human QA.",
    icon:"smart_toy",      cat:"performance", tone:"blue",   freq:"Weekly", format:"PDF",       lastRun:"22 Jul, 08:00" },
  { id:"compliance",  title:"Compliance & regulatory report", desc:"RBI/2022-23/108, DPDP consent, PCI redaction, IRDAI disclosures — 100% coverage attestation.",
    icon:"gavel",          cat:"compliance",  tone:"red",    freq:"Monthly",format:"PDF",       lastRun:"1 Aug, 09:12" },
  { id:"calibration", title:"Calibration report",        desc:"Detector-level fp/fn direction and auditor agreement with the machine — the QA of the QA.",
    icon:"balance",        cat:"config",      tone:"purple", freq:"Weekly", format:"PDF",       lastRun:"21 Jul, 08:00" },
  { id:"coverage",    title:"Coverage & sampling report",desc:"Screened vs. applicable, not-evaluable reasons, and per-rule sampling volumes routed to human audit.",
    icon:"pie_chart",      cat:"performance", tone:"green",  freq:"Weekly", format:"PDF · CSV", lastRun:"21 Jul, 08:00" },
  { id:"executive",   title:"Executive summary",         desc:"Leadership one-pager: quality (leading), CSAT (lagging), fatal gate, ROI and a GenAI narrative.",
    icon:"insights",       cat:"executive",   tone:"navy",   freq:"Monthly",format:"PDF",       lastRun:"1 Jul, 09:12" },
];

const REPORT_CATS = [
  { id:"all",         label:"All reports",  icon:"grid_view" },
  { id:"performance", label:"Performance",  icon:"trending_up" },
  { id:"compliance",  label:"Compliance",   icon:"gavel" },
  { id:"config",      label:"Configuration",icon:"tune" },
  { id:"executive",   label:"Executive",    icon:"stars" },
];

const REPORT_TONE = {
  purple:{ bg:"#f3effb", fg:"#57329a" },
  blue:  { bg:"#eef4ff", fg:"#2557d6" },
  red:   { bg:"#fdecec", fg:"#a01821" },
  green: { bg:"#e9f6ec", fg:"#166b2a" },
  navy:  { bg:"#e9e9f2", fg:"#1b1b3c" },
};

let repCat = "all";

/* ============================================================
   REPORT LIBRARY (landing)
   ============================================================ */
function renderReports(){
  view.innerHTML = "";
  view.append(h("div",{class:"page-head"},
    h("div",{},
      h("div",{class:"page-title"},"Reports"),
      h("div",{class:"page-sub"},"Ready-made and scheduled reports — every chart is drillable back to the evidence")),
    h("div",{style:"display:flex;gap:8px"},
      h("button",{class:"cta ghost",onclick:()=>toast("Report scheduler — opens a schedule modal in the built product","schedule")},mi("schedule"),"Schedule"),
      h("button",{class:"cta",onclick:()=>toast("Custom report builder — coming in a later phase","add")},mi("add"),"New report"))
  ));

  /* category tabs */
  const tabs = h("div",{class:"lens-tabs"});
  REPORT_CATS.forEach(t=>tabs.append(
    h("button",{class:"lens"+(t.id===repCat?" active":""),onclick:()=>{repCat=t.id;renderReports();}},
      mi(t.icon), t.label,
      h("span",{class:"lens-count"},String(t.id==="all"?REPORTS_CATALOG.length:REPORTS_CATALOG.filter(r=>r.cat===t.id).length))
    )));
  view.append(tabs);

  /* reports as a table (rows) — click row for details, per-row download */
  const list = repCat==="all" ? REPORTS_CATALOG : REPORTS_CATALOG.filter(r=>r.cat===repCat);
  const CAT_LABEL = { performance:"Performance", compliance:"Compliance", config:"Configuration", executive:"Executive" };
  const CAT_TONE  = { performance:"purple",      compliance:"red",         config:"blue",           executive:"neutral" };

  const tblCard = h("div",{class:"card table-card"});
  tblCard.innerHTML = `<table class="tbl">
    <thead><tr>
      <th style="width:38px"></th>
      <th>Report</th>
      <th>Category</th>
      <th>Cadence</th>
      <th>Format</th>
      <th>Last run</th>
      <th style="width:120px;text-align:right"></th>
    </tr></thead>
    <tbody id="rep-body"></tbody>
  </table>`;
  const rb = tblCard.querySelector("#rep-body");
  list.forEach(r=>{
    const tone = REPORT_TONE[r.tone] || REPORT_TONE.purple;
    const tr = h("tr",{style:"cursor:pointer",onclick:()=>openReport(r.id)});
    tr.innerHTML = `
      <td><span class="rep-icn sm" style="background:${tone.bg};color:${tone.fg}">${mi(r.icon)}</span></td>
      <td>
        <div style="font-weight:600;color:#333;font-size:13px">${r.title}</div>
        <div style="font-size:11.5px;color:#666;margin-top:2px;max-width:520px">${r.desc}</div>
      </td>
      <td><span class="chip ${CAT_TONE[r.cat]||"neutral"}" style="padding:2px 8px">${CAT_LABEL[r.cat]||r.cat}</span></td>
      <td style="font-size:12.5px;color:#333">${r.freq}</td>
      <td><span class="chip neutral" style="padding:2px 8px">${r.format}</span></td>
      <td style="font-size:12px;color:#666;white-space:nowrap">${r.lastRun}</td>
      <td style="text-align:right;white-space:nowrap">
        <button class="cta ghost sm rep-row-btn" data-act="open">${mi("visibility")}Details</button>
        <button class="cta sm rep-row-btn" data-act="download" style="margin-left:6px">${mi("download")}Download</button>
      </td>`;
    tr.querySelectorAll(".rep-row-btn").forEach(btn=>{
      btn.addEventListener("click",(e)=>{
        e.stopPropagation();
        if(btn.dataset.act==="download") toast(`Downloading ${r.title} (${r.format}) — prototype`,"download");
        else openReport(r.id);
      });
    });
    rb.append(tr);
  });
  tblCard.append(h("div",{class:"tbl-foot"},
    h("span",{html:`<b>${list.length}</b> of ${REPORTS_CATALOG.length} reports${repCat!=="all"?" · "+CAT_LABEL[repCat]:""}`}),
    h("div",{class:"pg",style:"display:flex;gap:6px"},
      h("button",{class:"cta ghost sm",onclick:()=>toast("Bulk download — prototype","download")},mi("download"),"Download selected"),
      h("button",{class:"cta ghost sm",onclick:()=>toast("Export catalog — prototype","file_download")},mi("list_alt"),"Export catalog"))));
  view.append(tblCard);

  /* two-column footer: scheduled + recent */
  const foot = h("div",{class:"home-grid"});
  const left = h("div",{class:"home-col"});
  const right = h("div",{class:"home-col"});

  /* scheduled */
  const sch = h("div",{class:"card"});
  sch.append(h("div",{class:"card-head"},h("h3",{},"Scheduled reports"),
    h("a",{class:"link",onclick:()=>toast("Scheduler — prototype","schedule")},"Manage",mi("chevron_right"))));
  const schTbl = h("table",{class:"tbl"});
  schTbl.innerHTML = `<thead><tr><th>Report</th><th>Cadence</th><th>Recipients</th><th>Next run</th><th></th></tr></thead>`;
  const schTb = h("tbody");
  INSIGHTS.reports.scheduled.forEach(s=>{
    const tr = h("tr");
    tr.innerHTML = `
      <td><b style="color:#333">${s.name}</b><div style="font-size:11px;color:#999">${s.owner}</div></td>
      <td style="font-size:12.5px;color:#333">${s.cadence}</td>
      <td style="font-size:12.5px;color:#333">${s.recipients}</td>
      <td style="font-size:12.5px;color:#333">${s.next}</td>
      <td style="text-align:right"><span class="chip neutral" style="padding:2px 8px">${s.format}</span></td>`;
    schTb.append(tr);
  });
  schTbl.append(schTb); sch.append(schTbl);
  left.append(sch);

  /* recent runs */
  const rec = h("div",{class:"card"});
  rec.append(h("div",{class:"card-head"},h("h3",{},"Recent runs")));
  INSIGHTS.reports.recent.forEach(r=>{
    rec.append(h("div",{class:"saved-view",style:"cursor:pointer",onclick:()=>toast(`Downloading ${r.name} (${r.format}) — prototype`,"download")},
      mi(r.format==="CSV"?"table_view":"picture_as_pdf"),
      h("div",{style:"flex:1;min-width:0"},
        h("div",{style:"font-weight:600;color:#333;font-size:13px"},r.name),
        h("div",{style:"font-size:11px;color:#999"},`${r.range} · generated ${r.generated} · ${r.size}`)),
      h("span",{class:"material-symbols-rounded",style:"color:#7c6cd6"},"download")
    ));
  });
  right.append(rec);

  /* templates */
  const tpl = h("div",{class:"card"});
  tpl.append(h("div",{class:"card-head"},h("h3",{},"Report templates"),
    h("a",{class:"link",onclick:()=>toast("New from template — prototype","description")},"New from template",mi("chevron_right"))));
  INSIGHTS.reports.templates.forEach(t=>tpl.append(
    h("div",{class:"saved-view",style:"cursor:pointer",onclick:()=>toast(`Cloning "${t}" template — prototype`,"content_copy")},
      mi("description"), t,
      h("span",{class:"cnt"},"Use"))));
  right.append(tpl);

  foot.append(left,right);
  view.append(foot);
}

/* ============================================================
   REPORT ROUTER + shared header
   ============================================================ */
const REPORT_VIEWS = {
  agents:      renderAgentReport,
  campaigns:   renderCampaignReport,
  detector:    renderDetectorReport,
  ztp:         renderZtpReport,
  bots:        renderBotReport,
  compliance:  renderComplianceReport,
  calibration: renderCalibrationReport,
  coverage:    renderCoverageReport,
  executive:   renderExecReport,
};
function openReport(id){
  const def = REPORTS_CATALOG.find(r=>r.id===id);
  if(!def) return;
  current = "reports";
  document.querySelectorAll(".nav-item").forEach(n=>n.classList.toggle("active",n.dataset.route==="reports"));
  view.scrollTop = 0; window.scrollTo(0,0);
  view.innerHTML = "";
  view.append(h("div",{class:"breadcrumb"},
    h("a",{onclick:()=>go("reports")},"Reports"),
    mi("chevron_right"),
    h("span",{},def.title)));
  view.append(reportHeader(def));
  const c = h("div",{}); view.append(c);
  (REPORT_VIEWS[id] || renderAgentReport)(c, def);
}
function reportHeader(def){
  const tone = REPORT_TONE[def.tone] || REPORT_TONE.purple;
  return h("div",{class:"rep-head"},
    h("div",{class:"rep-head-l"},
      h("div",{class:"rep-icn lg",style:`background:${tone.bg};color:${tone.fg}`},mi(def.icon)),
      h("div",{},
        h("div",{class:"page-title"},def.title),
        h("div",{class:"page-sub"},def.desc))),
    h("div",{class:"rep-head-r"},
      h("select",{class:"rep-range",onchange:e=>toast(`Range · ${e.target.selectedOptions[0].text}`,"calendar_month")},
        ...[["7d","Last 7 days"],["30d","Last 30 days"],["quarter","This quarter"],["month","This month"],["custom","Custom range…"]]
          .map(([v,t])=>h("option",{value:v},t))),
      h("button",{class:"cta ghost",onclick:()=>toast("Filters open — prototype","tune")},mi("tune"),"Filters"),
      h("button",{class:"cta ghost",onclick:()=>toast("Scheduling — prototype","schedule")},mi("schedule"),"Schedule"),
      h("button",{class:"cta",onclick:()=>toast(`Downloading ${def.title} — prototype`,"download")},mi("download"),"Download")
    ));
}
function repKPIs(rows){
  const inv = h("div",{class:"metrics",style:`grid-template-columns:repeat(${rows.length},1fr);margin-top:14px`});
  rows.forEach(m=>inv.append(h("div",{class:"metric"+(m.tone==="red"?" metric-gate":""),
    style:m.drill?"cursor:pointer":"", onclick:m.drill?()=>drillTo(m.drill):null},
    h("div",{class:"label",html:`${mi(m.icon||"analytics")}${m.label}`}),
    h("div",{class:"val",html:m.value + (m.unit?`<span class="unit">${m.unit}</span>`:"")}),
    h("div",{class:"foot"},h("span",{},m.sub)))));
  return inv;
}
function repSectionHead(t, sub){
  return h("div",{class:"rep-sec-head"},
    h("div",{},h("h3",{},t), sub?h("div",{class:"rep-sec-sub"},sub):null));
}

/* ============================================================
   1. AGENT REPORT
   ============================================================ */
function renderAgentReport(host){
  const A = INSIGHTS.agents;
  host.append(repKPIs([
    { label:"Active agents",       value:String(A.activeAgents), sub:"7 teams",                             icon:"groups" },
    { label:"Average quality",     value:A.avgScore.toFixed(1),  unit:"%", sub:`▲ ${A.avgDelta} vs. last week`, icon:"query_stats" },
    { label:"Below threshold",     value:String(A.belowThreshold), sub:"< 75 · needs coaching",             icon:"warning", tone:"red" },
    { label:"Top team",            value:A.topTeam,              sub:`${A.topTeamScore}% avg quality`,      icon:"emoji_events" },
  ]));

  /* team breakdown */
  const team = h("div",{class:"card table-card",style:"margin-top:14px"});
  team.append(h("div",{class:"card-head"},h("h3",{},"By team"),
    h("span",{style:"font-size:11px;color:#999;font-weight:600"},"headcount · quality · volume mix")));
  const tt = h("table",{class:"tbl"});
  tt.innerHTML = `<thead><tr><th>Team</th><th>Headcount</th><th>Quality</th><th>Δ WoW</th><th>Volume share</th><th></th></tr></thead>`;
  const ttb = h("tbody");
  const maxVol = 40; // just for the bar
  A.teams.forEach(t=>{
    const volPct = parseInt(t.vol)||0;
    const tr = h("tr");
    tr.innerHTML = `
      <td><b style="color:#333">${t.name}</b></td>
      <td class="mono" style="color:#333">${t.agents}</td>
      <td><div class="score-cell"><span class="grade-dot" style="background:${scoreColor(t.score/100)}"></span><span class="score-num">${t.score.toFixed(1)}</span></div></td>
      <td style="color:${t.delta>=0?'#28a745':'#dc3545'};font-weight:600">${t.delta>=0?'▲':'▼'} ${Math.abs(t.delta).toFixed(1)}</td>
      <td style="width:220px"><div class="cr-track"><div class="cr-fill" style="width:${volPct/maxVol*100}%;background:#7c6cd6"></div></div></td>
      <td style="text-align:right;color:#333">${t.vol}</td>`;
    ttb.append(tr);
  });
  tt.append(ttb); team.append(tt);
  host.append(team);

  /* leaderboard */
  const lb = h("div",{class:"card table-card",style:"margin-top:14px"});
  lb.append(h("div",{class:"card-head"},h("h3",{},"Agent leaderboard"),
    h("span",{style:"font-size:11px;color:#999;font-weight:600"},"click an agent for their scorecard")));
  const t = h("table",{class:"tbl"});
  t.innerHTML = `<thead><tr><th>#</th><th>Agent</th><th>Team</th><th>Quality</th><th>Fatal flags</th><th>Overrides</th><th>Evaluated</th><th>6-week trend</th><th></th></tr></thead>`;
  const tb = h("tbody");
  A.leaderboard.forEach((a,i)=>{
    const tr = h("tr",{onclick:()=>{ if(typeof openAgentScorecard==="function") openAgentScorecard(a.name); else toast("Agent scorecard — prototype","person"); }});
    tr.innerHTML = `
      <td class="sr">${i+1}</td>
      <td class="who-cell"><b>${a.name}</b></td>
      <td style="font-size:12.5px;color:#333">${a.team}</td>
      <td><div class="score-cell"><span class="grade-dot" style="background:${gradeColor(a.grade)}"></span><span class="score-num">${a.score}</span><span style="font-size:11px;color:#999">${a.grade}</span></div></td>
      <td>${a.ztp?`<span class="chip red" style="padding:2px 8px">${a.ztp}</span>`:`<span style="color:#ccc">0</span>`}</td>
      <td class="mono" style="color:${a.override>=15?'#dc3545':'#333'}">${a.override}</td>
      <td class="mono" style="color:#333">${a.evals.toLocaleString()}</td>
      <td style="width:130px">${areaChart(a.trend,120,34,"#7c6cd6")}</td>
      <td style="text-align:right;color:#bbb">${mi("chevron_right")}</td>`;
    tb.append(tr);
  });
  t.append(tb); lb.append(t);
  host.append(lb);
}

/* ============================================================
   2. CAMPAIGN REPORT
   ============================================================ */
function renderCampaignReport(host){
  const rows = [
    { name:"Collections · HDFC",       quality:78.4, delta:-0.9, fatal:1.6, sentiment:58, vol:"12,880", agents:11, top:"Legal-threat" },
    { name:"Sales · Airtel Postpaid",  quality:82.1, delta: 0.7, fatal:0.9, sentiment:74, vol: "9,610", agents:12, top:"Mis-selling" },
    { name:"Support · ICICI",          quality:87.6, delta: 1.2, fatal:0.4, sentiment:81, vol:"14,420", agents:14, top:"PII / data exposure" },
    { name:"Onboarding · Kotak",       quality:85.7, delta: 2.1, fatal:0.2, sentiment:79, vol: "3,140", agents: 5, top:"Disclosure omitted" },
    { name:"Collections · ICICI",      quality:76.1, delta:-0.4, fatal:1.3, sentiment:54, vol: "6,220", agents: 8, top:"Legal-threat" },
    { name:"Support · Airtel",         quality:84.3, delta: 0.5, fatal:0.6, sentiment:72, vol: "7,880", agents:10, top:"Empathy" },
  ];
  const totalVol = rows.reduce((s,r)=>s + parseInt(r.vol.replace(/,/g,""))||0,0);
  const best = rows.slice().sort((a,b)=>b.quality-a.quality)[0];
  const worst = rows.slice().sort((a,b)=>a.quality-b.quality)[0];
  const avg = rows.reduce((s,r)=>s+r.quality,0)/rows.length;

  host.append(repKPIs([
    { label:"Active campaigns", value:String(rows.length),        sub:"across 4 clients",             icon:"campaign" },
    { label:"Interactions",     value:(totalVol/1000).toFixed(1), unit:"k", sub:"this period",         icon:"forum" },
    { label:"Average quality",  value:avg.toFixed(1),             unit:"%", sub:"volume-weighted",     icon:"query_stats" },
    { label:"Highest fatal",    value:worst.name.split(" · ")[1] || worst.name, sub:`${worst.fatal}% fatal rate`, icon:"gpp_bad", tone:"red" },
  ]));

  /* comparison table */
  const card = h("div",{class:"card table-card",style:"margin-top:14px"});
  card.append(h("div",{class:"card-head"},h("h3",{},"Campaign comparison"),
    h("span",{style:"font-size:11px;color:#999;font-weight:600"},"sorted by quality")));
  const t = h("table",{class:"tbl"});
  t.innerHTML = `<thead><tr><th>Campaign</th><th>Quality</th><th>Δ WoW</th><th>Fatal-fail rate</th><th>Sentiment</th><th>Volume</th><th>Agents</th><th>Top failing checkpoint</th></tr></thead>`;
  const tb = h("tbody");
  rows.slice().sort((a,b)=>b.quality-a.quality).forEach(r=>{
    const tr = h("tr",{onclick:()=>drillTo({})});
    tr.innerHTML = `
      <td><b style="color:#333">${r.name}</b></td>
      <td><div class="score-cell"><span class="grade-dot" style="background:${scoreColor(r.quality/100)}"></span><span class="score-num">${r.quality.toFixed(1)}</span></div></td>
      <td style="color:${r.delta>=0?'#28a745':'#dc3545'};font-weight:600">${r.delta>=0?'▲':'▼'} ${Math.abs(r.delta).toFixed(1)}</td>
      <td>${r.fatal>=1?`<span class="chip red" style="padding:2px 8px">${r.fatal}%</span>`:`<span style="color:#333">${r.fatal}%</span>`}</td>
      <td style="color:#333">${r.sentiment}%</td>
      <td class="mono" style="color:#333">${r.vol}</td>
      <td class="mono" style="color:#333">${r.agents}</td>
      <td style="font-size:12.5px;color:#333">${r.top}</td>`;
    tb.append(tr);
  });
  t.append(tb); card.append(t);
  host.append(card);

  /* quality-vs-fatal bubble strip (dual bar) */
  const chart = h("div",{class:"card",style:"margin-top:14px"});
  chart.append(h("div",{class:"card-head"},h("h3",{},"Quality vs. fatal-failure rate"),
    h("span",{style:"font-size:11px;color:#999;font-weight:600"},"read as two independent gates")));
  const inner = h("div",{style:"padding:16px 20px 20px"});
  rows.forEach(r=>{
    const q = h("div",{class:"channel-row",style:"align-items:center"},
      h("div",{class:"cr-name",style:"flex:0 0 210px;font-size:12.5px;color:#333"},r.name),
      h("div",{class:"cr-track",style:"flex:1"},h("div",{class:"cr-fill",style:`width:${r.quality}%;background:${scoreColor(r.quality/100)}`})),
      h("div",{class:"cr-score",style:"flex:0 0 52px"},r.quality.toFixed(1)),
      h("div",{style:"flex:0 0 90px;text-align:right"},
        r.fatal>=1
          ? h("span",{class:"chip red",style:"padding:2px 8px"},`fatal ${r.fatal}%`)
          : h("span",{class:"chip neutral",style:"padding:2px 8px"},`fatal ${r.fatal}%`)));
    inner.append(q);
  });
  chart.append(inner);
  host.append(chart);
}

/* ============================================================
   3. DETECTOR REPORT
   ============================================================ */
function renderDetectorReport(host){
  const inv = { live:0, disabled:0, unreliable:0, stale:0, unused:0, overlapping:0, total:DETECTORS.length };
  DETECTORS.forEach(d=>{
    if(d.state==="live") inv.live++;
    else if(d.state==="disabled") inv.disabled++;
    detectorHealth(d).forEach(f=>{ if(inv[f]!=null) inv[f]++; });
  });

  host.append(repKPIs([
    { label:"Detectors in library", value:String(inv.total), sub:`${inv.live} live · ${inv.disabled} disabled`, icon:"sensors" },
    { label:"Unreliable",           value:String(inv.unreliable), sub:`override ≥ ${OVERRIDE_THRESHOLD}%`, icon:"error", tone:"red" },
    { label:"Stale",                value:String(inv.stale), sub:`no fires in ${STALE_DAYS}d`, icon:"schedule" },
    { label:"Unused",               value:String(inv.unused), sub:"never fired", icon:"visibility_off" },
  ]));

  /* override drift trend (reuse calibration data) */
  const drift = h("div",{class:"card",style:"margin-top:14px"});
  drift.append(h("div",{class:"card-head"},h("h3",{},"Override-rate drift · 8 weeks"),
    h("span",{style:"font-size:11px;color:#999;font-weight:600"},"average across all live detectors")));
  const trendAvg = [22,23,24,26,27,26,28,29];
  drift.append(h("div",{style:"padding:14px 20px 12px",html:areaChart(trendAvg, 860, 150, "#7c6cd6")}));
  host.append(drift);

  /* most-overridden detectors */
  const over = h("div",{class:"card",style:"margin-top:14px"});
  over.append(h("div",{class:"card-head"},h("h3",{},"Most-overridden detectors"),
    h("span",{style:"font-size:11px;color:#999;font-weight:600"},"top 5 by override count")));
  const inner = h("div",{style:"padding:14px 20px 16px"});
  const top = CALIBRATION.detectors.slice(0,5);
  const max = Math.max(...top.map(d=>d.overrides));
  top.forEach(d=>inner.append(h("div",{class:"channel-row"},
    h("div",{class:"cr-name",style:"flex:0 0 260px;font-size:12.5px",html:`${d.name} <span class="mono" style="color:#999">${d.ver}</span>`}),
    h("div",{class:"cr-track"},h("div",{class:"cr-fill",style:`width:${d.overrides/max*100}%;background:linear-gradient(90deg,#e6b538,#dc3545)`})),
    h("div",{class:"cr-score",style:"flex:0 0 52px"},d.overrides))));
  over.append(inner);
  host.append(over);

  /* full inventory table */
  const card = h("div",{class:"card table-card",style:"margin-top:14px"});
  card.append(h("div",{class:"card-head"},h("h3",{},"Detector inventory")));
  const t = h("table",{class:"tbl"});
  t.innerHTML = `<thead><tr><th>Detector</th><th>Type</th><th>State</th><th>Used in</th><th>Fires</th><th>Override</th><th>Last fire</th><th>Health</th></tr></thead>`;
  const tb = h("tbody");
  DETECTORS.forEach(d=>{
    const flags = detectorHealth(d);
    const tr = h("tr");
    tr.innerHTML = `
      <td><b style="color:#333">${d.name}</b> <span class="mono" style="color:#999">${d.ver}</span></td>
      <td>${typeChip(d.type)}</td>
      <td>${stateChip(d.state)}</td>
      <td class="mono" style="color:#333">${d.usedIn}</td>
      <td class="mono" style="color:#333">${d.fires.toLocaleString()}</td>
      <td>${orrCell(d.orr)}</td>
      <td style="font-size:12px;color:#666">${d.last}</td>
      <td>${flags.length?flags.map(healthChip).join(" "):`<span style="color:#ccc">—</span>`}</td>`;
    tb.append(tr);
  });
  t.append(tb); card.append(t);
  host.append(card);
}

/* ============================================================
   4. ZTP / FATAL-FLAG REPORT
   ============================================================ */
function renderZtpReport(host){
  const C = INSIGHTS.compliance;
  const ztpAgents = INSIGHTS.agents.leaderboard.filter(a=>a.ztp>0).sort((a,b)=>b.ztp-a.ztp);

  host.append(repKPIs([
    { label:"Fatal-failure rate", value:C.fatalRate+"%", sub:"compliance gate",           icon:"gpp_bad", tone:"red", drill:{ ztp:true } },
    { label:"Interactions voided",value:String(C.fatalCount), sub:"this week",             icon:"block",  drill:{ ztp:true } },
    { label:"Top fatal type",     value:C.fatalByCategory[0].label.split(" ")[0], sub:`${C.fatalByCategory[0].count} incidents`, icon:"warning" },
    { label:"Agents with ZTP",    value:String(ztpAgents.length), sub:"of "+INSIGHTS.agents.activeAgents+" active", icon:"person_off" },
  ]));

  /* trend */
  const trend = h("div",{class:"card",style:"margin-top:14px"});
  trend.append(h("div",{class:"card-head"},h("h3",{},"Fatal-failure rate — 12 weeks"),
    h("span",{style:"font-size:11px;color:#999;font-weight:600"},"lower is better · target ≤ 1%")));
  trend.append(h("div",{style:"padding:14px 20px 12px",html:areaChart(HOME.fatalTrend, 860, 150, "#dc3545","rgba(220,53,69,.14)")}));
  host.append(trend);

  /* breakdown grid */
  const grid = h("div",{class:"ins-grid",style:"margin-top:14px"});

  const bt = h("div",{class:"card"});
  bt.append(h("div",{class:"card-head"},h("h3",{},"By type"),
    h("a",{class:"link",onclick:()=>drillTo({ztp:true})},"View all",mi("chevron_right"))));
  const mBt = Math.max(...C.fatalByCategory.map(f=>f.count));
  const bti = h("div",{style:"padding:14px 20px 16px"});
  C.fatalByCategory.forEach(f=>bti.append(h("div",{class:"channel-row",style:"cursor:pointer",onclick:()=>drillTo(f.filter)},
    h("div",{class:"cr-name",style:"flex:0 0 210px;font-size:12.5px;color:#333"},f.label),
    h("div",{class:"cr-track"},h("div",{class:"cr-fill",style:`width:${f.count/mBt*100}%;background:linear-gradient(90deg,#e6b538,#dc3545)`})),
    h("div",{class:"cr-score",style:"flex:0 0 44px"},f.count))));
  bt.append(bti);
  grid.append(bt);

  const bc = h("div",{class:"card"});
  bc.append(h("div",{class:"card-head"},h("h3",{},"By campaign")));
  const mBc = Math.max(...C.fatalByCampaign.map(c=>c.count));
  const bci = h("div",{style:"padding:14px 20px 16px"});
  C.fatalByCampaign.forEach(c=>bci.append(h("div",{class:"channel-row"},
    h("div",{class:"cr-name",style:"flex:0 0 210px;font-size:12.5px;color:#333"},c.name),
    h("div",{class:"cr-track"},h("div",{class:"cr-fill",style:`width:${c.count/mBc*100}%;background:linear-gradient(90deg,#e6b538,#dc3545)`})),
    h("div",{class:"cr-score",style:"flex:0 0 44px"},c.count),
    h("div",{style:"flex:0 0 62px;text-align:right",html:c.rate>=1?`<span class="chip red" style="padding:2px 7px">${c.rate}%</span>`:`<span style="font-size:12px;color:#666">${c.rate}%</span>`}))));
  bc.append(bci);
  grid.append(bc);

  host.append(grid);

  /* recent fatal incidents */
  const inc = h("div",{class:"card table-card",style:"margin-top:14px"});
  inc.append(h("div",{class:"card-head"},h("h3",{},"Recent fatal incidents"),
    h("a",{class:"link",onclick:()=>drillTo({ztp:true})},"All ZTP",mi("chevron_right"))));
  const t = h("table",{class:"tbl"});
  t.innerHTML = `<thead><tr><th>Interaction</th><th>Type</th><th>Agent</th><th>Campaign</th><th>Severity</th><th>When</th><th></th></tr></thead>`;
  const tb = h("tbody");
  HOME.ztpFlags.forEach(f=>{
    const tr = h("tr",{onclick:()=>openDetailById(f.id)});
    tr.innerHTML = `
      <td class="id-cell">${f.id} <span class="material-symbols-rounded" style="font-size:14px;color:#dc3545;vertical-align:-2px">gpp_bad</span></td>
      <td style="font-size:12.5px;color:#333">${f.type}</td>
      <td class="who-cell"><b>${f.agent}</b></td>
      <td style="font-size:12.5px;color:#333">${f.campaign}</td>
      <td><span class="chip ${f.sev==="critical"?"red":"amber"}" style="padding:2px 8px">${f.sev}</span></td>
      <td style="font-size:12px;color:#666">${f.when}</td>
      <td style="text-align:right;color:#bbb">${mi("chevron_right")}</td>`;
    tb.append(tr);
  });
  t.append(tb); inc.append(t);
  host.append(inc);

  /* agents with ZTP */
  const ac = h("div",{class:"card table-card",style:"margin-top:14px"});
  ac.append(h("div",{class:"card-head"},h("h3",{},"Agents with fatal flags")));
  const at = h("table",{class:"tbl"});
  at.innerHTML = `<thead><tr><th>Agent</th><th>Team</th><th>Fatal flags</th><th>Quality</th><th>Evaluated</th></tr></thead>`;
  const atb = h("tbody");
  ztpAgents.forEach(a=>{
    const tr = h("tr",{onclick:()=>{ if(typeof openAgentScorecard==="function") openAgentScorecard(a.name); }});
    tr.innerHTML = `
      <td class="who-cell"><b>${a.name}</b></td>
      <td style="font-size:12.5px;color:#333">${a.team}</td>
      <td><span class="chip red" style="padding:2px 8px">${a.ztp}</span></td>
      <td><span class="score-num">${a.score}</span></td>
      <td class="mono" style="color:#333">${a.evals.toLocaleString()}</td>`;
    atb.append(tr);
  });
  at.append(atb); ac.append(at);
  host.append(ac);
}

/* ============================================================
   5. BOT PERFORMANCE REPORT
   ============================================================ */
function renderBotReport(host){
  const B = INSIGHTS.bots;
  host.append(repKPIs([
    { label:"Bot interactions",       value:B.interactions,       sub:"this period",                              icon:"smart_toy" },
    { label:"Avg bot quality",        value:B.avgScore.toFixed(1),unit:"%", sub:`vs. human ${B.botVsHuman.human}%`, icon:"query_stats" },
    { label:"Containment",            value:B.containment+"%",    sub:"handled end-to-end",                       icon:"verified_user" },
    { label:"Escalation to human",    value:B.escalation+"%",     sub:"planned + forced",                         icon:"support_agent", tone:"amber" },
  ]));

  /* fleet table */
  const fleet = h("div",{class:"card table-card",style:"margin-top:14px"});
  fleet.append(h("div",{class:"card-head"},h("h3",{},"Bot fleet")));
  const t = h("table",{class:"tbl"});
  t.innerHTML = `<thead><tr><th>Bot</th><th>Quality</th><th>Evaluated</th><th>Containment</th><th>Escalation</th><th>6-week trend</th></tr></thead>`;
  const tb = h("tbody");
  B.fleet.forEach(b=>{
    const tr = h("tr");
    tr.innerHTML = `
      <td><b style="color:#333">${b.name}</b> <span class="mono" style="color:#999">${b.ver}</span></td>
      <td><div class="score-cell"><span class="grade-dot" style="background:${gradeColor(b.grade)}"></span><span class="score-num">${b.score}</span><span style="font-size:11px;color:#999">${b.grade}</span></div></td>
      <td class="mono" style="color:#333">${b.evals.toLocaleString()}</td>
      <td>${b.containment}%</td>
      <td>${b.escalation>=20?`<span class="chip amber" style="padding:2px 8px">${b.escalation}%</span>`:`<span style="color:#333">${b.escalation}%</span>`}</td>
      <td style="width:130px">${areaChart(b.trend,120,34,"#2557d6","rgba(37,87,214,.12)")}</td>`;
    tb.append(tr);
  });
  t.append(tb); fleet.append(t);
  host.append(fleet);

  /* two-up */
  const grid = h("div",{class:"ins-grid",style:"margin-top:14px"});

  const cont = h("div",{class:"card"});
  cont.append(h("div",{class:"card-head"},h("h3",{},"Containment trend — 7 weeks")));
  cont.append(h("div",{style:"padding:14px 20px 16px",html:areaChart(B.containmentTrend, 420, 130, "#28a745","rgba(40,167,69,.12)")}));
  grid.append(cont);

  const esc = h("div",{class:"card"});
  esc.append(h("div",{class:"card-head"},h("h3",{},"Escalation reasons")));
  const ei = h("div",{style:"padding:14px 20px 16px"});
  const m = Math.max(...B.escalationReasons.map(r=>r.pct));
  B.escalationReasons.forEach(r=>ei.append(h("div",{class:"channel-row"},
    h("div",{class:"cr-name",style:"flex:0 0 200px;font-size:12.5px;color:#333"},r.label),
    h("div",{class:"cr-track"},h("div",{class:"cr-fill",style:`width:${r.pct/m*100}%;background:#c2750a`})),
    h("div",{class:"cr-score",style:"flex:0 0 44px"},r.pct+"%"))));
  esc.append(ei);
  grid.append(esc);

  host.append(grid);
}

/* ============================================================
   6. COMPLIANCE & REGULATORY REPORT
   ============================================================ */
function renderComplianceReport(host){
  const C = INSIGHTS.compliance;
  host.append(repKPIs([
    { label:"Applicable coverage", value:C.coverage+"%",       sub:`${C.screened.toLocaleString()} screened`,     icon:"verified" },
    { label:"Fatal-failure rate",  value:C.fatalRate+"%",      sub:`${C.fatalCount} voided`,                       icon:"gpp_bad", tone:"red" },
    { label:"DPDP consent captured", value:C.dpdp.consentCaptured+"%", sub:"DPDP Act 2023",                        icon:"policy" },
    { label:"PCI redaction",       value:C.pci.redactionCoverage+"%",  sub:`${C.pci.maskingFailures} masking failures`, icon:"credit_card_off" },
  ]));

  /* RBI */
  const rbi = h("div",{class:"card table-card",style:"margin-top:14px"});
  rbi.append(h("div",{class:"card-head"},h("h3",{html:`RBI recovery-agent fair practices <span style="color:#999;font-size:11px;font-weight:500;margin-left:6px">${C.rbi.ref}</span>`})));
  const rt = h("table",{class:"tbl"});
  rt.innerHTML = `<thead><tr><th>Check</th><th>Interactions checked</th><th>Violations</th><th>Rate</th></tr></thead>`;
  const rtb = h("tbody");
  C.rbi.checks.forEach(c=>{
    const rate = ((c.violations/c.checked)*100).toFixed(2);
    const tr = h("tr");
    tr.innerHTML = `
      <td style="color:#333;font-weight:500">${c.n}</td>
      <td class="mono" style="color:#333">${c.checked.toLocaleString()}</td>
      <td class="mono" style="color:${c.violations>0?'#dc3545':'#28a745'};font-weight:700">${c.violations}</td>
      <td>${c.violations>0?`<span class="chip amber" style="padding:2px 8px">${rate}%</span>`:`<span class="chip green" style="padding:2px 8px">${rate}%</span>`}</td>`;
    rtb.append(tr);
  });
  rt.append(rtb); rbi.append(rt);
  host.append(rbi);

  /* Disclosures */
  const dc = h("div",{class:"card",style:"margin-top:14px"});
  dc.append(h("div",{class:"card-head"},h("h3",{},"Mandatory disclosures")));
  const di = h("div",{style:"padding:14px 20px 16px"});
  C.disclosure.forEach(d=>di.append(h("div",{class:"channel-row"},
    h("div",{class:"cr-name",style:"flex:0 0 240px;font-size:12.5px;color:#333"},d.n),
    h("div",{class:"cr-track"},h("div",{class:"cr-fill",style:`width:${d.present}%;background:#28a745`})),
    h("div",{style:"flex:0 0 240px;text-align:right;font-size:11.5px;color:#666"},
      `${d.present}% present · ${d.late}% late · `,
      h("b",{style:`color:${d.omitted>=1?'#dc3545':'#666'}`},`${d.omitted}% omitted`)))));
  dc.append(di);
  host.append(dc);

  /* DPDP + KYC/PCI two-up */
  const grid = h("div",{class:"ins-grid",style:"margin-top:14px"});

  const dp = h("div",{class:"card"});
  dp.append(h("div",{class:"card-head"},h("h3",{html:`DPDP consent <span style="color:#999;font-size:11px;font-weight:500;margin-left:6px">${C.dpdp.ref}</span>`})));
  const dpi = h("div",{style:"padding:14px 20px 16px"});
  [["Notice delivered", C.dpdp.noticeDelivered],
   ["Consent captured", C.dpdp.consentCaptured],
   ["Record completeness", C.dpdp.recordCompleteness],
   ["Secondary-use consent", C.dpdp.secondaryConsent]]
    .forEach(([lab,v])=>dpi.append(h("div",{class:"channel-row"},
      h("div",{class:"cr-name",style:"flex:0 0 220px;font-size:12.5px;color:#333"},lab),
      h("div",{class:"cr-track"},h("div",{class:"cr-fill",style:`width:${v}%;background:${v>=95?'#28a745':v>=90?'#c2750a':'#dc3545'}`})),
      h("div",{class:"cr-score",style:"flex:0 0 52px"},v+"%"))));
  dp.append(dpi);
  grid.append(dp);

  const kp = h("div",{class:"card"});
  kp.append(h("div",{class:"card-head"},h("h3",{},"KYC · PCI")));
  const kpi = h("div",{style:"padding:14px 20px 16px"});
  [
    { lab:"KYC verified before disclosure", v:C.kyc.verifiedBeforeDisclosure, sub:`${C.kyc.breaches} breaches · rate ${C.kyc.rate}%` },
    { lab:"PCI card-data redaction",         v:C.pci.redactionCoverage,      sub:`${C.pci.cardDetections} detections · ${C.pci.maskingFailures} failures` },
  ].forEach(r=>kpi.append(h("div",{class:"channel-row"},
    h("div",{class:"cr-name",style:"flex:0 0 220px;font-size:12.5px;color:#333",html:`${r.lab}<div style="color:#999;font-size:11px;font-weight:500">${r.sub}</div>`}),
    h("div",{class:"cr-track"},h("div",{class:"cr-fill",style:`width:${r.v}%;background:${r.v>=99?'#28a745':'#c2750a'}`})),
    h("div",{class:"cr-score",style:"flex:0 0 52px"},r.v+"%"))));
  kp.append(kpi);
  grid.append(kp);

  host.append(grid);

  /* Attestation footer */
  const att = h("div",{class:"card",style:"margin-top:14px"});
  att.append(h("div",{class:"card-head"},h("h3",{},"100% attestation"),
    h("a",{class:"link",onclick:()=>toast("Downloading audit export — prototype","download")},"Audit export",mi("chevron_right"))));
  att.append(h("div",{style:"padding:14px 20px 16px;font-size:13px;color:#333"},
    `Period ${C.attestation.period}: ${C.attestation.total.toLocaleString()} applicable interactions, ${C.attestation.screened.toLocaleString()} screened (${C.attestation.coverage}%). `+
    `Every parameter below covered at 100%.`));
  const params = h("div",{style:"padding:0 20px 16px;display:flex;gap:8px;flex-wrap:wrap"});
  C.attestation.params.forEach(p=>params.append(h("span",{class:"chip green",style:"padding:4px 10px"},mi("verified"),`${p.n} · ${p.coverage}%`)));
  att.append(params);
  host.append(att);
}

/* ============================================================
   7. CALIBRATION REPORT
   ============================================================ */
function renderCalibrationReport(host){
  const det = CALIBRATION.detectors;
  const aud = CALIBRATION.auditors;
  const avgAgree = Math.round(aud.reduce((s,a)=>s+a.machineAgreement,0)/aud.length);
  const totalOverrides = det.reduce((s,d)=>s+d.overrides,0);
  const tooStrict = det.filter(d=>d.fp>=d.fn).length;

  host.append(repKPIs([
    { label:"Auditor agreement",   value:avgAgree+"%",           sub:"with machine · objective checkpoints", icon:"balance" },
    { label:"Total overrides (7d)",value:String(totalOverrides),sub:`across ${det.length} detectors`,        icon:"edit" },
    { label:"Too-strict detectors",value:String(tooStrict),      sub:"more false-positives than negatives",   icon:"arrow_upward", tone:"red" },
    { label:"Auditors calibrated", value:String(aud.length),     sub:"reviewed this period",                   icon:"groups" },
  ]));

  /* detector calibration */
  const dc = h("div",{class:"card table-card",style:"margin-top:14px"});
  dc.append(h("div",{class:"card-head"},h("h3",{},"Detector calibration — override drivers"),
    h("span",{style:"font-size:11px;color:#999;font-weight:600"},"sorted by overrides")));
  const t = h("table",{class:"tbl"});
  t.innerHTML = `<thead><tr><th>Detector</th><th>Overrides</th><th style="width:220px">Direction</th><th>Reads as</th><th>Top campaign</th><th>Trend</th></tr></thead>`;
  const tb = h("tbody");
  det.forEach(d=>{
    const fpPct = Math.round(d.fp/d.overrides*100), fnPct = 100-fpPct;
    const strict = d.fp>=d.fn;
    const tr = h("tr");
    tr.innerHTML = `
      <td><b style="color:#333">${d.name}</b> <span class="mono" style="color:#999">${d.ver}</span>
          <div style="margin-top:3px">${typeChip(d.ty)}</div></td>
      <td class="mono" style="font-weight:700;color:#333">${d.overrides}</td>
      <td>
        <div class="dir-bar"><div class="dir-fp" style="width:${fpPct}%"></div><div class="dir-fn" style="width:${fnPct}%"></div></div>
        <div class="dir-legend"><span>${d.fp} false-pos</span><span>${d.fn} false-neg</span></div>
      </td>
      <td>${strict?'<span class="chip red" style="padding:2px 8px">Too strict</span>':'<span class="chip amber" style="padding:2px 8px">Too lenient</span>'}</td>
      <td style="font-size:12.5px;color:#333">${d.topCampaign}</td>
      <td>${areaChart(d.trend,120,34,strict?"#dc3545":"#c2750a","rgba(220,53,69,.10)")}</td>`;
    tb.append(tr);
  });
  t.append(tb); dc.append(t);
  host.append(dc);

  /* auditor calibration */
  const ac = h("div",{class:"card",style:"margin-top:14px"});
  ac.append(h("div",{class:"card-head"},h("h3",{},"Auditor calibration — agreement with machine")));
  aud.forEach(a=>{
    const leanChip = a.lean==="strict"?'<span class="chip red" style="padding:2px 8px">Leans strict</span>'
      :a.lean==="lenient"?'<span class="chip amber" style="padding:2px 8px">Leans lenient</span>'
      :'<span class="chip green" style="padding:2px 8px">Balanced</span>';
    ac.append(h("div",{class:"aud-row"},
      h("div",{class:"aud-who"},h("div",{class:"aud-av"},a.name.split(" ").map(x=>x[0]).join("")),
        h("div",{},h("div",{style:"font-weight:600;color:#333;font-size:13px"},a.name),
          h("div",{style:"font-size:11px;color:#666"},`${a.role} · ${a.samples} samples`))),
      h("div",{class:"aud-track"},h("div",{class:"aud-fill",style:`width:${a.machineAgreement}%`}),
        h("span",{class:"aud-pct"},a.machineAgreement+"%")),
      h("div",{style:"flex:0 0 80px;text-align:right;font-size:12px",
        html:`<span style="color:${a.vsPeers<0?'#dc3545':'#28a745'};font-weight:600">${a.vsPeers>0?'+':''}${a.vsPeers} vs peers</span>`}),
      h("div",{style:"flex:0 0 120px;text-align:right",html:leanChip})));
  });
  host.append(ac);
}

/* ============================================================
   8. COVERAGE & SAMPLING REPORT
   ============================================================ */
function renderCoverageReport(host){
  const applicable = 14902, screened = 12480, notEval = 620, sampled = SAMPLING_RULES.reduce((s,r)=>s+sampleVolume(r),0);
  const coverage = Math.round(screened/applicable*1000)/10;

  host.append(repKPIs([
    { label:"Applicable interactions", value:applicable.toLocaleString(), sub:"this week",             icon:"forum" },
    { label:"Screened",                value:screened.toLocaleString(),   sub:coverage+"% coverage",   icon:"verified",   drill:{status:"evaluated"} },
    { label:"Not evaluable",           value:notEval.toLocaleString(),    sub:"18 retryable",           icon:"block",     drill:{status:"not-evaluable"} },
    { label:"Sampled to human",        value:sampled.toLocaleString(),    sub:"per active rules",       icon:"playlist_add_check" },
  ]));

  /* channel coverage bars */
  const ch = h("div",{class:"card",style:"margin-top:14px"});
  ch.append(h("div",{class:"card-head"},h("h3",{},"Coverage by channel")));
  const chi = h("div",{style:"padding:14px 20px 16px"});
  INSIGHTS.channels.channels.forEach(c=>chi.append(h("div",{class:"channel-row"},
    h("div",{class:"cr-name",style:"flex:0 0 140px;font-size:12.5px;color:#333"},c.ch),
    h("div",{class:"cr-track"},h("div",{class:"cr-fill",style:`width:${c.score}%;background:${scoreColor(c.score/100)}`})),
    h("div",{class:"cr-score",style:"flex:0 0 52px"},c.score.toFixed(1)),
    h("div",{style:"flex:0 0 80px;text-align:right;font-size:12px;color:#666"},c.evals),
    h("div",{style:"flex:0 0 60px;text-align:right;font-size:12px;color:#666"},c.vol))));
  ch.append(chi);
  host.append(ch);

  /* not-evaluable reasons (illustrative) */
  const ne = h("div",{class:"card",style:"margin-top:14px"});
  ne.append(h("div",{class:"card-head"},h("h3",{},"Not-evaluable — reasons"),
    h("a",{class:"link",onclick:()=>drillTo({status:"not-evaluable"})},"View all",mi("chevron_right"))));
  const reasons = [
    { r:"Audio quality too low",       n:214, retry:true },
    { r:"Transcription failed / silent",n:168, retry:true },
    { r:"Duration under 10 seconds",   n:118, retry:false },
    { r:"Non-target language",         n: 74, retry:false },
    { r:"Missing metadata (campaign)", n: 46, retry:true },
  ];
  const mR = Math.max(...reasons.map(x=>x.n));
  const nei = h("div",{style:"padding:14px 20px 16px"});
  reasons.forEach(x=>nei.append(h("div",{class:"channel-row"},
    h("div",{class:"cr-name",style:"flex:0 0 260px;font-size:12.5px;color:#333"},x.r),
    h("div",{class:"cr-track"},h("div",{class:"cr-fill",style:`width:${x.n/mR*100}%;background:#c2750a`})),
    h("div",{class:"cr-score",style:"flex:0 0 44px"},x.n),
    h("div",{style:"flex:0 0 80px;text-align:right"},
      x.retry ? h("span",{class:"chip amber",style:"padding:2px 8px"},"retryable")
              : h("span",{class:"chip neutral",style:"padding:2px 8px"},"permanent")))));
  ne.append(nei);
  host.append(ne);

  /* sampling rules table */
  const sr = h("div",{class:"card table-card",style:"margin-top:14px"});
  sr.append(h("div",{class:"card-head"},h("h3",{},"Sampling rules"),
    h("a",{class:"link",onclick:()=>go("quality")},"Edit in Quality Setup",mi("chevron_right"))));
  const t = h("table",{class:"tbl"});
  t.innerHTML = `<thead><tr><th>Scope</th><th>% of passes</th><th>% of fails</th><th>% of ZTP</th><th>Auditor pool</th><th>Est. audits / day</th></tr></thead>`;
  const tb = h("tbody");
  SAMPLING_RULES.forEach(r=>{
    const tr = h("tr");
    tr.innerHTML = `
      <td><b style="color:#333">${r.scope}</b></td>
      <td class="mono" style="color:#333">${r.passPct}%</td>
      <td class="mono" style="color:#333">${r.failPct}%</td>
      <td class="mono" style="color:#333">${r.ztpPct}%</td>
      <td style="font-size:12.5px;color:#333">${r.pool}</td>
      <td class="mono" style="color:#333;font-weight:700">${sampleVolume(r)}</td>`;
    tb.append(tr);
  });
  t.append(tb); sr.append(t);
  host.append(sr);
}

/* ============================================================
   9. EXECUTIVE SUMMARY
   ============================================================ */
function renderExecReport(host, def){
  const L = INSIGHTS.leadership;
  host.append(repKPIs([
    { label:"Org quality (leading)", value:"84.2", unit:"%", sub:"▲ 1.8 vs. last week",     icon:"query_stats" },
    { label:"CSAT (lagging)",        value:"4.31",           sub:"of 5 · +0.12",             icon:"sentiment_satisfied" },
    { label:"Fatal-failure rate",    value:"0.8", unit:"%",  sub:"compliance gate",          icon:"gpp_bad", tone:"red" },
    { label:"QA cost displaced",     value:"₹1.4", unit:" Cr", sub:"annualised vs manual",  icon:"savings" },
  ]));

  /* leading vs lagging */
  const q = h("div",{class:"card",style:"margin-top:14px"});
  q.append(h("div",{class:"card-head"},h("h3",{html:"Quality <span style='color:#999;font-weight:500'>(leading)</span> vs. CSAT <span style='color:#999;font-weight:500'>(lagging)</span>"}),
    h("span",{class:"chip purple",style:"padding:2px 8px"},`r = ${L.qualityVsCsat.corr}`)));
  q.append(h("div",{style:"padding:14px 20px 6px",html:dualLine(L.qualityVsCsat.quality,L.qualityVsCsat.csat,860,160,"#7c6cd6","#28a745")}));
  q.append(h("div",{style:"display:flex;gap:16px;padding:0 20px 16px;font-size:11px;color:#666"},
    h("span",{html:`<span style="display:inline-block;width:14px;height:3px;border-radius:2px;background:#7c6cd6;vertical-align:2px;margin-right:5px"></span>Quality (leading)`}),
    h("span",{html:`<span style="display:inline-block;width:14px;height:3px;border-radius:2px;background:#28a745;vertical-align:2px;margin-right:5px"></span>CSAT (lagging)`})));
  host.append(q);

  /* summary + ROI */
  const grid = h("div",{class:"ins-grid",style:"margin-top:14px"});

  const ex = h("div",{class:"card"});
  ex.append(h("div",{class:"card-head"},h("h3",{html:`${mi("auto_awesome")}Executive summary`}),
    h("span",{class:"chip purple",style:"padding:2px 8px"},"GenAI")));
  ex.append(h("div",{style:"padding:14px 20px 8px;font-size:13px;line-height:1.6;color:#333"},L.execSummary));
  ex.append(h("div",{style:"padding:0 20px 16px"},
    h("button",{class:"cta ghost sm",onclick:()=>toast("Regenerating summary — prototype","auto_awesome")},mi("refresh"),"Regenerate")));
  grid.append(ex);

  const roi = h("div",{class:"card"});
  roi.append(h("div",{class:"card-head"},h("h3",{},"ROI of QA")));
  const r = L.roi;
  const roiGrid = h("div",{style:"display:grid;grid-template-columns:1fr 1fr;gap:1px;background:#eee;margin:14px 0"});
  [["Coverage multiple",r.multiple,"3% → 100% sampling"],["Cost displaced / yr",r.savedYr,`${r.manualCostYr} → ${r.autoCostYr}`],
   ["CSAT lift",r.csatLift,"tied to retention"],["Manual → Auto",`${r.manualCoverage} → ${r.autoCoverage}`,"of interactions"]].forEach(([lab,val,sub])=>
    roiGrid.append(h("div",{style:"background:#fff;padding:14px 16px"},
      h("div",{style:"font-size:11px;color:#666"},lab),
      h("div",{style:"font-size:22px;font-weight:700;color:#1b1b3c;margin:2px 0"},val),
      h("div",{style:"font-size:11px;color:#999"},sub))));
  roi.append(roiGrid);
  grid.append(roi);

  host.append(grid);
}
