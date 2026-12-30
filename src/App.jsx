import { useState, useCallback } from "react";

const POUCH_IMG = "data:image/png;base64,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";

const TYPES = {
  cigarette: { label: "Сигарети",           icon: "🚬", unit: "шт.", packUnit: "пачка", defaultItems: 20 },
  stick:     { label: "Стіки",              icon: "🔥", unit: "шт.", packUnit: "пачка", defaultItems: 20 },
  pouch:     { label: "Нікотинові подушки", icon: null, unit: "шт.", packUnit: "банка", defaultItems: 15 },
};
const TYPE_KEYS = ["cigarette", "stick", "pouch"];
const PERIODS = [
  { key: "week",  label: "7 днів",   days: 7,   name: "тиждень" },
  { key: "month", label: "Місяць",   days: 30,  name: "місяць" },
  { key: "half",  label: "Пів року", days: 182, name: "пів року" },
  { key: "year",  label: "Рік",      days: 365, name: "рік" },
];
const C = {
  bg: "#0d0d12", card: "#16161f", border: "#222232",
  accent: "#7c5af6", accentL: "#9b80ff",
  text: "#e4e4f0", muted: "#666688",
  orange: "#f97316", green: "#34d399", red: "#ef4444", white: "#fff",
};

/* ---------- дати ---------- */
const DAY = 86400000;
function dayStart(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function diffDays(a, b) { return Math.round((dayStart(b) - dayStart(a)) / DAY); }
function dayKey(d) {
  const x = new Date(d);
  return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
}
function fmtDate(iso) { return new Date(iso).toLocaleDateString("uk-UA", { day: "2-digit", month: "2-digit" }); }
function fmtUAH(v) { return v.toLocaleString("uk-UA", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + " ₴"; }
function fmtNum(v) { return v.toLocaleString("uk-UA", { maximumFractionDigits: 1 }); }
function daysWord(n) {
  const m10 = n % 10, m100 = n % 100;
  if (m100 >= 11 && m100 <= 14) return "днів";
  if (m10 === 1) return "день";
  if (m10 >= 2 && m10 <= 4) return "дні";
  return "днів";
}

/* ---------- сховище ---------- */
function load(t) {
  try { return JSON.parse(localStorage.getItem(`nt_${t}`)) || { uses: [], purchases: [] }; }
  catch { return { uses: [], purchases: [] }; }
}
function save(t, d) { localStorage.setItem(`nt_${t}`, JSON.stringify(d)); }
function loadLast(t) {
  try { return JSON.parse(localStorage.getItem(`nt_last_${t}`)) || { name: "", price: "" }; }
  catch { return { name: "", price: "" }; }
}
function saveLast(t, info) { localStorage.setItem(`nt_last_${t}`, JSON.stringify(info)); }

/* ---------- розрахунок середнього між покупками ---------- */
function estimate(purchases) {
  const ps = purchases.slice().sort((a, b) => new Date(a.date) - new Date(b.date));
  const map = {};
  let rate = null;

  for (let i = 0; i < ps.length - 1; i++) {
    const amount = (ps[i].packs || 1) * (ps[i].itemsPerPack || 0);
    const days = Math.max(1, diffDays(ps[i].date, ps[i + 1].date));
    const r = amount / days;
    rate = r;
    for (let k = 0; k < days; k++) {
      const key = dayKey(addDays(dayStart(ps[i].date), k));
      map[key] = (map[key] || 0) + r;
    }
  }

  let sinceLast = null, total = 0, estUsed = null;
  if (ps.length) {
    const last = ps[ps.length - 1];
    total = (last.packs || 1) * (last.itemsPerPack || 0);
    sinceLast = diffDays(last.date, new Date());
    if (rate !== null) {
      let remaining = total;
      estUsed = 0;
      for (let k = 0; k <= sinceLast; k++) {
        const amt = Math.min(rate, remaining);
        remaining -= amt;
        estUsed += amt;
        const key = dayKey(addDays(dayStart(last.date), k));
        map[key] = (map[key] || 0) + amt;
      }
    }
  }
  return { map, rate, sinceLast, total, estUsed };
}

function windowStats(map, endDate, n) {
  let sum = 0, eff = 0;
  for (let k = 0; k < n; k++) {
    const key = dayKey(addDays(dayStart(endDate), -k));
    if (key in map) { eff++; sum += map[key]; }
  }
  return { sum, eff, avg: eff ? sum / eff : null };
}

function compare(map, n) {
  const today = new Date();
  const cur = windowStats(map, today, n);
  const prev = windowStats(map, addDays(dayStart(today), -n), n);
  if (cur.avg === null || prev.avg === null) return null;
  const diff = cur.avg - prev.avg;
  const pct = prev.avg > 0 ? (diff / prev.avg) * 100 : null;
  let dir = "same";
  if (pct === null) dir = diff > 0 ? "more" : "same";
  else if (pct <= -5) dir = "less";
  else if (pct >= 5) dir = "more";
  return { cur: cur.avg, prev: prev.avg, pct, dir };
}

function spentInWindow(purchases, endDate, n) {
  const end = addDays(dayStart(endDate), 1).getTime();
  const start = addDays(dayStart(endDate), -n + 1).getTime();
  return purchases
    .filter(p => { const t = new Date(p.date).getTime(); return t >= start && t < end; })
    .reduce((s, p) => s + (p.total || 0), 0);
}

function TypeIcon({ t, size = 22 }) {
  if (t === "pouch") return <img src={POUCH_IMG} alt="" style={{ width: size, height: size, objectFit: "contain" }} />;
  return <span style={{ fontSize: size, lineHeight: 1 }}>{TYPES[t].icon}</span>;
}

function Badge({ cmp }) {
  if (!cmp) return <div style={S.badgeNone}>замало даних для порівняння</div>;
  const pctTxt = cmp.pct === null ? "" : ` на ${Math.abs(Math.round(cmp.pct))}%`;
  if (cmp.dir === "less") return <div style={{ ...S.badge, color: C.green, background: "#34d39918" }}>↓ менше{pctTxt}</div>;
  if (cmp.dir === "more") return <div style={{ ...S.badge, color: C.orange, background: "#f9731618" }}>↑ більше{pctTxt}</div>;
  return <div style={{ ...S.badge, color: C.muted, background: "#66668818" }}>≈ без змін</div>;
}

/* ---------- застосунок ---------- */
export default function App() {
  const [data, setData] = useState(() => {
    const d = {};
    for (const t of TYPE_KEYS) d[t] = load(t);
    return d;
  });
  const [view, setView] = useState("home");
  const [period, setPeriod] = useState("week");
  const [purchaseType, setPurchaseType] = useState("cigarette");
  const [pCount, setPCount] = useState("1");
  const [pItems, setPItems] = useState("20");
  const [pPrice, setPPrice] = useState("");
  const [pName, setPName] = useState("");
  const [toast, setToast] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 1800); };

  const upd = useCallback((type, newData) => {
    save(type, newData);
    setData(prev => ({ ...prev, [type]: newData }));
  }, []);

  const openPurchase = (type) => {
    const last = loadLast(type);
    setPurchaseType(type);
    setPName(last.name || "");
    setPPrice(last.price || "");
    setPCount("1");
    setPItems(String(TYPES[type].defaultItems));
    setView("add-purchase");
  };

  const savePurchase = () => {
    const d = data[purchaseType];
    const cnt = parseInt(pCount) || 1;
    const items = parseInt(pItems) || TYPES[purchaseType].defaultItems;
    const price = parseFloat(pPrice) || 0;
    const name = pName || TYPES[purchaseType].label;
    const entry = {
      date: new Date().toISOString(),
      packs: cnt, itemsPerPack: items, price,
      name, total: price * cnt, type: purchaseType,
    };
    upd(purchaseType, { ...d, purchases: [...d.purchases, entry] });
    saveLast(purchaseType, { name, price: pPrice });
    showToast("Покупку збережено");
    setView("home");
  };

  const deleteLastPurchase = (type) => {
    const d = data[type];
    if (!d.purchases.length) return;
    const next = [...d.purchases];
    next.pop();
    upd(type, { ...d, purchases: next });
    showToast("Покупку видалено");
    setConfirmDelete(null);
  };

  /* ---- розрахунки ---- */
  const est = {};
  for (const t of TYPE_KEYS) est[t] = estimate(data[t].purchases);

  const allPurchases = TYPE_KEYS.flatMap(t =>
    data[t].purchases.map((p, i) => ({ ...p, _type: t, _idx: i, _isLast: i === data[t].purchases.length - 1 })));
  const recent = allPurchases.slice().sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

  const sinceAny = allPurchases.length
    ? Math.min(...TYPE_KEYS.filter(t => est[t].sinceLast !== null).map(t => est[t].sinceLast))
    : null;

  const per = PERIODS.find(p => p.key === period);
  const today = new Date();

  const byType = TYPE_KEYS.map(t => {
    const w = windowStats(est[t].map, today, per.days);
    const start = addDays(dayStart(today), -per.days + 1).getTime();
    const bought = data[t].purchases.filter(p => new Date(p.date).getTime() >= start);
    return {
      t,
      used: w.sum,
      avg: w.avg,
      packs: bought.reduce((s, p) => s + (p.packs || 0), 0),
      spent: bought.reduce((s, p) => s + (p.total || 0), 0),
      cmp: compare(est[t].map, per.days),
    };
  });
  const totalSpent = byType.reduce((s, b) => s + b.spent, 0);
  const totalPacks = byType.reduce((s, b) => s + b.packs, 0);

  const allPurch = TYPE_KEYS.flatMap(t => data[t].purchases);
  const spentCur = spentInWindow(allPurch, today, per.days);
  const spentPrev = spentInWindow(allPurch, addDays(dayStart(today), -per.days), per.days);
  const spentDiff = spentPrev > 0 ? ((spentCur - spentPrev) / spentPrev) * 100 : null;

  // графік
  const chartDays = [];
  for (let k = per.days - 1; k >= 0; k--) chartDays.push(dayKey(addDays(dayStart(today), -k)));
  const chartData = chartDays.map(key => ({
    day: key,
    count: TYPE_KEYS.reduce((s, t) => s + (est[t].map[key] || 0), 0),
  }));
  const chartMax = Math.max(...chartData.map(d => d.count), 1);
  const showEvery = per.days <= 7 ? 1 : per.days <= 30 ? 5 : per.days <= 182 ? 14 : 30;

  const weekCmp = (t) => compare(est[t].map, 7);

  const navItems = [
    { id: "home", icon: "⬡", label: "Головна" },
    { id: "analytics", icon: "📊", label: "Аналітика" },
    { id: "add-purchase", icon: "🛒", label: "Покупка" },
  ];

  return (
    <div style={S.root}>
      {toast && <div style={S.toast}>{toast}</div>}

      {confirmDelete && (
        <div style={S.overlay}>
          <div style={S.modal}>
            <div style={S.modalTitle}>Видалити останню покупку?</div>
            <div style={S.modalSub}>{TYPES[confirmDelete].label} — цю дію не можна скасувати</div>
            <button style={S.btnDanger} onClick={() => deleteLastPurchase(confirmDelete)}>Видалити</button>
            <button style={S.btnCancel} onClick={() => setConfirmDelete(null)}>Скасувати</button>
          </div>
        </div>
      )}

      <div style={S.header}>
        <div style={S.headerRow}>
          <span style={S.logo}>⬡</span>
          <span style={S.headerTitle}>NicoTrack</span>
        </div>
        <div style={S.headerSub}>облік за покупками</div>
      </div>

      {/* ══ HOME ══ */}
      {view === "home" && (
        <div style={S.page}>
          {sinceAny !== null ? (
            <div style={S.cleanBanner}>
              <span style={S.cleanIcon}>🏆</span>
              <div>
                <div style={S.cleanTitle}>З останньої покупки</div>
                <div style={S.cleanDays}>
                  {sinceAny === 0 ? "купив сьогодні" : `${sinceAny} ${daysWord(sinceAny)}`}
                </div>
              </div>
            </div>
          ) : (
            <div style={S.hint}>Додай першу покупку. Для середнього за день потрібні дві покупки одного типу.</div>
          )}

          {TYPE_KEYS.map(t => {
            const e = est[t];
            const has = data[t].purchases.length > 0;
            const progress = e.estUsed !== null && e.total > 0 ? Math.min(100, (e.estUsed / e.total) * 100) : null;
            const left = e.estUsed !== null ? Math.max(0, e.total - e.estUsed) : null;
            return (
              <div key={t} style={S.typeCard}>
                <div style={S.typeHead}>
                  <div style={S.widgetLeft}>
                    <TypeIcon t={t} size={26} />
                    <div>
                      <div style={S.widgetName}>{TYPES[t].label}</div>
                      <div style={S.widgetToday}>
                        {has
                          ? (e.sinceLast === 0 ? "остання покупка — сьогодні" : `остання покупка ${e.sinceLast} ${daysWord(e.sinceLast)} тому`)
                          : "покупок ще немає"}
                      </div>
                    </div>
                  </div>
                  <button style={S.shopBtn} onClick={() => openPurchase(t)}>🛒 Покупка</button>
                </div>

                {e.rate !== null ? (
                  <>
                    <div style={S.avgRow}>
                      <div>
                        <div style={S.avgValue}>≈ {fmtNum(e.rate)}</div>
                        <div style={S.avgLabel}>{TYPES[t].unit} на день</div>
                      </div>
                      <Badge cmp={weekCmp(t)} />
                    </div>
                    {progress !== null && (
                      <>
                        <div style={S.progressBar}><div style={{ ...S.progressFill, width: `${progress}%` }} /></div>
                        <div style={S.progressMeta}>
                          {left > 0
                            ? `поточна упаковка: залишилось ≈ ${fmtNum(left)} з ${e.total} ${TYPES[t].unit}`
                            : "поточна упаковка, ймовірно, закінчилась"}
                        </div>
                      </>
                    )}
                  </>
                ) : (
                  has && <div style={S.hintSmall}>Потрібна ще одна покупка, щоб порахувати середнє за день.</div>
                )}
              </div>
            );
          })}

          {recent.length > 0 && (
            <>
              <div style={S.sectionTitle}>Останні покупки</div>
              {recent.map((p, i) => (
                <div key={i} style={S.purchaseRow}>
                  <div style={S.purchaseLeft}>
                    <TypeIcon t={p._type} size={18} />
                    <div>
                      <div style={S.purchaseName}>{p.name}</div>
                      <div style={S.purchaseMeta}>{p.packs} {TYPES[p._type].packUnit} · {p.itemsPerPack} {TYPES[p._type].unit}</div>
                    </div>
                  </div>
                  <div style={S.purchaseRight}>
                    {p.price > 0 && <div style={S.purchasePrice}>{fmtUAH(p.total)}</div>}
                    <div style={S.purchaseDate}>{fmtDate(p.date)}</div>
                    {p._isLast && (
                      <button style={S.deleteBtn} onClick={() => setConfirmDelete(p._type)}>🗑</button>
                    )}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {/* ══ ANALYTICS ══ */}
      {view === "analytics" && (
        <div style={S.page}>
          <div style={S.pageTitle}>Аналітика</div>

          <div style={S.periodRow}>
            {PERIODS.map(p => (
              <button key={p.key}
                style={{ ...S.periodBtn, ...(period === p.key ? S.periodBtnActive : {}) }}
                onClick={() => setPeriod(p.key)}>{p.label}</button>
            ))}
          </div>

          <div style={S.moneyCard}>
            <div style={S.moneyLabel}>Витрачено за період</div>
            <div style={S.moneyValue}>{fmtUAH(totalSpent)}</div>
            <div style={S.moneyMeta}>{totalPacks} {totalPacks === 1 ? "упаковка" : "упаковок"} куплено</div>
            {spentPrev > 0 && spentDiff !== null && (
              <div style={{ ...S.moneyCmp, color: spentDiff <= -5 ? C.green : spentDiff >= 5 ? C.orange : C.muted }}>
                {Math.abs(spentDiff) < 5
                  ? `≈ як і за попередній ${per.name}`
                  : `${spentDiff < 0 ? "↓ менше" : "↑ більше"} на ${Math.abs(Math.round(spentDiff))}% ніж за попередній ${per.name} (${fmtUAH(spentPrev)})`}
              </div>
            )}
          </div>

          <div style={S.sectionTitle}>Середнє за день і порівняння</div>
          {byType.map(({ t, used, avg, packs, spent, cmp }) => (
            <div key={t} style={S.breakCard}>
              <div style={S.breakTop}>
                <div style={S.breakLeft}>
                  <TypeIcon t={t} size={22} />
                  <div>
                    <div style={S.breakName}>{TYPES[t].label}</div>
                    <div style={S.breakMeta}>≈ {fmtNum(used)} {TYPES[t].unit} · {packs} {TYPES[t].packUnit === "банка" ? "банок" : "пачок"}</div>
                  </div>
                </div>
                {spent > 0 && <div style={S.breakSpent}>{fmtUAH(spent)}</div>}
              </div>
              {avg !== null ? (
                <div style={S.cmpRow}>
                  <div style={S.cmpText}>
                    зараз <b style={{ color: C.white }}>{fmtNum(avg)}</b>/день
                    {cmp && <> · раніше <b style={{ color: C.white }}>{fmtNum(cmp.prev)}</b>/день</>}
                  </div>
                  <Badge cmp={cmp} />
                </div>
              ) : (
                <div style={S.hintSmall}>Недостатньо покупок для розрахунку.</div>
              )}
            </div>
          ))}

          <div style={S.chartBox}>
            <div style={S.chartTitle}>Орієнтовне вживання по днях</div>
            <div style={S.chart}>
              {chartData.map((d, i) => (
                <div key={d.day} style={S.barWrap}>
                  <div style={{
                    ...S.barFill,
                    height: `${Math.round((d.count / chartMax) * 100)}%`,
                    opacity: d.count > 0 ? 1 : 0.12,
                  }} />
                  {i % showEvery === 0 && <div style={S.barLabel}>{fmtDate(d.day)}</div>}
                </div>
              ))}
            </div>
          </div>
          <div style={S.note}>Це оцінка: упаковка рівномірно розподіляється по днях до наступної покупки.</div>

          {(() => {
            const start = addDays(dayStart(today), -per.days + 1).getTime();
            const list = allPurchases.filter(p => new Date(p.date).getTime() >= start)
              .sort((a, b) => new Date(b.date) - new Date(a.date));
            if (!list.length) return null;
            return (
              <>
                <div style={S.sectionTitle}>Покупки за період</div>
                {list.map((p, i) => (
                  <div key={i} style={S.purchaseRow}>
                    <div style={S.purchaseLeft}>
                      <TypeIcon t={p._type} size={18} />
                      <div>
                        <div style={S.purchaseName}>{p.name}</div>
                        <div style={S.purchaseMeta}>{p.packs}×{p.itemsPerPack} {TYPES[p._type].unit}</div>
                      </div>
                    </div>
                    <div style={S.purchaseRight}>
                      {p.price > 0 && <div style={S.purchasePrice}>{fmtUAH(p.total)}</div>}
                      <div style={S.purchaseDate}>{fmtDate(p.date)}</div>
                    </div>
                  </div>
                ))}
              </>
            );
          })()}
        </div>
      )}

      {/* ══ ADD PURCHASE ══ */}
      {view === "add-purchase" && (
        <div style={S.page}>
          <div style={S.pageTitle}>Додати покупку</div>

          <div style={S.sectionTitle}>Категорія</div>
          <div style={S.typeRow}>
            {TYPE_KEYS.map(t => (
              <button key={t}
                style={{ ...S.typeBtn, ...(purchaseType === t ? S.typeBtnActive : {}) }}
                onClick={() => {
                  const last = loadLast(t);
                  setPurchaseType(t);
                  setPItems(String(TYPES[t].defaultItems));
                  setPName(last.name || "");
                  setPPrice(last.price || "");
                }}>
                <TypeIcon t={t} size={22} />
                <span style={{ fontSize: 10, marginTop: 2 }}>{TYPES[t].label}</span>
              </button>
            ))}
          </div>

          <div style={S.fieldLabel}>Назва / бренд</div>
          <input style={S.input} placeholder="Marlboro, IQOS, Zone X…"
            value={pName} onChange={e => setPName(e.target.value)} />

          <div style={S.row2}>
            <div style={{ flex: 1 }}>
              <div style={S.fieldLabel}>Пачок / банок</div>
              <div style={S.stepper}>
                <button style={S.stepBtn} onClick={() => setPCount(String(Math.max(1, (parseInt(pCount) || 1) - 1)))}>−</button>
                <input style={S.stepInput} type="number" min="1" value={pCount} onChange={e => setPCount(e.target.value)} />
                <button style={S.stepBtn} onClick={() => setPCount(String((parseInt(pCount) || 0) + 1))}>+</button>
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={S.fieldLabel}>{TYPES[purchaseType].unit} в упаковці</div>
              <div style={S.stepper}>
                <button style={S.stepBtn} onClick={() => setPItems(String(Math.max(1, (parseInt(pItems) || 1) - 1)))}>−</button>
                <input style={S.stepInput} type="number" min="1" value={pItems} onChange={e => setPItems(e.target.value)} />
                <button style={S.stepBtn} onClick={() => setPItems(String((parseInt(pItems) || 0) + 1))}>+</button>
              </div>
            </div>
          </div>

          <div style={S.fieldLabel}>Ціна за 1 пачку (₴)</div>
          <input style={S.input} type="number" placeholder="0.00"
            value={pPrice} onChange={e => setPPrice(e.target.value)} />

          {pPrice > 0 && (
            <div style={S.totalPreview}>
              Разом: {fmtUAH(parseFloat(pPrice) * (parseInt(pCount) || 1))}
            </div>
          )}

          <button style={S.btnPrimary} onClick={savePurchase}>Зберегти</button>
          <button style={S.btnCancel} onClick={() => setView("home")}>Скасувати</button>
        </div>
      )}

      <div style={S.nav}>
        {navItems.map(n => (
          <button key={n.id}
            style={{ ...S.navBtn, ...(view === n.id ? S.navBtnActive : {}) }}
            onClick={() => n.id === "add-purchase" ? openPurchase(purchaseType) : setView(n.id)}>
            <span style={S.navIcon}>{n.icon}</span>
            <span style={S.navLabel}>{n.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const S = {
  root: { minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'Nunito','Segoe UI',sans-serif", maxWidth: 430, margin: "0 auto", paddingBottom: 70, position: "relative" },
  toast: { position: "fixed", top: 20, left: "50%", transform: "translateX(-50%)", background: C.accent, color: C.white, padding: "10px 24px", borderRadius: 30, fontSize: 14, fontWeight: 800, zIndex: 999, boxShadow: `0 4px 20px ${C.accent}88`, whiteSpace: "nowrap" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, padding: "0 24px" },
  modal: { background: C.card, border: `1px solid ${C.border}`, borderRadius: 20, padding: "28px 24px", width: "100%", maxWidth: 340, textAlign: "center" },
  modalTitle: { fontSize: 18, fontWeight: 900, color: C.white, marginBottom: 8 },
  modalSub: { fontSize: 13, color: C.muted, marginBottom: 20 },
  btnDanger: { background: C.red, color: C.white, border: "none", borderRadius: 12, padding: "14px 20px", fontSize: 15, fontWeight: 800, cursor: "pointer", fontFamily: "inherit", width: "100%", marginBottom: 8 },
  header: { padding: "26px 18px 14px", borderBottom: `1px solid ${C.border}` },
  headerRow: { display: "flex", alignItems: "center", gap: 10 },
  logo: { fontSize: 26, color: C.accent },
  headerTitle: { fontSize: 24, fontWeight: 900, letterSpacing: "-0.5px", color: C.white },
  headerSub: { fontSize: 11, color: C.muted, letterSpacing: 2, textTransform: "uppercase", marginTop: 2 },
  page: { padding: "18px 16px 8px" },
  pageTitle: { fontSize: 22, fontWeight: 900, color: C.white, marginBottom: 16 },
  cleanBanner: { display: "flex", alignItems: "center", gap: 14, background: `linear-gradient(135deg,#34d39922,${C.card})`, border: "1px solid #34d39944", borderRadius: 16, padding: "14px 16px", marginBottom: 16 },
  cleanIcon: { fontSize: 28 },
  cleanTitle: { fontSize: 11, color: C.muted, letterSpacing: 1, textTransform: "uppercase" },
  cleanDays: { fontSize: 20, fontWeight: 900, color: C.green },
  hint: { background: C.card, border: `1px dashed ${C.border}`, borderRadius: 14, padding: "14px 16px", fontSize: 13, color: C.muted, marginBottom: 16, lineHeight: 1.4 },
  hintSmall: { fontSize: 12, color: C.muted, marginTop: 8 },
  typeCard: { background: C.card, border: `1px solid ${C.border}`, borderRadius: 18, padding: "14px 16px", marginBottom: 12 },
  typeHead: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 },
  widgetLeft: { display: "flex", alignItems: "center", gap: 12 },
  widgetName: { fontSize: 14, fontWeight: 700, color: C.text },
  widgetToday: { fontSize: 11, color: C.muted, marginTop: 2 },
  shopBtn: { background: C.bg, border: `1px solid ${C.border}`, borderRadius: 10, color: C.text, fontSize: 12, fontWeight: 700, padding: "9px 12px", cursor: "pointer", fontFamily: "inherit", flexShrink: 0 },
  avgRow: { display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 14 },
  avgValue: { fontSize: 30, fontWeight: 900, color: C.white, lineHeight: 1 },
  avgLabel: { fontSize: 11, color: C.muted, marginTop: 3 },
  badge: { fontSize: 12, fontWeight: 800, padding: "6px 10px", borderRadius: 10, textAlign: "center" },
  badgeNone: { fontSize: 11, color: C.muted, textAlign: "right", maxWidth: 120 },
  progressBar: { height: 6, background: C.border, borderRadius: 4, marginTop: 14, overflow: "hidden" },
  progressFill: { height: "100%", background: `linear-gradient(90deg,${C.accent},${C.accentL})`, borderRadius: 4 },
  progressMeta: { fontSize: 11, color: C.muted, marginTop: 6 },
  sectionTitle: { fontSize: 11, color: C.muted, letterSpacing: 2, textTransform: "uppercase", marginBottom: 10, marginTop: 8 },
  purchaseRow: { display: "flex", justifyContent: "space-between", alignItems: "center", background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: "12px 14px", marginBottom: 8 },
  purchaseLeft: { display: "flex", alignItems: "center", gap: 10 },
  purchaseName: { fontSize: 14, fontWeight: 700, color: C.text },
  purchaseMeta: { fontSize: 12, color: C.muted, marginTop: 2 },
  purchaseRight: { textAlign: "right" },
  purchasePrice: { fontSize: 14, fontWeight: 800, color: C.green },
  purchaseDate: { fontSize: 11, color: C.muted, marginTop: 2 },
  deleteBtn: { background: "none", border: "none", fontSize: 14, cursor: "pointer", marginTop: 2, padding: 0, opacity: 0.6 },
  periodRow: { display: "flex", gap: 6, marginBottom: 16 },
  periodBtn: { flex: 1, padding: "8px 4px", background: C.card, border: `1px solid ${C.border}`, borderRadius: 10, color: C.muted, fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" },
  periodBtnActive: { background: C.accent, borderColor: C.accent, color: C.white, boxShadow: `0 2px 12px ${C.accent}55` },
  moneyCard: { background: `linear-gradient(135deg,${C.accent}33,${C.card})`, border: `1px solid ${C.accent}44`, borderRadius: 18, padding: "20px 20px 16px", marginBottom: 18, textAlign: "center" },
  moneyLabel: { fontSize: 11, color: C.muted, letterSpacing: 2, textTransform: "uppercase", marginBottom: 8 },
  moneyValue: { fontSize: 42, fontWeight: 900, color: C.white, lineHeight: 1, textShadow: `0 0 30px ${C.accent}88` },
  moneyMeta: { fontSize: 13, color: C.accentL, marginTop: 6, fontWeight: 600 },
  moneyCmp: { fontSize: 12, fontWeight: 700, marginTop: 8 },
  breakCard: { background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: "12px 14px", marginBottom: 8 },
  breakTop: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  breakLeft: { display: "flex", alignItems: "center", gap: 12 },
  breakName: { fontSize: 14, fontWeight: 700, color: C.text },
  breakMeta: { fontSize: 12, color: C.muted, marginTop: 2 },
  breakSpent: { fontSize: 15, fontWeight: 800, color: C.green },
  cmpRow: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 10, paddingTop: 10, borderTop: `1px solid ${C.border}` },
  cmpText: { fontSize: 12, color: C.muted },
  chartBox: { background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 14px 28px", marginTop: 8, marginBottom: 8 },
  chartTitle: { fontSize: 11, color: C.muted, letterSpacing: 2, textTransform: "uppercase", marginBottom: 12 },
  chart: { display: "flex", alignItems: "flex-end", height: 80, gap: 2, overflowX: "auto", overflowY: "visible" },
  barWrap: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", flex: "0 0 auto", minWidth: 10, height: "100%", position: "relative" },
  barFill: { width: "100%", background: `linear-gradient(180deg,${C.accentL},${C.accent})`, borderRadius: "3px 3px 0 0", minHeight: 2 },
  barLabel: { fontSize: 8, color: C.muted, whiteSpace: "nowrap", transform: "rotate(-45deg)", transformOrigin: "top center", position: "absolute", bottom: -18, left: "50%" },
  note: { fontSize: 11, color: C.muted, marginBottom: 16, lineHeight: 1.4 },
  typeRow: { display: "flex", gap: 8, marginBottom: 14 },
  typeBtn: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "12px 4px", background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, color: C.muted, cursor: "pointer", fontFamily: "inherit", gap: 4 },
  typeBtnActive: { background: `${C.accent}22`, borderColor: C.accent, color: C.accentL },
  fieldLabel: { fontSize: 11, color: C.muted, letterSpacing: 1, textTransform: "uppercase", marginBottom: 4, marginTop: 8 },
  input: { background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: "13px 16px", fontSize: 15, color: C.text, fontFamily: "inherit", width: "100%", boxSizing: "border-box", outline: "none" },
  row2: { display: "flex", gap: 10, marginTop: 2 },
  stepper: { display: "flex", alignItems: "center", background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" },
  stepBtn: { width: 42, height: 42, background: "none", border: "none", color: C.accentL, fontSize: 22, cursor: "pointer", fontFamily: "inherit", flexShrink: 0 },
  stepInput: { flex: 1, background: "none", border: "none", color: C.white, fontSize: 18, fontWeight: 800, textAlign: "center", fontFamily: "inherit", outline: "none", width: 0, minWidth: 0 },
  totalPreview: { fontSize: 16, fontWeight: 800, color: C.green, textAlign: "center", marginTop: 8 },
  btnPrimary: { background: `linear-gradient(135deg,${C.accent},#5b3fdb)`, color: C.white, border: "none", borderRadius: 14, padding: "16px 20px", fontSize: 15, fontWeight: 800, cursor: "pointer", fontFamily: "inherit", width: "100%", marginTop: 14, boxShadow: `0 4px 20px ${C.accent}55` },
  btnCancel: { background: "none", color: C.muted, border: "none", padding: "12px", fontSize: 14, cursor: "pointer", fontFamily: "inherit", width: "100%", marginTop: 4 },
  nav: { position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 430, background: C.card, borderTop: `1px solid ${C.border}`, display: "flex", zIndex: 100 },
  navBtn: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "10px 0 12px", background: "none", border: "none", color: C.muted, cursor: "pointer", fontFamily: "inherit", gap: 2 },
  navBtnActive: { color: C.accentL },
  navIcon: { fontSize: 20 },
  navLabel: { fontSize: 10, fontWeight: 700, letterSpacing: 0.5 },
};
