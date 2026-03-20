import { useState } from "react";
const COLORS = { bg: "#0a0e1a", card: "#111827", cardBorder: "#1e2d45", accent: "#00c6ff", accent2: "#f59e0b", green: "#10b981", red: "#ef4444", text: "#e2e8f0", muted: "#64748b" };
const initialSellers = [
  { id: 1, name: "أحمد محمد", product: "لابتوب Dell XPS 13", price: 4500, category: "إلكترونيات", status: "متاح", phone: "0501234567", avatar: "أ" },
  { id: 2, name: "فاطمة علي", product: "شقة 3 غرف", price: 850000, category: "عقارات", status: "متاح", phone: "0551234567", avatar: "ف" },
  { id: 3, name: "خالد عمر", product: "سيارة كامري 2022", price: 95000, category: "سيارات", status: "محجوز", phone: "0561234567", avatar: "خ" },
];
const initialBuyers = [
  { id: 1, name: "محمد العتيبي", budget: 5000, interest: "إلكترونيات", status: "يبحث", phone: "0591234567", avatar: "م" },
  { id: 2, name: "سارة القحطاني", budget: 900000, interest: "عقارات", status: "يبحث", phone: "0531234567", avatar: "س" },
];
const initialDeals = [
  { id: 1, seller: "أحمد محمد", buyer: "محمد العتيبي", product: "لابتوب Dell XPS 13", value: 4500, status: "قيد التفاوض", commission: 225, date: "2026-03-18" },
  { id: 2, seller: "خالد عمر", buyer: "سارة القحطاني", product: "سيارة كامري 2022", value: 95000, commission: 4750, status: "مكتملة", date: "2026-03-15" },
];
const WALLET = { address: "TVzjUsk6shaiyw3dzMuiaM352NcZ2mDHFZ", network: "TRC20" };
function Avatar({ letter, color = "#00c6ff" }) {
  return <div style={{ width: 38, height: 38, borderRadius: "50%", background: color + "33", border: "2px solid " + color + "55", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 15, color, flexShrink: 0 }}>{letter}</div>;
}
function Badge({ text }) {
  const c = { متاح: ["#10b98122","#10b981","#10b98144"], محجوز: ["#f59e0b22","#f59e0b","#f59e0b44"], يبحث: ["#00c6ff22","#00c6ff","#00c6ff44"], متفاوض: ["#a855f722","#a855f7","#a855f744"], "قيد التفاوض": ["#f59e0b22","#f59e0b","#f59e0b44"], مكتملة: ["#10b98122","#10b981","#10b98144"], ملغاة: ["#ef444422","#ef4444","#ef444444"] }[text] || ["#64748b22","#64748b","#64748b44"];
  return <span style={{ padding: "3px 10px", borderRadius: 20, background: c[0], color: c[1], border: "1px solid " + c[2], fontSize: 12, fontWeight: 600 }}>{text}</span>;
}
export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [sellers, setSellers] = useState(initialSellers);
  const [buyers, setBuyers] = useState(initialBuyers);
  const [deals, setDeals] = useState(initialDeals);
  const [matchResult, setMatchResult] = useState(null);
  const [matchLoading, setMatchLoading] = useState(false);
  const [showAddSeller, setShowAddSeller] = useState(false);
  const [showAddBuyer, setShowAddBuyer] = useState(false);
  const [newSeller, setNewSeller] = useState({ name: "", product: "", price: "", category: "إلكترونيات", phone: "" });
  const [newBuyer, setNewBuyer] = useState({ name: "", budget: "", interest: "إلكترونيات", phone: "" });
  const [notif, setNotif] = useState(null);
  const [chatMessages, setChatMessages] = useState([{ from: "system", text: "مرحباً! أنا مساعد الوساطة الذكي." }]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const showNotif = (msg) => { setNotif(msg); setTimeout(() => setNotif(null), 3000); };
  const totalCommission = deals.filter(d => d.status === "مكتملة").reduce((s, d) => s + d.commission, 0);
  const inp = { background: "#0d1424", border: "1px solid #1e2d45", borderRadius: 10, padding: "10px 14px", color: "#e2e8f0", fontFamily: "Cairo,sans-serif", fontSize: 14, width: "100%", outline: "none", direction: "rtl" };
  const btn = (c = "#00c6ff") => ({ background: c + "22", border: "1px solid " + c + "55", color: c, padding: "10px 20px", borderRadius: 10, cursor: "pointer", fontFamily: "Cairo,sans-serif", fontSize: 14, fontWeight: 600 });
  const tabs = [{ id: "dashboard", label: "الرئيسية", icon: "📊" }, { id: "sellers", label: "البائعون", icon: "🏷️" }, { id: "buyers", label: "المشترون", icon: "🛒" }, { id: "match", label: "المطابقة", icon: "🤝" }, { id: "deals", label: "الصفقات", icon: "📋" }, { id: "chat", label: "المساعد", icon: "🤖" }, { id: "payment", label: "الأرباح", icon: "💰" }];
  const autoMatch = async () => {
    setMatchLoading(true); setMatchResult(null);
    const s = sellers.filter(x => x.status === "متاح");
    const b = buyers.filter(x => x.status === "يبحث");
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, messages: [{ role: "user", content: `أنت مساعد وساطة. البائعون: ${s.map(x => x.name + ":" + x.product + ":" + x.price).join(",")}. المشترون: ${b.map(x => x.name + ":" + x.interest + ":" + x.budget).join(",")}. اقترح 3 مطابقات. JSON فقط: {"matches":[{"seller":"","buyer":"","product":"","price":0,"commission":0,"reason":""}]}` }] }) });
      const data = await res.json();
      setMatchResult(JSON.parse(data.content.map(i => i.text || "").join("").replace(/```json|```/g, "").trim()).matches);
    } catch (e) { setMatchResult([{ seller: s[0]?.name, buyer: b[0]?.name, product: s[0]?.product, price: s[0]?.price, commission: Math.round((s[0]?.price || 0) * 0.05), reason: "توافق ممتاز في التصنيف" }]); }
    setMatchLoading(false);
  };
  const createDeal = (m) => { setDeals([...deals, { id: deals.length + 1, seller: m.seller, buyer: m.buyer, product: m.product, value: m.price, commission: m.commission, status: "قيد التفاوض", date: new Date().toISOString().split("T")[0] }]); showNotif("✅ تم إنشاء الصفقة!"); setTab("deals"); };
  const sendChat = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const msg = chatInput; setChatInput(""); setChatMessages(p => [...p, { from: "user", text: msg }]); setChatLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, messages: [{ role: "user", content: "أنت مساعد وساطة تجارية. السؤال: " + msg }] }) });
      const data = await res.json();
      setChatMessages(p => [...p, { from: "ai", text: data.content.map(i => i.text || "").join("") }]);
    } catch (e) { setChatMessages(p => [...p, { from: "ai", text: "حدث خطأ." }]); }
    setChatLoading(false);
  };
  return (
    <div style={{ minHeight: "100vh", background: "#0a0e1a", fontFamily: "Cairo,sans-serif", direction: "rtl" }}>
      <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap" rel="stylesheet" />
      {notif && <div style={{ position: "fixed", top: 20, right: 20, zIndex: 1000, background: "#10b981", color: "#fff", padding: "12px 20px", borderRadius: 12, fontWeight: 600 }}>{notif}</div>}
      <div style={{ background: "#111827", borderBottom: "1px solid #1e2d45", padding: "0 12px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 58, position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 9, background: "linear-gradient(135deg,#00c6ff,#0066ff)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🔗</div>
          <span style={{ color: "#e2e8f0", fontWeight: 900, fontSize: 16 }}>وسيط برو</span>
        </div>
        <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
          {tabs.map(t => <button key={t.id} onClick={() => setTab(t.id)} style={{ background: tab === t.id ? "#00c6ff22" : "transparent", border: tab === t.id ? "1px solid #00c6ff55" : "1px solid transparent", color: tab === t.id ? "#00c6ff" : "#64748b", padding: "4px 8px", borderRadius: 7, cursor: "pointer", fontFamily: "Cairo,sans-serif", fontSize: 11, fontWeight: 600 }}>{t.icon} {t.label}</button>)}
        </div>
      </div>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "18px 12px" }}>
        {tab === "dashboard" && (
          <div>
            <h2 style={{ color: "#e2e8f0", fontSize: 20, fontWeight: 900, marginBottom: 18 }}>📊 لوحة التحكم</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12, marginBottom: 18 }}>
              {[{ icon: "🏷️", label: "بائعون نشطون", value: sellers.filter(s => s.status === "متاح").length, accent: "#00c6ff" }, { icon: "🛒", label: "مشترون يبحثون", value: buyers.filter(b => b.status === "يبحث").length, accent: "#a855f7" }, { icon: "📋", label: "الصفقات", value: deals.length, accent: "#10b981" }, { icon: "💰", label: "العمولات", value: totalCommission.toLocaleString() + " ﷼", accent: "#f59e0b" }].map((s, i) => (
                <div key={i} style={{ background: "#111827", border: "1px solid #1e2d45", borderRadius: 14, padding: "16px 18px", display: "flex", alignItems: "center", gap: 12, position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg,${s.accent},transparent)` }} />
                  <div style={{ width: 42, height: 42, borderRadius: 10, background: s.accent + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{s.icon}</div>
                  <div><div style={{ color: "#64748b", fontSize: 12 }}>{s.label}</div><div style={{ color: "#e2e8f0", fontSize: 22, fontWeight: 700 }}>{s.value}</div></div>
                </div>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{ background: "#111827", border: "1px solid #1e2d45", borderRadius: 14, padding: 16 }}>
                <h3 style={{ color: "#e2e8f0", margin: "0 0 12px", fontSize: 14 }}>🏷️ البائعون</h3>
                {sellers.map(s => <div key={s.id} style={{ display: "flex", gap: 10, alignItems: "center", padding: "7px 0", borderBottom: "1px solid #1e2d45" }}><Avatar letter={s.avatar} /><div style={{ flex: 1 }}><div style={{ color: "#e2e8f0", fontWeight: 600, fontSize: 13 }}>{s.name}</div><div style={{ color: "#64748b", fontSize: 11 }}>{s.price.toLocaleString()} ﷼</div></div><Badge text={s.status} /></div>)}
              </div>
              <div style={{ background: "#111827", border: "1px solid #1e2d45", borderRadius: 14, padding: 16 }}>
                <h3 style={{ color: "#e2e8f0", margin: "0 0 12px", fontSize: 14 }}>📋 الصفقات</h3>
                {deals.map(d => <div key={d.id} style={{ padding: "7px 0", borderBottom: "1px solid #1e2d45" }}><div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ color: "#e2e8f0", fontSize: 12, fontWeight: 600 }}>{d.product}</span><Badge text={d.status} /></div><div style={{ color: "#64748b", fontSize: 11 }}>{d.commission.toLocaleString()} ﷼ عمولة</div></div>)}
              </div>
            </div>
          </div>
        )}
        {tab === "sellers" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h2 style={{ color: "#e2e8f0", fontSize: 20, fontWeight: 900, margin: 0 }}>🏷️ البائعون</h2>
              <button onClick={() => setShowAddSeller(!showAddSeller)} style={btn("#10b981")}>+ إضافة بائع</button>
            </div>
            {showAddSeller && <div style={{ background: "#111827", border: "1px solid #10b98144", borderRadius: 12, padding: 16, marginBottom: 14 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <input style={inp} placeholder="اسم البائع" value={newSeller.name} onChange={e => setNewSeller({ ...newSeller, name: e.target.value })} />
                <input style={inp} placeholder="المنتج" value={newSeller.product} onChange={e => setNewSeller({ ...newSeller, product: e.target.value })} />
                <input style={inp} placeholder="السعر" type="number" value={newSeller.price} onChange={e => setNewSeller({ ...newSeller, price: e.target.value })} />
                <input style={inp} placeholder="الجوال" value={newSeller.phone} onChange={e => setNewSeller({ ...newSeller, phone: e.target.value })} />
                <select style={inp} value={newSeller.category} onChange={e => setNewSeller({ ...newSeller, category: e.target.value })}>{["إلكترونيات", "عقارات", "سيارات", "خدمات"].map(c => <option key={c}>{c}</option>)}</select>
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 10 }}><button onClick={() => { if (!newSeller.name || !newSeller.product || !newSeller.price) return; setSellers([...sellers, { ...newSeller, id: sellers.length + 1, status: "متاح", avatar: newSeller.name[0], price: Number(newSeller.price) }]); setNewSeller({ name: "", product: "", price: "", category: "إلكترونيات", phone: "" }); setShowAddSeller(false); showNotif("✅ تم إضافة البائع!"); }} style={btn("#10b981")}>حفظ</button><button onClick={() => setShowAddSeller(false)} style={btn("#64748b")}>إلغاء</button></div>
            </div>}
            <div style={{ display: "grid", gap: 10 }}>
              {sellers.map(s => <div key={s.id} style={{ background: "#111827", border: "1px solid #1e2d45", borderRadius: 12, padding: 14, display: "flex", gap: 12, alignItems: "center" }}><Avatar letter={s.avatar} /><div style={{ flex: 1 }}><div style={{ display: "flex", gap: 8, alignItems: "center" }}><span style={{ color: "#e2e8f0", fontWeight: 700 }}>{s.name}</span><Badge text={s.status} /></div><div style={{ color: "#64748b", fontSize: 12 }}>{s.product}</div><div style={{ color: "#f59e0b", fontWeight: 700 }}>{s.price.toLocaleString()} ﷼</div></div><div style={{ color: "#64748b", fontSize: 12 }}>📞 {s.phone}</div></div>)}
            </div>
          </div>
        )}
        {tab === "buyers" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h2 style={{ color: "#e2e8f0", fontSize: 20, fontWeight: 900, margin: 0 }}>🛒 المشترون</h2>
              <button onClick={() => setShowAddBuyer(!showAddBuyer)} style={btn("#a855f7")}>+ إضافة مشتري</button>
            </div>
            {showAddBuyer && <div style={{ background: "#111827", border: "1px solid #a855f744", borderRadius: 12, padding: 16, marginBottom: 14 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <input style={inp} placeholder="اسم المشتري" value={newBuyer.name} onChange={e => setNewBuyer({ ...newBuyer, name: e.target.value })} />
                <input style={inp} placeholder="الميزانية" type="number" value={newBuyer.budget} onChange={e => setNewBuyer({ ...newBuyer, budget: e.target.value })} />
                <input style={inp} placeholder="الجوال" value={newBuyer.phone} onChange={e => setNewBuyer({ ...newBuyer, phone: e.target.value })} />
                <select style={inp} value={newBuyer.interest} onChange={e => setNewBuyer({ ...newBuyer, interest: e.target.value })}>{["إلكترونيات", "عقارات", "سيارات", "خدمات"].map(c => <option key={c}>{c}</option>)}</select>
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 10 }}><button onClick={() => { if (!newBuyer.name || !newBuyer.budget) return; setBuyers([...buyers, { ...newBuyer, id: buyers.length + 1, status: "يبحث", avatar: newBuyer.name[0], budget: Number(newBuyer.budget) }]); setNewBuyer({ name: "", budget: "", interest: "إلكترونيات", phone: "" }); setShowAddBuyer(false); showNotif("✅ تم إضافة المشتري!"); }} style={btn("#a855f7")}>حفظ</button><button onClick={() => setShowAddBuyer(false)} style={btn("#64748b")}>إلغاء</button></div>
            </div>}
            <div style={{ display: "grid", gap: 10 }}>
              {buyers.map(b => <div key={b.id} style={{ background: "#111827", border: "1px solid #1e2d45", borderRadius: 12, padding: 14, display: "flex", gap: 12, alignItems: "center" }}><Avatar letter={b.avatar} color="#a855f7" /><div style={{ flex: 1 }}><div style={{ display: "flex", gap: 8, alignItems: "center" }}><span style={{ color: "#e2e8f0", fontWeight: 700 }}>{b.name}</span><Badge text={b.status} /></div><div style={{ color: "#64748b", fontSize: 12 }}>يبحث عن: {b.interest}</div><div style={{ color: "#a855f7", fontWeight: 700 }}>الميزانية: {b.budget.toLocaleString()} ﷼</div></div><div style={{ color: "#64748b", fontSize: 12 }}>📞 {b.phone}</div></div>)}
            </div>
          </div>
        )}
        {tab === "match" && (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 44, marginBottom: 10 }}>🤝</div>
            <h2 style={{ color: "#e2e8f0", fontSize: 20, fontWeight: 900, marginBottom: 6 }}>المطابقة الذكية</h2>
            <p style={{ color: "#64748b", marginBottom: 24 }}>الذكاء الاصطناعي يطابق البائعين بالمشترين</p>
            <button onClick={autoMatch} disabled={matchLoading} style={{ background: matchLoading ? "#64748b22" : "#00c6ff22", border: "2px solid " + (matchLoading ? "#64748b" : "#00c6ff"), color: matchLoading ? "#64748b" : "#00c6ff", padding: "14px 32px", borderRadius: 12, cursor: matchLoading ? "not-allowed" : "pointer", fontFamily: "Cairo,sans-serif", fontSize: 16, fontWeight: 700, marginBottom: 24 }}>{matchLoading ? "⏳ جاري التحليل..." : "🚀 ابدأ المطابقة الذكية"}</button>
            {matchResult && <div style={{ display: "grid", gap: 12, textAlign: "right" }}>
              {matchResult.map((m, i) => <div key={i} style={{ background: "#111827", border: "1px solid #00c6ff44", borderRadius: 14, padding: 18, position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: "linear-gradient(90deg,#00c6ff,#a855f7)" }} />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <div style={{ textAlign: "center" }}><Avatar letter={m.seller?.[0] || "؟"} /><div style={{ color: "#64748b", fontSize: 11 }}>بائع</div><div style={{ color: "#e2e8f0", fontSize: 12, fontWeight: 600 }}>{m.seller}</div></div>
                    <div style={{ fontSize: 20, color: "#00c6ff" }}>⇄</div>
                    <div style={{ textAlign: "center" }}><Avatar letter={m.buyer?.[0] || "؟"} color="#a855f7" /><div style={{ color: "#64748b", fontSize: 11 }}>مشتري</div><div style={{ color: "#e2e8f0", fontSize: 12, fontWeight: 600 }}>{m.buyer}</div></div>
                  </div>
                  <div><div style={{ color: "#f59e0b", fontWeight: 700, fontSize: 15 }}>{Number(m.price).toLocaleString()} ﷼</div><div style={{ color: "#10b981", fontSize: 12 }}>عمولة: {Number(m.commission).toLocaleString()} ﷼</div></div>
                </div>
                <div style={{ background: "#00c6ff11", borderRadius: 8, padding: "8px 12px", marginBottom: 10, color: "#e2e8f0", fontSize: 13 }}>💡 {m.reason}</div>
                <button onClick={() => createDeal(m)} style={{ ...btn("#10b981"), width: "100%", textAlign: "center" }}>✅ إنشاء صفقة</button>
              </div>)}
            </div>}
          </div>
        )}
        {tab === "deals" && (
          <div>
            <h2 style={{ color: "#e2e8f0", fontSize: 20, fontWeight: 900, marginBottom: 16 }}>📋 الصفقات</h2>
            <div style={{ display: "grid", gap: 10 }}>
              {deals.map(d => <div key={d.id} style={{ background: "#111827", border: "1px solid #1e2d45", borderRadius: 12, padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}><div><div style={{ color: "#e2e8f0", fontWeight: 700 }}>{d.product}</div><div style={{ color: "#64748b", fontSize: 12 }}>{d.seller} → {d.buyer}</div></div><Badge text={d.status} /></div>
                <div style={{ display: "flex", gap: 10 }}>
                  <div style={{ background: "#f59e0b22", borderRadius: 8, padding: "5px 10px" }}><div style={{ color: "#64748b", fontSize: 11 }}>قيمة الصفقة</div><div style={{ color: "#f59e0b", fontWeight: 700 }}>{d.value.toLocaleString()} ﷼</div></div>
                  <div style={{ background: "#10b98122", borderRadius: 8, padding: "5px 10px" }}><div style={{ color: "#64748b", fontSize: 11 }}>عمولتك</div><div style={{ color: "#10b981", fontWeight: 700 }}>{d.commission.toLocaleString()} ﷼</div></div>
                </div>
                {d.status === "قيد التفاوض" && <div style={{ display: "flex", gap: 8, marginTop: 10 }}><button onClick={() => { setDeals(deals.map(x => x.id === d.id ? { ...x, status: "مكتملة" } : x)); showNotif("✅ تم إغلاق الصفقة!"); }} style={btn("#10b981")}>✅ إغلاق</button><button onClick={() => setDeals(deals.map(x => x.id === d.id ? { ...x, status: "ملغاة" } : x))} style={btn("#ef4444")}>❌ إلغاء</button></div>}
              </div>)}
            </div>
          </div>
        )}
        {tab === "chat" && (
          <div>
            <h2 style={{ color: "#e2e8f0", fontSize: 20, fontWeight: 900, marginBottom: 14 }}>🤖 المساعد الذكي</h2>
            <div style={{ background: "#111827", border: "1px solid #1e2d45", borderRadius: 14, height: 360, overflowY: "auto", padding: 14, display: "flex", flexDirection: "column", gap: 10, marginBottom: 10 }}>
              {chatMessages.map((m, i) => <div key={i} style={{ display: "flex", justifyContent: m.from === "user" ? "flex-start" : "flex-end", gap: 8 }}>
                {m.from !== "user" && <div style={{ fontSize: 18 }}>{m.from === "system" ? "🔗" : "🤖"}</div>}
                <div style={{ background: m.from === "user" ? "#00c6ff22" : m.from === "system" ? "#64748b22" : "#a855f722", border: "1px solid " + (m.from === "user" ? "#00c6ff" : m.from === "system" ? "#64748b" : "#a855f7") + "44", borderRadius: 10, padding: "8px 12px", maxWidth: "75%", color: "#e2e8f0", fontSize: 13, lineHeight: 1.6 }}>{m.text}</div>
              </div>)}
              {chatLoading && <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}><div style={{ fontSize: 18 }}>🤖</div><div style={{ background: "#a855f722", border: "1px solid #a855f744", borderRadius: 10, padding: "8px 12px", color: "#a855f7" }}>⏳ جاري التفكير...</div></div>}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <input style={{ ...inp, flex: 1 }} placeholder="اكتب سؤالك..." value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === "Enter" && sendChat()} />
              <button onClick={sendChat} disabled={chatLoading} style={btn("#00c6ff")}>إرسال ←</button>
            </div>
          </div>
        )}
        {tab === "payment" && (
          <div>
            <div style={{ textAlign: "center", marginBottom: 22 }}><div style={{ fontSize: 42, marginBottom: 8 }}>💰</div><h2 style={{ color: "#e2e8f0", fontSize: 20, fontWeight: 900 }}>استلام الأرباح</h2></div>
            <div style={{ background: "linear-gradient(135deg,#0d1f35,#111827)", border: "2px solid #00c6ff55", borderRadius: 16, padding: 22, maxWidth: 500, margin: "0 auto 18px", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "linear-gradient(90deg,#00c6ff,#a855f7,#10b981)" }} />
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}><div style={{ fontSize: 30 }}>🔐</div><div><div style={{ color: "#64748b", fontSize: 12 }}>Trust Wallet</div><div style={{ color: "#00c6ff", fontWeight: 800, fontSize: 16 }}>USDT — TRC20</div></div></div>
              <div style={{ background: "#0a0e1a", borderRadius: 10, padding: "12px 14px", marginBottom: 12, border: "1px solid #1e2d45" }}>
                <div style={{ color: "#64748b", fontSize: 11, marginBottom: 4 }}>عنوان المحفظة</div>
                <div style={{ color: "#e2e8f0", fontSize: 12, fontFamily: "monospace", wordBreak: "break-all" }}>{WALLET.address}</div>
              </div>
              <button onClick={() => { navigator.clipboard.writeText(WALLET.address); showNotif("✅ تم نسخ العنوان!"); }} style={{ ...btn("#00c6ff"), width: "100%", textAlign: "center", padding: "11px" }}>📋 نسخ العنوان</button>
              <div style={{ marginTop: 12, background: "#f59e0b11", border: "1px solid #f59e0b33", borderRadius: 8, padding: "8px 12px", color: "#f59e0b", fontSize: 12 }}>⚠️ أرسل USDT على TRC20 فقط — لا يوجد Memo</div>
            </div>
            <div style={{ background: "#111827", border: "1px solid #1e2d45", borderRadius: 14, padding: 18, maxWidth: 500, margin: "0 auto" }}>
              <h3 style={{ color: "#e2e8f0", margin: "0 0 12px", fontSize: 15 }}>💹 ملخص الأرباح</h3>
              {deals.map(d => <div key={d.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #1e2d45" }}><div><div style={{ color: "#e2e8f0", fontSize: 13, fontWeight: 600 }}>{d.product}</div><div style={{ color: "#64748b", fontSize: 11 }}>{d.seller} ← {d.buyer}</div></div><div style={{ textAlign: "left" }}><div style={{ color: d.status === "مكتملة" ? "#10b981" : "#f59e0b", fontWeight: 700 }}>{d.commission.toLocaleString()} ﷼</div><Badge text={d.status} /></div></div>)}
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, paddingTop: 10 }}><span style={{ color: "#e2e8f0", fontWeight: 700 }}>الإجمالي المحصّل</span><span style={{ color: "#10b981", fontWeight: 900, fontSize: 16 }}>{totalCommission.toLocaleString()} ﷼</span></div>
            </div>
          </div>
        )}
      </div>
      <style>{`*{box-sizing:border-box}::-webkit-scrollbar{width:6px}::-webkit-scrollbar-track{background:#0a0e1a}::-webkit-scrollbar-thumb{background:#1e2d45;border-radius:3px}select option{background:#111827}`}</style>
    </div>
  );
}
