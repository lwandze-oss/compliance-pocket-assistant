import { useState, useRef, useEffect } from "react";

// ── Colour tokens & global style ────────────────────────────────────────────
const G = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@300;400;500&display=swap');

  :root {
    --ink:    #1a1108;
    --cream:  #f5f0e8;
    --rust:   #b84c1a;
    --sage:   #3d6b4f;
    --amber:  #e8a020;
    --clay:   #c97a50;
    --muted:  #7a6f64;
    --card:   #fdfaf5;
    --border: #e0d8cc;
    --danger: #c0392b;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    background: var(--cream);
    color: var(--ink);
    font-family: 'IBM Plex Sans', sans-serif;
    min-height: 100vh;
    -webkit-font-smoothing: antialiased;
  }

  .app-shell {
    max-width: 430px;
    margin: 0 auto;
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    background: var(--cream);
    position: relative;
  }

  /* Top bar */
  .topbar {
    background: var(--ink);
    color: var(--cream);
    padding: 14px 20px 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    position: sticky; top: 0; z-index: 50;
  }
  .topbar-brand { display: flex; align-items: center; gap: 10px; }
  .topbar-logo {
    width: 32px; height: 32px;
    background: var(--rust);
    border-radius: 6px;
    display: flex; align-items: center; justify-content: center;
    font-family: 'Playfair Display', serif;
    font-size: 16px; color: var(--cream); font-weight: 700;
  }
  .topbar-title {
    font-family: 'Playfair Display', serif;
    font-size: 17px; letter-spacing: -0.3px;
  }
  .topbar-badge {
    background: var(--rust);
    color: #fff;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 10px; padding: 3px 8px; border-radius: 20px;
    letter-spacing: 0.5px;
  }

  /* Scroll area */
  .scroll-area {
    flex: 1;
    overflow-y: auto;
    padding: 0 0 80px;
    -webkit-overflow-scrolling: touch;
  }

  /* Bottom nav */
  .bottom-nav {
    position: fixed;
    bottom: 0; left: 50%;
    transform: translateX(-50%);
    width: 100%; max-width: 430px;
    background: var(--ink);
    display: flex;
    border-top: 1px solid #2d2520;
    z-index: 50;
  }
  .nav-btn {
    flex: 1; border: none; background: transparent;
    color: #8a7d72; padding: 10px 4px 12px;
    display: flex; flex-direction: column; align-items: center; gap: 3px;
    cursor: pointer; transition: color 0.15s;
    font-family: 'IBM Plex Sans', sans-serif;
  }
  .nav-btn.active { color: var(--amber); }
  .nav-btn svg { width: 22px; height: 22px; }
  .nav-label { font-size: 10px; letter-spacing: 0.3px; font-weight: 500; }

  /* Section header */
  .section-head {
    padding: 20px 20px 10px;
    border-bottom: 1px solid var(--border);
  }
  .section-head h2 {
    font-family: 'Playfair Display', serif;
    font-size: 22px; letter-spacing: -0.5px; margin-bottom: 4px;
  }
  .section-head p { font-size: 13px; color: var(--muted); }

  /* Cards */
  .card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 10px;
    margin: 12px 16px;
    overflow: hidden;
  }
  .card-inner { padding: 14px 16px; }

  /* Deadline item */
  .deadline-item {
    display: flex; align-items: flex-start; gap: 14px;
    padding: 14px 16px;
    border-bottom: 1px solid var(--border);
  }
  .deadline-item:last-child { border-bottom: none; }
  .dl-badge {
    min-width: 46px; height: 46px;
    border-radius: 8px;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    font-family: 'IBM Plex Mono', monospace;
  }
  .dl-badge .month { font-size: 9px; font-weight: 500; letter-spacing: 0.5px; }
  .dl-badge .day   { font-size: 18px; font-weight: 700; line-height: 1; }
  .dl-info h4 { font-size: 14px; font-weight: 500; margin-bottom: 3px; }
  .dl-info p  { font-size: 12px; color: var(--muted); line-height: 1.4; }
  .dl-tag {
    display: inline-block; margin-top: 5px;
    font-family: 'IBM Plex Mono', monospace;
    font-size: 10px; padding: 2px 7px; border-radius: 4px;
  }

  .urgent { background: #fdf0ee; }
  .urgent .dl-badge { background: #fde8e4; color: var(--danger); }
  .urgent .dl-tag   { background: #fde8e4; color: var(--danger); }

  .soon { background: #fdf8ee; }
  .soon .dl-badge { background: #fef3d0; color: #8a5c00; }
  .soon .dl-tag   { background: #fef3d0; color: #8a5c00; }

  .ok { background: var(--card); }
  .ok .dl-badge { background: #e8f2ec; color: var(--sage); }
  .ok .dl-tag   { background: #e8f2ec; color: var(--sage); }

  /* Summary strip */
  .summary-strip {
    display: grid; grid-template-columns: 1fr 1fr 1fr;
    gap: 1px; background: var(--border);
    margin: 0 16px 4px;
    border-radius: 10px; overflow: hidden;
    border: 1px solid var(--border);
  }
  .strip-cell {
    background: var(--card); padding: 12px 8px;
    display: flex; flex-direction: column; align-items: center; gap: 2px;
  }
  .strip-num {
    font-family: 'IBM Plex Mono', monospace;
    font-size: 20px; font-weight: 700;
  }
  .strip-label { font-size: 10px; color: var(--muted); text-align: center; }

  /* Chat */
  .chat-wrap {
    display: flex; flex-direction: column;
    height: calc(100dvh - 56px - 57px);
  }
  .chat-mode-bar {
    display: flex; gap: 8px; padding: 12px 16px 8px;
    border-bottom: 1px solid var(--border);
  }
  .mode-pill {
    border: 1.5px solid var(--border);
    background: var(--card);
    color: var(--muted);
    border-radius: 20px;
    padding: 5px 12px;
    font-size: 12px; font-weight: 500;
    cursor: pointer; transition: all 0.15s;
    font-family: 'IBM Plex Sans', sans-serif;
  }
  .mode-pill.active {
    border-color: var(--rust); background: var(--rust); color: #fff;
  }

  .chat-messages {
    flex: 1; overflow-y: auto;
    padding: 12px 16px;
    display: flex; flex-direction: column; gap: 10px;
    -webkit-overflow-scrolling: touch;
  }
  .msg { max-width: 88%; display: flex; flex-direction: column; gap: 3px; }
  .msg.user { align-self: flex-end; align-items: flex-end; }
  .msg.ai   { align-self: flex-start; align-items: flex-start; }
  .bubble {
    padding: 10px 13px; border-radius: 14px;
    font-size: 13.5px; line-height: 1.55;
  }
  .msg.user .bubble {
    background: var(--ink); color: var(--cream);
    border-bottom-right-radius: 4px;
  }
  .msg.ai .bubble {
    background: var(--card); border: 1px solid var(--border);
    color: var(--ink); border-bottom-left-radius: 4px;
  }
  .msg-meta { font-size: 10px; color: var(--muted); padding: 0 4px; }
  .typing-dots span {
    display: inline-block; width: 6px; height: 6px;
    border-radius: 50%; background: var(--muted); margin: 0 2px;
    animation: dot 1.2s infinite;
  }
  .typing-dots span:nth-child(2) { animation-delay: 0.2s; }
  .typing-dots span:nth-child(3) { animation-delay: 0.4s; }
  @keyframes dot { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-5px)} }

  .chat-input-row {
    padding: 10px 12px 14px;
    border-top: 1px solid var(--border);
    display: flex; gap: 8px; align-items: flex-end;
    background: var(--cream);
  }
  .chat-textarea {
    flex: 1; border: 1.5px solid var(--border);
    border-radius: 10px; background: var(--card);
    padding: 9px 12px;
    font-family: 'IBM Plex Sans', sans-serif;
    font-size: 14px; resize: none; outline: none;
    max-height: 80px; line-height: 1.45; color: var(--ink);
    transition: border-color 0.15s;
  }
  .chat-textarea:focus { border-color: var(--rust); }
  .send-btn {
    width: 38px; height: 38px; border-radius: 10px;
    background: var(--rust); border: none;
    color: #fff; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0; transition: opacity 0.15s;
  }
  .send-btn:disabled { opacity: 0.4; cursor: default; }

  /* Scanner */
  .scanner-box {
    margin: 12px 16px;
    border: 2px dashed var(--border);
    border-radius: 10px;
    background: var(--card);
    padding: 20px 16px;
    text-align: center;
    cursor: pointer; transition: border-color 0.15s;
  }
  .scanner-box:hover { border-color: var(--clay); }
  .scanner-icon { font-size: 32px; margin-bottom: 8px; }
  .scanner-box h3 { font-size: 15px; font-weight: 500; margin-bottom: 4px; }
  .scanner-box p { font-size: 12px; color: var(--muted); line-height: 1.5; }
  .scan-textarea {
    width: 100%; border: 1.5px solid var(--border);
    border-radius: 10px; background: var(--card);
    padding: 12px; font-family: 'IBM Plex Mono', monospace;
    font-size: 12px; resize: vertical; outline: none;
    min-height: 120px; color: var(--ink); margin-top: 8px;
    line-height: 1.5;
  }
  .scan-textarea:focus { border-color: var(--sage); }
  .scan-btn {
    width: 100%; margin: 8px 16px; width: calc(100% - 32px);
    padding: 13px; background: var(--sage); color: #fff;
    border: none; border-radius: 10px; font-size: 14px; font-weight: 500;
    cursor: pointer; font-family: 'IBM Plex Sans', sans-serif;
    transition: opacity 0.15s;
  }
  .scan-btn:disabled { opacity: 0.5; }
  .flag-item {
    display: flex; gap: 12px; padding: 12px 16px;
    border-bottom: 1px solid var(--border); align-items: flex-start;
  }
  .flag-item:last-child { border-bottom: none; }
  .flag-sev {
    min-width: 28px; height: 28px; border-radius: 6px;
    display: flex; align-items: center; justify-content: center;
    font-size: 14px; flex-shrink: 0;
  }
  .sev-high { background: #fde8e4; }
  .sev-med  { background: #fef3d0; }
  .sev-low  { background: #e8f2ec; }
  .flag-body h5 { font-size: 13px; font-weight: 500; margin-bottom: 3px; }
  .flag-body p  { font-size: 12px; color: var(--muted); line-height: 1.45; }

  /* Premium */
  .premium-hero {
    margin: 16px 16px 0;
    background: var(--ink);
    border-radius: 12px; padding: 24px 20px;
    color: var(--cream);
  }
  .premium-hero h2 {
    font-family: 'Playfair Display', serif;
    font-size: 22px; margin-bottom: 6px; line-height: 1.2;
  }
  .premium-hero p { font-size: 13px; color: #a09080; line-height: 1.5; }
  .price-row {
    display: flex; align-items: baseline; gap: 4px; margin: 14px 0;
  }
  .price-main {
    font-family: 'IBM Plex Mono', monospace;
    font-size: 32px; font-weight: 700; color: var(--amber);
  }
  .price-period { font-size: 13px; color: #a09080; }
  .pay-btn {
    width: 100%; padding: 13px; border-radius: 10px;
    border: none; cursor: pointer;
    font-family: 'IBM Plex Sans', sans-serif;
    font-size: 15px; font-weight: 600;
    transition: opacity 0.15s;
  }
  .pay-payshap  { background: var(--sage); color: #fff; margin-bottom: 8px; }
  .pay-qr-area  { background: var(--card); border: 1.5px solid var(--border); border-radius: 10px; padding: 16px; margin-bottom: 8px; text-align: center; }
  .pay-qr-placeholder { width: 120px; height: 120px; margin: 0 auto 10px; background: #e0e0e0; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 32px; }
  .shap-id-row { display: flex; gap: 8px; align-items: center; margin-top: 8px; }
  .shap-id-input { flex: 1; border: 1.5px solid var(--border); border-radius: 8px; padding: 10px 12px; font-family: 'IBM Plex Mono', monospace; font-size: 14px; outline: none; color: var(--ink); background: var(--card); }
  .shap-id-input:focus { border-color: var(--sage); }
  .shap-confirm-btn { padding: 10px 16px; background: var(--sage); color: #fff; border: none; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap; font-family: 'IBM Plex Sans', sans-serif; }
  .feature-list { margin: 12px 16px; }
  .feat-row {
    display: flex; gap: 12px; align-items: flex-start;
    padding: 11px 0; border-bottom: 1px solid var(--border);
  }
  .feat-row:last-child { border-bottom: none; }
  .feat-icon {
    width: 34px; height: 34px; border-radius: 8px;
    background: var(--ink); color: var(--cream);
    display: flex; align-items: center; justify-content: center;
    font-size: 15px; flex-shrink: 0;
  }
  .feat-text h5 { font-size: 13.5px; font-weight: 500; margin-bottom: 2px; }
  .feat-text p  { font-size: 12px; color: var(--muted); line-height: 1.4; }

  /* Utilities */
  .chip {
    display: inline-flex; align-items: center; gap: 5px;
    background: #e8f2ec; color: var(--sage);
    border-radius: 6px; padding: 4px 9px;
    font-size: 11px; font-weight: 500;
    font-family: 'IBM Plex Mono', monospace;
  }
  .spinner {
    width: 16px; height: 16px;
    border: 2px solid rgba(255,255,255,0.3);
    border-top-color: #fff; border-radius: 50%;
    animation: spin 0.7s linear infinite; display: inline-block;
  }
  @keyframes spin { to { transform: rotate(360deg); } }
  .empty-state {
    text-align: center; padding: 40px 20px; color: var(--muted);
  }
  .empty-state .es-icon { font-size: 36px; margin-bottom: 10px; }
  .empty-state p { font-size: 13px; line-height: 1.5; }
`;

// ── Tax Deadline Data ────────────────────────────────────────────────────────
const DEADLINES = [
  {
    id: 1, month: "FEB", day: 28, urgency: "urgent",
    title: "Provisional Tax — 2nd Payment",
    desc: "IRP6 second period submission & payment for 2025 tax year. Penalties apply for under-payment.",
    tag: "SARS · IRP6", daysLeft: 6,
  },
  {
    id: 2, month: "MAR", day: 25, urgency: "soon",
    title: "VAT Return — Feb Period",
    desc: "VAT201 submission for Feb 2026 tax period (Category A vendors).",
    tag: "SARS · VAT201", daysLeft: 31,
  },
  {
    id: 3, month: "APR", day: 25, urgency: "soon",
    title: "VAT Return — Mar Period",
    desc: "Monthly VAT201 submission for March 2026. Ensure EFT payment clears same day.",
    tag: "SARS · VAT201", daysLeft: 62,
  },
  {
    id: 4, month: "MAY", day: 31, urgency: "ok",
    title: "EMP501 Reconciliation",
    desc: "Annual PAYE employer reconciliation submission for the 2025/2026 tax year.",
    tag: "SARS · EMP501", daysLeft: 88,
  },
  {
    id: 5, month: "AUG", day: 31, urgency: "ok",
    title: "Provisional Tax — 1st Payment",
    desc: "IRP6 first period for 2026 tax year. Estimated taxable income due.",
    tag: "SARS · IRP6", daysLeft: 180,
  },
];

// ── System Prompts ───────────────────────────────────────────────────────────
const LABOUR_PROMPT = `You are a South African labour law expert assistant for small business owners (SMMEs). You have deep knowledge of:
- Basic Conditions of Employment Act (BCEA), Act 75 of 1997
- Labour Relations Act (LRA), Act 66 of 1995  
- National Minimum Wage Act
- Employment Equity Act
- UIF (Unemployment Insurance Fund) obligations

Answer questions clearly and practically. Cite relevant sections when possible. Always add a brief disclaimer that this is general guidance and complex matters should involve a labour lawyer. Keep answers concise and mobile-friendly. Format with clear sections if needed but avoid excessive length.`;

const POPIA_PROMPT = `You are a POPIA (Protection of Personal Information Act, Act 4 of 2013) compliance expert for South African small businesses.

Analyse the provided document/form text and identify potential POPIA violations. For each issue found, categorise severity as HIGH, MEDIUM, or LOW and explain the violation and fix.

Focus on:
- Lawful basis for collecting personal information (Section 11)
- Purpose specification (Section 13)
- Information minimality (Section 10)  
- Consent requirements (Section 11)
- Data subject rights notices (Section 18)
- Cross-border transfer restrictions (Section 72)
- Security safeguards (Section 19)
- Special personal information protections (Chapter 3)

Respond ONLY with a valid JSON array of flags, no markdown, no explanation outside JSON:
[{"severity":"HIGH"|"MEDIUM"|"LOW","title":"short issue title","detail":"one sentence explanation and fix"}]

If no violations found, return: []`;

// ── API Call ─────────────────────────────────────────────────────────────────
async function callClaude(systemPrompt, userContent, isJson = false) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: "user", content: userContent }],
    }),
  });
  const data = await res.json();
  const text = data.content?.map(b => b.text || "").join("") || "";
  if (isJson) {
    try { return JSON.parse(text.replace(/```json|```/g, "").trim()); }
    catch { return []; }
  }
  return text;
}

// ── Icons (inline SVG) ───────────────────────────────────────────────────────
const IconCalendar = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);
const IconChat = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
);
const IconScan = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="4 7 4 4 7 4"/><polyline points="17 4 20 4 20 7"/><polyline points="20 17 20 20 17 20"/><polyline points="7 20 4 20 4 17"/><line x1="4" y1="12" x2="20" y2="12"/>
  </svg>
);
const IconStar = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);
const IconSend = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
  </svg>
);

// ── TAB: Dashboard ───────────────────────────────────────────────────────────
function DashboardTab() {
  const urgent = DEADLINES.filter(d => d.urgency === "urgent").length;
  const soon   = DEADLINES.filter(d => d.urgency === "soon").length;
  const ok     = DEADLINES.filter(d => d.urgency === "ok").length;

  return (
    <>
      <div className="section-head">
        <h2>SARS Calendar</h2>
        <p>2026 compliance deadlines — sorted by urgency</p>
      </div>

      <div style={{ margin: "12px 16px 4px", display: "flex", gap: 8 }}>
        <span className="chip">📍 March 2026</span>
        <span style={{ fontSize: 12, color: "var(--muted)", alignSelf: "center" }}>
          Next: {DEADLINES[0].daysLeft} days
        </span>
      </div>

      <div className="summary-strip">
        <div className="strip-cell">
          <span className="strip-num" style={{ color: "var(--danger)" }}>{urgent}</span>
          <span className="strip-label">Urgent</span>
        </div>
        <div className="strip-cell">
          <span className="strip-num" style={{ color: "#8a5c00" }}>{soon}</span>
          <span className="strip-label">Coming soon</span>
        </div>
        <div className="strip-cell">
          <span className="strip-num" style={{ color: "var(--sage)" }}>{ok}</span>
          <span className="strip-label">Scheduled</span>
        </div>
      </div>

      <div className="card" style={{ marginTop: 4 }}>
        {DEADLINES.map(d => (
          <div key={d.id} className={`deadline-item ${d.urgency}`}>
            <div className="dl-badge">
              <span className="month">{d.month}</span>
              <span className="day">{d.day}</span>
            </div>
            <div className="dl-info">
              <h4>{d.title}</h4>
              <p>{d.desc}</p>
              <span className="dl-tag">{d.tag}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-inner">
          <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <div style={{ fontSize: 22 }}>💡</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 3 }}>Data-Saving Tip</div>
              <div style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.5 }}>
                This app uses under 50KB per session — no images, no tracking. 
                Perfect for prepaid mobile data.
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// ── TAB: AI Chat ─────────────────────────────────────────────────────────────
function ChatTab() {
  const [mode, setMode] = useState("labour"); // "labour" | "popia-qa"
  const [msgs, setMsgs] = useState([
    {
      role: "ai",
      text: "Sawubona! I'm your SA labour law assistant. Ask me anything about the BCEA, overtime rules, leave entitlements, minimum wage, or dismissal procedures.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  const MODES = [
    { id: "labour", label: "Labour Law" },
    { id: "popia-qa", label: "POPIA Q&A" },
  ];

  const POPIA_QA_PROMPT = `You are a POPIA (Protection of Personal Information Act) compliance advisor for South African SMEs. Answer questions about POPIA obligations, rights, penalties and compliance. Be concise and practical. Always note that complex matters should involve a privacy attorney.`;

  function switchMode(m) {
    setMode(m);
    setMsgs([{
      role: "ai",
      text: m === "labour"
        ? "Sawubona! I'm your SA labour law assistant. Ask me anything about the BCEA, overtime rules, leave entitlements, minimum wage, or dismissal procedures."
        : "Hi! I'm your POPIA advisor. Ask me about data privacy obligations, consent, data subject rights, POPIA penalties, or how to become compliant.",
    }]);
  }

  async function send() {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    setMsgs(m => [...m, { role: "user", text: userMsg }]);
    setLoading(true);
    try {
      const sys = mode === "labour" ? LABOUR_PROMPT : POPIA_QA_PROMPT;
      const reply = await callClaude(sys, userMsg);
      setMsgs(m => [...m, { role: "ai", text: reply }]);
    } catch {
      setMsgs(m => [...m, { role: "ai", text: "⚠️ Connection issue. Please check your data and try again." }]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, loading]);

  return (
    <div className="chat-wrap">
      <div className="chat-mode-bar">
        {MODES.map(m => (
          <button key={m.id} className={`mode-pill ${mode === m.id ? "active" : ""}`}
            onClick={() => switchMode(m.id)}>{m.label}</button>
        ))}
        <span style={{ fontSize: 11, color: "var(--muted)", marginLeft: "auto", alignSelf: "center" }}>
          AI · General guidance
        </span>
      </div>

      <div className="chat-messages">
        {msgs.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            <div className="bubble" style={{ whiteSpace: "pre-wrap" }}>{m.text}</div>
            <div className="msg-meta">{m.role === "ai" ? "Compliance AI" : "You"}</div>
          </div>
        ))}
        {loading && (
          <div className="msg ai">
            <div className="bubble">
              <div className="typing-dots">
                <span/><span/><span/>
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef}/>
      </div>

      <div className="chat-input-row">
        <textarea
          className="chat-textarea"
          rows={1}
          placeholder="Ask about overtime, leave, dismissal…"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
        />
        <button className="send-btn" onClick={send} disabled={loading || !input.trim()}>
          {loading ? <div className="spinner"/> : <IconSend/>}
        </button>
      </div>
    </div>
  );
}

// ── TAB: POPIA Scanner ───────────────────────────────────────────────────────
const SEV_ICON = { HIGH: "🔴", MEDIUM: "🟡", LOW: "🟢" };
const SEV_CLASS = { HIGH: "sev-high", MEDIUM: "sev-med", LOW: "sev-low" };

function ScannerTab() {
  const [docText, setDocText] = useState("");
  const [scanning, setScanning] = useState(false);
  const [flags, setFlags] = useState(null);

  const SAMPLE = `Client Registration Form
Name: ________________________
ID Number: ___________________
Date of Birth: _______________
Home Address: ________________
Medical Conditions: __________
Religion: ____________________
I agree that XYZ Business may share my information with any third parties for marketing and any other purposes deemed necessary. We may retain your data indefinitely. By signing you consent to receiving SMS and email marketing.`;

  async function runScan() {
    if (!docText.trim()) return;
    setScanning(true);
    setFlags(null);
    try {
      const result = await callClaude(POPIA_PROMPT, `Analyse this document for POPIA violations:\n\n${docText}`, true);
      setFlags(result);
    } catch {
      setFlags([{ severity: "HIGH", title: "Scan Error", detail: "Could not connect. Please check your data connection and retry." }]);
    } finally {
      setScanning(false);
    }
  }

  return (
    <>
      <div className="section-head">
        <h2>POPIA Scanner</h2>
        <p>Paste your client forms — AI flags privacy law violations</p>
      </div>

      <div className="card" style={{ margin: "12px 16px" }}>
        <div className="card-inner" style={{ paddingBottom: 4 }}>
          <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Paste form or document text</div>
          <textarea
            className="scan-textarea"
            placeholder="Paste your client intake form, waiver, or any document that collects personal information…"
            value={docText}
            onChange={e => setDocText(e.target.value)}
          />
          <button
            style={{ fontSize: 11, color: "var(--rust)", background: "none", border: "none",
              cursor: "pointer", padding: "4px 0 10px", fontFamily: "IBM Plex Mono, monospace" }}
            onClick={() => setDocText(SAMPLE)}
          >
            ← Load sample form
          </button>
        </div>
      </div>

      <button className="scan-btn" onClick={runScan} disabled={scanning || !docText.trim()}>
        {scanning ? <><span className="spinner"/> Scanning…</> : "🔍  Scan for POPIA Violations"}
      </button>

      {flags === null && !scanning && (
        <div className="empty-state">
          <div className="es-icon">🛡️</div>
          <p>Your scan results will appear here.<br/>No data leaves your device unnecessarily.</p>
        </div>
      )}

      {flags !== null && (
        <div className="card" style={{ marginTop: 8 }}>
          <div className="card-inner" style={{ paddingBottom: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>
                {flags.length === 0 ? "✅ No violations found" : `${flags.length} issue${flags.length > 1 ? "s" : ""} found`}
              </div>
              <span className="chip" style={flags.length === 0 ? {} : { background: "#fde8e4", color: "var(--danger)" }}>
                {flags.length === 0 ? "COMPLIANT" : "REVIEW NEEDED"}
              </span>
            </div>
          </div>
          {flags.map((f, i) => (
            <div key={i} className="flag-item">
              <div className={`flag-sev ${SEV_CLASS[f.severity]}`}>{SEV_ICON[f.severity]}</div>
              <div className="flag-body">
                <h5>{f.title}</h5>
                <p>{f.detail}</p>
              </div>
            </div>
          ))}
          {flags.length > 0 && (
            <div className="card-inner" style={{ paddingTop: 8 }}>
              <div style={{ fontSize: 11, color: "var(--muted)", lineHeight: 1.5 }}>
                ⚠️ This is AI-generated guidance. Consult a qualified privacy attorney for binding advice. 
                Report violations to the Information Regulator: <strong>inforeg.org.za</strong>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}

// ── TAB: Premium ─────────────────────────────────────────────────────────────
function PremiumTab() {
  const [shapId, setShapId] = useState("");
  const [step, setStep] = useState("info"); // "info" | "pay" | "pending" | "done"

  // PayShap ShapID format: +27 mobile number or SA ID number
  const validShapId = /^(\+27|0)[6-8][0-9]{8}$/.test(shapId.replace(/\s/g, ""));

  function initiatePayShap() {
    if (!validShapId) return;
    setStep("pending");
    // ─── PRODUCTION INTEGRATION POINT ─────────────────────────────────────
    // 1. POST to your backend: { shapId, amount: 19900, reference: "PRO-"+userId }
    // 2. Backend calls your bank's PayShap API (Nedbank / ABSA / Standard Bank / FNB)
    //    to create a payment request directed to the customer's ShapID
    // 3. Customer receives a push notification on their banking app to approve
    // 4. Your backend receives a webhook callback confirming payment
    // 5. Update user's subscription status in your database
    // ──────────────────────────────────────────────────────────────────────
    setTimeout(() => setStep("done"), 3000); // Simulated for demo
  }

  const FEATURES = [
    { icon: "📅", title: "Unlimited SARS Alerts", desc: "SMS & email reminders before every deadline. Never get penalised again." },
    { icon: "🛡️", title: "Unlimited POPIA Scans", desc: "Scan all your forms and contracts monthly with full audit trail." },
    { icon: "⚖️", title: "Priority Labour Bot", desc: "Faster AI responses, document drafting, and template contracts." },
    { icon: "📊", title: "Compliance Score", desc: "Monthly report card showing your POPIA & SARS compliance health." },
    { icon: "📑", title: "SARS eFiling Reminders", desc: "Auto-sync with your eFiling profile for personalised deadline alerts." },
  ];

  return (
    <>
      <div className="premium-hero">
        <div style={{ fontSize: 11, color: "var(--amber)", fontFamily: "IBM Plex Mono, monospace",
          letterSpacing: 1, marginBottom: 8 }}>POCKET ASSISTANT PRO</div>
        <h2>Stay compliant.<br/>Stay protected.</h2>
        <p>Full access to all SARS, POPIA, and Labour Law tools for one low monthly fee.</p>
        <div className="price-row">
          <span className="price-main">R199</span>
          <span className="price-period">/ month · cancel anytime</span>
        </div>

        {step === "info" && (
          <>
            <button className="pay-btn pay-payshap" onClick={() => setStep("pay")}>
              ⚡  Pay with PayShap
            </button>
            <div style={{ fontSize: 11, color: "#7a6f64", marginTop: 6, textAlign: "center" }}>
              Instant · No card needed · All SA banks supported
            </div>
          </>
        )}

        {step === "pay" && (
          <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 10, padding: 14, marginTop: 4 }}>
            <div style={{ fontSize: 12, color: "#a09080", marginBottom: 8 }}>
              Enter your ShapID (SA mobile number):
            </div>
            <div className="shap-id-row">
              <input
                className="shap-id-input"
                placeholder="+27 82 123 4567"
                value={shapId}
                onChange={e => setShapId(e.target.value)}
                type="tel"
              />
              <button
                className="shap-confirm-btn"
                onClick={initiatePayShap}
                disabled={!validShapId}
                style={{ opacity: validShapId ? 1 : 0.4 }}
              >
                Send R199 →
              </button>
            </div>
            <div style={{ fontSize: 11, color: "#7a6f64", marginTop: 8 }}>
              You'll get a push notification on your banking app to approve.
            </div>
          </div>
        )}

        {step === "pending" && (
          <div style={{ textAlign: "center", padding: "16px 0" }}>
            <div className="spinner" style={{ width: 28, height: 28, borderWidth: 3, margin: "0 auto 10px" }}/>
            <div style={{ fontSize: 13, color: "#a09080" }}>
              Waiting for approval in your banking app…
            </div>
          </div>
        )}

        {step === "done" && (
          <div style={{ background: "#2d5a3d", borderRadius: 10, padding: 14, textAlign: "center" }}>
            <div style={{ fontSize: 24, marginBottom: 6 }}>✅</div>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 3 }}>Payment confirmed!</div>
            <div style={{ fontSize: 12, color: "#a0c8b0" }}>Pro features are now unlocked.</div>
          </div>
        )}
      </div>

      {/* PayShap explainer */}
      <div className="card" style={{ marginTop: 12 }}>
        <div className="card-inner">
          <div style={{ fontSize: 12, fontFamily: "IBM Plex Mono, monospace", color: "var(--muted)",
            letterSpacing: 0.5, marginBottom: 8 }}>HOW PAYSHAP WORKS</div>
          {[
            ["⚡", "Instant transfer", "Money moves in real-time — no card, no OTP friction."],
            ["🏦", "All SA banks", "Works with Absa, FNB, Nedbank, Standard Bank, Capitec & more."],
            ["📱", "ShapID = your number", "Your SA mobile number is your payment address."],
            ["🔒", "Bank-grade security", "Approved inside your banking app — we never see your PIN."],
          ].map(([icon, title, desc]) => (
            <div key={title} style={{ display: "flex", gap: 10, paddingBottom: 10, marginBottom: 10,
              borderBottom: "1px solid var(--border)" }}>
              <span style={{ fontSize: 18 }}>{icon}</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{title}</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{desc}</div>
              </div>
            </div>
          ))}
          <div style={{ fontSize: 11, color: "var(--muted)" }}>
            PayShap is operated by BankservAfrica and regulated by the SARB.
          </div>
        </div>
      </div>

      <div style={{ padding: "16px 16px 4px" }}>
        <div style={{ fontSize: 12, color: "var(--muted)", fontFamily: "IBM Plex Mono, monospace",
          letterSpacing: 0.5 }}>WHAT'S INCLUDED</div>
      </div>

      <div className="card">
        {FEATURES.map((f, i) => (
          <div key={i} className="feat-row" style={{ padding: "12px 16px" }}>
            <div className="feat-icon">{f.icon}</div>
            <div className="feat-text">
              <h5>{f.title}</h5>
              <p>{f.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-inner">
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Free plan includes</div>
          {["5 POPIA scans/month", "20 Labour Bot messages/month", "SARS calendar view"].map(item => (
            <div key={item} style={{ fontSize: 12, color: "var(--muted)", padding: "3px 0", display: "flex", gap: 8 }}>
              <span>✓</span><span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// ── Root App ─────────────────────────────────────────────────────────────────
const TABS = [
  { id: "dash",    label: "SARS",     Icon: IconCalendar },
  { id: "chat",    label: "LawBot",   Icon: IconChat },
  { id: "scanner", label: "POPIA",    Icon: IconScan },
  { id: "premium", label: "Premium",  Icon: IconStar },
];

export default function App() {
  const [tab, setTab] = useState("dash");

  return (
    <>
      <style>{G}</style>
      <div className="app-shell">
        {/* Top bar */}
        <div className="topbar">
          <div className="topbar-brand">
            <div className="topbar-logo">P</div>
            <span className="topbar-title">Pocket Assistant</span>
          </div>
          <span className="topbar-badge">SA SMME</span>
        </div>

        {/* Content */}
        <div className="scroll-area">
          {tab === "dash"    && <DashboardTab/>}
          {tab === "chat"    && <ChatTab/>}
          {tab === "scanner" && <ScannerTab/>}
          {tab === "premium" && <PremiumTab/>}
        </div>

        {/* Bottom nav */}
        <nav className="bottom-nav">
          {TABS.map(({ id, label, Icon }) => (
            <button key={id} className={`nav-btn ${tab === id ? "active" : ""}`}
              onClick={() => setTab(id)}>
              <Icon/>
              <span className="nav-label">{label}</span>
            </button>
          ))}
        </nav>
      </div>
    </>
  );
}
