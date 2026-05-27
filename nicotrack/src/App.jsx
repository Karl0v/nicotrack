import { useState, useCallback } from "react";

// ── constants ──────────────────────────────────────────────────────────────
const TYPES = {
  cigarette: { label: "Сигарети",           icon: "🚬", unit: "шт.", packUnit: "пачка",  defaultItems: 20 },
  stick:      { label: "Стіки",              icon: "🔥", unit: "шт.", packUnit: "пачка",  defaultItems: 20 },
  pouch:      { label: "Нікотинові подушки", icon: "🫧", unit: "шт.", packUnit: "банка",  defaultItems: 15 },
};
const TYPE_KEYS = ["cigarette", "stick", "pouch"];
const PERIODS = [
  { key: "week",  label: "7 днів"  },
  { key: "month", label: "Місяць"  },
  { key: "half",  label: "Пів року"},
  { key: "year",  label: "Рік"     },
];
const C = {
  bg: "#0d0d12", card: "#16161f", border: "#222232",
  accent: "#7c5af6", accentL: "#9b80ff",
  text: "#e4e4f0", muted: "#666688",
  orange: "#f97316", green: "#34d399", white: "#fff",
};

// ── storage ────────────────────────────────────────────────────────────────
function load(t) {
  try { return JSON.parse(localStorage.getItem(`nt_${t}`)) || { uses: [], purchases: [] }; }
  catch { return { uses: [], purchases: [] }; }
}
function save(t, d) { localStorage.setItem(`nt_${t}`, JSON.stringify(d)); }

// ── helpers ────────────────────────────────────────────────────────────────
function periodStart(p) {
  const d = new Date(); d.setHours(0,0,0,0);
  if (p === "week")  { d.setDate(d.getDate() - 6); return d; }
  if (p === "month") { d.setDate(d.getDate() - 29); return d; }
  if (p === "half")  { d.setMonth(d.getMonth() - 6); return d; }
  if (p === "year")  { d.setFullYear(d.getFullYear() - 1); return d; }
  return new Date(0);
}
function inPeriod(items, p) {
  const s = periodStart(p).getTime();
  return items.filter(i => new Date(i.date).getTime() >= s);
}
function todayStr() { return new Date().toISOString().slice(0, 10); }
function todayCount(uses) {
  const t = todayStr();
  return uses.filter(u => u.date.slice(0,10) === t).reduce((s,u)=>s+(u.count||1),0);
}
function fmtDate(iso) {
  return new Date(iso).toLocaleDateString("uk-UA",{day:"2-digit",month:"2-digit"});
}
function fmtUAH(v) {
  return v.toLocaleString("uk-UA",{minimumFractionDigits:0,maximumFractionDigits:2})+" ₴";
}
function buildChart(allUses, period) {
  const start = periodStart(period);
  const now = new Date();
  const days = [];
  const cur = new Date(start);
  while (cur <= now) { days.push(cur.toISOString().slice(0,10)); cur.setDate(cur.getDate()+1); }
  const map = Object.fromEntries(days.map(d=>[d,0]));
  for (const u of allUses) {
    const k = u.date.slice(0,10);
    if (map[k] !== undefined) map[k] += u.count||1;
  }
  return days.map(d=>({ day:d, count:map[d] }));
}

// ── main component ─────────────────────────────────────────────────────────
export default function App() {
  const [data, setData] = useState(()=>{
    const d={};
    for(const t of TYPE_KEYS) d[t]=load(t);
    return d;
  });
  const [view, setView] = useState("home"); // home | analytics | add-purchase
  const [period, setPeriod] = useState("week");
  const [purchaseType, setPurchaseType] = useState("cigarette");
  const [pCount, setPCount] = useState("1");
  const [pItems, setPItems] = useState("20");
  const [pPrice, setPPrice] = useState("");
  const [pName, setPName]   = useState("");
  const [toast, setToast]   = useState(null);

  const showToast = (msg) => { setToast(msg); setTimeout(()=>setToast(null), 1800); };

  const upd = useCallback((type, newData) => {
    save(type, newData);
    setData(prev=>({...prev,[type]:newData}));
  }, []);

  // quick +1
  const quickAdd = (type) => {
    const d = data[type];
    const entry = { date: new Date().toISOString(), count: 1 };
    upd(type, { ...d, uses: [...d.uses, entry] });
    showToast(`${TYPES[type].icon} +1`);
  };

  // purchase
  const savePurchase = () => {
    const d = data[purchaseType];
    const cnt   = parseInt(pCount)||1;
    const items = parseInt(pItems)||TYPES[purchaseType].defaultItems;
    const price = parseFloat(pPrice)||0;
    const entry = {
      date: new Date().toISOString(),
      packs: cnt, itemsPerPack: items, price,
      name: pName || TYPES[purchaseType].label,
      total: price * cnt,
      type: purchaseType,
    };
    upd(purchaseType, { ...d, purchases:[...d.purchases, entry] });
    showToast("Покупку збережено");
    setView("home");
    setPCount("1"); setPItems(String(TYPES[purchaseType].defaultItems));
    setPPrice(""); setPName("");
  };

  // ── aggregated stats ───────────────────────────────────────────────────
  const allUses      = TYPE_KEYS.flatMap(t => data[t].uses.map(u=>({...u, _type:t})));
  const allPurchases = TYPE_KEYS.flatMap(t => data[t].purchases.map(p=>({...p, _type:t})));

  const filtUses      = inPeriod(allUses, period);
  const filtPurchases = inPeriod(allPurchases, period);
  const totalSpent    = filtPurchases.reduce((s,p)=>s+(p.total||0), 0);
  const totalPacks    = filtPurchases.reduce((s,p)=>s+(p.packs||0), 0);

  // by-type totals for period
  const byType = TYPE_KEYS.map(t => ({
    t,
    used: filtUses.filter(u=>u._type===t).reduce((s,u)=>s+(u.count||1),0),
    packs: filtPurchases.filter(p=>p._type===t).reduce((s,p)=>s+(p.packs||0),0),
    spent: filtPurchases.filter(p=>p._type===t).reduce((s,p)=>s+(p.total||0),0),
  }));

  // chart — all types combined
  const chartData = buildChart(filtUses, period);
  const chartMax  = Math.max(...chartData.map(d=>d.count), 1);
  const showEvery = period==="week"?1:period==="month"?5:period==="half"?14:30;

  // last 3 purchases combined
  const recentPurchases = allPurchases
    .slice().sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,3);

  // ── nav bottom bar ─────────────────────────────────────────────────────
  const navItems = [
    { id:"home",      icon:"⬡",  label:"Головна" },
    { id:"analytics", icon:"📊", label:"Аналітика" },
    { id:"add-purchase", icon:"🛒", label:"Покупка" },
  ];

  return (
    <div style={S.root}>
      {toast && <div style={S.toast}>{toast}</div>}

      {/* ── header ── */}
      <div style={S.header}>
        <div style={S.headerRow}>
          <span style={S.logo}>⬡</span>
          <span style={S.headerTitle}>NicoTrack</span>
        </div>
        <div style={S.headerSub}>персональний трекер</div>
      </div>

      {/* ══════════ HOME ══════════ */}
      {view === "home" && (
        <div style={S.page}>

          {/* Widget — швидке додавання */}
          <div style={S.widgetBox}>
            <div style={S.widgetLabel}>Сьогодні — швидке додавання</div>
            {TYPE_KEYS.map(t => {
              const m = TYPES[t];
              const cnt = todayCount(data[t].uses);
              return (
                <div key={t} style={S.widgetRow}>
                  <div style={S.widgetLeft}>
                    <span style={S.widgetIcon}>{m.icon}</span>
                    <div>
                      <div style={S.widgetName}>{m.label}</div>
                      <div style={S.widgetToday}>{cnt} {m.unit} сьогодні</div>
                    </div>
                  </div>
                  <button style={S.plusBtn} onClick={()=>quickAdd(t)}>＋</button>
                </div>
              );
            })}
          </div>

          {/* Загальна зведена картка */}
          <div style={S.sectionTitle}>Загалом за сьогодні</div>
          <div style={S.summaryGrid}>
            {TYPE_KEYS.map(t=>{
              const cnt = todayCount(data[t].uses);
              return (
                <div key={t} style={S.summaryCard}>
                  <div style={S.summaryIcon}>{TYPES[t].icon}</div>
                  <div style={S.summaryCount}>{cnt}</div>
                  <div style={S.summaryUnit}>{TYPES[t].unit}</div>
                </div>
              );
            })}
          </div>

          {/* Останні покупки */}
          {recentPurchases.length > 0 && <>
            <div style={S.sectionTitle}>Останні покупки</div>
            {recentPurchases.map((p,i)=>(
              <div key={i} style={S.purchaseRow}>
                <div style={S.purchaseLeft}>
                  <span style={{fontSize:18}}>{TYPES[p._type].icon}</span>
                  <div>
                    <div style={S.purchaseName}>{p.name}</div>
                    <div style={S.purchaseMeta}>{p.packs} {TYPES[p._type].packUnit} · {p.itemsPerPack} {TYPES[p._type].unit}</div>
                  </div>
                </div>
                <div style={S.purchaseRight}>
                  {p.price>0 && <div style={S.purchasePrice}>{fmtUAH(p.total)}</div>}
                  <div style={S.purchaseDate}>{fmtDate(p.date)}</div>
                </div>
              </div>
            ))}
          </>}
        </div>
      )}

      {/* ══════════ ANALYTICS ══════════ */}
      {view === "analytics" && (
        <div style={S.page}>
          <div style={S.pageTitle}>Аналітика</div>

          {/* Period picker */}
          <div style={S.periodRow}>
            {PERIODS.map(p=>(
              <button key={p.key}
                style={{...S.periodBtn, ...(period===p.key?S.periodBtnActive:{})}}
                onClick={()=>setPeriod(p.key)}>{p.label}</button>
            ))}
          </div>

          {/* Total money */}
          <div style={S.moneyCard}>
            <div style={S.moneyLabel}>Витрачено за період</div>
            <div style={S.moneyValue}>{fmtUAH(totalSpent)}</div>
            <div style={S.moneyMeta}>{totalPacks} {totalPacks===1?"пачка":totalPacks<5?"пачки":"пачок"} куплено</div>
          </div>

          {/* Per-type breakdown */}
          <div style={S.sectionTitle}>По категоріях</div>
          {byType.map(({t, used, packs, spent})=>(
            <div key={t} style={S.breakRow}>
              <div style={S.breakLeft}>
                <span style={{fontSize:22}}>{TYPES[t].icon}</span>
                <div>
                  <div style={S.breakName}>{TYPES[t].label}</div>
                  <div style={S.breakMeta}>{used} {TYPES[t].unit} вжито · {packs} {TYPES[t].packUnit === "банка" ? "банок" : "пачок"}</div>
                </div>
              </div>
              {spent > 0 && <div style={S.breakSpent}>{fmtUAH(spent)}</div>}
            </div>
          ))}

          {/* Chart */}
          <div style={S.chartBox}>
            <div style={S.chartTitle}>Вживання по днях (всі категорії)</div>
            <div style={S.chart}>
              {chartData.map((d,i)=>(
                <div key={d.day} style={S.barWrap}>
                  <div style={{
                    ...S.barFill,
                    height: `${Math.round((d.count/chartMax)*100)}%`,
                    opacity: d.count>0?1:0.12,
                  }} title={`${d.day}: ${d.count}`}/>
                  {i%showEvery===0 && <div style={S.barLabel}>{fmtDate(d.day)}</div>}
                </div>
              ))}
            </div>
          </div>

          {/* Purchases list */}
          {filtPurchases.length>0 && <>
            <div style={S.sectionTitle}>Покупки за період</div>
            {filtPurchases.slice().sort((a,b)=>new Date(b.date)-new Date(a.date)).map((p,i)=>(
              <div key={i} style={S.purchaseRow}>
                <div style={S.purchaseLeft}>
                  <span style={{fontSize:18}}>{TYPES[p._type].icon}</span>
                  <div>
                    <div style={S.purchaseName}>{p.name}</div>
                    <div style={S.purchaseMeta}>{p.packs}×{p.itemsPerPack} {TYPES[p._type].unit}</div>
                  </div>
                </div>
                <div style={S.purchaseRight}>
                  {p.price>0 && <div style={S.purchasePrice}>{fmtUAH(p.total)}</div>}
                  <div style={S.purchaseDate}>{fmtDate(p.date)}</div>
                </div>
              </div>
            ))}
          </>}
        </div>
      )}

      {/* ══════════ ADD PURCHASE ══════════ */}
      {view === "add-purchase" && (
        <div style={S.page}>
          <div style={S.pageTitle}>Додати покупку</div>

          {/* Type selector */}
          <div style={S.sectionTitle}>Категорія</div>
          <div style={S.typeRow}>
            {TYPE_KEYS.map(t=>(
              <button key={t}
                style={{...S.typeBtn,...(purchaseType===t?S.typeBtnActive:{})}}
                onClick={()=>{ setPurchaseType(t); setPItems(String(TYPES[t].defaultItems)); }}>
                <span style={{fontSize:22}}>{TYPES[t].icon}</span>
                <span style={{fontSize:11,marginTop:2}}>{TYPES[t].label}</span>
              </button>
            ))}
          </div>

          <div style={S.fieldLabel}>Назва / бренд</div>
          <input style={S.input} placeholder="Marlboro, IQOS, Zone X…"
            value={pName} onChange={e=>setPName(e.target.value)}/>

          <div style={S.row2}>
            <div style={{flex:1}}>
              <div style={S.fieldLabel}>Пачок / банок</div>
              <div style={S.stepper}>
                <button style={S.stepBtn} onClick={()=>setPCount(String(Math.max(1,(parseInt(pCount)||1)-1)))}>−</button>
                <input style={S.stepInput} type="number" min="1" value={pCount} onChange={e=>setPCount(e.target.value)}/>
                <button style={S.stepBtn} onClick={()=>setPCount(String((parseInt(pCount)||0)+1))}>+</button>
              </div>
            </div>
            <div style={{flex:1}}>
              <div style={S.fieldLabel}>{TYPES[purchaseType].unit} в упаковці</div>
              <div style={S.stepper}>
                <button style={S.stepBtn} onClick={()=>setPItems(String(Math.max(1,(parseInt(pItems)||1)-1)))}>−</button>
                <input style={S.stepInput} type="number" min="1" value={pItems} onChange={e=>setPItems(e.target.value)}/>
                <button style={S.stepBtn} onClick={()=>setPItems(String((parseInt(pItems)||0)+1))}>+</button>
              </div>
            </div>
          </div>

          <div style={S.fieldLabel}>Ціна за 1 пачку (₴)</div>
          <input style={S.input} type="number" placeholder="0.00"
            value={pPrice} onChange={e=>setPPrice(e.target.value)}/>

          {pPrice>0 && (
            <div style={S.totalPreview}>
              Разом: {fmtUAH(parseFloat(pPrice)*(parseInt(pCount)||1))}
            </div>
          )}

          <button style={S.btnPrimary} onClick={savePurchase}>Зберегти</button>
          <button style={S.btnCancel} onClick={()=>setView("home")}>Скасувати</button>
        </div>
      )}

      {/* ── bottom nav ── */}
      <div style={S.nav}>
        {navItems.map(n=>(
          <button key={n.id}
            style={{...S.navBtn,...(view===n.id?S.navBtnActive:{})}}
            onClick={()=>setView(n.id)}>
            <span style={S.navIcon}>{n.icon}</span>
            <span style={S.navLabel}>{n.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ── styles ─────────────────────────────────────────────────────────────────
const S = {
  root:{minHeight:"100vh",background:C.bg,color:C.text,
    fontFamily:"'Nunito','Segoe UI',sans-serif",maxWidth:430,
    margin:"0 auto",paddingBottom:70,position:"relative"},

  toast:{position:"fixed",top:20,left:"50%",transform:"translateX(-50%)",
    background:C.accent,color:C.white,padding:"10px 24px",borderRadius:30,
    fontSize:14,fontWeight:800,zIndex:999,
    boxShadow:`0 4px 20px ${C.accent}88`,whiteSpace:"nowrap"},

  header:{padding:"26px 18px 14px",borderBottom:`1px solid ${C.border}`},
  headerRow:{display:"flex",alignItems:"center",gap:10},
  logo:{fontSize:26,color:C.accent},
  headerTitle:{fontSize:24,fontWeight:900,letterSpacing:"-0.5px",color:C.white},
  headerSub:{fontSize:11,color:C.muted,letterSpacing:2,textTransform:"uppercase",marginTop:2},

  page:{padding:"18px 16px 8px"},
  pageTitle:{fontSize:22,fontWeight:900,color:C.white,marginBottom:16},

  // widget
  widgetBox:{background:C.card,border:`1px solid ${C.border}`,borderRadius:18,
    padding:"16px 16px 8px",marginBottom:18},
  widgetLabel:{fontSize:11,color:C.muted,letterSpacing:2,textTransform:"uppercase",marginBottom:12},
  widgetRow:{display:"flex",alignItems:"center",justifyContent:"space-between",
    marginBottom:12},
  widgetLeft:{display:"flex",alignItems:"center",gap:12},
  widgetIcon:{fontSize:24},
  widgetName:{fontSize:14,fontWeight:700,color:C.text},
  widgetToday:{fontSize:11,color:C.muted,marginTop:2},
  plusBtn:{width:44,height:44,borderRadius:14,border:"none",
    background:`linear-gradient(135deg,${C.accent},#5b3fdb)`,
    color:C.white,fontSize:24,fontWeight:800,cursor:"pointer",
    boxShadow:`0 2px 12px ${C.accent}66`,display:"flex",
    alignItems:"center",justifyContent:"center",flexShrink:0},

  sectionTitle:{fontSize:11,color:C.muted,letterSpacing:2,
    textTransform:"uppercase",marginBottom:10,marginTop:4},

  summaryGrid:{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:20},
  summaryCard:{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,
    padding:"14px 8px",textAlign:"center"},
  summaryIcon:{fontSize:22,marginBottom:4},
  summaryCount:{fontSize:26,fontWeight:900,color:C.white,lineHeight:1},
  summaryUnit:{fontSize:10,color:C.muted,marginTop:3},

  purchaseRow:{display:"flex",justifyContent:"space-between",alignItems:"center",
    background:C.card,border:`1px solid ${C.border}`,borderRadius:12,
    padding:"12px 14px",marginBottom:8},
  purchaseLeft:{display:"flex",alignItems:"center",gap:10},
  purchaseName:{fontSize:14,fontWeight:700,color:C.text},
  purchaseMeta:{fontSize:12,color:C.muted,marginTop:2},
  purchaseRight:{textAlign:"right"},
  purchasePrice:{fontSize:14,fontWeight:800,color:C.green},
  purchaseDate:{fontSize:11,color:C.muted,marginTop:2},

  // analytics
  periodRow:{display:"flex",gap:6,marginBottom:16},
  periodBtn:{flex:1,padding:"8px 4px",background:C.card,border:`1px solid ${C.border}`,
    borderRadius:10,color:C.muted,fontSize:12,fontWeight:700,cursor:"pointer",
    fontFamily:"inherit",transition:"all .2s"},
  periodBtnActive:{background:C.accent,borderColor:C.accent,color:C.white,
    boxShadow:`0 2px 12px ${C.accent}55`},

  moneyCard:{background:`linear-gradient(135deg,${C.accent}33,${C.card})`,
    border:`1px solid ${C.accent}44`,borderRadius:18,padding:"20px 20px 16px",
    marginBottom:18,textAlign:"center"},
  moneyLabel:{fontSize:11,color:C.muted,letterSpacing:2,textTransform:"uppercase",marginBottom:8},
  moneyValue:{fontSize:42,fontWeight:900,color:C.white,lineHeight:1,
    textShadow:`0 0 30px ${C.accent}88`},
  moneyMeta:{fontSize:13,color:C.accentL,marginTop:6,fontWeight:600},

  breakRow:{display:"flex",alignItems:"center",justifyContent:"space-between",
    background:C.card,border:`1px solid ${C.border}`,borderRadius:12,
    padding:"12px 14px",marginBottom:8},
  breakLeft:{display:"flex",alignItems:"center",gap:12},
  breakName:{fontSize:14,fontWeight:700,color:C.text},
  breakMeta:{fontSize:12,color:C.muted,marginTop:2},
  breakSpent:{fontSize:15,fontWeight:800,color:C.green},

  chartBox:{background:C.card,border:`1px solid ${C.border}`,borderRadius:14,
    padding:"16px 14px",marginTop:4,marginBottom:16},
  chartTitle:{fontSize:11,color:C.muted,letterSpacing:2,textTransform:"uppercase",marginBottom:12},
  chart:{display:"flex",alignItems:"flex-end",height:80,gap:2,overflowX:"auto"},
  barWrap:{display:"flex",flexDirection:"column",alignItems:"center",
    justifyContent:"flex-end",flex:"0 0 auto",minWidth:10,height:"100%",position:"relative"},
  barFill:{width:"100%",background:`linear-gradient(180deg,${C.accentL},${C.accent})`,
    borderRadius:"3px 3px 0 0",minHeight:2,transition:"height .3s"},
  barLabel:{fontSize:8,color:C.muted,marginTop:4,whiteSpace:"nowrap",
    transform:"rotate(-45deg)",transformOrigin:"top center",
    position:"absolute",bottom:-18,left:"50%"},

  // purchase form
  typeRow:{display:"flex",gap:8,marginBottom:14},
  typeBtn:{flex:1,display:"flex",flexDirection:"column",alignItems:"center",
    padding:"12px 4px",background:C.card,border:`1px solid ${C.border}`,
    borderRadius:14,color:C.muted,cursor:"pointer",fontFamily:"inherit",
    gap:4,transition:"all .2s"},
  typeBtnActive:{background:`${C.accent}22`,borderColor:C.accent,color:C.accentL},

  fieldLabel:{fontSize:11,color:C.muted,letterSpacing:1,textTransform:"uppercase",
    marginBottom:4,marginTop:8},
  input:{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,
    padding:"13px 16px",fontSize:15,color:C.text,fontFamily:"inherit",
    width:"100%",boxSizing:"border-box",outline:"none"},
  row2:{display:"flex",gap:10,marginTop:2},
  stepper:{display:"flex",alignItems:"center",background:C.card,
    border:`1px solid ${C.border}`,borderRadius:12,overflow:"hidden"},
  stepBtn:{width:42,height:42,background:"none",border:"none",
    color:C.accentL,fontSize:22,cursor:"pointer",fontFamily:"inherit",flexShrink:0},
  stepInput:{flex:1,background:"none",border:"none",color:C.white,fontSize:18,
    fontWeight:800,textAlign:"center",fontFamily:"inherit",outline:"none",
    width:0,minWidth:0},
  totalPreview:{fontSize:16,fontWeight:800,color:C.green,textAlign:"center",marginTop:8},
  btnPrimary:{background:`linear-gradient(135deg,${C.accent},#5b3fdb)`,color:C.white,
    border:"none",borderRadius:14,padding:"16px 20px",fontSize:15,fontWeight:800,
    cursor:"pointer",fontFamily:"inherit",width:"100%",marginTop:14,
    boxShadow:`0 4px 20px ${C.accent}55`},
  btnCancel:{background:"none",color:C.muted,border:"none",padding:"12px",
    fontSize:14,cursor:"pointer",fontFamily:"inherit",width:"100%",marginTop:4},

  // bottom nav
  nav:{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",
    width:"100%",maxWidth:430,background:C.card,
    borderTop:`1px solid ${C.border}`,display:"flex",zIndex:100},
  navBtn:{flex:1,display:"flex",flexDirection:"column",alignItems:"center",
    padding:"10px 0 12px",background:"none",border:"none",
    color:C.muted,cursor:"pointer",fontFamily:"inherit",gap:2,
    transition:"color .2s"},
  navBtnActive:{color:C.accentL},
  navIcon:{fontSize:20},
  navLabel:{fontSize:10,fontWeight:700,letterSpacing:0.5},
};
