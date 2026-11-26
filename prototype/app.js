/* ============================================================
   Claralens prototype — router + views + interactivity
   ============================================================ */
const $ = (s, r=document) => r.querySelector(s);
const view = $("#view");

/* ---------- tiny helpers ---------- */
function h(tag, attrs={}, ...kids){
  const e=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs||{})){
    if(k==="class")e.className=v;
    else if(k==="html")e.innerHTML=v;
    else if(k.startsWith("on")&&typeof v==="function")e.addEventListener(k.slice(2),v);
    else if(v!==null&&v!==undefined)e.setAttribute(k,v);
  }
  for(const kid of kids.flat()){
    if(kid==null||kid===false)continue;
    if(typeof kid==="string" && kid.startsWith('<span class="material-symbols-rounded"')){
      const tmp=document.createElement("template"); tmp.innerHTML=kid; e.append(tmp.content); continue;
    }
    e.append(kid.nodeType?kid:document.createTextNode(kid));
  }
  return e;
}
const mi = n => `<span class="material-symbols-rounded">${n}</span>`;
const fmtSec = s => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,"0")}`;

function toast(msg, icon="check_circle"){
  const t=h("div",{class:"toast",html:`${mi(icon)}<span>${msg}</span>`});
  $("#toasts").append(t);
  setTimeout(()=>{t.style.transition="opacity .3s,transform .3s";t.style.opacity="0";t.style.transform="translateX(20px)";setTimeout(()=>t.remove(),300);},2600);
}
function openModal(node){ $("#modal-root").innerHTML=""; const ov=h("div",{class:"overlay",onclick:e=>{if(e.target===ov)closeModal();}}); ov.append(node); $("#modal-root").append(ov); }
function closeModal(){ $("#modal-root").innerHTML=""; }

/* ---------- status / badge vocab ---------- */
const STATUS={
  "evaluated":{c:"green",i:"check_circle",t:"Evaluated"},
  "under-review":{c:"amber",i:"gavel",t:"Under review"},
  "not-evaluable":{c:"neutral",i:"block",t:"Not evaluable"},
  "overridden":{c:"purple",i:"edit",t:"Overridden"},
  "rebutted":{c:"pink",i:"campaign",t:"Rebutted"},
  "processing":{c:"blue",i:"progress_activity",t:"Processing"},
  "failed":{c:"red",i:"error",t:"Failed"},
};
const statusChip = s => { const m=STATUS[s]||STATUS.evaluated; return `<span class="chip ${m.c}">${mi(m.i)}${m.t}</span>`; };
const CHAN={voice:{i:"call",c:"mb-voice",t:"Voice"},whatsapp:{i:"chat",c:"mb-whatsapp",t:"WhatsApp"},sms:{i:"sms",c:"mb-sms",t:"SMS"},email:{i:"mail",c:"mb-email",t:"Email"}};
const chanBadge = c => { const m=CHAN[c]; return `<span class="badge-mini ${m.c}">${mi(m.i)}${m.t}</span>`; };
const actorBadge = a => a==="bot" ? `<span class="badge-mini mb-bot">${mi("smart_toy")}Bot</span>` : `<span class="badge-mini mb-human">${mi("person")}Agent</span>`;
function gradeColor(g){ return g==="Excellent"?"#28a745":g==="Pass"?"#7c6cd6":g==="Fail"?"#dc3545":"#c7c7c7"; }
function gradeChip(g){ const c=g==="Excellent"?"green":g==="Pass"?"purple":g==="Fail"?"red":"neutral"; return `<span class="chip ${c}">${g}</span>`; }
function scoreColor(pct){ return pct>=0.85?"#28a745":pct>=0.6?"#7c6cd6":"#dc3545"; }

/* ---------- router ---------- */
const ROUTES={
  home:renderHome, interactions:renderInteractions, insights:renderInsights,
  reports:renderReports,
  review:renderReview, quality:renderQuality,
  data:renderData, admin:renderAdmin, superadmin:renderSuperadmin,
};
let current="home";
function go(route, arg){
  current=route;
  document.querySelectorAll(".nav-item").forEach(n=>n.classList.toggle("active",n.dataset.route===route));
  document.body.classList.toggle("superadmin-mode", route==="superadmin");
  view.scrollTop=0; window.scrollTo(0,0);
  view.innerHTML="";
  (ROUTES[route]||renderHome)(arg);
}

/* Drill-down: preset the interactions filters, then open the filtered list.
   The single most important AQM pattern — every aggregate is one click from evidence. */
function drillTo(f){
  ixFilters={channel:null,actor:null,status:null,ztp:false,dateRange:"all",q:"", ...(f||{})};
  go("interactions");
}

/* ---------- sidebar ---------- */
function renderNav(){
  const nav=$("#nav");
  NAV.forEach(group=>{
    nav.append(h("div",{class:"nav-group-label"},group.group));
    group.items.forEach(it=>{
      const item=h("button",{class:"nav-item","data-route":it.id,onclick:()=>go(it.id)},
        h("span",{class:"material-symbols-rounded"},it.icon),
        h("span",{},it.label),
        it.live===false ? h("span",{class:"soon"},"soon") : (it.badge?h("span",{class:"count"},String(it.badge)):null)
      );
      nav.append(item);
    });
  });
}

/* ============================================================
   HOME
   ============================================================ */
function renderHome(){
  view.append(h("div",{class:"page-head"},
    h("div",{},
      h("div",{class:"page-title"},`Good morning, ${CURRENT_USER.name.split(" ")[0]}`),
      h("div",{class:"page-sub"},`Here's the quality picture across all clients — ${new Date().toDateString()}`)),
    h("div",{style:"display:flex;gap:8px"},
      h("button",{class:"cta ghost",onclick:()=>go("insights")},mi("insights"),"Open Insights"),
      h("button",{class:"cta",onclick:()=>go("interactions")},mi("forum"),"Browse interactions"))
  ));

  // metric cards — every tile passes the Decision Test and drills to a filtered list
  const metrics=h("div",{class:"metrics"});
  HOME.metrics.forEach(m=>{
    const card=h("div",{class:"metric"+(m.tone==="red"?" metric-gate":""),style:m.drill?"cursor:pointer":"",
      onclick:m.drill?()=>drillTo(m.drill):null},
      h("div",{class:"label"},m.label),
      h("div",{class:"val",html:`${m.value}<span class="unit">${m.unit}</span>`}),
      h("div",{class:"foot"},
        m.delta?h("span",{class:`delta ${m.up?"up":"down"}`,html:`${mi(m.up?"trending_up":"trending_down")}${m.delta}`}):null,
        h("span",{},m.sub))
    );
    metrics.append(card);
  });
  view.append(metrics);

  // main grid
  const grid=h("div",{class:"home-grid"});
  const left=h("div",{class:"home-col"});
  const right=h("div",{class:"home-col"});

  // trend card — quality (leading) with the fatal-failure rate (the separate gate) overlaid
  const trendCard=h("div",{class:"card"},
    h("div",{class:"card-head"},h("h3",{},"Org quality vs. fatal-failure rate — 12 weeks"),
      h("a",{class:"link",onclick:()=>go("insights")},"Insights",mi("chevron_right"))),
    h("div",{class:"trend-wrap",html:dualLine(HOME.trend,HOME.fatalTrend,860,150)}),
    h("div",{style:"display:flex;gap:16px;padding:0 20px 16px;font-size:11px;color:#666"},
      h("span",{html:`<span style="display:inline-block;width:14px;height:3px;border-radius:2px;background:#7c6cd6;vertical-align:2px;margin-right:5px"></span>Quality score`}),
      h("span",{html:`<span style="display:inline-block;width:14px;height:3px;border-radius:2px;background:#dc3545;vertical-align:2px;margin-right:5px"></span>Fatal-failure rate (gate)`})));
  left.append(trendCard);

  // ZTP flags card
  const ztpCard=h("div",{class:"card"});
  ztpCard.append(h("div",{class:"card-head"},h("h3",{html:'Fatal / ZTP gate — awaiting review <span class="chip red" style="margin-left:6px">'+HOME.ztpFlags.length+' new</span>'}),
    h("a",{class:"link",onclick:()=>drillTo({ztp:true})},"View all",mi("chevron_right"))));
  HOME.ztpFlags.forEach(f=>{
    ztpCard.append(h("div",{class:"list-row",style:"cursor:pointer",onclick:()=>openDetailById(f.id)},
      h("span",{class:`chip ${f.sev==="critical"?"red":"amber"}`,html:`${mi("gpp_bad")}ZTP`}),
      h("div",{class:"lr-main"},
        h("div",{class:"lr-title"},f.type),
        h("div",{class:"lr-sub"},`${f.agent} · ${f.campaign}`)),
      h("div",{class:"lr-meta"},f.when),
      h("span",{class:"material-symbols-rounded",style:"color:#ccc"},"chevron_right")));
  });
  left.append(ztpCard);

  // most-failed checkpoints — the "what to coach next" Pareto
  const parCard=h("div",{class:"card"});
  parCard.append(h("div",{class:"card-head"},h("h3",{},"Most-failed checkpoints — this week"),
    h("a",{class:"link",onclick:()=>go("insights")},"Operational",mi("chevron_right"))));
  const maxFail=Math.max(...HOME.pareto.map(p=>p.fails));
  HOME.pareto.forEach(p=>{
    parCard.append(h("div",{class:"channel-row",style:"cursor:pointer",onclick:()=>drillTo(p.filter)},
      h("div",{class:"cr-name",style:"flex:0 0 190px;font-size:12.5px",html:`${p.n} ${typeChip(p.ty)}`}),
      h("div",{class:"cr-track"},h("div",{class:"cr-fill",style:`width:${p.fails/maxFail*100}%;background:linear-gradient(90deg,#e6b538,#dc3545)`})),
      h("div",{class:"cr-score",style:"flex:0 0 44px"},p.fails)));
  });
  right.append(parCard);

  // queue health
  const qCard=h("div",{class:"card"});
  qCard.append(h("div",{class:"card-head"},h("h3",{},"Queue health")));
  HOME.queues.forEach(q=>{
    qCard.append(h("div",{class:"qh"},
      h("div",{},h("div",{style:"font-size:13px;font-weight:600;color:#333"},q.label),
        h("div",{style:"font-size:11.5px;color:#666;margin-top:1px"},q.sub)),
      h("div",{style:"display:flex;align-items:center;gap:12px"},
        h("span",{class:"qh-count"},String(q.count)),
        h("span",{class:`chip ${q.tone}`},q.tone==="warning"?"Attention":q.tone==="info"?"Active":"Backlog"))));
  });
  right.append(qCard);

  // saved views
  const svCard=h("div",{class:"card"});
  svCard.append(h("div",{class:"card-head"},h("h3",{},"Saved views"),h("a",{class:"link"},"Manage",mi("chevron_right"))));
  HOME.savedViews.forEach(v=>{
    svCard.append(h("div",{class:"saved-view",onclick:()=>go("interactions")},mi("bookmark"),v.name,h("span",{class:"cnt"},String(v.count))));
  });
  right.append(svCard);

  // recents
  const rcCard=h("div",{class:"card"});
  rcCard.append(h("div",{class:"card-head"},h("h3",{},"Recently opened")));
  HOME.recents.forEach(r=>{
    rcCard.append(h("div",{class:"saved-view",onclick:()=>go("interactions")},mi("history"),r));
  });
  right.append(rcCard);

  grid.append(left,right);
  view.append(grid);
}

/* ============================================================
   INTERACTIONS
   ============================================================ */
let ixFilters={channel:null,actor:null,status:null,ztp:false,dateRange:"all",q:""};
function renderInteractions(){
  const search=h("div",{class:"search",style:"flex:0 0 260px"},h("span",{class:"material-symbols-rounded"},"search"),
    h("input",{placeholder:"Search by ID, agent, customer…",oninput:e=>{ixFilters.q=e.target.value.toLowerCase();drawRows();}}));

  // every filter (channel · actor · status · ZTP · date range) lives inside the "More filters" popover
  const fchip=(label,icon,key,val)=>{
    const active = key==="ztp" ? !!ixFilters.ztp : ixFilters[key]===val;
    return h("button",{class:"pill sm"+(active?" active":""),"data-k":key,"data-v":val,
      onclick:e=>toggleFilter(e.currentTarget,key,val)},icon?mi(icon):null,label);
  };
  const fgroup=(label,...chips)=>h("div",{class:"fg"},h("div",{class:"fg-label"},label),h("div",{class:"chips"},...chips));

  const dateSel=h("select",{onchange:e=>{ixFilters.dateRange=e.target.value;drawRows();updateBadge();}},
    ...[["all","All time"],["today","Today"],["yesterday","Yesterday"],["7d","Last 7 days"],["30d","Last 30 days"],["month","This month"]]
      .map(([v,t])=>h("option",{value:v},t)));
  dateSel.value=ixFilters.dateRange||"all";

  const pop=h("div",{class:"filter-pop"},
    h("div",{class:"fg"},h("div",{class:"fg-label"},"Date range"),dateSel),
    fgroup("Channel",
      fchip("Voice","call","channel","voice"),
      fchip("WhatsApp","chat","channel","whatsapp"),
      fchip("SMS","sms","channel","sms"),
      fchip("Email","mail","channel","email")),
    fgroup("Actor",
      fchip("Human","person","actor","human"),
      fchip("Bot","smart_toy","actor","bot")),
    fgroup("Status",
      fchip("Evaluated","check_circle","status","evaluated"),
      fchip("Under review","gavel","status","under-review"),
      fchip("Has override","edit","status","overridden"),
      fchip("Rebutted","reply","status","rebutted"),
      fchip("Not evaluable","block","status","not-evaluable")),
    fgroup("Zero-tolerance",
      fchip("ZTP flagged","gpp_bad","ztp",true)),
    h("div",{class:"fp-foot"},
      h("a",{class:"fp-clear",onclick:clearAll},"Clear all"),
      h("button",{class:"cta sm",onclick:()=>setOpen(false)},"Done"))
  );

  const badge=h("span",{class:"filter-count",style:"display:none"});
  const moreBtn=h("button",{class:"pill more",onclick:()=>setOpen(!moreWrap.classList.contains("is-open"))},
    mi("tune"),"More filters",badge);
  const moreWrap=h("div",{class:"more-wrap"},moreBtn,pop);

  view.append(h("div",{class:"page-head"},
    h("div",{},h("div",{class:"page-title"},"Interactions"),
      h("div",{class:"page-sub"},"The corpus — every call and message, one searchable list")),
    h("div",{class:"ix-actions"},
      search,
      h("button",{class:"cta ghost"},mi("download"),"Export"),
      h("button",{class:"cta ghost"},mi("view_column"),"Columns"),
      moreWrap)
  ));

  function setOpen(open){
    moreWrap.classList.toggle("is-open",open);
    moreBtn.classList.toggle("open",open);
    pop.classList.toggle("open",open);
    if(open) setTimeout(()=>document.addEventListener("click",outside),0);
    else document.removeEventListener("click",outside);
  }
  function outside(e){ if(!moreWrap.contains(e.target)) setOpen(false); }
  function updateBadge(){
    let n=0;
    if(ixFilters.channel)n++; if(ixFilters.actor)n++; if(ixFilters.status)n++;
    if(ixFilters.ztp)n++; if(ixFilters.dateRange&&ixFilters.dateRange!=="all")n++;
    badge.textContent=String(n);
    badge.style.display=n?"inline-flex":"none";
  }
  function clearAll(){
    ixFilters.channel=null;ixFilters.actor=null;ixFilters.status=null;ixFilters.ztp=false;ixFilters.dateRange="all";
    pop.querySelectorAll(".pill.sm.active").forEach(p=>p.classList.remove("active"));
    dateSel.value="all";
    drawRows();updateBadge();
  }
  window.__updateFilterBadge=updateBadge;
  updateBadge();

  // table
  const card=h("div",{class:"card table-card"});
  card.innerHTML=`<table class="tbl"><thead><tr>
    <th>#</th><th>ID</th><th>Agent</th><th>Customer</th><th>Channel</th><th>Actor</th><th>Campaign</th>
    <th>Template</th><th title="Scored checkpoints (v0.2)">Checkpoints</th><th>Score</th><th>Status</th><th>When</th></tr></thead>
    <tbody id="ix-body"></tbody></table>`;
  view.append(card);
  const foot=h("div",{class:"tbl-foot"});
  card.append(foot);

  function drawRows(){
    const body=$("#ix-body");
    body.innerHTML="";
    const rows=INTERACTIONS.filter(r=>{
      if(ixFilters.channel&&r.channel!==ixFilters.channel)return false;
      if(ixFilters.actor&&r.actor!==ixFilters.actor)return false;
      if(ixFilters.status&&r.status!==ixFilters.status)return false;
      if(ixFilters.ztp&&!r.ztp)return false;
      if(ixFilters.dateRange&&ixFilters.dateRange!=="all"&&!inDateRange(r.date,ixFilters.dateRange))return false;
      if(ixFilters.q&&!(r.id+r.who+r.customer+r.campaign).toLowerCase().includes(ixFilters.q))return false;
      return true;
    });
    rows.forEach((r,i)=>{
      const tr=h("tr",{onclick:()=>openDetail(r)});
      const cp = r.cp
        ? `<span class="mono" style="font-weight:600;color:#333">${r.cp.s}/${r.cp.t}</span>${r.cp.na?`<span style="font-size:11px;color:#999"> · ${r.cp.na} n/a</span>`:""}`
        : `<span style="color:#ccc">—</span>`;
      tr.innerHTML=`
        <td class="sr">${i+1}</td>
        <td class="id-cell">${r.id}${r.ztp?` <span class="material-symbols-rounded" style="font-size:14px;color:#dc3545;vertical-align:-2px" title="ZTP flag">gpp_bad</span>`:""}</td>
        <td class="who-cell"><b>${r.who}</b></td>
        <td class="who-cell"><b>${r.customer}</b><span class="mono">${r.phone}</span></td>
        <td>${chanBadge(r.channel)}</td>
        <td>${actorBadge(r.actor)}</td>
        <td style="font-size:12.5px;color:#333">${r.campaign}</td>
        <td><span class="chip neutral" style="font-weight:500">${r.template}</span></td>
        <td style="white-space:nowrap">${cp}</td>
        <td>${r.score?`<div class="score-cell"><span class="grade-dot" style="background:${gradeColor(r.grade)}"></span><span class="score-num">${r.score}</span><span style="font-size:11px;color:#999">${r.grade}</span></div>`:`<span style="color:#ccc">—</span>`}</td>
        <td>${statusChip(r.status)}</td>
        <td style="font-size:12px;color:#666;white-space:nowrap">${r.date}</td>`;
      body.append(tr);
    });
    foot.innerHTML=`<span>Showing <b>${rows.length}</b> of ${INTERACTIONS.length} · 200,412 total this month</span>
      <div class="pg"><button>‹</button><button class="active">1</button><button>2</button><button>3</button><button>…</button><button>›</button></div>`;
  }
  window.__drawRows=drawRows;
  drawRows();
}
function toggleFilter(btn,key,val){
  const on=ixFilters[key]===val || (key==="ztp"&&ixFilters.ztp);
  // clear siblings of same key
  document.querySelectorAll(`.pill[data-k="${key}"]`).forEach(p=>p.classList.remove("active"));
  if(on){ ixFilters[key]=key==="ztp"?false:null; }
  else { ixFilters[key]=val; btn.classList.add("active"); }
  window.__drawRows&&window.__drawRows();
  window.__updateFilterBadge&&window.__updateFilterBadge();
}

/* ---------- date-range filtering (relative to the newest interaction) ---------- */
const IX_MONTHS={Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11};
function parseIxDate(str){
  const m=/(\d{1,2})\s+([A-Za-z]{3})/.exec(str||"");
  if(!m)return null;
  const mon=IX_MONTHS[m[2]]; if(mon==null)return null;
  return new Date(2026,mon,+m[1]);
}
let __ixRef=null;
function ixRef(){
  if(__ixRef)return __ixRef;
  let max=null; INTERACTIONS.forEach(r=>{const d=parseIxDate(r.date); if(d&&(!max||d>max))max=d;});
  __ixRef=max||new Date(2026,6,25); return __ixRef;
}
function inDateRange(dateStr,range){
  const d=parseIxDate(dateStr); if(!d)return false;
  const ref=ixRef(), day=864e5, t=d.getTime(), r=ref.getTime();
  if(range==="today")return t===r;
  if(range==="yesterday")return t===r-day;
  if(range==="7d")return t>r-7*day;
  if(range==="30d")return t>r-30*day;
  if(range==="month")return d.getMonth()===ref.getMonth()&&d.getFullYear()===ref.getFullYear();
  return true;
}

/* ============================================================
   EVALUATION DETAIL — the heart (v0.2 · Category→Parameter→Checkpoint)
   ============================================================ */
let player=null;
function openDetail(row,audit){ renderDetail(evalFor(row), row, audit); }
function openDetailById(id,audit){ const row=INTERACTIONS.find(r=>r.id===id)||{detail:"collections"}; renderDetail(evalFor(row),row,audit); }

/* ---------- scoring engine ---------- */
const scoredCps = cps => cps.filter(c=>c.mark!=="na");
function computeModel(cats){
  let catWsum=0;
  cats.forEach(c=>{ if(c.params.some(p=>scoredCps(p.cps).length)) catWsum+=c.w; });
  let overall=0;
  cats.forEach(c=>{
    let pWsum=0; c.params.forEach(p=>{ if(scoredCps(p.cps).length) pWsum+=p.w; });
    let catAcc=0;
    c.params.forEach(p=>{
      const sc=scoredCps(p.cps), passes=sc.filter(cp=>cp.mark==="pass").length;
      p.scored=sc.length; p.passes=passes;
      p.pct = sc.length ? passes/sc.length : null;
      p.score = p.pct===null ? null : Math.round(p.pct*100);
      p.share = (pWsum && sc.length) ? (c.w/(catWsum||1))*(p.w/pWsum) : 0;
      p.cps.forEach(cp=>{
        if(cp.mark==="na"){ cp.maxPts=null; cp.gotPts=null; }
        else { cp.maxPts = p.share*100/sc.length; cp.gotPts = cp.mark==="pass"?cp.maxPts:0; }
      });
      if(p.pct!==null) catAcc += p.pct*(p.w/(pWsum||1));
    });
    c.pct = pWsum ? catAcc : null;
    c.score = c.pct===null ? null : Math.round(c.pct*100);
    if(c.pct!==null) overall += c.pct*(c.w/(catWsum||1));
  });
  return Math.round(overall*100);
}
function ztpHits(cats){ const h=[]; cats.forEach(c=>c.params.forEach(p=>{ if(p.ztp)p.cps.forEach(cp=>{ if(cp.mark==="fail")h.push({p,cp}); }); })); return h; }
function denomOf(cats){ let t=0,na=0; cats.forEach(c=>c.params.forEach(p=>p.cps.forEach(cp=>{ t++; if(cp.mark==="na")na++; }))); return {total:t,na,scored:t-na}; }
function verdictOf(overall,ztp){
  if(ztp) return {label:"Critical fail",tone:"red",icon:"gpp_bad"};
  if(overall>=85) return {label:"Excellent",tone:"green",icon:"verified"};
  if(overall>=70) return {label:"Pass",tone:"green",icon:"check_circle"};
  return {label:"Fail",tone:"red",icon:"cancel"};
}
const MARK_META={pass:{icon:"check_circle",tone:"green",label:"Pass"},fail:{icon:"cancel",tone:"red",label:"Fail"},na:{icon:"remove",tone:"muted",label:"N/A"}};

function renderDetail(ev, row, audit){
  const fromReview=audit&&current==="review";
  current= audit&&current==="review" ? "review" : "interactions";
  document.querySelectorAll(".nav-item").forEach(n=>n.classList.toggle("active",n.dataset.route===current));
  window.scrollTo(0,0);
  view.innerHTML="";
  // deep clone the scoring tree so overrides don't mutate source data
  const state={ ...ev,
    categories: ev.categories.map(c=>({...c, params:c.params.map(p=>({...p, cps:p.cps.map(cp=>({...cp}))}))})),
    trail:[...ev.trail], agreed:false, expanded:new Set() };
  state.overall=computeModel(state.categories);

  const backTo=current==="review"?"Review":"Interactions";
  view.append(h("div",{class:"breadcrumb"},
    h("a",{onclick:()=>go(current)},backTo),mi("chevron_right"),
    h("span",{},ev.id)));
  if(audit)view.append(h("div",{class:"audit-banner",html:`${mi("gavel")}<b>&nbsp;Audit mode</b>&nbsp;— agree, override at the checkpoint level, or add a note. Every action writes to the Trail.`}));

  /* ---------- HEADER (sticky, denominator transparency) ---------- */
  const head=h("div",{class:"eval-head sticky",id:"eval-head"});
  head.append(h("div",{class:"eval-head-top"},
    h("span",{class:"eval-id"},ev.id),
    h("span",{html:chanBadge(ev.channel)}),
    h("span",{html:actorBadge(ev.actor)}),
    h("span",{html:statusChip(ev.status)}),
    ...ev.ztpTags.map(t=>h("span",{class:"chip red"},mi("gpp_bad"),t)),
    h("div",{class:"eval-head-actions"},
      h("button",{class:"cta ghost sm",onclick:()=>go(current)},mi("arrow_back"),"Back"),
      h("button",{class:"cta ghost sm"},mi("ios_share"),"Share"))
  ));
  const meta=(k,v)=>h("div",{class:"ehm"},h("span",{class:"k"},k),h("span",{class:"v",html:v}));
  head.append(h("div",{class:"eval-head-meta"},
    meta("Campaign",ev.campaign),
    meta(ev.actor==="bot"?"Bot":"Agent",ev.agent),
    meta("Customer",`${ev.customer} · <span class="mono">${ev.phone}</span>`),
    meta("Date",ev.date),
    meta("Duration",ev.dur),
    meta("Language",ev.lang),
    meta("Template",`<a onclick="toast('Opening ${ev.template} ${ev.ver} — pinned, read-only (prototype)','description')">${ev.template} ${ev.ver} ${mi("open_in_new")}</a>`)
  ));
  // verdict + denominator bar
  head.append(h("div",{class:"eval-verdict",id:"eval-verdict"}));
  view.append(head);

  /* ---------- GRID ---------- */
  const grid=h("div",{class:"eval-grid"});

  /* LEFT: media (voice) or message thread (text) */
  const leftCard=h("div",{class:"card"});
  if(ev.channel==="voice"){
  const playerEl=h("div",{class:"player"});
  const playBtn=h("button",{class:"play-btn"},h("span",{class:"material-symbols-rounded"},"play_arrow"));
  const pctL=t=>Math.max(0,Math.min(100,(t/ev.durSec)*100));
  // speech segments per speaker (diarized)
  const segs=ev.transcript.map((l,i)=>({who:l.who,start:l.t,end:(ev.transcript[i+1]?ev.transcript[i+1].t:ev.durSec),line:i}));
  // scored checkpoint markers → agent lane
  const cpMarks=[]; state.categories.forEach(c=>c.params.forEach(p=>p.cps.forEach(cp=>{ if(cp.mark!=="na")cpMarks.push({t:ev.transcript[cp.line].t,mark:cp.mark,ztp:!!p.ztp,name:p.n,line:cp.line}); })));
  const timeline=h("div",{class:"timeline",id:"timeline","data-lane":"both"});
  const labels=h("div",{class:"tl-labels"});
  const tracks=h("div",{class:"tl-tracks"});
  [["agent",ev.actor==="bot"?"Bot":"Agent","support_agent"],["customer","Customer","person"],["moments","Moments","visibility"]].forEach(([type,name,icon])=>{
    labels.append(h("div",{class:"tl-lane-label lane-"+type},mi(icon),name));
    const track=h("div",{class:"tl-track lane-"+type,onclick:e=>{const r=track.getBoundingClientRect();seek(((e.clientX-r.left)/r.width)*ev.durSec);}});
    if(type==="agent"||type==="customer") segs.filter(s=>s.who===type).forEach(s=>
      track.append(h("div",{class:"tl-seg "+type,style:`left:${pctL(s.start)}%;width:${Math.max(0.6,pctL(s.end)-pctL(s.start))}%`,
        onclick:e=>{e.stopPropagation();seek(s.start);flashEvidence(s.line);}})));
    if(type==="agent") cpMarks.forEach(m=>track.append(h("div",{class:"tl-marker cp "+m.mark+(m.ztp?" ztp":""),title:`${m.name} · ${m.mark}`,
      style:`left:${pctL(m.t)}%`,onclick:e=>{e.stopPropagation();seek(m.t);flashEvidence(m.line);}})));
    if(type==="moments") (ev.moments||[]).forEach(m=>track.append(h("div",{class:"tl-marker moment",title:m.n,
      style:`left:${pctL(m.t)}%`,onclick:e=>{e.stopPropagation();seek(m.t);flashEvidence(m.line);}})));
    tracks.append(track);
  });
  const tlProgress=h("div",{class:"tl-progress"});
  const playhead=h("div",{class:"tl-playhead"});
  tracks.append(tlProgress,playhead);
  timeline.append(labels,tracks);
  playerEl.append(h("div",{class:"player-top"},playBtn,timeline));
  const curTime=h("span",{class:"time"},"0:00");
  const speedWrap=h("div",{class:"speed"},...[1,1.5,2].map(s=>h("button",{class:s===1?"active":"","data-s":s,onclick:e=>setSpeed(s,e.currentTarget)},s+"×")));
  const enToggle=h("div",{class:"switch"});
  playerEl.append(h("div",{class:"player-meta"},
    curTime,h("span",{style:"color:#ccc"},"/"),h("span",{class:"time"},ev.dur),speedWrap,
    h("label",{class:"toggle",style:"margin-left:14px"},enToggle,"English")));
  // lane toggle (scored · moments · both) — controls timeline + transcript markers
  const laneToggle=h("div",{class:"lane-toggle"},
    h("span",{class:"lane-label"},"Show:"),
    ...["both","scored","moments"].map(m=>h("button",{class:"lane-b"+(m==="both"?" active":""),"data-lane":m,
      onclick:()=>{ timeline.dataset.lane=m; trans.dataset.lane=m; [...laneToggle.querySelectorAll(".lane-b")].forEach(b=>b.classList.toggle("active",b.dataset.lane===m)); }},
      m[0].toUpperCase()+m.slice(1))));
  playerEl.append(laneToggle);
  leftCard.append(playerEl);

  // map line index -> checkpoints / moments
  const lineCp={}, lineMoment={};
  state.categories.forEach(c=>c.params.forEach(p=>p.cps.forEach(cp=>{ (lineCp[cp.line]=lineCp[cp.line]||[]).push({cp,p}); })));
  (ev.moments||[]).forEach(m=>{ (lineMoment[m.line]=lineMoment[m.line]||[]).push(m); });

  const trans=h("div",{class:"transcript",id:"transcript","data-lane":"both"});
  ev.transcript.forEach((l,i)=>{
    const cps=(lineCp[i]||[]).filter(x=>x.cp.mark!=="na");
    const hasFail=cps.some(x=>x.cp.mark==="fail");
    const line=h("div",{class:`tline ${l.who}`+(hasFail?" flagged":""),"data-line":i,"data-t":l.t,onclick:()=>seek(l.t)});
    const cpTags=cps.map(x=>`<span class="tag-cp ${x.cp.mark}">${mi(MARK_META[x.cp.mark].icon)}${x.p.n}</span>`).join("");
    const mTags=(lineMoment[i]||[]).map(m=>`<span class="tag-moment">${mi("visibility")}${m.n}</span>`).join("");
    line.innerHTML=`<div class="tl-time">${fmtSec(l.t)}</div>
      <div class="tl-body">
        <div class="tl-who">${l.name}</div>
        <div class="tl-text">${l.text}</div>
        ${l.en?`<div class="tl-en">${l.en}</div>`:""}
        ${(cpTags||mTags)?`<div class="tl-tags">${cpTags}${mTags}</div>`:""}
      </div>`;
    trans.append(line);
  });
  leftCard.append(trans);
  /* player controller */
  player={ t:0, playing:false, speed:1, raf:null, dur:ev.durSec, ev,
    lines:[...trans.querySelectorAll(".tline")], progress:tlProgress, playhead, playBtn, curTime };
  playBtn.onclick=togglePlay;
  enToggle.onclick=()=>{ enToggle.classList.toggle("on"); trans.querySelectorAll(".tline").forEach(l=>l.classList.toggle("show-en",enToggle.classList.contains("on"))); };
  paintPlayer();
  } else {
    player=null;
    buildTextThread(ev,state,leftCard);
  }
  grid.append(leftCard);

  /* RIGHT: scorecard */
  const rightCard=h("div",{class:"card"});
  const heroWrap=h("div",{id:"score-hero-wrap"}); rightCard.append(heroWrap);
  const scWrap=h("div",{class:"scorecard",id:"scorecard"}); rightCard.append(scWrap);
  // moments block
  if((ev.moments||[]).length){
    const mb=h("div",{class:"moments-block"});
    mb.append(h("div",{class:"mb-head",html:`${mi("visibility")}Moments — observed, not scored`}));
    const chips=h("div",{class:"mb-chips"});
    ev.moments.forEach(m=>chips.append(h("button",{class:"moment-chip",onclick:()=>jumpEvidence(state,m.line)},
      h("span",{class:"material-symbols-rounded"},"visibility"),`${m.n}`,h("span",{class:"mc-time"},ev.channel==="voice"?fmtSec(m.t):`msg ${m.line+1}`))));
    mb.append(chips);
    mb.append(h("div",{class:"mb-foot",html:`${mi("info")}Promote a Moment to a scored Checkpoint from the Detector Library.`}));
    rightCard.append(mb);
  }
  // actions
  rightCard.append(h("div",{class:"eval-actions"},
    h("button",{class:"cta",id:"agree-btn",onclick:()=>agree(state)},mi("thumb_up"),"Agree"),
    h("button",{class:"cta ghost sm",onclick:()=>toast("Marked Not Evaluable (prototype)","block")},mi("block"),"Not evaluable"),
    h("button",{class:"cta ghost sm",onclick:()=>toast("Flag routed to QA Manager (prototype)","flag")},mi("flag"),"Flag"),
    h("button",{class:"cta ghost sm",onclick:()=>openAssign()},mi("person_add"),"Assign"),
    h("button",{class:"cta ghost sm",onclick:()=>toast("Re-evaluation queued (prototype)","refresh")},mi("refresh"),"Re-evaluate")
  ));
  grid.append(rightCard);
  view.append(grid);

  /* trail */
  const trailCard=h("div",{class:"card",style:"margin-top:14px"});
  trailCard.append(h("div",{class:"card-head"},h("h3",{html:`Trail timeline ${mi("history")}`.replace(mi("history"),"")}),
    h("span",{style:"font-size:11px;color:#999;font-weight:600;text-transform:uppercase;letter-spacing:.04em"},"Append-only · leaf-level")));
  const trailBody=h("div",{class:"trail",id:"trail"}); trailCard.append(trailBody);
  view.append(trailCard);

  // renderers that can be re-run after an override
  state._render=()=>{ renderHero(heroWrap,state); renderVerdict(state); renderScorecard(scWrap,state); };
  state._render();
  drawTrail(state);
}

/* ---------- header verdict + denominator ---------- */
function renderVerdict(state){
  const el=$("#eval-verdict"); if(!el)return;
  const ztp=ztpHits(state.categories);
  const v=verdictOf(state.overall, ztp.length>0);
  const d=denomOf(state.categories);
  el.innerHTML=`
    <div class="verdict-left">
      <span class="verdict-tag ${v.tone}">${mi(v.icon)}${v.label}</span>
      ${ztp.length?`<span class="verdict-note">Auto-failed by ZTP — ${ztp.map(x=>x.p.n).join(", ")}</span>`:`<span class="verdict-note">Weighted across ${state.categories.length} categories</span>`}
    </div>
    <div class="denominator">${mi("checklist")}Scored on <b>${d.scored}</b> of <b>${d.total}</b> checkpoints · <b>${d.na}</b> n/a</div>`;
}
/* ---------- overall ring hero ---------- */
function renderHero(wrap,state){
  const pct=state.overall/100, C=2*Math.PI*36, ztp=ztpHits(state.categories).length>0;
  const col=ztp?"#dc3545":scoreColor(pct);
  wrap.innerHTML="";
  wrap.append(h("div",{class:"score-hero"},
    h("div",{class:"ring",html:`
      <svg width="84" height="84"><circle cx="42" cy="42" r="36" fill="none" stroke="#eee" stroke-width="8"/>
      <circle cx="42" cy="42" r="36" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round"
        stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pct)}"/></svg>
      <div class="rt"><b id="overall-num">${state.overall}</b><span>/ 100</span></div>`}),
    h("div",{class:"sh-meta"},
      h("div",{style:"font-size:12px;color:#666;font-weight:600;margin-bottom:4px"},"Overall quality"),
      h("div",{class:"sh-note"},ztp
        ? "Parameter scores stand, but a zero-tolerance checkpoint failed — the interaction is a critical fail."
        : "Weighted roll-up of every scored checkpoint."))
  ));
}

/* ---------- three-level scorecard ---------- */
function renderScorecard(wrap,state){
  wrap.innerHTML="";
  state.categories.forEach((c,ci)=>{
    const cat=h("div",{class:"sc-cat"});
    cat.append(h("div",{class:"sc-cat-head"},
      h("span",{class:"sc-cat-name"},c.n),
      h("span",{class:"sc-cat-score",style:`color:${scoreColor((c.score||0)/100)}`},c.score===null?"—":c.score+"%"),
      h("span",{class:"sc-cat-w"},`w ${c.w}%`)));
    // ZTP params pin to top of their category (D8)
    const params=[...c.params].map((p,pi)=>({p,pi})).sort((a,b)=>(b.p.ztp?1:0)-(a.p.ztp?1:0));
    params.forEach(({p,pi})=>{
      const key=`${ci}-${pi}`, open=state.expanded.has(key);
      const prow=h("div",{class:"sc-param"+(open?" open":"")});
      const head=h("div",{class:"sc-param-head",onclick:()=>{ open?state.expanded.delete(key):state.expanded.add(key); renderScorecard(wrap,state); }});
      head.append(
        h("span",{class:"sc-caret material-symbols-rounded"},open?"expand_more":"chevron_right"),
        h("span",{class:"sc-param-name",html:`${p.n}${p.ztp?'<span class="badge-ztp">ZTP</span>':""}${p.crit?'<span class="badge-crit">critical</span>':""}`}),
        h("span",{class:"ratio",title:"passed / scored checkpoints"},`${p.passes}/${p.scored}`),
        h("span",{class:"sc-param-score",style:`color:${scoreColor((p.score||0)/100)}`},p.score===null?"n/a":p.score),
        h("span",{class:"sc-param-w"},`w ${p.w}%`)
      );
      prow.append(head);
      if(open){
        const cps=h("div",{class:"sc-checks"});
        p.cps.forEach(cp=>cps.append(checkpointRow(cp,p,state)));
        prow.append(cps);
      }
      cat.append(prow);
    });
    wrap.append(cat);
  });
}

/* ---------- leaf checkpoint row + inline override ---------- */
function checkpointRow(cp,p,state){
  const m=MARK_META[cp.mark];
  const row=h("div",{class:"cp-row "+cp.mark});
  const top=h("div",{class:"cp-top"});
  top.append(
    h("span",{class:`cp-mark ${m.tone}`,title:m.label},h("span",{class:"material-symbols-rounded"},m.icon)),
    h("div",{class:"cp-main"},
      h("div",{class:"cp-name"},cp.n),
      h("div",{class:"cp-det",html:
        `<span class="det-chip ${cp.ty}">${mi(cp.ty==="rule"?"rule":"neurology")}${cp.det} · ${cp.ty==="rule"?"Rule":"AI"}</span>`+
        (cp.or>=15?`<span class="or-chip" title="Auditor override rate">${mi("flag")}${cp.or}% override</span>`:"")
      }),
      cp.mark==="na"?h("div",{class:"cp-na"},h("span",{class:"material-symbols-rounded"},"info"),cp.na):null
    ),
    h("span",{class:"cp-pts"},cp.mark==="na"?"—":`${cp.gotPts.toFixed(1)}/${cp.maxPts.toFixed(1)}`),
    h("button",{class:"cp-anchor",title:"Show evidence",onclick:()=>jumpEvidence(state,cp.line)},
      h("span",{class:"material-symbols-rounded"},"my_location"))
  );
  row.append(top);
  // segmented override control
  const seg=h("div",{class:"cp-seg"});
  ["pass","fail","na"].forEach(mk=>seg.append(h("button",{class:"seg-mk"+(cp.mark===mk?" sel":"")+" "+mk,
    onclick:()=>previewOverride(cp,p,state,mk,row)},MARK_META[mk].label)));
  row.append(h("div",{class:"cp-controls"},h("span",{class:"cp-ctrl-label"},"Override:"),seg,h("span",{class:"cp-preview",id:`prev-${cpUid(cp)}`})));
  return row;
}
function cpUid(cp){ return (cp.det+cp.n).replace(/[^a-z0-9]/gi,"").slice(0,24); }

function previewOverride(cp,p,state,newMark,row){
  if(newMark===cp.mark){ const pv=row.querySelector(".cp-preview"); pv.innerHTML=""; row.querySelectorAll(".seg-mk").forEach(b=>b.classList.toggle("sel",b.textContent===MARK_META[cp.mark].label)); return; }
  row.querySelectorAll(".seg-mk").forEach(b=>b.classList.remove("armed"));
  [...row.querySelectorAll(".seg-mk")].find(b=>b.classList.contains(newMark)).classList.add("armed");
  // compute deltas on a trial clone
  const beforeParam=p.score, beforeTotal=state.overall, ztpBefore=ztpHits(state.categories).length>0;
  const oldMark=cp.mark; cp.mark=newMark; state.overall=computeModel(state.categories);
  const afterParam=p.score, afterTotal=state.overall;
  const ztpNow=ztpHits(state.categories).length>0;
  cp.mark=oldMark; state.overall=computeModel(state.categories); // revert
  const pv=row.querySelector(".cp-preview");
  pv.innerHTML=`<span class="pv-delta">${p.n}: <b>${beforeParam===null?"n/a":beforeParam}</b> → <b>${afterParam===null?"n/a":afterParam}</b> · total <b>${beforeTotal}</b> → <b>${afterTotal}</b>${ztpNow!==ztpBefore?' · <span class="pv-ztp">ZTP change</span>':""}</span>`;
  const confirm=h("button",{class:"cta sm",onclick:()=>applyOverride(cp,p,state,newMark)},mi("check"),"Confirm");
  const cancel=h("button",{class:"cta ghost sm",onclick:()=>{ state._render(); }},"Cancel");
  pv.append(confirm,cancel);
}
function applyOverride(cp,p,state,newMark){
  const oldMark=cp.mark, beforeParam=p.score, beforeTotal=state.overall, ztpBefore=ztpHits(state.categories).length>0;
  cp.mark=newMark; state.overall=computeModel(state.categories);
  const afterParam=p.score, afterTotal=state.overall, ztpAfter=ztpHits(state.categories).length>0;
  const material = ztpBefore!==ztpAfter;
  state.trail.push({at:nowClock(),who:CURRENT_USER.name,
    act:`Flipped "${cp.n}" ${MARK_META[oldMark].label} → ${MARK_META[newMark].label}`,
    detail:`${p.n} ${beforeParam===null?"n/a":beforeParam} → ${afterParam===null?"n/a":afterParam} · total ${beforeTotal} → ${afterTotal}${material?" · ZTP verdict changed":""}`,
    tone:material?"red":"purple", material});
  if(!state.status_overridden){ state.status="overridden"; state.status_overridden=true; }
  state._render(); drawTrail(state);
  toast(`Override saved · total now ${afterTotal}`+(material?" · verdict changed":""),"edit");
}

function agree(state){
  if(state.agreed){toast("Already agreed","check_circle");return;}
  state.agreed=true;
  const btn=$("#agree-btn"); btn.innerHTML=`${mi("task_alt")}Agreed`; btn.style.background="var(--green-fg)";
  state.trail.push({at:nowClock(),who:CURRENT_USER.name,act:"Agreed with evaluation",detail:"No checkpoint marks changed",tone:"green"});
  drawTrail(state);
  toast("Marked as agreed — audit closed","task_alt");
}

/* ---- player behaviour ---- */
function paintPlayer(){
  if(!player)return;
  const frac=player.t/player.dur;
  player.playhead.style.left=(frac*100)+"%";
  if(player.progress)player.progress.style.width=(frac*100)+"%";
  player.curTime.textContent=fmtSec(player.t);
  // active transcript line
  let act=0;
  player.ev.transcript.forEach((l,i)=>{ if(player.t>=l.t)act=i; });
  player.lines.forEach((l,i)=>l.classList.toggle("active",i===act && player.t>0));
}
function togglePlay(){
  if(!player)return;
  player.playing=!player.playing;
  player.playBtn.firstChild.textContent=player.playing?"pause":"play_arrow";
  if(player.playing){ let last=performance.now(); const step=now=>{
    if(!player.playing)return;
    player.t+=((now-last)/1000)*player.speed; last=now;
    if(player.t>=player.dur){ player.t=player.dur; player.playing=false; player.playBtn.firstChild.textContent="play_arrow"; }
    paintPlayer();
    if(player.playing)player.raf=requestAnimationFrame(step);
  }; player.raf=requestAnimationFrame(step); }
}
function seek(t){
  if(!player)return;
  player.t=Math.max(0,Math.min(t,player.dur));
  paintPlayer();
  // scroll transcript to nearest line
  let idx=0; player.ev.transcript.forEach((l,i)=>{ if(player.t>=l.t)idx=i; });
  const line=player.lines[idx];
  if(line)line.scrollIntoView({behavior:"smooth",block:"center"});
}
function flashEvidence(lineIdx){
  const el=document.querySelector(`#transcript [data-line="${lineIdx}"]`);
  if(!el)return;
  el.scrollIntoView({behavior:"smooth",block:"center"});
  document.querySelectorAll(".evidence").forEach(l=>l.classList.remove("evidence"));
  void el.offsetWidth; el.classList.add("evidence");
  setTimeout(()=>el.classList.remove("evidence"),1600);
}
// channel-safe evidence jump (voice seeks audio; text just highlights the message)
function jumpEvidence(state,line){ if(state.channel==="voice"&&state.transcript)seek(state.transcript[line].t); flashEvidence(line); }
function setSpeed(s,btn){ if(player)player.speed=s; document.querySelectorAll(".speed button").forEach(b=>b.classList.remove("active")); btn.classList.add("active"); }

/* ---- text-channel message thread renderer (SMS / WhatsApp / email) ---- */
function buildTextThread(ev,state,leftCard){
  const isEmail=ev.channel==="email";
  const enToggle=h("div",{class:"switch"});
  const hasEn=ev.messages.some(m=>m.en);
  const laneToggle=h("div",{class:"lane-toggle",style:"margin:0"},
    h("span",{class:"lane-label"},"Show:"),
    ...["both","scored","moments"].map(m=>h("button",{class:"lane-b"+(m==="both"?" active":""),"data-lane":m,
      onclick:()=>{ thread.dataset.lane=m; [...laneToggle.querySelectorAll(".lane-b")].forEach(b=>b.classList.toggle("active",b.dataset.lane===m)); }},
      m[0].toUpperCase()+m.slice(1))));
  leftCard.append(h("div",{class:"thread-head"},
    h("div",{class:"thread-h-left"},h("span",{html:chanBadge(ev.channel)}),
      h("span",{class:"thread-meta"},`${ev.messages.length} messages · ${ev.customer}`)),
    h("div",{style:"display:flex;align-items:center;gap:12px"},laneToggle,
      hasEn?h("label",{class:"toggle"},enToggle,"English"):null)));
  if(isEmail&&ev.subject)leftCard.append(h("div",{class:"email-subject"},
    h("span",{class:"es-label"},"Subject"),h("span",{},ev.subject)));

  const lineCp={},lineMoment={};
  state.categories.forEach(c=>c.params.forEach(p=>p.cps.forEach(cp=>{ (lineCp[cp.line]=lineCp[cp.line]||[]).push({cp,p}); })));
  (ev.moments||[]).forEach(m=>{ (lineMoment[m.line]=lineMoment[m.line]||[]).push(m); });

  const thread=h("div",{class:"thread"+(isEmail?" email":""),id:"transcript","data-lane":"both"});
  ev.messages.forEach((m,i)=>{
    const cps=(lineCp[i]||[]).filter(x=>x.cp.mark!=="na");
    const hasFail=cps.some(x=>x.cp.mark==="fail");
    const wrap=h("div",{class:`msg ${m.dir}`+(hasFail?" flagged":""),"data-line":i,onclick:()=>flashEvidence(i)});
    const cpTags=cps.map(x=>`<span class="tag-cp ${x.cp.mark}">${mi(MARK_META[x.cp.mark].icon)}${x.p.n}</span>`).join("");
    const mTags=(lineMoment[i]||[]).map(mm=>`<span class="tag-moment">${mi("visibility")}${mm.n}</span>`).join("");
    wrap.innerHTML=`
      <div class="msg-meta"><b>${m.who}</b><span>${m.t}</span></div>
      <div class="bubble">
        ${isEmail&&m.subject?`<div class="mail-sub">${m.subject}</div>`:""}
        <div class="msg-text">${m.text}</div>
        ${m.en?`<div class="msg-en">${m.en}</div>`:""}
        ${m.attach?`<div class="msg-attach">${m.attach.map(a=>`<span class="attach-chip">${mi("attach_file")}${a}</span>`).join("")}</div>`:""}
      </div>
      ${(cpTags||mTags)?`<div class="msg-tags">${cpTags}${mTags}</div>`:""}`;
    thread.append(wrap);
  });
  leftCard.append(thread);
  enToggle.onclick=()=>{ enToggle.classList.toggle("on"); thread.querySelectorAll(".msg").forEach(el=>el.classList.toggle("show-en",enToggle.classList.contains("on"))); };
}

function openAssign(){
  const sel=h("select",{},...["Aarav Nair (Auditor)","Meera Iyer (Auditor)","Karan Shah (Senior Auditor)"].map(n=>h("option",{},n)));
  const modal=h("div",{class:"modal"},
    h("div",{class:"modal-head"},h("h3",{},"Assign for audit"),h("button",{class:"modal-x",onclick:closeModal},mi("close"))),
    h("div",{class:"modal-body"},h("div",{class:"field"},h("label",{},"Assign to"),sel),
      h("div",{class:"field"},h("label",{},"Priority"),h("div",{class:"seg"},
        h("button",{class:"seg-b",onclick:e=>segPick(e)},"Normal"),
        h("button",{class:"seg-b sel",onclick:e=>segPick(e)},"High"),
        h("button",{class:"seg-b",onclick:e=>segPick(e)},"Urgent")))),
    h("div",{class:"modal-foot"},h("button",{class:"cta ghost sm",onclick:closeModal},"Cancel"),
      h("button",{class:"cta sm",onclick:()=>{closeModal();toast("Assigned to "+sel.value.split(" (")[0]+" (prototype)","person_add");}},mi("check"),"Assign")));
  openModal(modal);
}
function segPick(e){ e.currentTarget.parentElement.querySelectorAll("button").forEach(b=>b.classList.remove("sel")); e.currentTarget.classList.add("sel"); }
function nowClock(){ const d=new Date(); return `${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; }
function drawTrail(state){
  const el=$("#trail"); if(!el)return; el.innerHTML="";
  const toneColor={info:"#7c6cd6",neutral:"#999",purple:"#57329a",green:"#28a745",amber:"#c2750a",red:"#dc3545"};
  const toneIcon={info:"bolt",neutral:"schedule",purple:"edit",green:"task_alt",amber:"gavel",red:"gpp_bad"};
  state.trail.forEach(t=>{
    el.append(h("div",{class:"trail-item"},
      h("div",{class:"trail-dot",style:`background:${toneColor[t.tone]||"#999"}`},h("span",{class:"material-symbols-rounded"},toneIcon[t.tone]||"circle")),
      h("div",{class:"trail-body"},
        h("div",{class:"tb-top",html:`${t.act}${t.material?'<span class="tb-material">material</span>':""}`}),
        h("div",{class:"tb-detail"},t.detail),
        h("div",{class:"tb-meta"},`${t.who} · ${t.at}`))));
  });
}

/* ============================================================
   INSIGHTS
   ============================================================ */
let insLens="operational";
// The Insights hub is now persona-differentiated: four audience-shaped lenses over one corpus.
const INS_LENSES={
  operational:{label:"Operational",icon:"groups",audience:"Analyst & Team Lead",render:renderOperationalLens},
  leadership :{label:"Leadership", icon:"trending_up",audience:"CX / Contact-Centre Leadership",render:renderLeadershipLens},
  compliance :{label:"Compliance & Risk",icon:"gavel",audience:"Compliance Officer · BFSI",render:renderComplianceLens},
  botqa      :{label:"Bot QA",icon:"smart_toy",audience:"Bot Owner · Closed-loop Tuning",render:renderBotQALens},
};
function renderInsights(){
  view.innerHTML="";
  const meta=INS_LENSES[insLens]||INS_LENSES.operational;
  view.append(h("div",{class:"page-head"},
    h("div",{},h("div",{class:"page-title"},"Insights"),
      h("div",{class:"page-sub"},"Persona lenses over the same corpus — every chart drills into a filtered list")),
    h("button",{class:"cta ghost"},mi("calendar_month"),"Last 7 days")));

  const tabs=h("div",{class:"lens-tabs"});
  Object.entries(INS_LENSES).forEach(([id,l])=>tabs.append(h("button",{class:"lens"+(id===insLens?" active":""),
    onclick:()=>{insLens=id;renderInsights();}},mi(l.icon),l.label)));
  view.append(tabs);
  view.append(h("div",{class:"persona-hint",html:`${mi("visibility")}Viewing as <b>${meta.label}</b> · ${meta.audience}`}));
  const c=h("div",{id:"ins-content"}); view.append(c);
  meta.render(c);
}
function insMetrics(rows){
  const inv=h("div",{class:"metrics",style:`grid-template-columns:repeat(${rows.length},1fr)`});
  rows.forEach(m=>inv.append(h("div",{class:"metric"+(m.tone==="red"?" metric-gate":m.tone==="amber"?" metric-warn":""),
    style:(m.drill||m.route)?"cursor:pointer":"",onclick:m.drill?()=>drillTo(m.drill):m.route?()=>go(m.route):null},
    h("div",{class:"label",html:`${mi(m.icon)}${m.label}`}),
    h("div",{class:"val"},String(m.value)),
    h("div",{class:"foot"},h("span",{},m.sub)))));
  return inv;
}
const insDelta = v => `<span style="font-size:11px;font-weight:700;color:${v>=0?'#28a745':'#dc3545'}">${v>=0?'▲':'▼'} ${Math.abs(v).toFixed(1)}</span>`;
/* small card-head helpers (persona lenses) */
function chead(title, linkLabel, onClick){
  return h("div",{class:"card-head"},h("h3",{html:title}),
    linkLabel?h("a",{class:"link",onclick:onClick||(()=>{})},linkLabel,mi("chevron_right")):null);
}
function cheadChip(title, chipHtml){
  return h("div",{class:"card-head"},h("h3",{html:title}),h("span",{html:chipHtml}));
}
function barRow(name,pct,val,color,nameW){
  return h("div",{class:"channel-row"},
    h("div",{class:"cr-name",style:`flex:0 0 ${nameW||150}px;font-size:12.5px`,html:name}),
    h("div",{class:"cr-track"},h("div",{class:"cr-fill",style:`width:${Math.max(2,Math.min(100,pct))}%;background:${color||"#7c6cd6"}`})),
    h("div",{class:"cr-score",style:"flex:0 0 52px"},val));
}

/* ============================================================
   INSIGHTS → OPERATIONAL LENS  (analysts & team leads)
   ============================================================ */
function renderOperationalLens(host){
  const d=INSIGHTS.operational;
  host.append(insMetrics(d.strip));
  const grid=h("div",{class:"ins-grid"});

  // failure Pareto (full) — most-failed checkpoints, rule vs AI tagged
  const par=h("div",{class:"card full"});
  par.append(chead("Most-failed checkpoints — team Pareto","Drill to interactions",()=>drillTo({})));
  const maxF=Math.max(...d.pareto.map(p=>p.fails));
  d.pareto.forEach(p=>par.append(h("div",{class:"channel-row",style:"cursor:pointer",onclick:()=>drillTo(p.filter)},
    h("div",{class:"cr-name",style:"flex:0 0 280px;font-size:12.5px",html:`${p.n} ${typeChip(p.ty)}`}),
    h("div",{class:"cr-track"},h("div",{class:"cr-fill",style:`width:${p.fails/maxF*100}%;background:linear-gradient(90deg,#e6b538,#dc3545)`})),
    h("div",{class:"cr-score",style:"flex:0 0 46px"},p.fails),
    h("div",{class:"cr-vol"},p.rate+"% fail"))));
  grid.append(par);

  // agent leaderboard (full) → dedicated scorecard page
  const lb=h("div",{class:"card full table-card"});
  lb.append(chead("Agent leaderboard","Click an agent for their scorecard"));
  const tbl=h("table",{class:"tbl"});
  tbl.innerHTML=`<thead><tr><th>#</th><th>Agent</th><th>Team</th><th>Quality</th><th>Fatal flags</th><th>Coverage</th><th>6-week trend</th><th></th></tr></thead>`;
  const tb=h("tbody");
  INSIGHTS.agents.leaderboard.forEach((a,i)=>{
    const tr=h("tr",{onclick:()=>openAgentScorecard(a.name)});
    tr.innerHTML=`<td class="sr">${i+1}</td>
      <td class="who-cell"><b>${a.name}</b></td>
      <td style="font-size:12.5px;color:#333">${a.team}</td>
      <td><div class="score-cell"><span class="grade-dot" style="background:${gradeColor(a.grade)}"></span><span class="score-num">${a.score}</span><span style="font-size:11px;color:#999">${a.grade}</span></div></td>
      <td>${a.ztp?`<span class="chip red" style="padding:2px 8px">${a.ztp}</span>`:`<span style="color:#ccc">0</span>`}</td>
      <td class="mono" style="color:#333">${a.evals.toLocaleString()}</td>
      <td style="width:130px">${areaChart(a.trend,120,34,"#7c6cd6")}</td>
      <td style="text-align:right;color:#bbb">${mi("chevron_right")}</td>`;
    tb.append(tr);
  });
  tbl.append(tb); lb.append(tbl);
  grid.append(lb);
  host.append(grid);

  // detector health folded in (operational sub-section)
  host.append(h("div",{class:"fold-label",html:`${mi("sensors")}Detector health <span>engine-tuning signal, folded into Operational</span>`}));
  renderDetectorHealth(host);
}

/* ============================================================
   INSIGHTS → LEADERSHIP LENS  (CX / CC leadership)
   ============================================================ */
function renderLeadershipLens(host){
  const d=INSIGHTS.leadership;
  host.append(insMetrics(d.strip));
  const grid=h("div",{class:"ins-grid"});

  // quality (leading) vs CSAT (lagging) correlation (full)
  const qc=h("div",{class:"card full"});
  qc.append(cheadChip("Quality <span style='color:#999;font-weight:500'>(leading)</span> vs. CSAT <span style='color:#999;font-weight:500'>(lagging)</span>",
    `<span class="chip purple" style="padding:2px 8px">r = ${d.qualityVsCsat.corr}</span>`));
  qc.append(h("div",{style:"padding:14px 20px 4px",html:dualLine(d.qualityVsCsat.quality,d.qualityVsCsat.csat,860,160,"#7c6cd6","#28a745")}));
  const wl=h("div",{style:"display:flex;justify-content:space-between;padding:0 24px 6px;font-size:11px;color:#999"});
  d.qualityVsCsat.weeks.forEach(w=>wl.append(h("span",{},w)));
  qc.append(wl);
  qc.append(h("div",{style:"display:flex;gap:16px;padding:2px 20px 8px;font-size:11px;color:#666"},
    h("span",{html:`<span style="display:inline-block;width:14px;height:3px;border-radius:2px;background:#7c6cd6;vertical-align:2px;margin-right:5px"></span>Quality score`}),
    h("span",{html:`<span style="display:inline-block;width:14px;height:3px;border-radius:2px;background:#28a745;vertical-align:2px;margin-right:5px"></span>CSAT`})));
  qc.append(h("div",{class:"hint",style:"margin:0 20px 16px",html:`${mi("info")}Quality is the leading, agent-controllable indicator; CSAT is a lagging validator — correlated here, never averaged into the scorecard.`}));
  grid.append(qc);

  // sentiment trend (half)
  const st=h("div",{class:"card"});
  st.append(chead("Customer sentiment — 8-week trend"));
  st.append(h("div",{style:"padding:14px 20px 12px",html:areaChart(d.sentiment.trend,420,130,"#28a745","rgba(40,167,69,.12)")}));
  st.append(h("div",{class:"det-section-label",style:"padding:0 20px"},"Net-positive sentiment by topic"));
  const stTone={green:"#28a745",amber:"#c2750a",red:"#dc3545"};
  d.sentiment.byTopic.forEach(t=>st.append(barRow(t.name,t.pct,t.pct+"%",stTone[t.tone],140)));
  st.append(h("div",{style:"height:10px"}));
  grid.append(st);

  // bot vs human sentiment (half)
  const bh=h("div",{class:"card"});
  bh.append(chead("Sentiment — bot vs. human"));
  bh.append(h("div",{class:"vs"},
    h("div",{class:"vs-item"},h("div",{class:"vs-bar",style:`height:${d.sentiment.botVsHuman.human/100*150}px;background:linear-gradient(180deg,#7c6cd6,#534b82)`},d.sentiment.botVsHuman.human),
      h("div",{style:"font-size:12px;font-weight:600;color:#333;display:flex;align-items:center;gap:5px"},mi("person"),"Human")),
    h("div",{class:"vs-item"},h("div",{class:"vs-bar",style:`height:${d.sentiment.botVsHuman.bot/100*150}px;background:linear-gradient(180deg,#60a5fa,#2557d6)`},d.sentiment.botVsHuman.bot),
      h("div",{style:"font-size:12px;font-weight:600;color:#333;display:flex;align-items:center;gap:5px"},mi("smart_toy"),"Bot"))));
  bh.append(h("div",{class:"hint",style:"margin:0 20px 16px",html:`${mi("info")}Bot-resolved and human-resolved sentiment are tracked separately — mixing them masks the true bot signal.`}));
  grid.append(bh);

  // team / campaign comparison (full table)
  const cmp=h("div",{class:"card full table-card"});
  cmp.append(chead("Team / campaign comparison","Drill to interactions",()=>drillTo({})));
  const t=h("table",{class:"tbl"});
  t.innerHTML=`<thead><tr><th>Campaign</th><th>Quality</th><th>Fatal-failure rate</th><th>Sentiment</th><th>Volume</th></tr></thead>`;
  const tbb=h("tbody");
  d.comparison.forEach(c=>{
    const tr=h("tr",{onclick:()=>drillTo({})});
    tr.innerHTML=`<td><b style="color:#333">${c.name}</b></td>
      <td><span class="score-num">${c.quality.toFixed(1)}</span></td>
      <td>${c.fatal>=1?`<span class="chip red" style="padding:2px 8px">${c.fatal}%</span>`:`<span style="color:#333">${c.fatal}%</span>`}</td>
      <td style="color:#333">${c.sentiment}%</td>
      <td class="mono" style="color:#333">${c.vol}</td>`;
    tbb.append(tr);
  });
  t.append(tbb); cmp.append(t);
  grid.append(cmp);

  // ROI of QA (half)
  const roi=h("div",{class:"card"});
  roi.append(chead("ROI of QA"));
  const r=d.roi;
  const roiGrid=h("div",{style:"display:grid;grid-template-columns:1fr 1fr;gap:1px;background:#eee;margin:14px 0"});
  [["Coverage multiple",r.multiple,"3% → 100% sampling"],["Cost displaced / yr",r.savedYr,`${r.manualCostYr} → ${r.autoCostYr}`],
   ["CSAT lift",r.csatLift,"tied to retention"],["Manual → Auto",`${r.manualCoverage} → ${r.autoCoverage}`,"of interactions"]].forEach(([lab,val,sub])=>
    roiGrid.append(h("div",{style:"background:#fff;padding:14px 16px"},
      h("div",{style:"font-size:11px;color:#666"},lab),
      h("div",{style:"font-size:22px;font-weight:700;color:#1b1b3c;margin:2px 0"},val),
      h("div",{style:"font-size:11px;color:#999"},sub))));
  roi.append(roiGrid);
  roi.append(h("div",{class:"hint",style:"margin:0 20px 16px",html:`${mi("savings")}${r.retentionNote}`}));
  grid.append(roi);

  // GenAI executive summary (half)
  const ex=h("div",{class:"card"});
  ex.append(cheadChip(`${mi("auto_awesome")}Executive summary`,`<span class="chip purple" style="padding:2px 8px">GenAI</span>`));
  ex.append(h("div",{style:"padding:14px 20px 8px;font-size:13px;line-height:1.6;color:#333"},d.execSummary));
  ex.append(h("div",{style:"padding:0 20px 16px"},
    h("button",{class:"cta ghost sm",onclick:()=>toast("Regenerating summary — prototype","auto_awesome")},mi("refresh"),"Regenerate")));
  grid.append(ex);

  host.append(grid);
}

/* ============================================================
   INSIGHTS → COMPLIANCE & RISK LENS  (BFSI India)
   ============================================================ */
function renderComplianceLens(host){
  const d=INSIGHTS.compliance;
  // in-page jump nav
  const nav=h("div",{class:"jump-nav"});
  const secs=[]; // {id,label,el}
  const jump=(id,label)=>{ const b=h("button",{class:"jump-pill",onclick:()=>{const s=secs.find(x=>x.id===id); if(s)s.el.scrollIntoView({behavior:"smooth",block:"start"});}},label); nav.append(b); };
  [["fatal","Fatal gate"],["rbi","RBI recovery"],["disclosure","Disclosures"],["misselling","Mis-selling"],["dpdp","DPDP consent"],["kycpci","KYC · PCI"],["attest","Attestation"]].forEach(([id,l])=>jump(id,l));
  host.append(nav);

  const mkSection=(id)=>{ const el=h("div",{class:"comp-section"}); secs.push({id,el}); return el; };

  // strip
  host.append(insMetrics([
    { label:"Fatal-failure rate", value:d.fatalRate+"%", sub:`${d.fatalCount} interactions voided`, icon:"gpp_bad", tone:"red", drill:{ztp:true} },
    { label:"Compliance coverage", value:d.coverage+"%", sub:`${d.screened.toLocaleString()} screened`, icon:"verified", drill:{status:"evaluated"} },
    { label:"RBI window breaches", value:d.rbi.checks[0].violations, sub:"8am–7pm rule", icon:"schedule", tone:"amber" },
    { label:"PCI redaction", value:d.pci.redactionCoverage+"%", sub:`${d.pci.maskingFailures} masking failures`, icon:"credit_card_off" },
  ]));

  /* Fatal gate */
  let s=mkSection("fatal");
  const grid1=h("div",{class:"ins-grid"});
  const fc=h("div",{class:"card"});
  fc.append(chead("Fatal / critical errors — by category","Drill",()=>drillTo({ztp:true})));
  const maxC=Math.max(...d.fatalByCategory.map(x=>x.count));
  d.fatalByCategory.forEach(x=>fc.append(h("div",{class:"channel-row",style:"cursor:pointer",onclick:()=>x.example?openDetailById(x.example):drillTo(x.filter)},
    h("div",{class:"cr-name",style:"flex:0 0 210px;font-size:12.5px"},x.label),
    h("div",{class:"cr-track"},h("div",{class:"cr-fill",style:`width:${x.count/maxC*100}%;background:linear-gradient(90deg,#e0736f,#8b1a1a)`})),
    h("div",{class:"cr-score",style:"flex:0 0 36px"},x.count))));
  fc.append(h("div",{class:"hint",style:"margin:6px 20px 16px",html:`${mi("info")}Fatal errors are reported as a separate gate — they void the interaction, never averaged into the quality score.`}));
  grid1.append(fc);
  const fcamp=h("div",{class:"card"});
  fcamp.append(chead("Fatal-failure rate — by campaign"));
  d.fatalByCampaign.forEach(x=>fcamp.append(barRow(x.name,x.rate/2*100,x.rate+"% · "+x.count, x.rate>=1?"#dc3545":"#c2750a",160)));
  fcamp.append(h("div",{style:"height:12px"}));
  grid1.append(fcamp);
  s.append(h("div",{class:"comp-title",html:`${mi("gpp_bad")}Fatal / critical-error gate`}),grid1);
  host.append(s);

  /* RBI */
  s=mkSection("rbi");
  const rbi=h("div",{class:"card full table-card"});
  rbi.append(cheadChip(`${mi("account_balance")}RBI recovery &amp; fair-practices monitoring`,`<span class="reg-caption">${d.rbi.ref}</span>`));
  const rt=h("table",{class:"tbl"});
  rt.innerHTML=`<thead><tr><th>Auto-fail check</th><th>Calls checked</th><th>Violations</th><th>Rate</th><th></th></tr></thead>`;
  const rtb=h("tbody");
  d.rbi.checks.forEach(c=>{
    const rate=(c.violations/c.checked*100).toFixed(2);
    const tr=h("tr",{onclick:()=>c.example?openDetailById(c.example):drillTo({ztp:true})});
    tr.innerHTML=`<td><b style="color:#333">${c.n}</b></td>
      <td class="mono" style="color:#333">${c.checked.toLocaleString()}</td>
      <td>${c.violations?`<span class="chip red" style="padding:2px 8px">${c.violations}</span>`:`<span style="color:#28a745">0</span>`}</td>
      <td class="mono" style="color:#666">${rate}%</td>
      <td style="text-align:right;color:#bbb">${mi("chevron_right")}</td>`;
    rtb.append(tr);
  });
  rt.append(rtb); rbi.append(rt);
  rbi.append(h("div",{class:"hint",style:"margin:0 20px 16px",html:`${mi("info")}Identity &amp; purpose disclosure is India's functional "mini-Miranda" — every recovery call must be caught, not a 3% sample.`}));
  s.append(h("div",{class:"comp-title",html:`${mi("account_balance")}RBI recovery / fair-practices code`}),rbi);
  host.append(s);

  /* Disclosure */
  s=mkSection("disclosure");
  const disc=h("div",{class:"card full"});
  disc.append(chead("Mandatory disclosure adherence — presence &amp; timing"));
  d.disclosure.forEach(x=>{
    const row=h("div",{class:"disc-row"},
      h("div",{class:"disc-name"},x.n, x.ref?h("span",{class:"reg-caption",style:"margin-left:8px"},x.ref):null),
      h("div",{class:"disc-bar"},
        h("div",{style:`width:${x.present}%;background:#28a745`,title:`Present ${x.present}%`}),
        h("div",{style:`width:${x.late}%;background:#e6b538`,title:`Late ${x.late}%`}),
        h("div",{style:`width:${x.omitted}%;background:#dc3545`,title:`Omitted ${x.omitted}%`})),
      h("div",{class:"disc-val"},`${x.present}% present`));
    disc.append(row);
  });
  disc.append(h("div",{style:"display:flex;gap:16px;padding:8px 20px 16px;font-size:11px;color:#666"},
    h("span",{html:`<span class="lg" style="background:#28a745"></span>Present`}),
    h("span",{html:`<span class="lg" style="background:#e6b538"></span>Late`}),
    h("span",{html:`<span class="lg" style="background:#dc3545"></span>Omitted`})));
  s.append(h("div",{class:"comp-title",html:`${mi("fact_check")}Mandatory disclosures`}),disc);
  host.append(s);

  /* Mis-selling */
  s=mkSection("misselling");
  const ms=h("div",{class:"card full"});
  ms.append(chead("Mis-selling surveillance","Route to compliance",()=>toast("Flagged interactions routed to compliance — prototype","forward_to_inbox")));
  const maxM=Math.max(...d.misselling.map(x=>x.count));
  d.misselling.forEach(x=>ms.append(h("div",{class:"channel-row",style:"cursor:pointer",onclick:()=>x.example?openDetailById(x.example):drillTo(x.filter)},
    h("div",{class:"cr-name",style:"flex:0 0 260px;font-size:12.5px"},x.pattern),
    h("div",{class:"cr-track"},h("div",{class:"cr-fill",style:`width:${x.count/maxM*100}%;background:linear-gradient(90deg,#e6b538,#dc3545)`})),
    h("div",{class:"cr-score",style:"flex:0 0 36px"},x.count))));
  ms.append(h("div",{style:"height:10px"}));
  s.append(h("div",{class:"comp-title",html:`${mi("report")}Mis-selling patterns (RBI / IRDAI)`}),ms);
  host.append(s);

  /* DPDP */
  s=mkSection("dpdp");
  const dpdp=h("div",{class:"card full"});
  dpdp.append(cheadChip(`${mi("shield")}Consent capture &amp; DPDP data-handling`,`<span class="reg-caption">${d.dpdp.ref}</span>`));
  const meters=h("div",{style:"display:grid;grid-template-columns:repeat(4,1fr);gap:16px;padding:16px 20px"});
  [["Notice delivered",d.dpdp.noticeDelivered],["Consent captured",d.dpdp.consentCaptured],["Record completeness",d.dpdp.recordCompleteness],["Secondary-use consent",d.dpdp.secondaryConsent]].forEach(([lab,v])=>{
    meters.append(h("div",{},
      h("div",{class:"ring",style:`--v:${v}`,html:`<span>${v}%</span>`}),
      h("div",{style:"text-align:center;font-size:12px;color:#333;margin-top:8px"},lab)));
  });
  dpdp.append(meters);
  dpdp.append(h("div",{class:"hint",style:"margin:0 20px 16px",html:`${mi("event")}Full DPDP compliance is required by 13 May 2027 — this report moves from nice-to-have to mandatory within the roadmap window.`}));
  s.append(h("div",{class:"comp-title",html:`${mi("shield")}DPDP consent`}),dpdp);
  host.append(s);

  /* KYC + PCI */
  s=mkSection("kycpci");
  const grid2=h("div",{class:"ins-grid"});
  const kyc=h("div",{class:"card"});
  kyc.append(chead("KYC / borrower-verification gate"));
  kyc.append(h("div",{style:"padding:16px 20px"},
    h("div",{style:"font-size:34px;font-weight:800;color:#1b1b3c"},d.kyc.verifiedBeforeDisclosure+"%"),
    h("div",{style:"font-size:12px;color:#666;margin-top:2px"},"verified before any account disclosure"),
    h("div",{style:"margin-top:12px"},h("span",{class:"chip red",style:"padding:2px 8px"},`${d.kyc.breaches} breaches`),h("span",{style:"font-size:12px;color:#999;margin-left:8px"},`${d.kyc.rate}% rate — auto-fail`))));
  grid2.append(kyc);
  const pci=h("div",{class:"card"});
  pci.append(cheadChip("PCI-DSS sensitive-data handling",`<span class="reg-caption">${d.pci.ref}</span>`));
  pci.append(h("div",{style:"padding:16px 20px"},
    h("div",{style:"display:flex;gap:24px"},
      h("div",{},h("div",{style:"font-size:26px;font-weight:800;color:#1b1b3c"},d.pci.cardDetections),h("div",{style:"font-size:11px;color:#666"},"card-data detections")),
      h("div",{},h("div",{style:"font-size:26px;font-weight:800;color:#28a745"},d.pci.redactionCoverage+"%"),h("div",{style:"font-size:11px;color:#666"},"redaction coverage")),
      h("div",{},h("div",{style:"font-size:26px;font-weight:800;color:#dc3545"},d.pci.maskingFailures),h("div",{style:"font-size:11px;color:#666"},"masking failures")))));
  grid2.append(pci);
  s.append(h("div",{class:"comp-title",html:`${mi("lock")}KYC &amp; PCI-DSS`}),grid2);
  host.append(s);

  /* Attestation */
  s=mkSection("attest");
  const at=h("div",{class:"card full"});
  at.append(cheadChip(`${mi("verified")}100% compliance-coverage attestation`,`<span class="reg-caption">${d.attestation.period}</span>`));
  at.append(h("div",{style:"padding:14px 20px 4px;font-size:13px;color:#333"},
    `Every one of ${d.attestation.screened.toLocaleString()} interactions this period was screened for the full compliance parameter set.`));
  d.attestation.params.forEach(p=>at.append(barRow(p.n,p.coverage,p.coverage+"%","#28a745",240)));
  at.append(h("div",{style:"padding:12px 20px 16px"},
    h("button",{class:"cta",onclick:()=>toast("Exporting audit trail (recording + transcript + score + metadata) — prototype","download")},mi("download"),"Export audit trail for inspection")));
  s.append(h("div",{class:"comp-title",html:`${mi("verified")}Coverage attestation &amp; audit export`}),at);
  host.append(s);
}

/* ============================================================
   INSIGHTS → BOT QA LENS  (+ closed-loop tuning)
   ============================================================ */
function renderBotQALens(host){
  const d=INSIGHTS.botqa;
  host.append(insMetrics(d.strip));
  const grid=h("div",{class:"ins-grid"});

  // containment trend (half)
  const ct=h("div",{class:"card"});
  ct.append(cheadChip("Containment — 7-week trend",`<span class="chip green" style="padding:2px 8px">improving</span>`));
  ct.append(h("div",{style:"padding:14px 20px 8px",html:areaChart(d.containmentTrend,420,130,"#2557d6","rgba(37,87,214,.12)")}));
  ct.append(h("div",{class:"hint",style:"margin:0 20px 16px",html:`${mi("info")}Containment (64%) paired with contained-resolution (32%) and re-contact (12%) — guards against "deflection theater."`}));
  grid.append(ct);

  // escalation (half)
  const es=h("div",{class:"card"});
  es.append(chead("Escalation &amp; handoff"));
  const eg=h("div",{style:"display:grid;grid-template-columns:1fr 1fr;gap:1px;background:#eee;margin:14px 0"});
  [["Planned",d.escalation.planned+"%"],["Forced",d.escalation.forced+"%"],["Transfer success",d.escalation.transferSuccess+"%"],["Escalation quality",d.escalation.quality]].forEach(([lab,v])=>
    eg.append(h("div",{style:"background:#fff;padding:12px 16px"},h("div",{style:"font-size:11px;color:#666"},lab),h("div",{style:"font-size:20px;font-weight:700;color:#1b1b3c"},v))));
  es.append(eg);
  d.escalationReasons.slice(0,3).forEach(r=>es.append(barRow(r.label,r.pct/34*100,r.pct+"%","#60a5fa",180)));
  es.append(h("div",{style:"height:10px"}));
  grid.append(es);

  // fallback by intent (full) — histogram, >20% flagged
  const fb=h("div",{class:"card full"});
  fb.append(chead("Fallback rate — by intent","Drill to bot interactions",()=>drillTo({actor:"bot"})));
  const maxFb=Math.max(...d.fallbackByIntent.map(x=>x.rate));
  d.fallbackByIntent.forEach(x=>fb.append(h("div",{class:"channel-row",style:"cursor:pointer",onclick:()=>drillTo({actor:"bot"})},
    h("div",{class:"cr-name",style:"flex:0 0 150px;font-size:12.5px"},x.intent),
    h("div",{class:"cr-track"},h("div",{class:"cr-fill",style:`width:${x.rate/maxFb*100}%;background:${x.rate>=20?"#dc3545":x.rate>=12?"#e6b538":"#7c6cd6"}`})),
    h("div",{class:"cr-score",style:"flex:0 0 44px"},x.rate+"%"))));
  fb.append(h("div",{class:"hint",style:"margin:6px 20px 16px",html:`${mi("warning")}A 10% overall fallback hides a 25% rate on card-dispute — the real fix target. Report by intent, never as an average.`}));
  grid.append(fb);

  // confidence distribution (half)
  const cf=h("div",{class:"card"});
  cf.append(chead("Confidence-score distribution"));
  d.confidence.forEach(x=>cf.append(barRow(x.bucket,x.pct/41*100,x.pct+"%","#7c6cd6",90)));
  cf.append(h("div",{style:"height:10px"}));
  grid.append(cf);

  // where bots fail (half)
  const wf=h("div",{class:"card table-card"});
  wf.append(chead("Where bots fail","Input to tuning"));
  const wt=h("table",{class:"tbl"});
  wt.innerHTML=`<thead><tr><th>Intent / flow</th><th>Failures</th><th>Impact</th></tr></thead>`;
  const wtb=h("tbody");
  d.whereBotsFail.forEach(x=>{
    const tr=h("tr",{onclick:()=>drillTo({actor:"bot"})});
    tr.innerHTML=`<td><b style="color:#333">${x.intent}</b></td>
      <td class="mono" style="color:#333">${x.count}</td>
      <td>${x.impact==="high"?`<span class="chip red" style="padding:2px 8px">high</span>`:`<span class="chip amber" style="padding:2px 8px">${x.impact}</span>`}</td>`;
    wtb.append(tr);
  });
  wt.append(wtb); wf.append(wt);
  grid.append(wf);
  host.append(grid);

  // closed-loop tuning — the signature surface
  host.append(h("div",{class:"fold-label",html:`${mi("autorenew")}Closed-loop tuning <span>quality gap → recommendation → measured before/after</span>`}));
  const tg=h("div",{class:"ins-grid"});
  d.tuning.forEach(t=>{
    const c=h("div",{class:"card"});
    c.append(h("div",{class:"tune-head"},
      h("div",{class:"tune-gap"},mi("bug_report"),t.gap),
      h("span",{class:"chip "+(t.kind==="auto"?"blue":"purple"),style:"padding:2px 8px;white-space:nowrap"},t.kind==="auto"?"automated":"human-in-loop")));
    c.append(h("div",{class:"tune-rec",html:`${mi("lightbulb")}<b>${t.type}:</b> ${t.rec}`}));
    c.append(h("div",{style:"padding:8px 16px 0",html:beforeAfter(t.before,t.after)}));
    c.append(h("div",{class:"tune-foot"},
      h("span",{class:"reg-caption"},`${t.metric} · change at ${t.changeWeek}`),
      h("span",{class:"chip green",style:"padding:2px 8px"},t.delta)));
    if(t.regression) c.append(h("div",{class:"hint",style:"margin:0 16px 14px;background:#fff7ed;border-color:#fed7aa",html:`${mi("warning")}Regression watch: ${t.regression}`}));
    tg.append(c);
  });
  host.append(tg);

  // human vs bot (full)
  const hv=h("div",{class:"card full"});
  hv.append(chead("Human vs. bot — same scorecard"));
  d.humanVsBot.forEach(m=>{
    const hpct=m.invert?(100-m.human*10):m.human, bpct=m.invert?(100-m.bot*10):m.bot;
    hv.append(h("div",{class:"hvb-row"},
      h("div",{class:"hvb-name"},m.metric),
      h("div",{class:"hvb-bars"},
        h("div",{class:"hvb-track"},h("div",{class:"hvb-fill h",style:`width:${Math.min(100,hpct)}%`},h("span",{},"Human "+m.human+(m.invert?"%":m.metric.includes("rate")?"":"")))),
        h("div",{class:"hvb-track"},h("div",{class:"hvb-fill b",style:`width:${Math.min(100,bpct)}%`},h("span",{},"Bot "+m.bot))))));
  });
  hv.append(h("div",{style:"height:8px"}));
  host.append(hv);
}
/* before/after mini-chart: before (grey) then after (green) with a change divider */
function beforeAfter(before,after){
  const data=[...before,...after], w=380, hgt=110, pad=10;
  const min=Math.min(...data),max=Math.max(...data),rng=(max-min)||1;
  const step=(w-pad*2)/(data.length-1);
  const pts=data.map((v,i)=>[pad+i*step, hgt-pad-((v-min)/rng)*(hgt-pad*2-10)-10]);
  const seg=(from,to)=>pts.slice(from,to).map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" ");
  const divX=pts[before.length-1][0];
  return `<svg viewBox="0 0 ${w} ${hgt}" width="100%" height="${hgt}" preserveAspectRatio="none" style="overflow:visible">
    <line x1="${divX}" y1="4" x2="${divX}" y2="${hgt-4}" stroke="#c7c7c7" stroke-width="1" stroke-dasharray="3 3"/>
    <path d="${seg(0,before.length)}" fill="none" stroke="#b8b8c4" stroke-width="2.5" stroke-linecap="round"/>
    <path d="${seg(before.length-1,data.length)}" fill="none" stroke="#28a745" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="${pts[pts.length-1][0]}" cy="${pts[pts.length-1][1]}" r="4" fill="#28a745"/></svg>`;
}

/* ============================================================
   AGENT SCORECARD  (the foundational artifact — /agents/[id])
   ============================================================ */
/* ============================================================
   AGENT REPORT BUILDER  (filter → generate → KPIs → tabbed table)
   Replaces the static scorecard. Deterministic dummy data seeded
   by agent name, so the report is stable across reloads.
   ============================================================ */
const AR_REF=new Date(2026,7,26); // "today" in the prototype
const AR_INTENTS=["Billing dispute","Payment plan","Plan upgrade","KYC update","Collections follow-up","Refund status"];
const AR_CAMPAIGNS=["Collections · HDFC","Sales · Airtel","Support · ICICI","Onboarding · Multi"];
const AR_TEAM_CAMP={Collections:"Collections · HDFC",Sales:"Sales · Airtel",Support:"Support · ICICI",Onboarding:"Onboarding · Multi"};
const AR_TEAM_DETAIL={Collections:"collections",Sales:"sales",Support:"support",Onboarding:"support"};
const AR_CHANNELS=["voice","voice","voice","whatsapp","sms","email"];
// shared checkpoint catalog — the two ztp:true rows are the fatal gate
const AR_CATALOG=[
  { id:"cp1", n:"No legal / enforcement threat",        cat:"Compliance",   det:"Legal-threat v2",      ty:"instr", ztp:true  },
  { id:"cp2", n:"No intimidation or abusive language",  cat:"Compliance",   det:"Abuse-language v5",    ty:"rule",  ztp:true  },
  { id:"cp3", n:"Identifies self and company",          cat:"Compliance",   det:"Identity-disclosure v3",ty:"rule", ztp:false },
  { id:"cp4", n:"States call purpose",                  cat:"Compliance",   det:"Mini-Miranda v4",      ty:"instr", ztp:false },
  { id:"cp5", n:"Gives recorded-line notice",           cat:"Compliance",   det:"Recording-notice v2",  ty:"rule",  ztp:false },
  { id:"cp6", n:"Offers a resolution / option",         cat:"Effectiveness",det:"Payment-plan-offer v3",ty:"instr", ztp:false },
  { id:"cp7", n:"Confirms amounts and dates",           cat:"Effectiveness",det:"Amount-confirmation v2",ty:"rule", ztp:false },
  { id:"cp8", n:"Secures customer commitment",          cat:"Effectiveness",det:"Commitment-capture v2",ty:"instr", ztp:false },
  { id:"cp9", n:"Acknowledges the objection",           cat:"Effectiveness",det:"Objection-ack v1",     ty:"instr", ztp:false },
  { id:"cp10",n:"Acknowledges customer hardship",       cat:"Experience",   det:"Empathy-ack v2",       ty:"instr", ztp:false },
  { id:"cp11",n:"Maintains respectful tone throughout", cat:"Experience",   det:"Tone-monitor v3",      ty:"instr", ztp:false },
  { id:"cp12",n:"Confirms agreed next step",            cat:"Experience",   det:"Next-step-confirm v2", ty:"rule",  ztp:false },
];

function arHash(s){ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
function arRng(seed){ let x=seed>>>0; return ()=>{ x+=0x6D2B79F5; let t=x; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; }; }
const arPick=(rng,arr)=>arr[Math.floor(rng()*arr.length)];

/* deterministic interaction set for one agent (cached on the agent object) */
function generateAgentInteractions(a){
  if(a.__gen) return a.__gen;
  const rng=arRng(arHash(a.name));
  const initials=a.name.split(" ").map(w=>w[0]).join("").toUpperCase();
  const N=42+Math.floor(rng()*18); // 42–59
  const primary=AR_TEAM_CAMP[a.team]||AR_CAMPAIGNS[0];
  const ztpProb=Math.min(0.16, a.ztp/38);
  const rows=[];
  for(let i=0;i<N;i++){
    const daysAgo=Math.floor(rng()*90);
    const dt=new Date(AR_REF.getFullYear(),AR_REF.getMonth(),AR_REF.getDate()-daysAgo);
    const campaign = rng()<0.7 ? primary : arPick(rng,AR_CAMPAIGNS);
    const channel  = arPick(rng,AR_CHANNELS);
    const durSec   = 90+Math.floor(rng()*450);
    const intent   = arPick(rng,AR_INTENTS);
    const score    = Math.max(38,Math.min(99,Math.round(a.score+(rng()*22-11))));
    const ztp      = rng()<ztpProb;
    // per-checkpoint outcome
    const marks={};
    AR_CATALOG.forEach(c=>{
      if(ztp && c.ztp && rng()<0.7){ marks[c.id]="fail"; return; } // fatal breach
      if(rng()<0.05){ marks[c.id]="na"; return; }
      const passProb=Math.max(.35,Math.min(.98,(score-30)/60 + (c.ty==="rule"?0.06:-0.04)));
      marks[c.id]= rng()<passProb ? "pass" : "fail";
    });
    rows.push({ id:`IX-${initials}${String(1000+i)}`, detail:AR_TEAM_DETAIL[a.team]||"collections",
      dt, date:`${dt.getDate()} ${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][dt.getMonth()]}`,
      campaign, channel, actor:"human", who:a.name, durSec, dur:fmtSec(durSec), intent, score,
      grade:score>=85?"Excellent":score>=60?"Pass":"Fail", ztp, marks });
  }
  rows.sort((x,y)=>y.dt-x.dt);
  a.__gen=rows; return rows;
}

const AR_RANGE_DAYS={ "7d":7,"30d":30,"90d":90,"month":30,"quarter":90 };
function arInRange(dt, range, endRef){
  const day=864e5, end=endRef.getTime(), t=dt.getTime();
  if(range==="month") return dt.getMonth()===endRef.getMonth()&&dt.getFullYear()===endRef.getFullYear();
  const d=AR_RANGE_DAYS[range]||30; return t>end-d*day && t<=end+day;
}
function arFilter(rows, f, endRef){
  return rows.filter(r=>{
    if(!arInRange(r.dt, f.range, endRef)) return false;
    if(f.campaign && r.campaign!==f.campaign) return false;
    if(f.intent && r.intent!==f.intent) return false;
    if(f.minMin!==""&&f.minMin!=null && r.durSec < (+f.minMin)*60) return false;
    if(f.maxMin!==""&&f.maxMin!=null && r.durSec > (+f.maxMin)*60) return false;
    return true;
  });
}
function arCheckpointAgg(list){
  return AR_CATALOG.map(c=>{
    let pass=0,fail=0,na=0;
    list.forEach(r=>{ const m=r.marks[c.id]; if(m==="pass")pass++; else if(m==="fail")fail++; else na++; });
    const scored=pass+fail;
    return { ...c, pass, fail, na, rate: scored?Math.round(pass/scored*100):null, failRate: scored?Math.round(fail/scored*100):0 };
  });
}
/* build the whole report for the current filters */
function generateAgentReport(a, f){
  const all=generateAgentInteractions(a);
  const list=arFilter(all, f, AR_REF);
  // previous equal-length window (for deltas)
  const days=AR_RANGE_DAYS[f.range]||30;
  const prevEnd=new Date(AR_REF.getTime()-days*864e5);
  const prev=arFilter(all, {...f,range:f.range==="month"?"30d":f.range}, prevEnd);
  const avg=arr=>arr.length?arr.reduce((s,r)=>s+r.score,0)/arr.length:0;
  const agg=arCheckpointAgg(list);
  let tp=0,tf=0; agg.forEach(c=>{tp+=c.pass;tf+=c.fail;});
  const passRate=(tp+tf)?Math.round(tp/(tp+tf)*100):0;
  const fatalCount=list.filter(r=>r.ztp).length;
  const avgDur=list.length?Math.round(list.reduce((s,r)=>s+r.durSec,0)/list.length):0;
  const topFail=[...agg].filter(c=>c.fail>0).sort((x,y)=>y.fail-x.fail)[0]||null;
  const qNow=avg(list), qPrev=avg(prev);
  return {
    list, agg,
    passed:[...agg].filter(c=>c.pass>0).sort((x,y)=>y.pass-x.pass),
    failed:[...agg].filter(c=>c.fail>0).sort((x,y)=>y.fail-x.fail),
    fatal:agg.filter(c=>c.ztp),
    kpis:{ count:list.length, quality:qNow?qNow.toFixed(1):"—", qDelta: (qNow&&qPrev)?(qNow-qPrev):null,
      fatalCount, fatalRate: list.length?(fatalCount/list.length*100).toFixed(1):"0",
      passRate, avgDur: avgDur?fmtSec(avgDur):"—", topFail },
  };
}

/* ---------- state + render ---------- */
let AR=null;
function openAgentScorecard(name){
  const agent=INSIGHTS.agents.leaderboard.find(x=>x.name===name);
  if(!agent){ toast("No report for this agent","info"); return; }
  AR={ name, agent, filters:{range:"30d",campaign:"",minMin:"",maxMin:"",intent:""}, generated:false, tab:"all", cpFilter:null, report:null };
  renderAgentReport();
}
function arGenerate(){ AR.report=generateAgentReport(AR.agent, AR.filters); AR.generated=true; AR.cpFilter=null; renderAgentReport(); }

function renderAgentReport(){
  view.innerHTML=""; window.scrollTo(0,0);
  const a=AR.agent, f=AR.filters;
  const initials=AR.name.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();

  view.append(h("div",{class:"crumb"},
    h("a",{class:"link",onclick:()=>{insLens="operational";go("insights");}},mi("arrow_back"),"Insights · Operational"),
    h("span",{style:"color:#ccc"},"/"),h("span",{},"Agent report")));

  // slim identity header
  view.append(h("div",{class:"card sc-head"},
    h("div",{class:"sc-id"},
      h("div",{class:"sc-avatar"},initials),
      h("div",{},h("div",{class:"sc-name"},AR.name),h("div",{class:"sc-team"},a.team+" team · "+a.grade))),
    h("div",{class:"sc-trend",html:`<div class="sc-stat-l" style="margin-bottom:4px">6-week quality trend</div>${areaChart(a.trend,180,40,"#7c6cd6")}`})));

  // filter card
  const sel=(val,opts,on)=>{ const s=h("select",{class:"ar-input",onchange:e=>on(e.target.value)},
    ...opts.map(([v,t])=>h("option",{value:v},t))); s.value=val; return s; };
  const num=(val,ph,on)=>h("input",{type:"number",min:"0",class:"ar-input",style:"width:88px",placeholder:ph,value:val,
    oninput:e=>on(e.target.value)});
  const fc=h("div",{class:"card ar-filters"});
  fc.append(h("div",{class:"card-head"},h("h3",{html:`${mi("tune")}Report builder`})));
  const grid=h("div",{class:"ar-fgrid"});
  grid.append(
    h("div",{class:"ar-field"},h("label",{},"Date range ",h("span",{class:"req"},"*")),
      sel(f.range,[["7d","Last 7 days"],["30d","Last 30 days"],["90d","Last 90 days"],["month","This month"],["quarter","This quarter"],["custom","Custom…"]],
        v=>{ if(v==="custom"){toast("Custom range picker — prototype","event"); return;} f.range=v; })),
    h("div",{class:"ar-field"},h("label",{},"Campaign ",h("span",{class:"opt"},"optional")),
      sel(f.campaign,[["","All campaigns"],...AR_CAMPAIGNS.map(c=>[c,c])], v=>f.campaign=v)),
    h("div",{class:"ar-field"},h("label",{},"Call duration ",h("span",{class:"opt"},"optional")),
      h("div",{style:"display:flex;align-items:center;gap:6px"},
        num(f.minMin,"min", v=>f.minMin=v), h("span",{style:"font-size:12px;color:#999"},"–"),
        num(f.maxMin,"max", v=>f.maxMin=v), h("span",{style:"font-size:12px;color:#999"},"min"))),
    h("div",{class:"ar-field"},h("label",{},"Intent ",h("span",{class:"opt"},"optional")),
      sel(f.intent,[["","All intents"],...AR_INTENTS.map(i=>[i,i])], v=>f.intent=v)));
  fc.append(grid);
  fc.append(h("div",{class:"ar-actions"},
    h("button",{class:"cta",onclick:arGenerate},mi("play_arrow"),"Generate report"),
    h("button",{class:"cta ghost",onclick:()=>{ AR.filters={range:"30d",campaign:"",minMin:"",maxMin:"",intent:""}; AR.generated=false; renderAgentReport(); }},mi("restart_alt"),"Reset")));
  view.append(fc);

  if(!AR.generated){
    view.append(h("div",{class:"ar-empty"},
      h("span",{class:"material-symbols-rounded"},"analytics"),
      h("div",{class:"ar-empty-t"},"Set your filters and generate the report"),
      h("div",{class:"ar-empty-s"},"Choose a date range (and optionally campaign, duration, or intent), then Generate to see KPIs and every interaction this agent handled.")));
    return;
  }
  renderAgentResults();
}

function renderAgentResults(){
  const r=AR.report, f=AR.filters, k=r.kpis;
  // active-filter summary
  const bits=[{"7d":"Last 7 days","30d":"Last 30 days","90d":"Last 90 days",month:"This month",quarter:"This quarter"}[f.range]||f.range];
  if(f.campaign)bits.push(f.campaign);
  if(f.minMin||f.maxMin)bits.push(`${f.minMin||"0"}–${f.maxMin||"∞"} min`);
  if(f.intent)bits.push(f.intent);
  view.append(h("div",{class:"ar-summary",html:`${mi("filter_alt")}<b>${k.count}</b> interactions · ${bits.join(" · ")}`}));

  // KPI cards
  const qd = k.qDelta==null ? null : `<span class="delta ${k.qDelta>=0?"up":"down"}">${mi(k.qDelta>=0?"trending_up":"trending_down")}${Math.abs(k.qDelta).toFixed(1)}</span>`;
  const kpis=[
    { label:"Quality score", value:k.quality, unit:"", foot:qd?qd+" vs prev period":"—" },
    { label:"Fatal flags", value:k.fatalCount, unit:"", foot:`${k.fatalRate}% · separate gate`, gate:true },
    { label:"Interactions evaluated", value:k.count, unit:"", foot:"applicable coverage" },
    { label:"Checkpoint pass rate", value:k.passRate, unit:"%", foot:"scored checkpoints passed" },
    { label:"Avg handle time", value:k.avgDur, unit:"", foot:"per interaction" },
    { label:"Top failing checkpoint", value:k.topFail?k.topFail.fail:"0", unit:"", foot:k.topFail?k.topFail.n:"none — clean period", wide:true },
  ];
  const mrow=h("div",{class:"metrics ar-kpis"});
  kpis.forEach(m=>mrow.append(h("div",{class:"metric"+(m.gate?" metric-gate":"")+(m.wide?" ar-kpi-wide":"")},
    h("div",{class:"label"},m.label),
    h("div",{class:"val",html:`${m.value}<span class="unit">${m.unit}</span>`}),
    h("div",{class:"foot",html:m.foot}))));
  view.append(mrow);

  // results card: tabs + download
  const card=h("div",{class:"card table-card"});
  const tabs=[["all","All interactions","forum",r.list.length],["passed","Passed checkpoints","check_circle",r.passed.length],
    ["failed","Failed checkpoints","cancel",r.failed.length],["fatal","Fatal checkpoints","gpp_bad",r.fatal.length]];
  const bar=h("div",{class:"ar-tabbar"});
  const left=h("div",{class:"lens-tabs",style:"margin:0"});
  tabs.forEach(([id,label,icon,n])=>left.append(h("button",{class:"lens"+(id===AR.tab?" active":""),
    onclick:()=>{AR.tab=id; AR.cpFilter=null; renderAgentReport();}},mi(icon),label,h("span",{class:"lens-count"},String(n)))));
  bar.append(left, h("button",{class:"cta ghost sm",onclick:()=>toast(`Exporting "${tabs.find(t=>t[0]===AR.tab)[1]}" — CSV (prototype)`,"download")},mi("download"),"Download"));
  card.append(bar);

  if(AR.tab==="all") card.append(arInteractionsTable(r));
  else card.append(arCheckpointTable(r, AR.tab));
  view.append(card);
}

function arInteractionsTable(r){
  let list=r.list;
  const wrap=h("div",{});
  if(AR.cpFilter){
    const cp=AR_CATALOG.find(c=>c.id===AR.cpFilter);
    list=list.filter(x=>x.marks[AR.cpFilter]==="fail");
    wrap.append(h("div",{class:"ar-cpfilter",html:`${mi("filter_alt")}Interactions where <b>${cp.n}</b> failed`},
      h("button",{class:"pill sm",onclick:()=>{AR.cpFilter=null;renderAgentReport();}},"Clear ",mi("close"))));
  }
  const t=h("table",{class:"tbl"});
  t.innerHTML=`<thead><tr><th>ID</th><th>Date</th><th>Channel</th><th>Campaign</th><th>Intent</th><th>Duration</th><th>Score</th><th>Status</th></tr></thead>`;
  const tb=h("tbody");
  list.forEach(x=>{
    const tr=h("tr",{onclick:()=>openDetail(x)});
    tr.innerHTML=`<td class="id-cell">${x.id}${x.ztp?` <span class="material-symbols-rounded" style="font-size:14px;color:#dc3545;vertical-align:-2px" title="Fatal / ZTP">gpp_bad</span>`:""}</td>
      <td style="font-size:12.5px;color:#333;white-space:nowrap">${x.date}</td>
      <td>${chanBadge(x.channel)}</td>
      <td style="font-size:12.5px;color:#333">${x.campaign}</td>
      <td style="font-size:12.5px;color:#333">${x.intent}</td>
      <td class="mono" style="color:#333">${x.dur}</td>
      <td><div class="score-cell"><span class="grade-dot" style="background:${gradeColor(x.grade)}"></span><span class="score-num">${x.score}</span></div></td>
      <td>${x.ztp?`<span class="chip red">${mi("gpp_bad")}Fatal</span>`:gradeChip(x.grade)}</td>`;
    tb.append(tr);
  });
  t.append(tb); wrap.append(t);
  if(!list.length) wrap.append(h("div",{style:"padding:30px;text-align:center;color:#999;font-size:13px"},"No interactions match these filters."));
  return wrap;
}

function arCheckpointTable(r, tab){
  const rows = tab==="passed"?r.passed : tab==="failed"?r.failed : r.fatal;
  const wrap=h("div",{});
  wrap.append(h("div",{class:"hint",style:"margin:14px 20px 4px",html:
    tab==="passed"?`${mi("info")}Checkpoints aggregated across the ${r.list.length} filtered interactions — the agent's strengths.`
    :tab==="failed"?`${mi("info")}Most-failed checkpoints — the coaching Pareto. Click a row to see the interactions where it failed.`
    :`${mi("info")}Zero-tolerance checkpoints — any fail voids the interaction as a separate gate.`}));
  const t=h("table",{class:"tbl"});
  t.innerHTML=`<thead><tr><th>Checkpoint</th><th>Detector</th><th>Category</th><th>Passed</th><th>Failed</th><th>${tab==="passed"?"Pass rate":"Fail rate"}</th><th></th></tr></thead>`;
  const tb=h("tbody");
  rows.forEach(c=>{
    const pct = tab==="passed" ? (c.rate??0) : c.failRate;
    const barColor = tab==="passed" ? scoreColor(pct/100) : (pct>=30?"#dc3545":pct>=15?"#e6b538":"#7c6cd6");
    const clickable = tab!=="passed" && c.fail>0;
    const tr=h("tr",{style:clickable?"cursor:pointer":"", onclick:clickable?()=>{AR.tab="all";AR.cpFilter=c.id;renderAgentReport();}:null});
    tr.innerHTML=`<td><b style="color:#333">${c.n}</b>${c.ztp?` <span class="chip red" style="padding:1px 6px">ZTP</span>`:""}</td>
      <td>${typeChip(c.ty)} <span style="font-size:11.5px;color:#666">${c.det}</span></td>
      <td style="font-size:12px;color:#666">${c.cat}</td>
      <td class="mono" style="color:#28a745">${c.pass}</td>
      <td class="mono" style="color:${c.fail?"#dc3545":"#999"}">${c.fail}</td>
      <td><div style="display:flex;align-items:center;gap:8px"><div style="flex:1;max-width:120px;height:6px;border-radius:4px;background:#f0f0f3;overflow:hidden"><div style="width:${pct}%;height:100%;background:${barColor}"></div></div><span style="font-size:12px;color:#333">${pct}%</span></div></td>
      <td style="text-align:right;color:#bbb">${clickable?mi("chevron_right"):""}</td>`;
    tb.append(tr);
  });
  t.append(tb); wrap.append(t);
  if(!rows.length) wrap.append(h("div",{style:"padding:30px;text-align:center;color:#999;font-size:13px"},"Nothing to show for this tab in the selected period."));
  return wrap;
}

/* ---- Insights → Detector-health lens (v0.2 §6.4) ---- */
function renderDetectorHealth(host){
  const unreliable=DETECTORS.filter(d=>d.orr>=OVERRIDE_THRESHOLD).length;
  const stale=DETECTORS.filter(d=>detectorHealth(d).includes("stale")).length;
  const unused=DETECTORS.filter(d=>detectorHealth(d).includes("unused")).length;
  const moments=DETECTORS.filter(d=>!d.assigned);
  // inventory row
  const inv=h("div",{class:"metrics",style:"grid-template-columns:repeat(4,1fr)"});
  [["Live detectors",DETECTOR_TOTAL,"","sensors"],
   ["Unreliable",unreliable,"override rate ≥ 20%","gpp_maybe"],
   ["Stale",stale,"no fire in 30 days","hourglass_bottom"],
   ["Unused",unused,"in no template, 0 fires","block"]].forEach(([lab,val,sub,ic])=>
    inv.append(h("div",{class:"metric"},
      h("div",{class:"label",html:`${mi(ic)}${lab}`}),
      h("div",{class:"val"},String(val)),
      h("div",{class:"foot"},h("span",{},sub)))));
  host.append(inv);

  const grid=h("div",{class:"ins-grid"});
  // drift (full)
  const drift=h("div",{class:"card full"});
  drift.append(h("div",{class:"card-head"},h("h3",{},"Average override rate — 8-week drift"),
    h("span",{class:"chip amber",style:"padding:2px 8px"},"rising")));
  drift.append(h("div",{style:"padding:14px 20px 20px",html:areaChart(DETECTOR_DRIFT,860,150,"#c2750a","rgba(194,117,10,.12)")}));
  drift.append(h("div",{style:"padding:0 20px 16px;font-size:12px;color:#666"},"Rising average override rate means detectors are drifting toward unreliable — a signal to recalibrate."));
  grid.append(drift);

  // most-overridden detectors
  const mo=h("div",{class:"card"});
  mo.append(h("div",{class:"card-head"},h("h3",{},"Most-overridden detectors"),
    h("a",{class:"link",onclick:()=>go("review")},"Open Calibration",mi("chevron_right"))));
  const top=[...DETECTORS].sort((a,b)=>b.orr-a.orr).slice(0,6);
  top.forEach(d=>mo.append(h("div",{class:"channel-row"},
    h("div",{class:"cr-name",style:"flex:0 0 150px;font-size:12.5px"},`${d.name} ${d.ver}`),
    h("div",{class:"cr-track"},h("div",{class:"cr-fill",style:`width:${Math.min(100,d.orr/40*100)}%;background:linear-gradient(90deg,#e6b538,#dc3545)`})),
    h("div",{class:"cr-score"},d.orr+"%"))));
  grid.append(mo);

  // moments analytics
  const mm=h("div",{class:"card"});
  mm.append(h("div",{class:"card-head"},h("h3",{},"Moments — frequency & co-occurrence")));
  const maxF=Math.max(...moments.map(m=>m.fires),1);
  moments.slice().sort((a,b)=>b.fires-a.fires).slice(0,4).forEach(m=>mm.append(h("div",{class:"channel-row"},
    h("div",{class:"cr-name",style:"flex:0 0 150px;font-size:12.5px"},`${m.name} ${m.ver}`),
    h("div",{class:"cr-track"},h("div",{class:"cr-fill",style:`width:${m.fires/maxF*100}%`})),
    h("div",{class:"cr-score"},m.fires.toLocaleString()))));
  mm.append(h("div",{class:"det-section-label",style:"padding:0 20px"},"Frequently co-occurring"));
  MOMENT_COOCCUR.forEach(p=>mm.append(h("div",{class:"cooccur-row"},
    h("span",{},`${p.a} + ${p.b}`),h("span",{class:"mono",style:"color:#666"},p.count.toLocaleString()))));
  grid.append(mm);

  host.append(grid);
}

/* ============================================================
   REVIEW → CALIBRATION (v0.2 §6.3)
   ============================================================ */
let revTab="calibration";
function renderReview(){
  view.innerHTML="";
  view.append(h("div",{class:"page-head"},
    h("div",{},h("div",{class:"page-title"},"Review"),
      h("div",{class:"page-sub"},"Task queues and the calibration loop — the QA of the QA")),
    h("div",{})));
  const counts={sampling:SAMPLING.length,rebuttals:REBUTTALS.filter(r=>r.status==="open").length};
  const subtabs=[["sampling","Sampling queue","playlist_add_check"],["rebuttals","Rebuttals","campaign"],["calibration","Calibration","balance"]];
  const live={sampling:1,rebuttals:1,calibration:1};
  const tabbar=h("div",{class:"lens-tabs"});
  subtabs.forEach(([id,label,icon])=>tabbar.append(
    h("button",{class:"lens"+(id===revTab?" active":"")+(live[id]?"":" soon"),
      onclick:live[id]?()=>{revTab=id;renderReview();}:()=>toast(`${label} — coming in a later phase`,"schedule")},
      mi(icon),label,counts[id]?h("span",{class:"lens-count"},String(counts[id])):null)));
  view.append(tabbar);
  const c=h("div",{}); view.append(c);
  if(revTab==="sampling")renderSampling(c);
  else if(revTab==="rebuttals")renderRebuttals(c);
  else renderCalibration(c);
}
function slaChip(sla){ const m={"on-track":["green","On track"],"due-soon":["amber","Due soon"],"breached":["red","SLA breached"]}[sla]; return `<span class="chip ${m[0]}" style="padding:2px 8px">${m[1]}</span>`; }

function renderSampling(c){
  c.append(h("div",{class:"hint",style:"margin-bottom:14px",html:`${mi("playlist_add_check")}Auto-populated from sampling rules (a % of passes and fails, plus 100% of ZTP). Open a row to review in <b>&nbsp;audit mode</b>.`}));
  const card=h("div",{class:"card table-card"});
  card.innerHTML=`<table class="tbl"><thead><tr>
    <th>ID</th><th>Agent</th><th>Customer</th><th>Score</th><th>Source rule</th><th>Assigned to</th><th>Age</th><th>SLA</th><th></th></tr></thead>
    <tbody id="samp-body"></tbody></table>`;
  const tb=card.querySelector("#samp-body");
  SAMPLING.forEach(s=>{
    const tr=h("tr",{onclick:()=>openDetailById(s.id,true)});
    tr.innerHTML=`
      <td class="id-cell">${s.id}${s.ztp?` <span class="material-symbols-rounded" style="font-size:14px;color:#dc3545;vertical-align:-2px" title="ZTP flag">gpp_bad</span>`:""}</td>
      <td class="who-cell"><b>${s.agent}</b></td>
      <td style="font-size:12.5px;color:#333">${s.customer}</td>
      <td><div class="score-cell"><span class="grade-dot" style="background:${gradeColor(s.grade)}"></span><span class="score-num">${s.score}</span><span style="font-size:11px;color:#999">${s.grade}</span></div></td>
      <td><span class="chip neutral" style="padding:2px 8px;font-weight:500">${s.rule}</span></td>
      <td style="font-size:12.5px;color:#333">${s.assignedTo}</td>
      <td class="mono" style="font-size:12px;color:#666">${s.age}</td>
      <td>${slaChip(s.sla)}</td>
      <td><button class="cta ghost sm" onclick="event.stopPropagation();openDetailById('${s.id}',true)">${mi("gavel")}Audit</button></td>`;
    tb.append(tr);
  });
  card.append(h("div",{class:"tbl-foot"},h("span",{html:`<b>${SAMPLING.length}</b> in the sampling queue`})));
  c.append(card);
}

function renderRebuttals(c){
  c.append(h("div",{class:"hint",style:"margin-bottom:14px",html:`${mi("campaign")}Agent disputes arrive from the agent portal (API) or team-lead entry. Every action writes to the interaction's <b>&nbsp;Trail</b>.`}));
  const card=h("div",{class:"card table-card"});
  card.innerHTML=`<table class="tbl"><thead><tr>
    <th>Agent</th><th>Campaign</th><th>Disputed parameter(s)</th><th>Reason</th><th>Orig. score</th><th>Entry</th><th>Submitted</th><th></th></tr></thead>
    <tbody id="reb-body"></tbody></table>`;
  const tb=card.querySelector("#reb-body");
  REBUTTALS.filter(r=>r.status==="open").forEach(r=>{
    const tr=h("tr");
    tr.innerHTML=`
      <td class="who-cell"><b>${r.agent}</b><span class="mono" style="font-size:11px;color:#999">${r.id}</span></td>
      <td style="font-size:12.5px;color:#333">${r.campaign}</td>
      <td>${r.disputed.map(p=>`<span class="chip purple" style="padding:2px 7px;margin:1px 2px 1px 0;display:inline-block">${p}</span>`).join("")}</td>
      <td style="font-size:12.5px;color:#666;max-width:240px">${r.reason}</td>
      <td class="mono" style="font-weight:700;color:#333">${r.originalScore}</td>
      <td style="font-size:11.5px;color:#666">${r.entry}</td>
      <td style="font-size:12px;color:#666;white-space:nowrap">${r.submitted}</td>
      <td style="white-space:nowrap"></td>`;
    const actions=tr.lastElementChild;
    actions.append(
      h("button",{class:"cta ghost sm",onclick:()=>ignoreRebuttal(r,tr)},mi("do_not_disturb_on"),"Ignore"),
      h("button",{class:"cta sm",style:"margin-left:6px",onclick:()=>openDetailById(r.id,true)},mi("gavel"),"Re-audit"));
    tb.append(tr);
  });
  card.append(h("div",{class:"tbl-foot"},h("span",{html:`<b>${REBUTTALS.filter(r=>r.status==="open").length}</b> open rebuttals`})));
  c.append(card);
}
function ignoreRebuttal(r,tr){
  const reason=h("textarea",{rows:3,placeholder:"Why is this rebuttal being ignored? (written to the Trail)"});
  const modal=h("div",{class:"modal"},
    h("div",{class:"modal-head"},h("h3",{},"Ignore rebuttal"),h("button",{class:"modal-x",onclick:closeModal},mi("close"))),
    h("div",{class:"modal-body"},
      h("div",{style:"font-size:13px;color:#333;margin-bottom:12px"},`${r.agent} · ${r.id} · disputed ${r.disputed.join(", ")}`),
      h("div",{class:"field"},h("label",{},"Reason"),reason),
      h("div",{class:"hint",html:`${mi("info")}The agent is notified and the reason is appended to the Trail. The score is unchanged.`})),
    h("div",{class:"modal-foot"},h("button",{class:"cta ghost sm",onclick:closeModal},"Cancel"),
      h("button",{class:"cta sm",onclick:()=>{r.status="ignored";closeModal();tr.style.transition="opacity .3s";tr.style.opacity="0";setTimeout(()=>{revTab="rebuttals";renderReview();},300);toast(`Rebuttal on ${r.id} ignored (prototype)`,"do_not_disturb_on");}},mi("check"),"Ignore rebuttal")));
  openModal(modal);
}
function renderCalibration(c){
  c.append(h("div",{class:"hint",style:"margin-bottom:14px",html:`${mi("balance")}Calibration is <b>&nbsp;detector-level</b>, not just auditor-level — where override exhaust becomes visible value and the flywheel gets legible.`}));

  // detector calibration
  const dc=h("div",{class:"card table-card"});
  dc.append(h("div",{class:"card-head"},h("h3",{},"Detector calibration — override drivers"),
    h("span",{style:"font-size:11px;color:#999;font-weight:600"},"sorted by overrides")));
  const tbl=h("table",{class:"tbl"});
  tbl.innerHTML=`<thead><tr><th>Detector</th><th>Overrides</th><th style="width:220px">Direction</th><th>Reads as</th><th>Top campaign</th><th>Trend</th></tr></thead>`;
  const tb=h("tbody");
  CALIBRATION.detectors.forEach(d=>{
    const fpPct=Math.round(d.fp/d.overrides*100), fnPct=100-fpPct;
    const strict=d.fp>=d.fn;
    const tr=h("tr",{onclick:()=>toast(`Would open ${d.name} ${d.ver} in the Detector Library (prototype)`,"sensors")});
    tr.innerHTML=`
      <td><div style="font-weight:600;color:#333">${d.name} <span class="mono" style="color:#999;font-weight:500">${d.ver}</span></div>
          <div style="margin-top:3px">${typeChip(d.ty)}</div></td>
      <td class="mono" style="font-weight:700;color:#333">${d.overrides}</td>
      <td>
        <div class="dir-bar"><div class="dir-fp" style="width:${fpPct}%" title="Flagged fail → overridden to pass"></div><div class="dir-fn" style="width:${fnPct}%" title="Passed → overridden to fail"></div></div>
        <div class="dir-legend"><span>${d.fp} false-pos</span><span>${d.fn} false-neg</span></div>
      </td>
      <td>${strict?'<span class="chip red" style="padding:2px 8px">Too strict</span>':'<span class="chip amber" style="padding:2px 8px">Too lenient</span>'}</td>
      <td style="font-size:12.5px;color:#333">${d.topCampaign}</td>
      <td>${areaChart(d.trend,120,34,strict?"#dc3545":"#c2750a","rgba(220,53,69,.10)")}</td>`;
    tb.append(tr);
  });
  tbl.append(tb); dc.append(tbl);
  c.append(dc);

  // auditor calibration
  const ac=h("div",{class:"card",style:"margin-top:16px"});
  ac.append(h("div",{class:"card-head"},h("h3",{},"Auditor calibration — agreement with machine")));
  CALIBRATION.auditors.forEach(a=>{
    const leanChip=a.lean==="strict"?'<span class="chip red" style="padding:2px 8px">Leans strict</span>'
      :a.lean==="lenient"?'<span class="chip amber" style="padding:2px 8px">Leans lenient</span>'
      :'<span class="chip green" style="padding:2px 8px">Balanced</span>';
    ac.append(h("div",{class:"aud-row"},
      h("div",{class:"aud-who"},h("div",{class:"aud-av"},a.name.split(" ").map(x=>x[0]).join("")),
        h("div",{},h("div",{style:"font-weight:600;color:#333;font-size:13px"},a.name),
          h("div",{style:"font-size:11px;color:#666"},`${a.role} · ${a.samples} samples`))),
      h("div",{class:"aud-track"},h("div",{class:"aud-fill",style:`width:${a.machineAgreement}%`}),
        h("span",{class:"aud-pct"},a.machineAgreement+"%")),
      h("div",{style:"flex:0 0 80px;text-align:right;font-size:12px;color:${a.vsPeers<0?'#dc3545':'#28a745'}",
        html:`<span style="color:${a.vsPeers<0?'#dc3545':'#28a745'};font-weight:600">${a.vsPeers>0?'+':''}${a.vsPeers} vs peers</span>`}),
      h("div",{style:"flex:0 0 120px;text-align:right",html:leanChip})));
  });
  c.append(ac);
}

/* ---------- SVG area/line chart ---------- */
function areaChart(data,w,hgt,stroke="#7c6cd6",fill="rgba(124,108,214,.12)"){
  const min=Math.min(...data), max=Math.max(...data), pad=8;
  const rng=(max-min)||1;
  const step=(w-pad*2)/(data.length-1);
  const pts=data.map((v,i)=>[pad+i*step, hgt-pad-((v-min)/rng)*(hgt-pad*2-14)-14]);
  const line=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" ");
  const area=`M${pts[0][0]} ${hgt-pad} `+pts.map(p=>`L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ")+` L${pts[pts.length-1][0]} ${hgt-pad} Z`;
  const last=pts[pts.length-1];
  return `<svg viewBox="0 0 ${w} ${hgt}" width="100%" height="${hgt}" preserveAspectRatio="none" style="overflow:visible">
    <defs><linearGradient id="g${stroke.replace('#','')}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${fill}"/><stop offset="100%" stop-color="rgba(255,255,255,0)"/></linearGradient></defs>
    <path d="${area}" fill="url(#g${stroke.replace('#','')})"/>
    <path d="${line}" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${last[0]}" cy="${last[1]}" r="4" fill="${stroke}"/>
    <circle cx="${last[0]}" cy="${last[1]}" r="8" fill="${stroke}" opacity=".2"/>
  </svg>`;
}

/* Dual-line chart — two independently-scaled series on one canvas.
   Used on Home to read quality (primary) and the fatal-failure rate (secondary) together. */
function dualLine(a,b,w,hgt,strokeA="#7c6cd6",strokeB="#dc3545"){
  const pad=10;
  const path=(data,stroke,fillId,withArea)=>{
    const min=Math.min(...data),max=Math.max(...data),rng=(max-min)||1;
    const step=(w-pad*2)/(data.length-1);
    const pts=data.map((v,i)=>[pad+i*step, hgt-pad-((v-min)/rng)*(hgt-pad*2-14)-14]);
    const line=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" ");
    const last=pts[pts.length-1];
    let out="";
    if(withArea){
      const area=`M${pts[0][0]} ${hgt-pad} `+pts.map(p=>`L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ")+` L${pts[pts.length-1][0]} ${hgt-pad} Z`;
      out+=`<defs><linearGradient id="${fillId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${stroke}" stop-opacity=".14"/><stop offset="100%" stop-color="${stroke}" stop-opacity="0"/></linearGradient></defs><path d="${area}" fill="url(#${fillId})"/>`;
    }
    out+=`<path d="${line}" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    out+=`<circle cx="${last[0]}" cy="${last[1]}" r="4" fill="${stroke}"/>`;
    return out;
  };
  return `<svg viewBox="0 0 ${w} ${hgt}" width="100%" height="${hgt}" preserveAspectRatio="none" style="overflow:visible">
    ${path(a,strokeA,"dlA",true)}${path(b,strokeB,"dlB",false)}</svg>`;
}

/* ============================================================
   QUALITY SETUP → DETECTOR LIBRARY (v0.2 §5)
   ============================================================ */
let dlFilter={q:"",type:null,state:null,health:null,tag:null,assigned:null};
let dlSelected=new Set();

function typeChip(t){ return t==="instr"
  ? '<span class="badge-mini" style="background:#f3effb;color:#57329a">✦ AI</span>'
  : '<span class="badge-mini" style="background:#eef4ff;color:#2557d6">⚙ Rule</span>'; }
function scopeBadges(d){
  const icon={voice:"call",whatsapp:"chat",sms:"sms",email:"mail"};
  const chs=d.ch.map(c=>`<span class="material-symbols-rounded" style="font-size:15px;color:#7168a5" title="${c}">${icon[c]}</span>`).join("");
  return `<div style="display:flex;align-items:center;gap:6px">${chs}<span style="font-size:11px;color:#666">${d.actor.map(a=>a==="bot"?"Bot":"Agent").join(" · ")}</span></div>`;
}
function orrCell(orr){ return orr>=OVERRIDE_THRESHOLD
  ? `<span class="chip red" style="padding:2px 7px">${orr}%</span>`
  : `<span style="font-size:12.5px;color:#666">${orr}%</span>`; }
function stateChip(s){ const m={live:["green","Live"],disabled:["neutral","Disabled"],draft:["amber","Draft"]}[s]; return `<span class="chip ${m[0]}" style="padding:2px 8px">${m[1]}</span>`; }
function healthChip(f){ const m={unused:["neutral","Unused"],stale:["amber","Stale"],unreliable:["red","Unreliable"],overlapping:["purple","Overlapping"]}[f]; return `<span class="chip ${m[0]}" style="padding:2px 7px">${m[1]}</span>`; }
function newDetector(){ return {id:"DET-new",name:"New detector",ver:"v1",type:"instr",ch:["voice"],actor:["human"],tags:[],usedIn:0,fires:0,orr:0,last:"never",lastDays:999,state:"draft",owner:CURRENT_USER.name,assigned:false,pass:{def:"",ph:[]},fail:{def:"",ph:[]},na:{def:"",ph:[]},history:[["v1","Draft — new detector","today"]],_new:true}; }
function stat(k,v,tone){ return h("div",{class:"det-stat"},h("span",{class:"ds-k"},k),h("span",{class:"ds-v"+(tone==="red"?" red":"")},v)); }
function toggleArr(arr,v){ const i=arr.indexOf(v); if(i>=0)arr.splice(i,1); else arr.push(v); }
function openDrawer(node){ $("#modal-root").innerHTML=""; const ov=h("div",{class:"drawer-overlay",onclick:e=>{if(e.target===ov)closeModal();}}); const dr=h("div",{class:"drawer"}); dr.append(node); ov.append(dr); $("#modal-root").append(ov); }

let qsTab="detectors";
function renderQuality(){
  view.innerHTML="";
  dlSelected=new Set();
  view.append(h("div",{class:"page-head"},
    h("div",{},h("div",{class:"page-title"},"Quality Setup"),
      h("div",{class:"page-sub"},"Where you encode your quality philosophy — detectors, templates, and assignment")),
    h("div",{})));
  const subtabs=[["detectors","Detector Library","sensors"],["templates","Templates","description"],["assignment","Assignment","grid_view"],["sampling","Sampling rules","rule"],["dictionaries","Dictionaries","menu_book"],["context","Context","psychology"]];
  const tabbar=h("div",{class:"lens-tabs"});
  subtabs.forEach(([id,label,icon])=>tabbar.append(
    h("button",{class:"lens"+(id===qsTab?" active":""),onclick:()=>{qsTab=id;renderQuality();}},mi(icon),label)));
  view.append(tabbar);
  const c=h("div",{id:"qs-content"}); view.append(c);
  ({detectors:renderDetectorLibrary,templates:renderTemplateLibrary,assignment:renderAssignment,
    sampling:renderSamplingRules,dictionaries:renderDictionaries,context:renderContext}[qsTab]||renderDetectorLibrary)(c);
}
function setNavActive(route){ document.querySelectorAll(".nav-item").forEach(n=>n.classList.toggle("active",n.dataset.route===route)); }

function renderDetectorLibrary(wrap){
  wrap.innerHTML="";
  const bar=h("div",{class:"filterbar"});
  bar.append(h("div",{class:"search"},mi("search"),h("input",{placeholder:"Search detectors, owners, tags…",value:dlFilter.q,oninput:e=>{dlFilter.q=e.target.value.toLowerCase();draw();}})));
  const pill=(label,icon,key,val)=>h("button",{class:"pill"+(dlFilter[key]===val?" active":""),onclick:()=>{dlFilter[key]=dlFilter[key]===val?null:val;renderDetectorLibrary(wrap);}},icon?mi(icon):null,label);
  bar.append(
    pill("AI","auto_awesome","type","instr"),
    pill("Rule","functions","type","rule"),
    pill("Checkpoints","fact_check","assigned",true),
    pill("Moments","visibility","assigned",false),
    pill("Unreliable","gpp_maybe","health","unreliable"),
    pill("Stale","hourglass_bottom","health","stale"),
    pill("Unused","block","health","unused"),
  );
  bar.append(h("div",{style:"flex:1"}),
    h("button",{class:"cta ghost sm",onclick:openImport},mi("upload"),"Import detectors"),
    h("button",{class:"cta sm",onclick:()=>openDetector(newDetector())},mi("add"),"New detector"));
  wrap.append(bar);

  const bulk=h("div",{class:"bulkbar",id:"dl-bulk"}); wrap.append(bulk);
  const card=h("div",{class:"card table-card"});
  card.innerHTML=`<table class="tbl"><thead><tr>
    <th style="width:34px"><input type="checkbox" id="dl-all"></th>
    <th>Detector</th><th>Scope</th><th>Used in</th><th>Fires (30d)</th><th>Override</th><th>Last fired</th><th>State</th><th>Health</th></tr></thead>
    <tbody id="dl-body"></tbody></table>`;
  wrap.append(card);
  const foot=h("div",{class:"tbl-foot"}); card.append(foot);

  function drawBulk(){
    const n=dlSelected.size;
    bulk.className="bulkbar"+(n?" show":"");
    bulk.innerHTML=n?`<span><b>${n}</b> selected</span>
      <button class="cta ghost sm" id="bk-en">${mi("check_circle")}Enable</button>
      <button class="cta ghost sm" id="bk-dis">${mi("do_not_disturb_on")}Disable</button>
      <button class="cta ghost sm" id="bk-tag">${mi("sell")}Tag</button>
      <button class="link-btn" id="bk-clear">Clear selection</button>`:"";
    if(n){
      bulk.querySelector("#bk-en").onclick=()=>{toast(`Enabled ${n} detector${n>1?"s":""} (prototype)`,"check_circle");dlSelected.clear();draw();};
      bulk.querySelector("#bk-dis").onclick=()=>{toast(`Disabled ${n} detector${n>1?"s":""} (prototype)`,"do_not_disturb_on");dlSelected.clear();draw();};
      bulk.querySelector("#bk-tag").onclick=()=>toast("Bulk tag (prototype)","sell");
      bulk.querySelector("#bk-clear").onclick=()=>{dlSelected.clear();draw();};
    }
  }
  function draw(){
    const body=card.querySelector("#dl-body"); body.innerHTML="";
    const rows=DETECTORS.filter(d=>{
      const hp=detectorHealth(d);
      if(dlFilter.type&&d.type!==dlFilter.type)return false;
      if(dlFilter.assigned!==null&&d.assigned!==dlFilter.assigned)return false;
      if(dlFilter.state&&d.state!==dlFilter.state)return false;
      if(dlFilter.health&&!hp.includes(dlFilter.health))return false;
      if(dlFilter.tag&&!d.tags.includes(dlFilter.tag))return false;
      if(dlFilter.q&&!(d.name+d.id+d.owner+d.tags.join()).toLowerCase().includes(dlFilter.q))return false;
      return true;
    });
    rows.forEach(d=>{
      const hp=detectorHealth(d);
      const tr=h("tr",{onclick:e=>{ if(e.target.classList.contains("row-check"))return; openDetector(d);}});
      tr.innerHTML=`
        <td><input type="checkbox" class="row-check" data-id="${d.id}" ${dlSelected.has(d.id)?"checked":""}></td>
        <td><div style="font-weight:600;color:#333">${d.name} <span class="mono" style="color:#999;font-weight:500">${d.ver}</span></div>
            <div style="margin-top:3px;display:flex;gap:5px;flex-wrap:wrap">${typeChip(d.type)}${d.assigned?'<span class="badge-mini" style="background:#eef7f0;color:#1a8a4d">Checkpoint</span>':'<span class="badge-mini" style="background:#f3effb;color:#57329a">Moment</span>'}</div></td>
        <td>${scopeBadges(d)}</td>
        <td style="font-weight:600;color:#333">${d.usedIn||'<span style="color:#ccc">0</span>'}</td>
        <td class="mono">${d.fires.toLocaleString()}</td>
        <td>${orrCell(d.orr)}</td>
        <td style="font-size:12px;color:#666;white-space:nowrap">${d.last}</td>
        <td>${stateChip(d.state)}</td>
        <td><div style="display:flex;gap:4px;flex-wrap:wrap">${hp.length?hp.map(healthChip).join(""):'<span class="chip green" style="padding:2px 7px">Healthy</span>'}</div></td>`;
      body.append(tr);
    });
    body.querySelectorAll(".row-check").forEach(cb=>cb.addEventListener("change",e=>{
      e.stopPropagation(); if(cb.checked)dlSelected.add(cb.dataset.id); else dlSelected.delete(cb.dataset.id); drawBulk();
    }));
    foot.innerHTML=`<span>Showing <b>${rows.length}</b> of ${DETECTOR_TOTAL} detectors</span>
      <div class="pg"><button>‹</button><button class="active">1</button><button>2</button><button>3</button><button>…</button><button>6</button><button>›</button></div>`;
    drawBulk();
  }
  card.querySelector("#dl-all").addEventListener("change",e=>{
    card.querySelectorAll(".row-check").forEach(cb=>{cb.checked=e.target.checked; if(e.target.checked)dlSelected.add(cb.dataset.id); else dlSelected.delete(cb.dataset.id);});
    drawBulk();
  });
  draw();
}

/* ---- detector editor drawer ---- */
function openDetector(d){
  const health=detectorHealth(d);
  const body=h("div",{});
  body.append(h("div",{class:"drawer-head"},
    h("div",{},
      h("div",{style:"display:flex;align-items:center;gap:8px;flex-wrap:wrap"},
        h("span",{class:"eval-id",style:"font-size:16px"},d.name),
        h("span",{class:"mono",style:"color:#999"},d.ver),
        h("span",{html:typeChip(d.type)}),
        h("span",{html:d.assigned?'<span class="badge-mini" style="background:#eef7f0;color:#1a8a4d">Checkpoint</span>':'<span class="badge-mini" style="background:#f3effb;color:#57329a">Moment</span>'})),
      h("div",{style:"font-size:12px;color:#666;margin-top:4px"},`${d.id} · owner ${d.owner}`)),
    h("button",{class:"modal-x",onclick:closeModal},mi("close"))));
  body.append(h("div",{class:"det-stats"},
    stat("Used in",`${d.usedIn} template${d.usedIn===1?"":"s"}`),
    stat("Fires (30d)",d.fires.toLocaleString()),
    stat("Override rate",`${d.orr}%`,d.orr>=OVERRIDE_THRESHOLD?"red":""),
    stat("Last fired",d.last)));
  if(health.length)body.append(h("div",{style:"padding:2px 20px;display:flex;gap:5px;flex-wrap:wrap",html:health.map(healthChip).join("")}));
  if(d.overlaps)body.append(h("div",{class:"hint",style:"margin:6px 20px",html:`${mi("join_inner")}Candidate duplicate of <b>&nbsp;${d.overlaps}</b> — review before assigning both.`}));

  const bd=h("div",{class:"drawer-body"});
  bd.append(h("div",{class:"det-section-label"},"Conditions — all three required"));
  ["pass","fail","na"].forEach(k=>bd.append(conditionCard(d,k)));

  bd.append(h("div",{class:"det-section-label"},"Type & scope"));
  bd.append(h("div",{class:"field"},h("label",{},"Detector type"),
    h("div",{class:"seg",style:"max-width:320px"},
      h("button",{class:"seg-b"+(d.type==="instr"?" sel":""),onclick:e=>{d.type="instr";segPick(e);}},"AI (instructional)"),
      h("button",{class:"seg-b"+(d.type==="rule"?" sel":""),onclick:e=>{d.type="rule";segPick(e);}},"Rule"))));
  const chBox=h("div",{class:"chip-toggle-row"});
  [["voice","Voice"],["sms","SMS"],["whatsapp","WhatsApp"],["email","Email"]].forEach(([c,l])=>chBox.append(
    h("button",{class:"toggle-chip"+(d.ch.includes(c)?" on":""),onclick:e=>{toggleArr(d.ch,c);e.currentTarget.classList.toggle("on");}},l)));
  const acBox=h("div",{class:"chip-toggle-row"});
  [["human","Agent"],["bot","Bot"]].forEach(([a,l])=>acBox.append(
    h("button",{class:"toggle-chip"+(d.actor.includes(a)?" on":""),onclick:e=>{toggleArr(d.actor,a);e.currentTarget.classList.toggle("on");}},l)));
  bd.append(h("div",{class:"field"},h("label",{},"Channels"),chBox),h("div",{class:"field"},h("label",{},"Actors"),acBox));

  bd.append(h("div",{class:"det-section-label"},"Version history"));
  const vh=h("div",{class:"vhist"});
  d.history.forEach(([v,note,who])=>vh.append(h("div",{class:"vrow"},h("span",{class:"mono vtag"},v),
    h("div",{},h("div",{style:"font-size:12.5px;color:#333"},note),h("div",{style:"font-size:11px;color:#999"},who)))));
  bd.append(vh);
  bd.append(h("div",{class:"hint",html:`${mi("info")}Editing conditions or scope creates a <b>&nbsp;new version</b>. Existing evaluations keep the version they were pinned to.`}));
  body.append(bd);

  const foot=h("div",{class:"drawer-foot"});
  foot.append(h("button",{class:"cta ghost sm",onclick:()=>openPlayground(d)},mi("science"),"Run in Playground"));
  if(!d.assigned)foot.append(h("button",{class:"cta ghost sm",onclick:()=>promoteToTemplate(d)},mi("arrow_upward"),"Promote to template"));
  foot.append(h("button",{class:"cta ghost sm",style:d.assigned?"opacity:.55;cursor:not-allowed":"color:var(--red-fg)",
    onclick:()=>{ if(d.assigned){toast(`Delete blocked — assigned to ${d.usedIn} template${d.usedIn>1?"s":""}. Disable instead.`,"lock");return;} toast("Detector deleted (prototype)","delete");closeModal(); }},mi("delete"),"Delete"));
  foot.append(h("div",{style:"flex:1"}));
  foot.append(h("button",{class:"cta ghost sm",onclick:closeModal},"Cancel"),
    h("button",{class:"cta sm",onclick:()=>{closeModal();toast(`Saved ${d.name} as a new version (prototype)`,"check");}},mi("check"),"Save"));
  body.append(foot);
  openDrawer(body);
}
function conditionCard(d,k){
  const meta={pass:["Pass","check_circle","green"],fail:["Fail","cancel","red"],na:["Not applicable","remove_circle","neutral"]}[k];
  const c=d[k];
  const card=h("div",{class:"cond-card "+k});
  card.append(h("div",{class:"cond-head"},h("span",{class:"chip "+meta[2],html:`${mi(meta[1])}${meta[0]}`}),
    k==="na"?h("span",{style:"font-size:11px;color:#999"},"excluded from denominator"):null));
  const ta=h("textarea",{rows:2,placeholder:`When is this "${meta[0]}"?`}); ta.value=c.def; ta.oninput=e=>c.def=e.target.value;
  card.append(ta);
  card.append(h("div",{class:"cond-plabel"},"Sample phrases"));
  const chips=h("div",{class:"phrase-chips"});
  function drawChips(){
    chips.innerHTML="";
    c.ph.forEach((p,i)=>chips.append(h("span",{class:"phrase-chip"},p,h("button",{onclick:()=>{c.ph.splice(i,1);drawChips();}},mi("close")))));
    chips.append(h("input",{class:"phrase-add",placeholder:"add phrase + Enter",onkeydown:e=>{if(e.key==="Enter"&&e.target.value.trim()){c.ph.push(e.target.value.trim());e.target.value="";drawChips();}}}));
  }
  drawChips(); card.append(chips);
  return card;
}

/* ---- playground ---- */
function openPlayground(d){
  const setSel=h("select",{},...PLAYGROUND_SETS.map(s=>h("option",{value:s.id},s.label)));
  const result=h("div",{id:"pg-result"});
  const modal=h("div",{class:"modal",style:"max-width:560px"},
    h("div",{class:"modal-head"},h("h3",{html:`${mi("science")}Playground · ${d.name} ${d.ver}`}),h("button",{class:"modal-x",onclick:closeModal},mi("close"))),
    h("div",{class:"modal-body"},
      h("div",{class:"hint",html:`${mi("info")}Test the detector against historical interactions before assigning it. ${d.type==="instr"?"Required for AI detectors (D10).":"Optional for rule detectors."}`}),
      h("div",{class:"field",style:"margin-top:12px"},h("label",{},"Sample set"),setSel),
      h("div",{style:"display:flex;justify-content:flex-end"},h("button",{class:"cta sm",onclick:()=>runPlayground(d,PLAYGROUND_SETS.find(s=>s.id===setSel.value),result)},mi("play_arrow"),"Run")),
      result),
    h("div",{class:"modal-foot"},h("button",{class:"cta ghost sm",onclick:closeModal},"Close")));
  openModal(modal);
}
function runPlayground(d,set,result){
  result.innerHTML=`<div class="hint" style="margin-top:14px">${mi("progress_activity")}Running against ${set.n.toLocaleString()} interactions…</div>`;
  setTimeout(()=>{
    const rate=Math.max(3,Math.min(46,(d.fires%44)+6));
    const fired=Math.round(set.n*rate/100);
    result.innerHTML=`
      <div class="pg-stats">
        <div class="pg-stat"><b>${rate}%</b><span>fire rate</span></div>
        <div class="pg-stat"><b>${fired.toLocaleString()}</b><span>fired / ${set.n.toLocaleString()}</span></div>
        <div class="pg-stat"><b>~${Math.max(1,Math.round(rate/7))}%</b><span>est. false positive</span></div>
      </div>
      <div class="det-section-label">Sample hits</div>${pgSamples(0,2)}
      <div class="det-section-label">Sample misses</div>${pgSamples(4,1)}
      <div class="hint" style="margin-top:12px;color:var(--green-fg)">${mi("check_circle")}Run recorded — this detector can now be assigned to a template.</div>`;
    toast("Playground run complete","science");
  },650);
}
function pgSamples(start,n){
  const pool=[];
  Object.values(EVALUATIONS).forEach(ev=>ev.transcript.forEach(l=>{ if(l.who==="agent")pool.push({id:ev.id,text:l.text,t:l.t}); }));
  const picks=pool.slice(start,start+n);
  return picks.map(p=>`<div class="pg-sample"><span class="mono">${p.id} · ${fmtSec(p.t)}</span><div>${p.text.slice(0,96)}${p.text.length>96?"…":""}</div></div>`).join("")||`<div class="pg-sample" style="color:#999">No samples</div>`;
}

/* ---- promotion (detect first, score later) ---- */
function promoteToTemplate(d){
  const tpl=h("select",{},...["Collections v4","Outbound Sales v2","Support v3","Support Bot v3"].map(t=>h("option",{},t)));
  const cat=h("select",{},...["Compliance","Effectiveness","Experience"].map(t=>h("option",{},t)));
  const par=h("input",{value:d.tags[0]?d.tags[0]+" checks":"New parameter"});
  const wt=h("input",{type:"number",value:10});
  const modal=h("div",{class:"modal"},
    h("div",{class:"modal-head"},h("h3",{},`Promote "${d.name}" to a template`),h("button",{class:"modal-x",onclick:closeModal},mi("close"))),
    h("div",{class:"modal-body"},
      h("div",{class:"hint",html:`${mi("arrow_upward")}This Moment becomes a scored <b>&nbsp;Checkpoint</b> — the safe "detect first, score later" path.`}),
      h("div",{class:"field"},h("label",{},"Template"),tpl),
      h("div",{class:"field"},h("label",{},"Category"),cat),
      h("div",{class:"field"},h("label",{},"Parameter"),par),
      h("div",{class:"field"},h("label",{},"Checkpoint weight (%)"),wt)),
    h("div",{class:"modal-foot"},h("button",{class:"cta ghost sm",onclick:closeModal},"Cancel"),
      h("button",{class:"cta sm",onclick:()=>{closeModal();toast(`"${d.name}" promoted into ${tpl.value} (prototype)`,"arrow_upward");}},mi("check"),"Promote")));
  openModal(modal);
}

/* ---- import / migration wizard ---- */
let importStep=0;
function openImport(){
  importStep=0;
  const modal=h("div",{class:"modal",style:"max-width:620px"});
  function render(){
    modal.innerHTML="";
    const steps=["Source","Parse","Review","Publish"];
    const stepper=h("div",{class:"stepper"});
    steps.forEach((s,i)=>stepper.append(h("div",{class:"step"+(i===importStep?" active":"")+(i<importStep?" done":"")},
      h("span",{class:"step-n"},i<importStep?"✓":String(i+1)),s)));
    const b=h("div",{class:"modal-body"});
    if(importStep===0)b.append(
      h("div",{class:"hint",html:`${mi("info")}Bring the 143 detectors from the existing platform. Nothing imports into a scored template without review.`}),
      h("div",{class:"field",style:"margin-top:12px"},h("label",{},"Source"),h("select",{},h("option",{},"Legacy platform export (143 detectors)"),h("option",{},"Upload CSV / JSON"))));
    if(importStep===1)b.append(h("div",{class:"pg-stats"},
      h("div",{class:"pg-stat"},h("b",{},"143"),h("span",{},"detectors found")),
      h("div",{class:"pg-stat"},h("b",{},"128"),h("span",{},"map cleanly")),
      h("div",{class:"pg-stat"},h("b",{style:"color:var(--amber-fg)"},"15"),h("span",{},"need review"))));
    if(importStep===2){
      b.append(h("div",{class:"det-section-label"},"Review mapping — free-text prompt → three conditions"));
      const t=h("div",{class:"card table-card"});
      t.innerHTML=`<table class="tbl"><thead><tr><th>Detector</th><th>Pass</th><th>Fail</th><th>N/A</th><th>Scope</th></tr></thead><tbody>
        <tr><td>Legal-threat</td><td>${mi2("check","green")}</td><td>${mi2("check","green")}</td><td>${mi2("check","green")}</td><td class="mono">voice·agent</td></tr>
        <tr><td>Repayment-nudge</td><td>${mi2("check","green")}</td><td>${mi2("check","green")}</td><td>${mi2("priority_high","amber")}</td><td class="mono">voice·agent</td></tr>
        <tr><td>Silence-gap</td><td>${mi2("check","green")}</td><td>${mi2("priority_high","amber")}</td><td>${mi2("priority_high","amber")}</td><td class="mono">voice·both</td></tr>
      </tbody></table>`;
      b.append(t,h("div",{class:"hint",style:"margin-top:10px",html:`${mi("visibility")}All imports publish as unassigned <b>&nbsp;Moments</b> — promote them into templates once trusted.`}));
    }
    if(importStep===3)b.append(h("div",{style:"text-align:center;padding:8px"},
      h("div",{class:"stub-icon",style:"margin:0 auto 14px;width:56px;height:56px"},mi("visibility")),
      h("div",{style:"font-size:16px;font-weight:700;color:#333"},"Publish 143 detectors as Moments"),
      h("p",{style:"color:#666;font-size:13px;max-width:400px;margin:8px auto 0;line-height:1.5"},"They start observing immediately, unscored. Promote any of them to a scored checkpoint whenever you trust the fire rate.")));
    const foot=h("div",{class:"modal-foot"});
    if(importStep>0)foot.append(h("button",{class:"cta ghost sm",onclick:()=>{importStep--;render();}},mi("arrow_back"),"Back"));
    foot.append(h("div",{style:"flex:1"}));
    if(importStep<3)foot.append(h("button",{class:"cta sm",onclick:()=>{importStep++;render();}},"Next",mi("arrow_forward")));
    else foot.append(h("button",{class:"cta sm",onclick:()=>{closeModal();toast("Imported 143 detectors as Moments (prototype)","visibility");}},mi("check"),"Publish as Moments"));
    modal.append(h("div",{class:"modal-head"},h("h3",{html:`${mi("upload")}Import detectors`}),h("button",{class:"modal-x",onclick:closeModal},mi("close"))),stepper,b,foot);
  }
  render();
  openModal(modal);
}
function mi2(icon,color){ const c={green:"#28a745",amber:"#c2750a",red:"#dc3545"}[color]||"#666"; return `<span class="material-symbols-rounded" style="font-size:16px;color:${c}">${icon}</span>`; }

/* ============================================================
   QUALITY SETUP → TEMPLATE LIBRARY + EDITOR (v0.2 §4.5, §6.1)
   ============================================================ */
const templateParamCount = t => t.tree.reduce((a,c)=>a+c.params.length,0);
const templateCpCount    = t => t.tree.reduce((a,c)=>a+c.params.reduce((b,p)=>b+p.cps.length,0),0);
function cloneTemplate(t){ const c=JSON.parse(JSON.stringify(t)); c.id="TPL-new"; c.prebuilt=false; c.ver="v1"; c.campaigns=0; c.bots=0; c.lastEdited="today"; c.name=(t.prebuilt?t.name.split(" — ")[0]:t.name)+" (copy)"; return c; }
function newTemplate(){ return { id:"TPL-new", name:"New template", ver:"v1", ch:["voice"], actor:["human"], campaigns:0, bots:0, lastEdited:"today",
  tree:[{ n:"New category", w:100, params:[{ n:"New parameter", w:100, crit:false, ztp:false, cps:[] }] }] }; }
function templateValid(t){
  const near=(s)=>Math.round(s)===100;
  if(!near(t.tree.reduce((a,c)=>a+(+c.w||0),0)))return false;
  for(const c of t.tree){ if(!near(c.params.reduce((a,p)=>a+(+p.w||0),0)))return false;
    for(const p of c.params){ if(!near(p.cps.reduce((a,cp)=>a+(+cp.w||0),0)))return false; } }
  return true;
}

function renderTemplateLibrary(c){
  c.innerHTML="";
  c.append(h("div",{class:"filterbar"},
    h("div",{class:"search"},mi("search"),h("input",{placeholder:"Search templates…",oninput:e=>{const q=e.target.value.toLowerCase();document.querySelectorAll("#tpl-grid .tpl-card").forEach(el=>el.style.display=el.dataset.name.includes(q)?"":"none");}})),
    h("div",{style:"flex:1"}),
    h("button",{class:"cta sm",onclick:()=>openTemplateEditor(newTemplate())},mi("add"),"New template")));
  c.append(h("div",{class:"det-section-label"},"Your templates"));
  const grid=h("div",{class:"tpl-grid",id:"tpl-grid"});
  TEMPLATES.forEach(t=>grid.append(templateCard(t,false)));
  c.append(grid);
  c.append(h("div",{class:"det-section-label"},"Prebuilt starters — clone to customize"));
  const pg=h("div",{class:"tpl-grid"});
  PREBUILT_TEMPLATES.forEach(t=>pg.append(templateCard(t,true)));
  c.append(pg);
}
function metaItem(icon,text){ return h("span",{class:"tpl-mi",html:`${mi(icon)}${text}`}); }
function templateCard(t,prebuilt){
  const used=(t.campaigns||0)+(t.bots||0);
  const card=h("div",{class:"tpl-card"});
  card.dataset.name=t.name.toLowerCase();
  card.append(
    h("div",{class:"tpl-card-top"},
      h("div",{},h("div",{class:"tpl-name"},t.name," ",h("span",{class:"mono",style:"color:#999;font-weight:500;font-size:12px"},t.ver)),
        h("div",{style:"margin-top:7px"},h("span",{html:scopeBadges({ch:t.ch,actor:t.actor})}))),
      prebuilt?h("span",{class:"chip purple",style:"padding:2px 8px"},"Prebuilt"):h("span",{class:"chip green",style:"padding:2px 8px"},"Live")),
    h("div",{class:"tpl-meta"},
      metaItem("category","${n} categories".replace("${n}",t.tree.length)),
      metaItem("tune","${n} parameters".replace("${n}",templateParamCount(t))),
      metaItem("fact_check","${n} checkpoints".replace("${n}",templateCpCount(t)))),
    h("div",{class:"tpl-usage"},prebuilt?"Ready to clone into your library":`Used by ${t.campaigns} campaign${t.campaigns!==1?"s":""}${t.bots?` · ${t.bots} bot${t.bots!==1?"s":""}`:""}`),
    h("div",{class:"tpl-actions"},
      prebuilt
        ? h("button",{class:"cta sm",onclick:()=>openTemplateEditor(cloneTemplate(t))},mi("content_copy"),"Clone to customize")
        : h("button",{class:"cta ghost sm",onclick:()=>openTemplateEditor(t)},mi("edit"),"Edit"),
      prebuilt?null:h("button",{class:"cta ghost sm",onclick:()=>openTemplateEditor(cloneTemplate(t))},mi("content_copy"),"Clone"),
      prebuilt?null:h("button",{class:"cta ghost sm",style:used>0?"opacity:.55;cursor:not-allowed":"",
        onclick:()=>{ if(used>0){toast(`Archive blocked — assigned to ${t.campaigns} campaign(s)${t.bots?` / ${t.bots} bot(s)`:""}. Unassign first.`,"lock");return;} toast("Template archived (prototype)","archive"); }},mi("archive"),"Archive"))
  );
  return card;
}

/* ---- three-level tree editor ---- */
let editorTpl=null;
function openTemplateEditor(t){
  editorTpl=JSON.parse(JSON.stringify(t));
  current="quality"; setNavActive("quality");
  view.innerHTML="";
  view.append(h("div",{class:"breadcrumb"},
    h("a",{onclick:()=>{qsTab="templates";renderQuality();}},"Quality Setup"),mi("chevron_right"),
    h("a",{onclick:()=>{qsTab="templates";renderQuality();}},"Templates"),mi("chevron_right"),
    h("span",{},editorTpl.name)));
  const head=h("div",{class:"eval-head"});
  head.append(h("div",{class:"eval-head-top"},
    h("input",{class:"tpl-title-input",value:editorTpl.name,oninput:e=>editorTpl.name=e.target.value}),
    h("span",{class:"mono",style:"color:#999"},editorTpl.ver),
    h("span",{html:scopeBadges({ch:editorTpl.ch,actor:editorTpl.actor})}),
    h("div",{class:"eval-head-actions"},
      h("button",{class:"cta ghost sm",onclick:()=>{qsTab="templates";renderQuality();}},mi("arrow_back"),"Back"),
      h("button",{class:"cta sm",onclick:openSaveDialog},mi("save"),"Save template"))));
  const used=(editorTpl.campaigns||0)+(editorTpl.bots||0);
  head.append(h("div",{class:"tpl-blast",html:`${mi("warning")}Blast radius — changes affect <b>&nbsp;${used}</b> assigned campaign/bot${used!==1?"s":""} using this template.`}));
  head.append(h("div",{class:"validate-bar"},h("span",{html:`${mi("balance")}Weights must total 100% at every level`}),
    h("span",{},"Categories:"),h("span",{class:"vchip",id:"catsum"})));
  view.append(head);
  const treeWrap=h("div",{id:"tpl-tree"}); view.append(treeWrap);
  drawTree(treeWrap);
  validateAll();
}
function weightInput(obj,cb){
  const inp=h("input",{class:"w-input",type:"number",min:"0",max:"100"}); inp.value=obj.w;
  inp.oninput=e=>{ obj.w=parseFloat(e.target.value)||0; cb(); };
  return h("span",{class:"w-wrap"},inp,h("span",{class:"w-pct"},"%"));
}
function drawTree(wrap){
  wrap.innerHTML="";
  editorTpl.tree.forEach((cat,i)=>{
    const catEl=h("div",{class:"tcat"});
    catEl.append(h("div",{class:"tcat-head"},
      expBtn(catEl),
      h("input",{class:"lvl-name cat",value:cat.n,oninput:e=>cat.n=e.target.value}),
      h("span",{class:"lvl-label"},"Category weight"),weightInput(cat,validateAll),
      h("span",{class:"vchip small",id:`psum-cat-${i}`,title:"Parameters must total 100%"}),
      h("button",{class:"icon-mini",title:"Add parameter",onclick:()=>{cat.params.push({n:"New parameter",w:0,crit:false,ztp:false,cps:[]});drawTree(wrap);validateAll();}},mi("add")),
      h("button",{class:"icon-mini danger",title:"Remove category",onclick:()=>{editorTpl.tree.splice(i,1);drawTree(wrap);validateAll();}},mi("delete"))
    ));
    const pbody=h("div",{class:"tcat-body"});
    // ZTP params pinned to top (D8)
    const order=[...cat.params.keys()].sort((a,b)=>(cat.params[b].ztp?1:0)-(cat.params[a].ztp?1:0));
    order.forEach(j=>{
      const p=cat.params[j];
      const pEl=h("div",{class:"tparam"+(p.ztp?" ztp":"")});
      pEl.append(h("div",{class:"tparam-head"},
        expBtn(pEl),
        h("input",{class:"lvl-name",value:p.n,oninput:e=>p.n=e.target.value}),
        p.ztp?h("span",{class:"chip red",style:"padding:1px 7px"},"ZTP"):null,
        p.crit?h("span",{class:"crit"},"2× critical"):null,
        h("div",{style:"flex:1"}),
        h("label",{class:"mini-toggle"},checkbox(p.crit,v=>{p.crit=v;drawTree(wrap);}),"Critical"),
        h("label",{class:"mini-toggle"},checkbox(p.ztp,v=>{p.ztp=v;drawTree(wrap);validateAll();}),"ZTP"),
        h("span",{class:"lvl-label"},"weight"),weightInput(p,validateAll),
        h("span",{class:"vchip small",id:`cpsum-${i}-${j}`,title:"Checkpoints must total 100%"}),
        h("button",{class:"icon-mini danger",title:"Remove parameter",onclick:()=>{cat.params.splice(j,1);drawTree(wrap);validateAll();}},mi("delete"))
      ));
      const cbody=h("div",{class:"tparam-body"});
      p.cps.forEach((cp,k)=>cbody.append(h("div",{class:"tcp"},
        h("span",{class:"material-symbols-rounded",style:"font-size:16px;color:#7168a5"},"fact_check"),
        h("span",{class:"tcp-name"},cp.det),
        h("span",{html:typeChip(cp.ty)}),
        h("div",{style:"flex:1"}),
        h("button",{class:"tcp-na"+(cp.na?" set":""),title:cp.na||"Configure not-applicable rule",onclick:()=>editNaRule(cp,wrap)},mi("rule"),cp.na?"n/a rule set":"n/a rule"),
        h("span",{class:"lvl-label"},"weight"),weightInput(cp,validateAll),
        h("button",{class:"icon-mini danger",title:"Remove checkpoint",onclick:()=>{p.cps.splice(k,1);drawTree(wrap);validateAll();}},mi("close"))
      )));
      cbody.append(h("button",{class:"add-cp",onclick:()=>openDetectorPicker(p,wrap)},mi("add"),"Add checkpoint from Detector Library"));
      pEl.append(cbody);
      pbody.append(pEl);
    });
    catEl.append(pbody);
    wrap.append(catEl);
  });
  wrap.append(h("button",{class:"add-cat",onclick:()=>{editorTpl.tree.push({n:"New category",w:0,params:[]});drawTree(wrap);validateAll();}},mi("add"),"Add category"));
}
function expBtn(el){ return h("button",{class:"tree-exp",onclick:e=>{el.classList.toggle("collapsed");e.currentTarget.querySelector(".material-symbols-rounded").textContent=el.classList.contains("collapsed")?"chevron_right":"expand_more";}},mi("expand_more")); }
function checkbox(on,cb){ const i=h("input",{type:"checkbox"}); i.checked=on; i.onchange=e=>cb(e.target.checked); return i; }
function validateAll(){
  const mark=(id,sum)=>{const el=document.getElementById(id);if(!el)return;const ok=Math.round(sum)===100;el.textContent=`${+sum.toFixed(1)}%`;el.classList.remove("ok","bad");el.classList.add(ok?"ok":"bad");};
  let cat=0;
  editorTpl.tree.forEach((c,i)=>{ cat+=(+c.w||0); let ps=0;
    c.params.forEach((p,j)=>{ ps+=(+p.w||0); let cs=0; p.cps.forEach(cp=>cs+=(+cp.w||0)); mark(`cpsum-${i}-${j}`,cs); });
    mark(`psum-cat-${i}`,ps);
  });
  mark("catsum",cat);
}
function editNaRule(cp,wrap){
  const ta=h("textarea",{rows:3,placeholder:"When does this checkpoint not apply? (excluded from the parameter denominator)"}); ta.value=cp.na||"";
  const modal=h("div",{class:"modal"},
    h("div",{class:"modal-head"},h("h3",{},"Not-applicable rule"),h("button",{class:"modal-x",onclick:closeModal},mi("close"))),
    h("div",{class:"modal-body"},
      h("div",{style:"font-size:13px;font-weight:600;color:#333;margin-bottom:12px"},cp.det),
      h("div",{class:"field"},h("label",{},"n/a condition"),ta),
      h("div",{class:"hint",html:`${mi("info")}When true, this checkpoint is excluded from the denominator — not counted as a fail.`})),
    h("div",{class:"modal-foot"},h("button",{class:"cta ghost sm",onclick:closeModal},"Cancel"),
      h("button",{class:"cta sm",onclick:()=>{cp.na=ta.value.trim();closeModal();drawTree(wrap);}},mi("check"),"Save rule")));
  openModal(modal);
}
function openDetectorPicker(p,wrap){
  const list=h("div",{class:"picker-list"});
  const scopeCh=editorTpl.ch, scopeAc=editorTpl.actor;
  function draw(q){
    list.innerHTML="";
    const rows=DETECTORS.filter(d=>{
      if(q&&!(d.name.toLowerCase().includes(q)||d.tags.join().toLowerCase().includes(q)))return false;
      const inScope=d.ch.some(x=>scopeCh.includes(x))&&d.actor.some(x=>scopeAc.includes(x));
      return inScope;
    });
    if(!rows.length)list.append(h("div",{style:"padding:16px;text-align:center;color:#999;font-size:13px"},"No detectors match this template's scope."));
    rows.forEach(d=>list.append(h("div",{class:"picker-row"},
      h("div",{style:"flex:1"},h("div",{style:"font-weight:600;color:#333;font-size:13px"},`${d.name} ${d.ver}`),
        h("div",{style:"font-size:11px;color:#666;margin-top:2px"},`${d.tags.join(" · ")} · ${scopeBadgesText(d)}`)),
      h("span",{html:typeChip(d.type)}),
      d.orr>=OVERRIDE_THRESHOLD?h("span",{class:"chip red",style:"padding:1px 6px"},`${d.orr}%`):null,
      h("button",{class:"cta sm",onclick:()=>{ p.cps.push({det:`${d.name} ${d.ver}`,ty:d.type,w:0,na:""}); closeModal(); drawTree(wrap); validateAll(); toast(`Added ${d.name} — set its weight`,"add"); }},mi("add"),"Add"))));
  }
  const modal=h("div",{class:"modal",style:"max-width:580px"},
    h("div",{class:"modal-head"},h("h3",{html:`${mi("fact_check")}Add checkpoint from library`}),h("button",{class:"modal-x",onclick:closeModal},mi("close"))),
    h("div",{class:"modal-body"},
      h("div",{class:"hint",html:`${mi("info")}Checkpoints are always picked from the Detector Library — never authored here (one authoring surface). Showing detectors in this template's scope.`}),
      h("div",{class:"search",style:"margin:12px 0;max-width:none"},mi("search"),h("input",{placeholder:"Search detectors…",oninput:e=>draw(e.target.value.toLowerCase())})),
      list),
    h("div",{class:"modal-foot"},h("button",{class:"cta ghost sm",onclick:closeModal},"Close")));
  draw("");
  openModal(modal);
}
function scopeBadgesText(d){ return d.ch.map(c=>c).join("/")+" · "+d.actor.map(a=>a==="bot"?"bot":"agent").join("/"); }
function openSaveDialog(){
  const valid=templateValid(editorTpl);
  let choice="future";
  const opt=(val,title,desc)=>h("label",{class:"radio-card"+(val===choice?" sel":""),"data-v":val,
    onclick:()=>{choice=val;document.querySelectorAll(".radio-card").forEach(r=>r.classList.toggle("sel",r.dataset.v===val));}},
    h("div",{class:"radio-dot"}),h("div",{},h("div",{style:"font-weight:600;color:#333;font-size:13px"},title),h("div",{style:"font-size:12px;color:#666;margin-top:2px"},desc)));
  const nextVer="v"+((parseInt(editorTpl.ver.replace(/\D/g,""),10)||1)+1);
  const modal=h("div",{class:"modal",style:"max-width:520px"},
    h("div",{class:"modal-head"},h("h3",{},`Save template — ${nextVer}`),h("button",{class:"modal-x",onclick:closeModal},mi("close"))),
    h("div",{class:"modal-body"},
      valid?h("div",{class:"hint",style:"color:var(--green-fg)",html:`${mi("check_circle")}All weights total 100% at every level.`})
           :h("div",{class:"hint",style:"color:var(--red-fg)",html:`${mi("error")}Some levels don't total 100% — fix the red weight chips before this scores correctly.`}),
      h("div",{class:"det-section-label",style:"margin-top:14px"},"Versioning"),
      opt("future","Apply to future evaluations only","New evaluations use this version. Existing scores are left untouched. (Default)"),
      opt("historical","Re-evaluate historical","Runs an explicit job — est. ~128,000 interactions · ~3.5 hrs · additional compute cost.")),
    h("div",{class:"modal-foot"},h("button",{class:"cta ghost sm",onclick:closeModal},"Cancel"),
      h("button",{class:"cta sm",onclick:()=>{closeModal();qsTab="templates";renderQuality();
        toast(choice==="historical"?`Saved ${nextVer} · re-evaluation job queued (prototype)`:`Saved ${nextVer} · applies to future evaluations`,"save");}},mi("check"),`Save ${nextVer}`)));
  openModal(modal);
}

/* ============================================================
   QUALITY SETUP → ASSIGNMENT · SAMPLING · DICTIONARIES
   ============================================================ */
function tplSelect(val,allowDefault){
  const sel=h("select",{class:"tpl-select",onchange:e=>toast(e.target.value?`Assigned ${e.target.value} (prototype)`:"Reset to default (prototype)","check")});
  if(allowDefault)sel.append(h("option",{value:""},"— use default —"));
  ALL_TEMPLATE_NAMES.forEach(n=>sel.append(h("option",{value:n},n)));
  sel.value=val||"";
  return sel;
}
function renderAssignment(c){
  c.append(h("div",{class:"hint",style:"margin-bottom:14px",html:`${mi("grid_view")}Flat assignment — Campaign/Bot × Channel × Actor → Template. No inheritance or overrides. A <b>&nbsp;default per channel/actor</b> ensures nothing goes unscored.`}));
  const dc=h("div",{class:"card",style:"margin-bottom:16px"});
  dc.append(h("div",{class:"card-head"},h("h3",{},"Default templates"),h("span",{style:"font-size:11px;color:#999"},"used when no explicit assignment exists")));
  const dgrid=h("div",{class:"default-grid"});
  ASSIGNMENTS.defaults.forEach(d=>dgrid.append(h("div",{class:"default-cell"},
    h("div",{class:"dc-scope",html:`${chanBadge(d.channel)} ${actorBadge(d.actor)}`}),
    tplSelect(d.template,false))));
  dc.append(dgrid); c.append(dc);

  const card=h("div",{class:"card table-card"});
  card.append(h("div",{class:"card-head"},h("h3",{},"Assignments"),
    h("button",{class:"cta sm",onclick:()=>toast("New assignment (prototype)","add")},mi("add"),"New assignment")));
  const tbl=h("table",{class:"tbl"}); tbl.innerHTML=`<thead><tr><th>Unit</th><th>Type</th><th>Channel</th><th>Actor</th><th>Template</th></tr></thead>`;
  const tb=h("tbody");
  ASSIGNMENTS.rows.forEach(r=>{
    const tr=h("tr");
    tr.innerHTML=`<td><b style="color:#333">${r.unit}</b></td>
      <td><span class="chip ${r.type==="Bot"?"blue":"purple"}" style="padding:2px 8px">${r.type}</span></td>
      <td>${chanBadge(r.channel)}</td>
      <td>${actorBadge(r.actor)}</td>
      <td class="tpl-cell">${r.template?"":'<span class="chip neutral" style="padding:2px 7px;margin-right:6px">uses default</span>'}</td>`;
    tr.querySelector(".tpl-cell").append(tplSelect(r.template,true));
    tb.append(tr);
  });
  tbl.append(tb); card.append(tbl); c.append(card);
}

function miniMetric(lab,val,sub){ return h("div",{class:"metric"},h("div",{class:"label"},lab),h("div",{class:"val"},String(val)),h("div",{class:"foot"},h("span",{},sub))); }
function renderSamplingRules(c){
  c.append(h("div",{class:"hint",style:"margin-bottom:14px",html:`${mi("rule")}A percentage of passes, fails, and ZTP interactions is routed to human audit, scoped by campaign/channel with an auditor pool.`}));
  const total=SAMPLING_RULES.reduce((a,r)=>a+sampleVolume(r),0);
  c.append(h("div",{class:"metrics",style:"grid-template-columns:repeat(3,1fr);margin-bottom:16px"},
    miniMetric("Active rules",SAMPLING_RULES.length,"scopes"),
    miniMetric("Est. audits / day",total.toLocaleString(),"across all rules"),
    miniMetric("Auditor pools",new Set(SAMPLING_RULES.map(r=>r.pool)).size,"assigned")));
  const card=h("div",{class:"card table-card"});
  card.append(h("div",{class:"card-head"},h("h3",{},"Sampling rules"),
    h("button",{class:"cta sm",onclick:openSamplingRule},mi("add"),"New rule")));
  const tbl=h("table",{class:"tbl"}); tbl.innerHTML=`<thead><tr><th>Scope</th><th>% passes</th><th>% fails</th><th>% ZTP</th><th>Auditor pool</th><th>Est. audits/day</th></tr></thead>`;
  const tb=h("tbody");
  SAMPLING_RULES.forEach(r=>{
    const tr=h("tr");
    tr.innerHTML=`<td style="font-weight:600;color:#333;font-size:12.5px">${r.scope}</td>
      <td class="mono">${r.passPct}%</td><td class="mono">${r.failPct}%</td>
      <td><span class="chip red" style="padding:2px 7px">${r.ztpPct}%</span></td>
      <td style="font-size:12.5px;color:#333">${r.pool}</td>
      <td class="mono" style="font-weight:700;color:#333">${sampleVolume(r).toLocaleString()}</td>`;
    tb.append(tr);
  });
  tbl.append(tb); card.append(tbl); c.append(card);
}
function openSamplingRule(){
  const base={pass:3000,fail:600,ztp:40};
  const pass=h("input",{type:"number",value:"5",min:"0",max:"100"}),
        fail=h("input",{type:"number",value:"20",min:"0",max:"100"}),
        ztp=h("input",{type:"number",value:"100",min:"0",max:"100"});
  const vol=h("b",{id:"sr-vol"},"0");
  const upd=()=>{ vol.textContent=Math.round(base.pass*(+pass.value||0)/100+base.fail*(+fail.value||0)/100+base.ztp*(+ztp.value||0)/100).toLocaleString(); };
  [pass,fail,ztp].forEach(i=>i.oninput=upd);
  const modal=h("div",{class:"modal",style:"max-width:480px"},
    h("div",{class:"modal-head"},h("h3",{},"New sampling rule"),h("button",{class:"modal-x",onclick:closeModal},mi("close"))),
    h("div",{class:"modal-body"},
      h("div",{class:"field"},h("label",{},"Scope"),h("select",{},h("option",{},"Collections · HDFC · voice"),h("option",{},"Sales · Airtel · voice"),h("option",{},"Support · ICICI · all"),h("option",{},"All bots · all channels"))),
      h("div",{style:"display:flex;gap:10px"},
        h("div",{class:"field",style:"flex:1"},h("label",{},"% passes"),pass),
        h("div",{class:"field",style:"flex:1"},h("label",{},"% fails"),fail),
        h("div",{class:"field",style:"flex:1"},h("label",{},"% ZTP"),ztp)),
      h("div",{class:"field"},h("label",{},"Auditor pool"),h("select",{},h("option",{},"Collections pool (4)"),h("option",{},"Sales pool (3)"),h("option",{},"Support pool (5)"),h("option",{},"Bot QA pool (2)"))),
      h("div",{class:"pg-stat",style:"margin-top:6px"},vol,h("span",{},"est. audits / day"))),
    h("div",{class:"modal-foot"},h("button",{class:"cta ghost sm",onclick:closeModal},"Cancel"),
      h("button",{class:"cta sm",onclick:()=>{closeModal();toast("Sampling rule created (prototype)","check");}},mi("check"),"Create rule")));
  openModal(modal); upd();
}

let dictLang="English";
function renderDictionaries(c){
  c.append(h("div",{class:"hint",style:"margin-bottom:14px",html:`${mi("menu_book")}Per-language profanity lists with severity L1–L4. Tenant lists <b>&nbsp;override</b> global platform lists; add your own <b>&nbsp;custom</b> terms.`}));
  const tabs=h("div",{class:"lens-tabs"});
  DICTIONARIES.languages.forEach(l=>tabs.append(h("button",{class:"lens"+(l===dictLang?" active":""),onclick:()=>{dictLang=l;renderQuality();}},mi("translate"),l)));
  c.append(tabs);
  const data=DICTIONARIES.data[dictLang];
  const grid=h("div",{style:"display:flex;flex-direction:column;gap:14px"});
  SEVERITY.forEach(([tier,name,tone])=>{
    const card=h("div",{class:"card"});
    card.append(h("div",{class:"card-head"},
      h("h3",{html:`<span class="chip ${tone}" style="padding:2px 8px;margin-right:8px">${tier}</span>${name}`}),
      h("span",{style:"font-size:11px;color:#999"},`${(data[tier]||[]).length} terms`)));
    const body=h("div",{class:"dict-body"});
    (data[tier]||[]).forEach((w,i)=>body.append(h("span",{class:"dict-chip src-"+w.src},
      w.src!=="global"?h("span",{class:"src-tag"},w.src):null, w.t,
      h("button",{onclick:()=>{data[tier].splice(i,1);renderQuality();}},mi("close")))));
    body.append(h("input",{class:"phrase-add",placeholder:"add term + Enter",
      onkeydown:e=>{if(e.key==="Enter"&&e.target.value.trim()){data[tier].push({t:e.target.value.trim(),src:"custom"});renderQuality();}}}));
    card.append(body); grid.append(card);
  });
  c.append(grid);
}

/* ---------- Context: standing instructions + uploaded / pasted context ---------- */
let qsContext={
  instructions:"Prioritise empathy and compliance over speed. Treat any competitor-pricing mention as a compliance risk, and flag guaranteed-savings language as a critical breach. Assume collections calls unless the campaign says otherwise.",
  items:[
    {kind:"file",name:"Collections playbook v3.pdf",meta:"1.8 MB"},
    {kind:"file",name:"Approved-offer matrix — Q3.xlsx",meta:"240 KB"},
    {kind:"text",name:"Refund & cancellation policy",meta:"84 words",body:"Refunds are processed within 7 business days. Agents must never promise same-day refunds or waive cancellation fees without a supervisor override, and should read the standard disclosure before confirming any change."}
  ]
};
function fmtBytes(b){if(b<1024)return b+" B";if(b<1048576)return Math.round(b/1024)+" KB";return (b/1048576).toFixed(1)+" MB";}

function renderContext(c){
  c.append(h("div",{class:"hint",style:"margin-bottom:14px",html:`${mi("psychology")}Give the evaluator standing <b>&nbsp;instructions</b> and business <b>&nbsp;context</b> — uploaded documents or pasted text — that every evaluation on this tenant can draw on.`}));

  /* ---- Instructions ---- */
  const insCard=h("div",{class:"card",style:"margin-bottom:16px"});
  insCard.append(h("div",{class:"card-head"},
    h("h3",{html:`<span class="material-symbols-rounded" style="vertical-align:-4px;margin-right:6px;color:var(--table-purple)">edit_note</span>Evaluation instructions`}),
    h("span",{style:"font-size:11px;color:#999"},"Applied to every evaluation")));
  const insBody=h("div",{style:"padding:14px 16px"});
  insBody.append(h("div",{class:"field",style:"margin:0"},
    h("textarea",{rows:5,placeholder:"e.g. Prioritise empathy on collections calls. Treat any competitor-pricing mention as a compliance risk…",
      oninput:e=>{qsContext.instructions=e.target.value;}}, qsContext.instructions)));
  const sugg=["Flag guaranteed-savings claims","Require consent before pitch","Penalise dead air > 10s","Reward proactive disclosures"];
  const chips=h("div",{style:"display:flex;flex-wrap:wrap;gap:8px;margin-top:10px"});
  sugg.forEach(s=>chips.append(h("button",{class:"pill",onclick:()=>{qsContext.instructions=(qsContext.instructions.trim()?qsContext.instructions.trim()+"\n• ":"• ")+s;renderQuality();}},mi("add"),s)));
  insBody.append(chips);
  insBody.append(h("div",{style:"display:flex;align-items:center;gap:12px;margin-top:14px;flex-wrap:wrap"},
    h("button",{class:"cta sm",onclick:()=>toast("Instructions saved (prototype)","check_circle")},mi("save"),"Save instructions"),
    h("span",{class:"hint",style:"margin:0"},h("span",{class:"material-symbols-rounded"},"info"),"These guide the AI evaluator and are added to the model prompt.")));
  insCard.append(insBody);
  c.append(insCard);

  /* ---- Context sources ---- */
  const ctxCard=h("div",{class:"card"});
  ctxCard.append(h("div",{class:"card-head"},
    h("h3",{html:`<span class="material-symbols-rounded" style="vertical-align:-4px;margin-right:6px;color:var(--table-purple)">library_books</span>Context`}),
    h("span",{style:"font-size:11px;color:#999"},`${qsContext.items.length} source${qsContext.items.length!==1?"s":""}`)));
  const ctxBody=h("div",{style:"padding:14px 16px"});

  // upload via a real (hidden) file picker so the actual filename shows
  const fileInput=h("input",{type:"file",multiple:true,style:"display:none",
    onchange:e=>{[...e.target.files].forEach(f=>qsContext.items.push({kind:"file",name:f.name,meta:fmtBytes(f.size)}));renderQuality();}});
  ctxBody.append(fileInput);
  ctxBody.append(h("div",{class:"dropzone",onclick:()=>fileInput.click()},
    h("span",{class:"material-symbols-rounded"},"upload_file"),
    h("div",{style:"font-size:14px;font-weight:600;color:#333;margin-top:8px"},"Upload context files"),
    h("div",{style:"font-size:12px;color:#999;margin-top:4px"},"PDF · DOCX · TXT · CSV — drag here or click to browse")));

  ctxBody.append(h("div",{class:"ctx-or"},"or add text"));

  const ctxLabel=h("input",{placeholder:"Label (optional) — e.g. Refund policy"});
  const ctxText=h("textarea",{rows:3,placeholder:"Paste context — product sheets, policies, campaign notes, escalation rules…"});
  ctxBody.append(h("div",{class:"field",style:"margin:0"},ctxLabel));
  ctxBody.append(h("div",{class:"field",style:"margin-top:10px"},ctxText));
  ctxBody.append(h("div",{style:"margin-top:2px"},
    h("button",{class:"cta ghost sm",onclick:()=>{
      const body=ctxText.value.trim(); if(!body){toast("Add some context text first","info");return;}
      const words=body.split(/\s+/).filter(Boolean).length;
      qsContext.items.push({kind:"text",name:ctxLabel.value.trim()||"Text context",meta:words+" word"+(words!==1?"s":""),body});
      renderQuality();
    }},mi("add"),"Add context")));

  ctxBody.append(h("div",{style:"font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--faint);margin:18px 0 2px"},"Added context"));
  const list=h("div",{class:"ctx-list"});
  if(!qsContext.items.length){
    list.append(h("div",{class:"ctx-empty"},"No context yet — upload a file or paste text above."));
  } else qsContext.items.forEach((it,i)=>{
    const preview=it.body?" · "+it.body.slice(0,80).replace(/\s+/g," ")+(it.body.length>80?"…":""):"";
    list.append(h("div",{class:"ctx-item kind-"+it.kind},
      h("span",{class:"ctx-ic material-symbols-rounded"}, it.kind==="file"?"description":"sticky_note_2"),
      h("div",{class:"ctx-main"},
        h("div",{class:"ctx-name"}, it.name),
        h("div",{class:"ctx-meta"}, it.kind==="file"? it.meta+" · uploaded document" : it.meta+preview)),
      h("button",{class:"ctx-del",title:"Remove",onclick:()=>{qsContext.items.splice(i,1);renderQuality();}}, mi("close"))));
  });
  ctxBody.append(list);
  ctxCard.append(ctxBody);
  c.append(ctxCard);
}

/* ============================================================
   DATA & INGESTION (v0.1 §4.6) — Sources · Upload · Runs · Monitor
   ============================================================ */
let dataTab="sources";
function renderData(){
  view.innerHTML="";
  view.append(h("div",{class:"page-head"},
    h("div",{},h("div",{class:"page-title"},"Data & Ingestion"),
      h("div",{class:"page-sub"},"Sources, uploads, evaluation runs, and processing health")),
    h("div",{})));
  const subtabs=[["sources","Sources","hub"],["upload","Upload","upload_file"],["runs","Evaluation runs","play_circle"],["monitor","Processing monitor","monitor_heart"]];
  const tabbar=h("div",{class:"lens-tabs"});
  subtabs.forEach(([id,label,icon])=>tabbar.append(
    h("button",{class:"lens"+(id===dataTab?" active":""),onclick:()=>{dataTab=id;renderData();}},mi(icon),label)));
  view.append(tabbar);
  const c=h("div",{}); view.append(c);
  ({sources:renderSources,upload:renderUpload,runs:renderRuns,monitor:renderMonitor}[dataTab]||renderSources)(c);
}
const SRC_STATUS={connected:["green","Connected","cloud_done"],degraded:["amber","Degraded","cloud_queue"],error:["red","Error","cloud_off"]};
const RUN_STATUS={completed:["green","Completed"],running:["blue","Running"],queued:["neutral","Queued"],failed:["red","Failed"]};

function renderSources(c){
  c.append(h("div",{class:"hint",style:"margin-bottom:14px",html:`${mi("hub")}API connectors, storage buckets, and manual uploads — with per-source health.`}));
  const grid=h("div",{class:"tpl-grid"});
  SOURCES.forEach(s=>{
    const st=SRC_STATUS[s.status];
    const card=h("div",{class:"tpl-card"});
    card.append(
      h("div",{class:"tpl-card-top"},
        h("div",{style:"display:flex;align-items:center;gap:10px"},
          h("span",{class:`src-dot ${s.status}`}),
          h("div",{},h("div",{class:"tpl-name"},s.name),h("div",{style:"font-size:12px;color:#666;margin-top:2px"},s.type))),
        h("span",{class:`chip ${st[0]}`,style:"padding:2px 8px",html:`${mi(st[2])}${st[1]}`})),
      h("div",{class:"tpl-meta"},metaItem("schedule",`synced ${s.lastSync}`),metaItem("show_chart",s.volume)),
      s.detail?h("div",{class:"hint",style:`margin:0;color:var(--${s.status==="error"?"red":"amber"}-fg)`,html:`${mi("info")}${s.detail}`}):null,
      h("div",{class:"tpl-actions"},
        s.status==="error"
          ? h("button",{class:"cta sm",onclick:()=>toast("Reconnecting source (prototype)","sync")},mi("sync"),"Reconnect")
          : h("button",{class:"cta ghost sm",onclick:()=>toast(`Syncing ${s.name} (prototype)`,"sync")},mi("sync"),"Sync now"),
        h("button",{class:"cta ghost sm",onclick:()=>toast("Connection test passed (prototype)","check_circle")},mi("wifi_tethering"),"Test")));
    grid.append(card);
  });
  c.append(grid);
}

function renderUpload(c){
  c.append(h("div",{class:"hint",style:"margin-bottom:14px",html:`${mi("upload_file")}Bulk-upload recordings or chat exports, map them to client / campaign / agent / channel / actor, then validate before queueing.`}));
  c.append(h("div",{class:"dropzone",onclick:()=>toast("File picker (prototype)","upload_file")},
    h("span",{class:"material-symbols-rounded"},"cloud_upload"),
    h("div",{style:"font-size:14px;font-weight:600;color:#333;margin-top:8px"},"Drag files here or click to browse"),
    h("div",{style:"font-size:12px;color:#999;margin-top:4px"},"WAV · MP3 · JSON · CSV · up to 2 GB per batch")));
  // mapping
  const map=h("div",{class:"card",style:"margin:16px 0"});
  map.append(h("div",{class:"card-head"},h("h3",{},"Mapping"),h("span",{style:"font-size:11px;color:#999"},"auto-detected from filename where possible")));
  const grid=h("div",{class:"map-grid"});
  [["Client",["HDFC Bank","ICICI Bank","Airtel"]],["Campaign",["Collections · HDFC","Support · ICICI","Sales · Airtel Postpaid"]],
   ["Default agent",["— from file —","Rahul Verma","Deepa Rao"]],["Channel",["Auto-detect","voice","whatsapp","sms","email"]],["Actor",["Auto-detect","human","bot"]]].forEach(([lab,opts])=>
    grid.append(h("div",{class:"field",style:"margin:0"},h("label",{},lab),h("select",{},...opts.map(o=>h("option",{},o))))));
  map.append(grid); c.append(map);
  // validation preview
  const okN=UPLOAD_PREVIEW.filter(r=>r.status==="valid").length,
        warnN=UPLOAD_PREVIEW.filter(r=>r.status==="warn").length,
        errN=UPLOAD_PREVIEW.filter(r=>r.status==="error").length;
  const card=h("div",{class:"card table-card"});
  card.append(h("div",{class:"card-head"},h("h3",{},"Validation preview"),
    h("span",{html:`<span class="chip green" style="padding:2px 8px;margin-left:4px">${okN} valid</span> <span class="chip amber" style="padding:2px 8px">${warnN} warning</span> <span class="chip red" style="padding:2px 8px">${errN} error</span>`})));
  const tbl=h("table",{class:"tbl"}); tbl.innerHTML=`<thead><tr><th>File</th><th>Client</th><th>Campaign</th><th>Agent</th><th>Channel</th><th>Actor</th><th>Status</th></tr></thead>`;
  const tb=h("tbody");
  UPLOAD_PREVIEW.forEach(r=>{
    const sc=r.status==="valid"?'<span class="chip green" style="padding:2px 8px">Valid</span>':r.status==="warn"?'<span class="chip amber" style="padding:2px 8px">Needs mapping</span>':'<span class="chip red" style="padding:2px 8px">Unsupported</span>';
    tb.append(h("tr",{html:`<td class="mono" style="font-size:12px">${r.file}</td><td>${r.client}</td><td>${r.campaign}</td><td>${r.agent}</td>
      <td>${r.channel==="—"?"—":chanBadge(r.channel)}</td><td>${r.actor==="—"?"—":actorBadge(r.actor)}</td><td>${sc}</td>`}));
  });
  tbl.append(tb); card.append(tbl);
  card.append(h("div",{class:"tbl-foot"},h("span",{html:`Ready to queue <b>${okN}</b> valid file${okN!==1?"s":""}`}),
    h("button",{class:"cta sm",onclick:()=>toast(`Queued ${okN} files for ingestion (prototype)`,"check")},mi("check"),`Upload & queue ${okN}`)));
  c.append(card);
}

function renderRuns(c){
  const running=RUNS.filter(r=>r.status==="running").length, queued=RUNS.filter(r=>r.status==="queued").length,
        done=RUNS.filter(r=>r.status==="completed").length, failed=RUNS.filter(r=>r.status==="failed").length;
  c.append(h("div",{class:"metrics",style:"grid-template-columns:repeat(4,1fr);margin-bottom:16px"},
    miniMetric("Running",running,"in progress"),miniMetric("Queued",queued,"waiting"),
    miniMetric("Completed",done,"today"),miniMetric("Failed",failed,"needs attention")));
  const card=h("div",{class:"card table-card"});
  card.append(h("div",{class:"card-head"},h("h3",{},"Evaluation runs"),
    h("button",{class:"cta sm",onclick:openNewRun},mi("add"),"New run")));
  const tbl=h("table",{class:"tbl"}); tbl.innerHTML=`<thead><tr><th>Run</th><th>Template</th><th>Scope</th><th>Mode</th><th style="width:150px">Progress</th><th>Results</th><th>Status</th></tr></thead>`;
  const tb=h("tbody");
  RUNS.forEach(r=>{
    const st=RUN_STATUS[r.status];
    const tr=h("tr",{onclick:()=>openRunDetail(r)});
    tr.innerHTML=`
      <td class="id-cell">${r.id}</td>
      <td><span class="chip neutral" style="padding:2px 8px;font-weight:500">${r.template}</span></td>
      <td style="font-size:12px;color:#333">${r.scope}<div style="font-size:11px;color:#999">${r.created}</div></td>
      <td><span class="badge-mini ${r.mode==="Auto"?"mb-bot":"mb-human"}">${r.mode}</span></td>
      <td><div class="run-bar"><div class="run-fill ${r.status}" style="width:${r.progress}%"></div></div><div style="font-size:11px;color:#666;margin-top:3px">${r.progress}%</div></td>
      <td style="font-size:11.5px;white-space:nowrap"><span style="color:#28a745">${r.evaluated.toLocaleString()} ✓</span> · <span style="color:#6c757d">${r.notEval} n/e</span> · <span style="color:#dc3545">${r.failed} ✗</span></td>
      <td>${statusChipRun(st)}</td>`;
    tb.append(tr);
  });
  tbl.append(tb); card.append(tbl); c.append(card);
}
function statusChipRun(st){ return `<span class="chip ${st[0]}" style="padding:2px 8px">${st[1]}</span>`; }
function openRunDetail(r){
  const st=RUN_STATUS[r.status];
  const modal=h("div",{class:"modal",style:"max-width:520px"},
    h("div",{class:"modal-head"},h("h3",{html:`${r.id} ${statusChipRun(st)}`}),h("button",{class:"modal-x",onclick:closeModal},mi("close"))),
    h("div",{class:"modal-body"},
      h("div",{style:"font-size:13px;color:#333;margin-bottom:4px"},`${r.template} · ${r.mode} run`),
      h("div",{style:"font-size:12px;color:#666;margin-bottom:14px"},`${r.scope} · created ${r.created}`),
      r.error?h("div",{class:"hint",style:"color:var(--red-fg);margin-bottom:12px",html:`${mi("error")}${r.error}`}):null,
      h("div",{class:"pg-stats"},
        h("div",{class:"pg-stat"},h("b",{},r.evaluated.toLocaleString()),h("span",{},"evaluated")),
        h("div",{class:"pg-stat"},h("b",{},String(r.notEval)),h("span",{},"not evaluable")),
        h("div",{class:"pg-stat"},h("b",{style:r.failed?"color:var(--red-fg)":""},String(r.failed)),h("span",{},"failed")))),
    h("div",{class:"modal-foot"},
      h("button",{class:"cta ghost sm",onclick:()=>{closeModal();toast("Re-run queued (prototype)","refresh");}},mi("refresh"),"Re-run"),
      h("div",{style:"flex:1"}),
      h("button",{class:"cta sm",onclick:()=>{closeModal();go("interactions");}},mi("open_in_new"),"View results")));
  openModal(modal);
}
function openNewRun(){
  let mode="Auto";
  const seg=h("div",{class:"seg",style:"max-width:240px"},
    h("button",{class:"seg-b sel",onclick:e=>{mode="Auto";segPick(e);}},"Auto"),
    h("button",{class:"seg-b",onclick:e=>{mode="Manual";segPick(e);}},"Manual"));
  const modal=h("div",{class:"modal",style:"max-width:480px"},
    h("div",{class:"modal-head"},h("h3",{},"New evaluation run"),h("button",{class:"modal-x",onclick:closeModal},mi("close"))),
    h("div",{class:"modal-body"},
      h("div",{class:"field"},h("label",{},"Select interactions by filter"),h("select",{},h("option",{},"Collections · HDFC · voice · today"),h("option",{},"Sales · Airtel · voice · today"),h("option",{},"Support · ICICI · all · today"),h("option",{},"All not-yet-evaluated"))),
      h("div",{class:"field"},h("label",{},"Template"),h("select",{},...ALL_TEMPLATE_NAMES.map(n=>h("option",{},n)))),
      h("div",{class:"field"},h("label",{},"Mode"),seg),
      h("div",{class:"hint",html:`${mi("info")}Auto keeps evaluating new matching interactions; Manual runs once now.`})),
    h("div",{class:"modal-foot"},h("button",{class:"cta ghost sm",onclick:closeModal},"Cancel"),
      h("button",{class:"cta sm",onclick:()=>{closeModal();toast(`${mode} run queued (prototype)`,"play_circle");}},mi("play_arrow"),"Start run")));
  openModal(modal);
}

function renderMonitor(c){
  const p=PROCESSING;
  c.append(h("div",{class:"metrics",style:"grid-template-columns:repeat(4,1fr);margin-bottom:16px"},
    miniMetric("Queue depth",p.queueDepth.toLocaleString(),"interactions waiting"),
    miniMetric("Latency p50",p.p50,"ingest → scored"),
    miniMetric("Latency p95",p.p95,"ingest → scored"),
    miniMetric("Failure rate",p.failRate,"last 24h")));
  const tp=h("div",{class:"card full",style:"margin-bottom:16px"});
  tp.append(h("div",{class:"card-head"},h("h3",{},"Throughput — evaluations / min"),h("span",{class:"chip green",style:"padding:2px 8px"},"healthy")));
  tp.append(h("div",{style:"padding:14px 20px 20px",html:areaChart(p.throughput,860,150,"#28a745","rgba(40,167,69,.12)")}));
  c.append(tp);
  const card=h("div",{class:"card table-card"});
  card.append(h("div",{class:"card-head"},h("h3",{},"Recent failures"),h("span",{style:"font-size:11px;color:#999"},`${p.failures.length} in the last hour`)));
  const tbl=h("table",{class:"tbl"}); tbl.innerHTML=`<thead><tr><th>Interaction</th><th>Stage</th><th>Error</th><th>When</th><th></th></tr></thead>`;
  const tb=h("tbody");
  p.failures.forEach(f=>{
    const tr=h("tr");
    tr.innerHTML=`<td class="id-cell">${f.id}</td>
      <td><span class="chip neutral" style="padding:2px 8px">${f.stage}</span></td>
      <td style="font-size:12.5px;color:#666">${f.error}</td>
      <td style="font-size:12px;color:#999;white-space:nowrap">${f.when}</td>
      <td class="ret-cell"></td>`;
    const cell=tr.querySelector(".ret-cell");
    cell.append(f.retryable
      ? h("button",{class:"cta ghost sm",onclick:()=>{toast(`Retrying ${f.id} (prototype)`,"refresh");tr.style.opacity=".5";}},mi("refresh"),"Retry")
      : h("span",{class:"chip neutral",style:"padding:2px 8px"},"Not retryable"));
    tb.append(tr);
  });
  tbl.append(tb); card.append(tbl); c.append(card);
}

/* ============================================================
   ADMIN (v0.1 §4.7) — tenant configuration
   ============================================================ */
function toggleSwitch(on,cb){ const s=h("div",{class:"switch"+(on?" on":"")}); s.onclick=()=>{s.classList.toggle("on");cb&&cb(s.classList.contains("on"));}; return s; }
function roleChip(role){ return `<span class="chip ${ROLE_TONE[role]||"neutral"}" style="padding:2px 8px">${role}</span>`; }
function userStatusChip(s){ const m={active:["green","Active"],invited:["amber","Invited"],suspended:["red","Suspended"]}[s]; return `<span class="chip ${m[0]}" style="padding:2px 8px">${m[1]}</span>`; }

let adminTab="users";
function renderAdmin(){
  view.innerHTML="";
  view.append(h("div",{class:"page-head"},
    h("div",{},h("div",{class:"page-title"},"Admin"),
      h("div",{class:"page-sub"},"Tenant-level users, integrations, policies, and the audit trail")),
    h("div",{})));
  const subtabs=[["users","Users & roles","group"],["integrations","Integrations","hub"],["notifications","Notifications","notifications"],
    ["retention","Retention","schedule"],["audit","Audit log","history_edu"],["branding","Branding","palette"]];
  const tabbar=h("div",{class:"lens-tabs"});
  subtabs.forEach(([id,label,icon])=>tabbar.append(
    h("button",{class:"lens"+(id===adminTab?" active":""),onclick:()=>{adminTab=id;renderAdmin();}},mi(icon),label)));
  view.append(tabbar);
  const c=h("div",{}); view.append(c);
  ({users:renderUsers,integrations:renderIntegrations,notifications:renderNotifications,
    retention:renderRetention,audit:renderAudit,branding:renderBranding}[adminTab]||renderUsers)(c);
}

function renderUsers(c){
  c.append(h("div",{class:"filterbar"},
    h("div",{class:"search"},mi("search"),h("input",{placeholder:"Search users…",oninput:e=>{const q=e.target.value.toLowerCase();document.querySelectorAll("#usr-body tr").forEach(tr=>tr.style.display=tr.dataset.q.includes(q)?"":"none");}})),
    h("div",{style:"flex:1"}),
    h("button",{class:"cta sm",onclick:openInvite},mi("person_add"),"Invite user")));
  const card=h("div",{class:"card table-card"});
  card.innerHTML=`<table class="tbl"><thead><tr><th>User</th><th>Role</th><th>Teams</th><th>Status</th><th>Last active</th></tr></thead><tbody id="usr-body"></tbody></table>`;
  const tb=card.querySelector("#usr-body");
  USERS.forEach(u=>{
    const tr=h("tr",{onclick:()=>toast(`Manage ${u.name} — role & permissions (prototype)`,"manage_accounts")});
    tr.dataset.q=(u.name+u.email+u.role).toLowerCase();
    tr.innerHTML=`
      <td><div style="display:flex;align-items:center;gap:10px"><div class="aud-av">${u.name.split(" ").map(x=>x[0]).join("")}</div>
        <div><div style="font-weight:600;color:#333">${u.name}</div><div style="font-size:11.5px;color:#999">${u.email}</div></div></div></td>
      <td>${roleChip(u.role)}</td>
      <td style="font-size:12.5px;color:#333">${u.teams}</td>
      <td>${userStatusChip(u.status)}</td>
      <td style="font-size:12px;color:#666">${u.last}</td>`;
    tb.append(tr);
  });
  card.append(h("div",{class:"tbl-foot"},h("span",{html:`<b>${USERS.length}</b> users · ${USERS.filter(u=>u.status==="active").length} active`})));
  c.append(card);
}
function openInvite(){
  const modal=h("div",{class:"modal"},
    h("div",{class:"modal-head"},h("h3",{},"Invite user"),h("button",{class:"modal-x",onclick:closeModal},mi("close"))),
    h("div",{class:"modal-body"},
      h("div",{class:"field"},h("label",{},"Email"),h("input",{placeholder:"name@company.com"})),
      h("div",{class:"field"},h("label",{},"Role"),h("select",{},...Object.keys(ROLE_TONE).map(r=>h("option",{},r)))),
      h("div",{class:"field"},h("label",{},"Teams"),h("select",{},h("option",{},"All teams"),h("option",{},"Collections"),h("option",{},"Sales"),h("option",{},"Support"))),
      h("div",{class:"hint",html:`${mi("vpn_key")}SSO is enforced — the user signs in via Okta on first visit.`})),
    h("div",{class:"modal-foot"},h("button",{class:"cta ghost sm",onclick:closeModal},"Cancel"),
      h("button",{class:"cta sm",onclick:()=>{closeModal();toast("Invitation sent (prototype)","send");}},mi("send"),"Send invite")));
  openModal(modal);
}

function renderIntegrations(c){
  const grid=h("div",{class:"tpl-grid"});
  INTEGRATIONS.forEach(it=>{
    const connected=it.status==="connected";
    const card=h("div",{class:"tpl-card"});
    card.append(
      h("div",{class:"tpl-card-top"},
        h("div",{style:"display:flex;align-items:center;gap:10px"},
          h("div",{class:"intg-icon"},mi(it.icon)),
          h("div",{},h("div",{class:"tpl-name"},it.name),
            h("div",{style:"font-size:12px;color:#666;margin-top:2px;max-width:210px"},it.desc))),
        connected?h("span",{class:"chip green",style:"padding:2px 8px"},"Connected"):h("span",{class:"chip neutral",style:"padding:2px 8px"},"Not connected")),
      h("div",{class:"tpl-actions",style:"justify-content:space-between;align-items:center"},
        connected?h("label",{class:"toggle"},toggleSwitch(it.on,v=>toast(`${it.name} ${v?"enabled":"disabled"} (prototype)`,"tune")),it.on?"Enabled":"Disabled"):h("span",{}),
        connected?h("button",{class:"cta ghost sm",onclick:()=>toast(`Configure ${it.name} (prototype)`,"settings")},mi("settings"),"Configure")
          :h("button",{class:"cta sm",onclick:()=>toast(`Connecting ${it.name} (prototype)`,"link")},mi("add_link"),"Connect")));
    grid.append(card);
  });
  c.append(grid);
}

function renderNotifications(c){
  c.append(h("div",{class:"hint",style:"margin-bottom:14px",html:`${mi("notifications")}Route platform events to the right people and channels.`}));
  const card=h("div",{class:"card table-card"});
  card.innerHTML=`<table class="tbl"><thead><tr><th>Event</th><th>Channels</th><th>Recipients</th><th>Enabled</th></tr></thead><tbody id="alr-body"></tbody></table>`;
  const tb=card.querySelector("#alr-body");
  ALERT_RULES.forEach(a=>{
    const tr=h("tr");
    const chIcon={Slack:"forum",Email:"mail",Webhook:"webhook"};
    tr.innerHTML=`<td style="font-weight:600;color:#333;font-size:13px">${a.event}</td>
      <td>${a.channel.map(ch=>`<span class="badge-mini mb-human" style="margin-right:4px">${mi(chIcon[ch]||"tag")}${ch}</span>`).join("")}</td>
      <td style="font-size:12.5px;color:#666">${a.to}</td>
      <td class="alr-toggle"></td>`;
    tr.querySelector(".alr-toggle").append(toggleSwitch(a.on,v=>toast(`"${a.event}" alerts ${v?"on":"off"} (prototype)`,"notifications")));
    tb.append(tr);
  });
  c.append(card);
}

function renderRetention(c){
  const r=RETENTION;
  const card=h("div",{class:"card",style:"max-width:640px"});
  card.append(h("div",{class:"card-head"},h("h3",{},"Data retention policy")));
  const row=(label,sub,control)=>h("div",{class:"ret-row"},
    h("div",{},h("div",{style:"font-weight:600;color:#333;font-size:13px"},label),h("div",{style:"font-size:12px;color:#666;margin-top:1px"},sub)),control);
  const sel=(v,opts)=>{const s=h("select",{style:"border:1px solid var(--border);border-radius:8px;padding:7px 10px;font-family:inherit;font-size:13px"});opts.forEach(o=>s.append(h("option",{selected:o===v?"":null},o)));return s;};
  card.append(
    row("Call recordings","Deleted after this period",sel(r.recordings,["90 days","180 days","365 days","Retain indefinitely"])),
    row("Transcripts","Deleted after this period",sel(r.transcripts,["180 days","365 days","730 days","Retain indefinitely"])),
    row("Evaluations & scores","Kept for trend + audit",sel(r.evaluations,["Retained indefinitely","730 days","365 days"])),
    row("PII redaction","Mask card/PAN/Aadhaar in transcripts",h("label",{class:"toggle"},toggleSwitch(r.piiRedaction,v=>toast(`PII redaction ${v?"on":"off"} (prototype)`,"shield")),r.piiRedaction?"On":"Off")),
    row("Right to erasure","Honour customer deletion requests",h("label",{class:"toggle"},toggleSwitch(r.rightToErasure,v=>toast(`Right to erasure ${v?"on":"off"} (prototype)`,"delete")),r.rightToErasure?"On":"Off")));
  card.append(h("div",{style:"padding:14px 20px;border-top:1px solid var(--divider);display:flex;justify-content:flex-end"},
    h("button",{class:"cta sm",onclick:()=>toast("Retention policy saved (prototype)","save")},mi("save"),"Save policy")));
  c.append(card);
}

function renderAudit(c){
  c.append(h("div",{class:"hint",style:"margin-bottom:14px",html:`${mi("verified_user")}<b>&nbsp;Append-only · tamper-evident.</b>&nbsp;Every entry is hash-chained; the chain is <b>&nbsp;verified</b>. Entries cannot be edited or deleted.`}));
  const card=h("div",{class:"card table-card"});
  card.append(h("div",{class:"card-head"},h("h3",{},"Audit log"),
    h("button",{class:"cta ghost sm",onclick:()=>toast("Exported audit log (prototype)","download")},mi("download"),"Export")));
  const tbl=h("table",{class:"tbl"}); tbl.innerHTML=`<thead><tr><th>Actor</th><th>Action</th><th>Target</th><th>When</th><th>Source</th></tr></thead>`;
  const tb=h("tbody");
  AUDIT_LOG.forEach(e=>tb.append(h("tr",{html:`
    <td style="font-weight:600;color:#333;font-size:13px">${e.actor==="System"?`<span class="chip neutral" style="padding:2px 8px">${mi("smart_toy")}System</span>`:e.actor}</td>
    <td style="font-size:12.5px;color:#333">${e.action}</td>
    <td class="mono" style="font-size:12px;color:#666">${e.target}</td>
    <td style="font-size:12px;color:#999;white-space:nowrap">${e.when}</td>
    <td class="mono" style="font-size:11.5px;color:#999">${e.ip}</td>`})));
  tbl.append(tb); card.append(tbl); c.append(card);
}

function renderBranding(c){
  const b=BRANDING;
  const card=h("div",{class:"card",style:"max-width:640px"});
  card.append(h("div",{class:"card-head"},h("h3",{},"Branding")));
  const body=h("div",{style:"padding:20px"});
  body.append(h("div",{class:"field"},h("label",{},"Product name"),h("input",{value:b.product,style:"width:100%;border:1px solid var(--border);border-radius:8px;padding:9px 11px;font-family:inherit;font-size:13px"})));
  const swatchWrap=h("div",{style:"display:flex;gap:10px;margin:6px 0 4px"});
  const preview=h("div",{class:"brand-preview"});
  const paint=col=>{preview.style.setProperty("--pc",col);preview.querySelector(".bp-mark").style.background=col;preview.querySelector(".bp-btn").style.background=col;};
  b.accents.forEach((col,i)=>{
    const sw=h("button",{class:"swatch"+(i===0?" sel":""),style:`background:${col}`,onclick:()=>{document.querySelectorAll(".swatch").forEach(s=>s.classList.remove("sel"));sw.classList.add("sel");paint(col);}});
    swatchWrap.append(sw);
  });
  body.append(h("div",{class:"field"},h("label",{},"Accent color"),swatchWrap));
  body.append(h("div",{class:"field"},h("label",{},"Logo"),
    h("div",{class:"logo-drop",onclick:()=>toast("Logo upload (prototype)","image")},mi("add_photo_alternate"),"Upload logo (SVG / PNG)")));
  preview.innerHTML=`<div class="bp-mark"></div><div><div style="font-weight:700;font-size:14px;color:#1b1b3c">${b.product}</div>
    <div style="font-size:10px;color:#999;text-transform:uppercase;letter-spacing:.5px">Quality Intelligence</div></div>
    <button class="bp-btn">Sample button</button>`;
  body.append(h("div",{class:"field"},h("label",{},"Preview"),preview));
  paint(b.accent);
  card.append(body);
  card.append(h("div",{style:"padding:14px 20px;border-top:1px solid var(--divider);display:flex;justify-content:flex-end"},
    h("button",{class:"cta sm",onclick:()=>toast("Branding saved (prototype)","save")},mi("save"),"Save branding")));
  c.append(card);
}

/* ============================================================
   SUPERADMIN SHELL (v0.1 §4.8) — separate platform shell
   ============================================================ */
let saTab="tenants";
function renderSuperadmin(){
  view.innerHTML="";
  view.append(h("div",{class:"sa-banner"},
    h("div",{class:"sa-b-left"},h("span",{class:"material-symbols-rounded"},"admin_panel_settings"),
      h("div",{},h("div",{class:"sa-b-title"},"Platform Superadmin"),
        h("div",{class:"sa-b-sub"},"Separate shell · cross-tenant · every action is access-logged"))),
    h("button",{class:"cta ghost sm",onclick:()=>go("home")},mi("logout"),"Exit to tenant app")));
  const subtabs=[["tenants","Tenants","apartment"],["usage","Usage & quota","data_usage"],["library","Global library","library_books"],["health","Platform health","monitor_heart"],["support","Support tools","support_agent"]];
  const tabbar=h("div",{class:"lens-tabs"});
  subtabs.forEach(([id,label,icon])=>tabbar.append(h("button",{class:"lens"+(id===saTab?" active":""),onclick:()=>{saTab=id;renderSuperadmin();}},mi(icon),label)));
  view.append(tabbar);
  const c=h("div",{}); view.append(c);
  ({tenants:renderTenants,usage:renderUsage,library:renderGlobalLibrary,health:renderPlatformHealth,support:renderSupportTools}[saTab]||renderTenants)(c);
}
function tenantStatusChip(s){ const m=TENANT_STATUS[s]; return `<span class="chip ${m[0]}" style="padding:2px 8px">${m[1]}</span>`; }

function renderTenants(c){
  c.append(h("div",{class:"metrics",style:"grid-template-columns:repeat(4,1fr);margin-bottom:16px"},
    miniMetric("Tenants",TENANTS.length,"provisioned"),
    miniMetric("Active",TENANTS.filter(t=>t.status==="active").length,"live"),
    miniMetric("Provisioning",TENANTS.filter(t=>t.status==="provisioning").length,"onboarding"),
    miniMetric("Platform volume","4.4M","interactions / mo")));
  const card=h("div",{class:"card table-card"});
  card.append(h("div",{class:"card-head"},h("h3",{},"Tenants"),
    h("button",{class:"cta sm",onclick:openProvision},mi("add_business"),"Provision tenant")));
  const tbl=h("table",{class:"tbl"}); tbl.innerHTML=`<thead><tr><th>Tenant</th><th>Plan</th><th>Volume</th><th>Users</th><th>Since</th><th>Status</th></tr></thead>`;
  const tb=h("tbody");
  TENANTS.forEach(t=>{
    const tr=h("tr",{onclick:()=>toast(`Open ${t.name} tenant console (access-logged)`,"apartment")});
    tr.innerHTML=`
      <td><div style="display:flex;align-items:center;gap:10px"><div class="aud-av" style="background:var(--navy)">${t.name.split(" ").map(x=>x[0]).slice(0,2).join("")}</div>
        <div style="font-weight:600;color:#333">${t.name}</div></div></td>
      <td><span class="chip ${t.plan==="Enterprise"?"purple":"blue"}" style="padding:2px 8px">${t.plan}</span></td>
      <td class="mono" style="font-size:12.5px;color:#333">${t.vol}</td>
      <td style="font-weight:600;color:#333">${t.users}</td>
      <td style="font-size:12px;color:#666">${t.since}</td>
      <td>${tenantStatusChip(t.status)}</td>`;
    tb.append(tr);
  });
  tbl.append(tb); card.append(tbl); c.append(card);
}
function openProvision(){
  const modal=h("div",{class:"modal"},
    h("div",{class:"modal-head"},h("h3",{},"Provision new tenant"),h("button",{class:"modal-x",onclick:closeModal},mi("close"))),
    h("div",{class:"modal-body"},
      h("div",{class:"field"},h("label",{},"Tenant name"),h("input",{placeholder:"e.g. Axis Bank"})),
      h("div",{class:"field"},h("label",{},"Plan"),h("select",{},h("option",{},"Enterprise"),h("option",{},"Growth"),h("option",{},"Trial"))),
      h("div",{class:"field"},h("label",{},"Monthly quota"),h("select",{},h("option",{},"1M interactions"),h("option",{},"500K interactions"),h("option",{},"250K interactions"))),
      h("div",{class:"hint",html:`${mi("library_books")}Seeds the tenant with the global template + detector library.`})),
    h("div",{class:"modal-foot"},h("button",{class:"cta ghost sm",onclick:closeModal},"Cancel"),
      h("button",{class:"cta sm",onclick:()=>{closeModal();toast("Tenant provisioning started (prototype)","add_business");}},mi("check"),"Provision")));
  openModal(modal);
}

function renderUsage(c){
  c.append(h("div",{class:"hint",style:"margin-bottom:14px",html:`${mi("data_usage")}Monthly interaction usage against each tenant's quota. Bars turn red as they approach the cap.`}));
  const card=h("div",{class:"card"});
  card.append(h("div",{class:"card-head"},h("h3",{},"Usage vs. quota — this month")));
  TENANTS.filter(t=>t.usage>0).forEach(t=>{
    const col=t.usage>=90?"#dc3545":t.usage>=75?"#c2750a":"#28a745";
    card.append(h("div",{class:"channel-row"},
      h("div",{class:"cr-name",style:"flex:0 0 150px;font-size:12.5px"},t.name),
      h("div",{class:"cr-track"},h("div",{class:"cr-fill",style:`width:${t.usage}%;background:${col}`})),
      h("div",{class:"cr-score",style:`color:${col}`},t.usage+"%"),
      h("div",{class:"cr-vol"},t.vol)));
  });
  c.append(card);
}

function renderGlobalLibrary(c){
  const g=GLOBAL_LIBRARY;
  c.append(h("div",{class:"hint",style:"margin-bottom:14px",html:`${mi("library_books")}Global assets seeded into every tenant as starters. Tenants clone and customise; they never edit the global originals.`}));
  const grid=h("div",{class:"tpl-grid"});
  [["Global templates",g.templates,"description","Prebuilt scorecards by industry & channel"],
   ["Global detectors",g.detectors,"sensors","Shared rule + AI detector catalogue"],
   ["Global dictionaries",g.dictionaries,"menu_book",g.languages]].forEach(([lab,val,ic,sub])=>{
    const card=h("div",{class:"tpl-card"});
    card.append(h("div",{class:"tpl-card-top"},
      h("div",{style:"display:flex;align-items:center;gap:10px"},h("div",{class:"intg-icon"},mi(ic)),
        h("div",{},h("div",{class:"tpl-name"},lab),h("div",{style:"font-size:12px;color:#666;margin-top:2px;max-width:210px"},sub)))),
      h("div",{style:"font-size:32px;font-weight:700;color:var(--title);letter-spacing:-1px"},String(val)),
      h("div",{class:"tpl-actions"},h("button",{class:"cta ghost sm",onclick:()=>toast(`Manage ${lab.toLowerCase()} (prototype)`,"settings")},mi("settings"),"Manage")));
    grid.append(card);
  });
  c.append(grid);
}

function renderPlatformHealth(c){
  const p=PLATFORM_HEALTH;
  const grid=h("div",{class:"tpl-grid"});
  p.services.forEach(s=>{
    const ok=s.status==="operational";
    const card=h("div",{class:"tpl-card"});
    card.append(h("div",{class:"tpl-card-top"},
      h("div",{style:"display:flex;align-items:center;gap:10px"},h("span",{class:`src-dot ${ok?"connected":"degraded"}`}),
        h("div",{class:"tpl-name"},s.name)),
      ok?h("span",{class:"chip green",style:"padding:2px 8px"},"Operational"):h("span",{class:"chip amber",style:"padding:2px 8px"},"Degraded")),
      h("div",{style:"font-size:12px;color:#666"},`Uptime ${s.uptime}`),
      s.note?h("div",{class:"hint",style:"margin:0;color:var(--amber-fg)",html:`${mi("info")}${s.note}`}):null);
    grid.append(card);
  });
  c.append(grid);
  const tp=h("div",{class:"card full",style:"margin-top:16px"});
  tp.append(h("div",{class:"card-head"},h("h3",{},"Platform throughput — K evaluations / hr")));
  tp.append(h("div",{style:"padding:14px 20px 20px",html:areaChart(p.throughput,860,140,"#6366f1","rgba(99,102,241,.12)")}));
  c.append(tp);
  const inc=h("div",{class:"card",style:"margin-top:16px"});
  inc.append(h("div",{class:"card-head"},h("h3",{},"Incidents")));
  p.incidents.forEach(i=>inc.append(h("div",{class:"list-row"},
    h("span",{class:`chip ${i.sev==="resolved"?"green":"amber"}`,style:"padding:2px 8px"},i.sev==="resolved"?"Resolved":"Minor"),
    h("div",{class:"lr-main"},h("div",{class:"lr-title"},i.title),h("div",{class:"lr-sub"},i.when)),
    h("span",{style:"font-size:12px;color:#666"},i.status))));
  c.append(inc);
}

function renderSupportTools(c){
  c.append(h("div",{class:"sa-warn",html:`${mi("gpp_maybe")}<b>&nbsp;Cross-tenant access is always access-logged.</b>&nbsp;Every session below is recorded in the tenant's audit log and here.`}));
  const card=h("div",{class:"card table-card"});
  card.append(h("div",{class:"card-head"},h("h3",{},"Support access sessions"),
    h("button",{class:"cta sm",onclick:openSupportSession},mi("vpn_key"),"Start support session")));
  const tbl=h("table",{class:"tbl"}); tbl.innerHTML=`<thead><tr><th>Engineer</th><th>Tenant</th><th>Reason</th><th>When</th><th>Status</th></tr></thead>`;
  const tb=h("tbody");
  SUPPORT_SESSIONS.forEach(s=>tb.append(h("tr",{html:`
    <td style="font-size:12.5px;font-weight:600;color:#333">${s.engineer}</td>
    <td>${s.tenant}</td>
    <td style="font-size:12.5px;color:#666">${s.reason}</td>
    <td style="font-size:12px;color:#999">${s.when}</td>
    <td>${s.status==="active"?'<span class="chip blue" style="padding:2px 8px">Active</span>':'<span class="chip neutral" style="padding:2px 8px">Ended</span>'}</td>`})));
  tbl.append(tb); card.append(tbl); c.append(card);
}
function openSupportSession(){
  const modal=h("div",{class:"modal"},
    h("div",{class:"modal-head"},h("h3",{},"Start support session"),h("button",{class:"modal-x",onclick:closeModal},mi("close"))),
    h("div",{class:"modal-body"},
      h("div",{class:"sa-warn",style:"margin:0 0 14px",html:`${mi("gpp_maybe")}This grants time-boxed, access-logged entry into a tenant. The tenant is notified.`}),
      h("div",{class:"field"},h("label",{},"Tenant"),h("select",{},...TENANTS.map(t=>h("option",{},t.name)))),
      h("div",{class:"field"},h("label",{},"Reason / ticket"),h("input",{placeholder:"e.g. SUP-2231 · investigate scoring drift"}))),
    h("div",{class:"modal-foot"},h("button",{class:"cta ghost sm",onclick:closeModal},"Cancel"),
      h("button",{class:"cta sm",onclick:()=>{closeModal();toast("Support session started — access logged (prototype)","vpn_key");}},mi("check"),"Start (logged)")));
  openModal(modal);
}

/* ============================================================
   STUBS (later phases)
   ============================================================ */
const STUBS={
  review:{icon:"fact_check",title:"Review — task queues",
    desc:"Sampling, rebuttals, and calibration — the QA-of-the-QA loop where auditors agree, override, and drift becomes visible.",
    items:[["playlist_add_check","Sampling queue"],["campaign","Rebuttal queue"],["balance","Calibration"],["schedule","SLA & assignment"]]},
  quality:{icon:"tune",title:"Quality Setup — the config product",
    desc:"Where the customer encodes their quality philosophy: templates, weighted parameters, ZTP rules, sampling, and assignment.",
    items:[["dashboard_customize","Template library"],["edit_note","Template editor"],["grid_view","Assignment matrix"],["rule","ZTP & dictionaries"]]},
  data:{icon:"cloud_upload",title:"Data & Ingestion",
    desc:"Sources, uploads, and evaluation runs — a first-class object with progress, counts, and re-run history.",
    items:[["hub","Sources & connectors"],["upload_file","Bulk upload"],["play_circle","Evaluation runs"],["monitor_heart","Processing monitor"]]},
  admin:{icon:"shield_person",title:"Admin",
    desc:"Users, roles, integrations, retention, and a tamper-evident audit log — tenant-level controls.",
    items:[["group","Users & roles"],["webhook","Integrations"],["notifications","Alert routing"],["history_edu","Audit log"]]},
};
function renderStub(key){
  const s=STUBS[key];
  const card=h("div",{class:"stub"},
    h("div",{class:"stub-icon"},h("span",{class:"material-symbols-rounded"},s.icon)),
    h("div",{class:"phase-tag",html:`${mi("schedule")}Coming in a later phase`}),
    h("h2",{},s.title),
    h("p",{},s.desc),
    h("div",{class:"stub-list"},...s.items.map(([ic,label])=>h("div",{class:"sl"},mi(ic),label))),
    h("button",{class:"cta",style:"margin-top:26px",onclick:()=>go("home")},mi("arrow_back"),"Back to Home"));
  view.append(card);
}

/* ---------- boot ---------- */
renderNav();
const saFoot=document.querySelector(".superadmin");
if(saFoot){ saFoot.style.cursor="pointer"; saFoot.title="Enter platform Superadmin shell"; saFoot.onclick=()=>go("superadmin"); }
go("home");
