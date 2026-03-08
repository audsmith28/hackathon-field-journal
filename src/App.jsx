import { useState, useEffect, useRef } from "react";

const START_TIME = new Date("2026-03-06T13:00:00");
const END_TIME = new Date("2026-03-08T13:00:00");
const TOTAL_MS = END_TIME - START_TIME;

function pad(n) { return String(n).padStart(2, "0"); }
function formatElapsed(ms) {
  if (ms < 0) ms = 0;
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000);
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}
function formatCountdown(ms) {
  if (ms <= 0) return "00:00:00";
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000);
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}
function formatTimestamp(iso) {
  return new Date(iso).toLocaleString("en-US", { weekday:"short", month:"short", day:"numeric", hour:"numeric", minute:"2-digit", hour12:true });
}
function getElapsedAtEntry(iso) {
  const ms = new Date(iso) - START_TIME;
  return formatElapsed(ms < 0 ? 0 : ms);
}

const MOODS = ["🔥","💡","😤","🧠","😴","🎯","🐛","✅","🤯","☕"];

function generateExportHTML(entries) {
  const pct = Math.min(100, ((new Date() - START_TIME) / TOTAL_MS) * 100).toFixed(1);
  const entriesHTML = entries.map((entry, i) => `
    <div class="entry">
      <div class="entry-meta">
        <span class="mood">${entry.mood}</span>
        <span class="elapsed">T+${getElapsedAtEntry(entry.ts)}</span>
        <span class="dot">·</span>
        <span class="timestamp">${formatTimestamp(entry.ts)}</span>
        <span class="num">#${String(i+1).padStart(3,"0")}</span>
      </div>
      <div class="entry-text">${entry.text.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\n/g,"<br>")}</div>
    </div>`).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>LOCALish — Hackathon Build Log</title>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;700&family=Space+Grotesk:wght@700;900&display=swap" rel="stylesheet">
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{background:#0a0a0f;color:#e2e2e2;font-family:'IBM Plex Mono','Courier New',monospace;min-height:100vh;padding:0 0 80px}
    .header{background:#0d0d15;border-bottom:1px solid #1e1e2e;padding:36px 48px 28px}
    .eyebrow{font-size:10px;letter-spacing:4px;color:#555;text-transform:uppercase;margin-bottom:6px}
    .title{font-family:'Space Grotesk',sans-serif;font-size:42px;font-weight:900;background:linear-gradient(90deg,#fff 0%,#888 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;line-height:1.1}
    .subtitle{font-size:11px;color:#444;margin-top:6px}
    .header-top{display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:16px;margin-bottom:24px}
    .stats{display:flex;gap:28px;align-items:flex-start}
    .stat{text-align:right}
    .stat-label{font-size:9px;color:#444;letter-spacing:2px;text-transform:uppercase;margin-bottom:4px}
    .stat-value{font-size:28px;font-weight:700;letter-spacing:-1px}
    .divider{width:1px;background:#1e1e2e;align-self:stretch}
    .progress-track{height:3px;background:#1a1a2e;border-radius:2px;overflow:hidden}
    .progress-fill{height:100%;background:linear-gradient(90deg,#4444ff,#aa44ff,#ff44aa);border-radius:2px}
    .progress-label{font-size:9px;color:#444;text-align:right;margin-top:6px}
    .feed{max-width:800px;margin:0 auto;padding:40px 48px;display:flex;flex-direction:column;gap:0}
    .entry{display:flex;flex-direction:column;gap:7px;padding:14px 16px 14px 24px;border-left:2px solid #1e1e2e;position:relative}
    .entry::before{content:'';position:absolute;left:-5px;top:18px;width:8px;height:8px;border-radius:50%;background:#2a2a3e;border:1px solid #3a3a5e}
    .entry-meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
    .mood{font-size:16px}.elapsed{font-size:10px;color:#555}.dot{font-size:9px;color:#333}.timestamp{font-size:9px;color:#333}.num{font-size:9px;color:#3a3a5e;margin-left:4px}
    .entry-text{font-size:13px;line-height:1.7;color:#c8c8d8;word-break:break-word}
    .footer{text-align:center;font-size:10px;color:#2a2a3e;letter-spacing:3px;text-transform:uppercase;padding-top:60px}
    @media(max-width:600px){.header{padding:24px}.feed{padding:24px}.title{font-size:30px}}
  </style>
</head>
<body>
  <div class="header">
    <div class="header-top">
      <div>
        <div class="eyebrow">hackathon field journal</div>
        <div class="title">BUILD LOG</div>
        <div class="subtitle">LOCALish · Mar 6 1:00 PM → Mar 8 1:00 PM · Metro Detroit · 48hr solo build</div>
      </div>
      <div class="stats">
        <div class="stat"><div class="stat-label">entries</div><div class="stat-value" style="color:#7c7c9a">${entries.length}</div></div>
        <div class="divider"></div>
        <div class="stat"><div class="stat-label">complete</div><div class="stat-value" style="color:#33ffaa">${pct}%</div></div>
      </div>
    </div>
    <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
    <div class="progress-label">exported ${new Date().toLocaleString("en-US",{month:"short",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit",hour12:true})}</div>
  </div>
  <div class="feed">
    ${entries.length===0?'<div style="text-align:center;color:#333;padding:80px 0;font-size:12px">no entries</div>':entriesHTML}
    <div class="footer">good things are closer than you think · localish 2026</div>
  </div>
</body>
</html>`;
}

export default function HackathonDiary() {
  const [now, setNow] = useState(new Date());
  const [entries, setEntries] = useState([]);
  const [text, setText] = useState("");
  const [mood, setMood] = useState("🔥");
  const [loaded, setLoaded] = useState(false);
  const [exportStatus, setExportStatus] = useState(null);
  const [showCopyPanel, setShowCopyPanel] = useState(false);
  const [htmlContent, setHtmlContent] = useState("");
  const feedRef = useRef(null);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("hackathon-diary-entries");
      if (saved) setEntries(JSON.parse(saved));
    } catch {}
    setLoaded(true);
  }, []);

  const elapsed = now - START_TIME;
  const remaining = END_TIME - now;
  const pct = Math.min(100, Math.max(0, (elapsed / TOTAL_MS) * 100));

  const addEntry = () => {
    if (!text.trim()) return;
    const entry = { id: Date.now(), text: text.trim(), mood, ts: new Date().toISOString() };
    const next = [...entries, entry];
    setEntries(next);
    setText("");
    try { localStorage.setItem("hackathon-diary-entries", JSON.stringify(next)); } catch {}
    setTimeout(() => feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight, behavior: "smooth" }), 50);
  };

  const deleteEntry = (id) => {
    const next = entries.filter(e => e.id !== id);
    setEntries(next);
    try { localStorage.setItem("hackathon-diary-entries", JSON.stringify(next)); } catch {}
  };

  const handleExport = () => {
    const html = generateExportHTML(entries);
    try {
      const blob = new Blob([html], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "localish-build-log.html"; a.click();
      URL.revokeObjectURL(url);
      setExportStatus("downloaded");
      setTimeout(() => setExportStatus(null), 3000);
    } catch {
      setHtmlContent(html);
      setShowCopyPanel(true);
    }
  };

  const handleCopy = () => {
    const html = generateExportHTML(entries);
    setHtmlContent(html);
    navigator.clipboard.writeText(html).then(() => {
      setExportStatus("copied");
      setTimeout(() => setExportStatus(null), 3000);
    }).catch(() => {
      setShowCopyPanel(true);
    });
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) addEntry();
  };

  return (
    <div style={{ minHeight:"100vh", background:"#0a0a0f", fontFamily:"'IBM Plex Mono','Courier New',monospace", color:"#e2e2e2", display:"flex", flexDirection:"column" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;700&family=Space+Grotesk:wght@700;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-track{background:#111} ::-webkit-scrollbar-thumb{background:#333;border-radius:2px}
        .entry-row{animation:slideIn 0.3s ease}
        @keyframes slideIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        .del-btn{opacity:0;transition:opacity 0.2s} .entry-row:hover .del-btn{opacity:1}
        .mood-btn{transition:all 0.15s;cursor:pointer} .mood-btn:hover{transform:scale(1.2)}
        .mood-btn.selected{background:rgba(255,255,255,0.12) !important;transform:scale(1.15)}
        .submit-btn{transition:all 0.2s;cursor:pointer} .submit-btn:hover{background:#e2e2e2 !important;color:#0a0a0f !important}
        .action-btn{transition:all 0.2s;cursor:pointer}
        .action-btn:hover{opacity:0.8}
        textarea:focus{outline:none;border-color:#555 !important}
        .pulse{animation:pulse 2s infinite}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
      `}</style>

      {showCopyPanel && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.85)", zIndex:100, display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
          <div style={{ background:"#0d0d15", border:"1px solid #2a2a4e", borderRadius:12, padding:24, maxWidth:600, width:"100%", display:"flex", flexDirection:"column", gap:14 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div style={{ fontSize:12, fontWeight:700, color:"#8888cc", letterSpacing:1 }}>COPY THIS → PASTE INTO index.html → DRAG TO VERCEL</div>
              <button onClick={() => setShowCopyPanel(false)} style={{ background:"none", border:"none", color:"#555", cursor:"pointer", fontSize:16 }}>✕</button>
            </div>
            <textarea readOnly value={htmlContent} onClick={e => e.target.select()}
              style={{ background:"#111118", border:"1px solid #1e1e2e", borderRadius:8, padding:12, color:"#c8c8d8", fontSize:10, lineHeight:1.5, fontFamily:"inherit", height:240, resize:"none" }} />
            <div style={{ display:"flex", gap:10 }}>
              <button onClick={() => { navigator.clipboard.writeText(htmlContent); setExportStatus("copied"); setShowCopyPanel(false); setTimeout(()=>setExportStatus(null),3000); }}
                style={{ flex:1, background:"#1a1a2e", border:"1px solid #2a2a4e", color:"#8888cc", borderRadius:8, padding:"10px", fontSize:11, fontFamily:"inherit", fontWeight:700, letterSpacing:1, cursor:"pointer", textTransform:"uppercase" }}>
                📋 Copy All HTML
              </button>
              <button onClick={() => setShowCopyPanel(false)}
                style={{ background:"none", border:"1px solid #1e1e2e", color:"#444", borderRadius:8, padding:"10px 16px", fontSize:11, fontFamily:"inherit", cursor:"pointer" }}>
                Close
              </button>
            </div>
            <div style={{ fontSize:9, color:"#333", textAlign:"center", letterSpacing:1 }}>
              Save as index.html → vercel.com → drag & drop the file → deploy
            </div>
          </div>
        </div>
      )}

      <div style={{ borderBottom:"1px solid #1e1e2e", padding:"20px 28px 16px", background:"#0d0d15" }}>
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", flexWrap:"wrap", gap:12 }}>
          <div>
            <div style={{ fontSize:10, letterSpacing:4, color:"#555", textTransform:"uppercase", marginBottom:4 }}>hackathon field journal</div>
            <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:26, fontWeight:900, background:"linear-gradient(90deg,#fff 0%,#888 100%)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", lineHeight:1.1 }}>BUILD LOG</div>
            <div style={{ fontSize:10, color:"#444", marginTop:3 }}>Mar 6 1:00PM → Mar 8 1:00PM</div>
          </div>
          <div style={{ display:"flex", gap:20, alignItems:"flex-start" }}>
            <div style={{ textAlign:"right" }}>
              <div style={{ fontSize:9, color:"#444", letterSpacing:2, textTransform:"uppercase", marginBottom:2 }}>elapsed</div>
              <div style={{ fontSize:22, fontWeight:700, color:"#7c7c9a", letterSpacing:-1 }}>{formatElapsed(elapsed)}</div>
            </div>
            <div style={{ width:1, background:"#1e1e2e", alignSelf:"stretch" }} />
            <div style={{ textAlign:"right" }}>
              <div style={{ fontSize:9, color:"#444", letterSpacing:2, textTransform:"uppercase", marginBottom:2 }}>remaining</div>
              <div style={{ fontSize:22, fontWeight:700, color:remaining<3600000?"#ff4444":remaining<14400000?"#ffaa33":"#33ffaa", letterSpacing:-1 }}>{formatCountdown(remaining)}</div>
            </div>
          </div>
        </div>
        <div style={{ marginTop:14, position:"relative" }}>
          <div style={{ height:3, background:"#1a1a2e", borderRadius:2, overflow:"hidden" }}>
            <div style={{ height:"100%", width:`${pct}%`, background:"linear-gradient(90deg,#4444ff,#aa44ff,#ff44aa)", borderRadius:2, transition:"width 1s linear" }} />
          </div>
          <div style={{ position:"absolute", right:0, top:6, fontSize:9, color:"#444" }}>{pct.toFixed(1)}% · {entries.length} log{entries.length!==1?"s":""}</div>
        </div>
      </div>

      <div ref={feedRef} style={{ flex:1, overflowY:"auto", padding:"16px 28px", display:"flex", flexDirection:"column", gap:2, minHeight:0, maxHeight:"calc(100vh - 290px)" }}>
        {!loaded && <div style={{ color:"#333", fontSize:12, textAlign:"center", paddingTop:40 }}>loading logs...</div>}
        {loaded && entries.length === 0 && (
          <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", flex:1, gap:8, paddingTop:40 }}>
            <div style={{ fontSize:28 }} className="pulse">📋</div>
            <div style={{ fontSize:11, color:"#333", letterSpacing:1 }}>no entries yet — start narrating</div>
          </div>
        )}
        {entries.map((entry, i) => (
          <div key={entry.id} className="entry-row" style={{ display:"flex", gap:12, padding:"10px 12px", borderLeft:"2px solid #1e1e2e", position:"relative" }}>
            <div style={{ position:"absolute", left:-5, top:15, width:8, height:8, borderRadius:"50%", background:"#2a2a3e", border:"1px solid #3a3a5e" }} />
            <div style={{ flex:1, marginLeft:8 }}>
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:4, flexWrap:"wrap" }}>
                <span style={{ fontSize:14 }}>{entry.mood}</span>
                <span style={{ fontSize:10, color:"#444" }}>T+{getElapsedAtEntry(entry.ts)}</span>
                <span style={{ fontSize:9, color:"#333" }}>·</span>
                <span style={{ fontSize:9, color:"#333" }}>{formatTimestamp(entry.ts)}</span>
                <span style={{ fontSize:9, color:"#3a3a5e", marginLeft:4 }}>#{String(i+1).padStart(3,"0")}</span>
              </div>
              <div style={{ fontSize:13, lineHeight:1.6, color:"#c8c8d8", whiteSpace:"pre-wrap", wordBreak:"break-word" }}>{entry.text}</div>
            </div>
            <button className="del-btn" onClick={() => deleteEntry(entry.id)} style={{ background:"none", border:"none", color:"#333", cursor:"pointer", fontSize:11, padding:"2px 4px", alignSelf:"flex-start", flexShrink:0 }}>✕</button>
          </div>
        ))}
      </div>

      <div style={{ borderTop:"1px solid #1e1e2e", padding:"14px 28px 18px", background:"#0d0d15" }}>
        <div style={{ display:"flex", gap:6, marginBottom:10, alignItems:"center", flexWrap:"wrap" }}>
          {MOODS.map(m => (
            <button key={m} className={`mood-btn${mood===m?" selected":""}`} onClick={() => setMood(m)}
              style={{ background:"none", border:"1px solid #1e1e2e", borderRadius:6, padding:"4px 6px", fontSize:14 }}>
              {m}
            </button>
          ))}
          <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:8 }}>
            <span style={{ fontSize:9, color:"#333" }}>⌘↵ to log</span>
            <button className="action-btn" onClick={handleExport} style={{
              background:"none", border:"1px solid #1a3a1a", borderRadius:6,
              color: exportStatus==="downloaded" ? "#33ff88" : "#2d5a2d",
              fontSize:10, padding:"5px 10px", fontFamily:"inherit", fontWeight:700, letterSpacing:1, textTransform:"uppercase", whiteSpace:"nowrap"
            }}>
              {exportStatus==="downloaded" ? "✓ saved!" : "⬇ export"}
            </button>
            <button className="action-btn" onClick={handleCopy} style={{
              background:"none", border:"1px solid #1a1a3a", borderRadius:6,
              color: exportStatus==="copied" ? "#8888ff" : "#3a3a7a",
              fontSize:10, padding:"5px 10px", fontFamily:"inherit", fontWeight:700, letterSpacing:1, textTransform:"uppercase", whiteSpace:"nowrap"
            }}>
              {exportStatus==="copied" ? "✓ copied!" : "📋 copy html"}
            </button>
          </div>
        </div>
        <div style={{ display:"flex", gap:10 }}>
          <textarea value={text} onChange={e => setText(e.target.value)} onKeyDown={handleKey}
            placeholder="what are you doing / thinking / building / breaking..."
            rows={3} style={{ flex:1, background:"#111118", border:"1px solid #1e1e2e", borderRadius:8, padding:"10px 12px", color:"#e2e2e2", fontSize:12, lineHeight:1.6, fontFamily:"inherit", resize:"none", transition:"border-color 0.2s" }} />
          <button className="submit-btn" onClick={addEntry} style={{ background:"#1a1a2e", border:"1px solid #2a2a4e", color:"#8888cc", borderRadius:8, padding:"0 18px", fontSize:11, letterSpacing:1, fontFamily:"inherit", fontWeight:700, textTransform:"uppercase", alignSelf:"stretch", cursor:"pointer" }}>
            LOG<br/>IT
          </button>
        </div>
      </div>
    </div>
  );
}
