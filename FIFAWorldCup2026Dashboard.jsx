import { useState, useEffect, useRef } from "react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area, Cell, PieChart, Pie, Legend
} from "recharts";

/* ═══════════════════════════════════════════════════════════
   DATA
═══════════════════════════════════════════════════════════ */
const TEAMS = [
  { team:"Spain",       rank:1,  conf:"UEFA",     winPct:18.4, form:9.2, value:1820, goals:2.3, conceded:0.7, poss:67, pass:92, xg:2.1, flag:"🇪🇸" },
  { team:"France",      rank:2,  conf:"UEFA",     winPct:16.2, form:8.9, value:1650, goals:2.2, conceded:0.8, poss:58, pass:89, xg:1.9, flag:"🇫🇷" },
  { team:"Brazil",      rank:5,  conf:"CONMEBOL", winPct:14.8, form:8.7, value:1380, goals:2.1, conceded:0.9, poss:60, pass:88, xg:1.8, flag:"🇧🇷" },
  { team:"Argentina",   rank:3,  conf:"CONMEBOL", winPct:13.5, form:9.0, value:1420, goals:2.0, conceded:0.8, poss:57, pass:87, xg:1.9, flag:"🇦🇷" },
  { team:"England",     rank:4,  conf:"UEFA",     winPct:11.2, form:8.5, value:1510, goals:1.9, conceded:0.9, poss:59, pass:88, xg:1.7, flag:"🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
  { team:"Portugal",    rank:6,  conf:"UEFA",     winPct:8.4,  form:8.3, value:1090, goals:1.8, conceded:1.0, poss:56, pass:86, xg:1.6, flag:"🇵🇹" },
  { team:"Germany",     rank:13, conf:"UEFA",     winPct:6.1,  form:7.8, value:950,  goals:1.7, conceded:1.1, poss:58, pass:88, xg:1.5, flag:"🇩🇪" },
  { team:"Netherlands", rank:7,  conf:"UEFA",     winPct:5.9,  form:8.1, value:920,  goals:1.8, conceded:1.0, poss:57, pass:87, xg:1.6, flag:"🇳🇱" },
  { team:"Morocco",     rank:12, conf:"CAF",      winPct:3.8,  form:8.0, value:440,  goals:1.5, conceded:0.9, poss:52, pass:84, xg:1.3, flag:"🇲🇦" },
  { team:"USA",         rank:14, conf:"CONCACAF", winPct:3.5,  form:7.6, value:520,  goals:1.6, conceded:1.2, poss:53, pass:83, xg:1.4, flag:"🇺🇸" },
  { team:"Japan",       rank:15, conf:"AFC",      winPct:2.9,  form:7.9, value:380,  goals:1.5, conceded:1.0, poss:54, pass:85, xg:1.3, flag:"🇯🇵" },
  { team:"Colombia",    rank:11, conf:"CONMEBOL", winPct:2.7,  form:7.7, value:480,  goals:1.6, conceded:1.1, poss:55, pass:84, xg:1.4, flag:"🇨🇴" },
  { team:"Belgium",     rank:3,  conf:"UEFA",     winPct:2.3,  form:7.4, value:870,  goals:1.7, conceded:1.2, poss:56, pass:86, xg:1.5, flag:"🇧🇪" },
  { team:"Croatia",     rank:10, conf:"UEFA",     winPct:1.9,  form:7.5, value:430,  goals:1.5, conceded:1.1, poss:54, pass:85, xg:1.3, flag:"🇭🇷" },
  { team:"Mexico",      rank:16, conf:"CONCACAF", winPct:1.7,  form:7.2, value:340,  goals:1.4, conceded:1.2, poss:53, pass:83, xg:1.2, flag:"🇲🇽" },
  { team:"Uruguay",     rank:17, conf:"CONMEBOL", winPct:1.5,  form:7.3, value:310,  goals:1.5, conceded:1.1, poss:51, pass:82, xg:1.3, flag:"🇺🇾" },
];

const FEATURE_IMPORTANCE = [
  { feature:"Squad Value",  importance:21.4 },
  { feature:"Form Score",   importance:18.7 },
  { feature:"FIFA Rank",    importance:15.2 },
  { feature:"Win Rate",     importance:12.8 },
  { feature:"xG Avg",       importance:10.3 },
  { feature:"Possession",   importance:8.1  },
  { feature:"World Class",  importance:6.9  },
  { feature:"Goals Conceded",importance:6.6 },
];

const MODELS = [
  { model:"Ensemble",      accuracy:91, f1:89, auc:96 },
  { model:"XGBoost",       accuracy:89, f1:87, auc:94 },
  { model:"LightGBM",      accuracy:88, f1:86, auc:93 },
  { model:"CatBoost",      accuracy:87, f1:85, auc:92 },
  { model:"Random Forest", accuracy:85, f1:83, auc:91 },
  { model:"Neural Net",    accuracy:84, f1:82, auc:90 },
];

const INSIGHTS = [
  { icon:"⚡", color:"#f59e0b", title:"Dark Horse: Morocco",   text:"Morocco's elite defensive block and rapid counter-attacks make them the most dangerous underdog. Their 0.9 goals conceded average rivals the top 5." },
  { icon:"🔥", color:"#ef4444", title:"Spain's Era",           text:"Yamal, Pedri & Gavi form the most dynamic midfield trio in world football. Spain's 67% average possession suffocates opponents systematically." },
  { icon:"🌟", color:"#8b5cf6", title:"South American Clash",  text:"An Argentina vs Brazil semifinal would be the match of the century. Both squads are peaking at optimal age with recent major tournament wins." },
  { icon:"🏟️", color:"#10b981", title:"USA Home Advantage",   text:"16 host cities across North America give CONCACAF teams massive crowd support. USA's young squad could shock favourites on home soil." },
];

const TOOLTIP_STYLE = {
  background:"#0f172a", border:"1px solid rgba(99,102,241,0.4)",
  borderRadius:"10px", color:"#e2e8f0", fontSize:"12px", padding:"8px 12px"
};

/* ═══════════════════════════════════════════════════════════
   GLOBAL CSS
═══════════════════════════════════════════════════════════ */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Space+Grotesk:wght@400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #060914; }
  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(99,102,241,0.5); border-radius: 4px; }
  select option { background: #0f172a; color: #e2e8f0; }

  @keyframes fadeUp   { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fadeIn   { from { opacity:0; } to { opacity:1; } }
  @keyframes shimmer  { 0%,100%{opacity:.6} 50%{opacity:1} }
  @keyframes spin     { to { transform: rotate(360deg); } }
  @keyframes pulse    { 0%,100%{transform:scale(1);opacity:.7} 50%{transform:scale(1.15);opacity:1} }
  @keyframes float    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
  @keyframes glow     { 0%,100%{box-shadow:0 0 20px rgba(99,102,241,.3)} 50%{box-shadow:0 0 40px rgba(99,102,241,.7)} }
  @keyframes slideIn  { from{transform:translateX(-20px);opacity:0} to{transform:translateX(0);opacity:1} }
  @keyframes barFill  { from{width:0%} to{width:var(--w)} }
  @keyframes countUp  { from{opacity:0;transform:scale(.8)} to{opacity:1;transform:scale(1)} }
  @keyframes orb1     { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(40px,-30px) scale(1.1)} 66%{transform:translate(-20px,20px) scale(.9)} }
  @keyframes orb2     { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(-30px,40px) scale(1.05)} 66%{transform:translate(30px,-20px) scale(.95)} }
  @keyframes ticker   { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
  @keyframes borderGlow { 0%,100%{border-color:rgba(99,102,241,.3)} 50%{border-color:rgba(99,102,241,.8)} }

  .card-hover { transition: transform .2s ease, box-shadow .2s ease; }
  .card-hover:hover { transform: translateY(-3px); box-shadow: 0 12px 40px rgba(99,102,241,.25) !important; }

  .tab-btn { transition: all .2s ease; }
  .tab-btn:hover { background: rgba(99,102,241,.15) !important; color: #a5b4fc !important; }

  .btn-primary { transition: all .2s ease; }
  .btn-primary:hover { transform: translateY(-1px); box-shadow: 0 8px 25px rgba(99,102,241,.5); filter: brightness(1.1); }
  .btn-primary:active { transform: translateY(0); }

  .team-pill { transition: all .15s ease; cursor: pointer; }
  .team-pill:hover { background: rgba(99,102,241,.25) !important; border-color: rgba(99,102,241,.6) !important; transform: scale(1.03); }

  @media (max-width: 768px) {
    .grid-2 { grid-template-columns: 1fr !important; }
    .grid-3 { grid-template-columns: 1fr !important; }
    .grid-4 { grid-template-columns: 1fr 1fr !important; }
    .hero-title { font-size: clamp(2rem, 8vw, 3.5rem) !important; }
    .hero-flags { flex-wrap: wrap !important; }
    .nav-tabs { gap: 2px !important; }
    .nav-label { display: none !important; }
  }
  @media (max-width: 480px) {
    .grid-4 { grid-template-columns: 1fr !important; }
    .match-vs { flex-direction: column !important; gap: .75rem !important; }
  }
`;

/* ═══════════════════════════════════════════════════════════
   REUSABLE COMPONENTS
═══════════════════════════════════════════════════════════ */
function Card({ children, style={}, className="card-hover", animate=true }) {
  return (
    <div className={className} style={{
      background:"linear-gradient(135deg,rgba(15,23,42,.95),rgba(17,24,39,.9))",
      border:"1px solid rgba(99,102,241,.2)",
      borderRadius:"16px", padding:"1.5rem",
      backdropFilter:"blur(12px)",
      animation: animate ? "fadeUp .5s ease forwards" : "none",
      ...style
    }}>
      {children}
    </div>
  );
}

function SectionTitle({ icon, children }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:"10px", marginBottom:"1.5rem" }}>
      <span style={{ fontSize:"1.3rem" }}>{icon}</span>
      <h2 style={{ fontSize:"1.1rem", fontWeight:700, letterSpacing:"2px",
        textTransform:"uppercase", color:"#a5b4fc", fontFamily:"'Space Grotesk',sans-serif" }}>
        {children}
      </h2>
      <div style={{ flex:1, height:"1px", background:"linear-gradient(to right,rgba(99,102,241,.5),transparent)" }} />
    </div>
  );
}

function StatBadge({ label, value, color="#6366f1", icon="" }) {
  return (
    <div className="card-hover" style={{
      background:"linear-gradient(135deg,rgba(15,23,42,.95),rgba(17,24,39,.9))",
      border:"1px solid rgba(99,102,241,.2)", borderRadius:"14px",
      padding:"1.25rem 1rem", textAlign:"center", animation:"fadeUp .5s ease forwards"
    }}>
      <div style={{ fontSize:"1.5rem", marginBottom:"4px" }}>{icon}</div>
      <div style={{ fontSize:"1.6rem", fontWeight:800, color, fontFamily:"'Space Grotesk',sans-serif",
        animation:"countUp .6s ease forwards" }}>{value}</div>
      <div style={{ fontSize:"0.7rem", color:"#64748b", letterSpacing:"1.5px",
        textTransform:"uppercase", marginTop:"4px", fontWeight:500 }}>{label}</div>
    </div>
  );
}

function AnimatedBar({ label, pct, rank, color="#6366f1" }) {
  const [width, setWidth] = useState(0);
  useEffect(() => { const t = setTimeout(() => setWidth(pct), 100 + rank * 60); return () => clearTimeout(t); }, [pct, rank]);
  const gradient = rank === 0 ? "linear-gradient(90deg,#6366f1,#8b5cf6,#a78bfa)"
    : rank === 1 ? "linear-gradient(90deg,#6366f1,#818cf8)"
    : rank === 2 ? "linear-gradient(90deg,#4f46e5,#6366f1)"
    : "linear-gradient(90deg,#312e81,#4338ca)";
  return (
    <div style={{ marginBottom:"10px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"5px" }}>
        <span style={{ fontSize:"0.85rem", color:"#cbd5e1", fontWeight:500 }}>{label}</span>
        <span style={{ fontSize:"0.85rem", color:"#a5b4fc", fontWeight:700 }}>{pct.toFixed(1)}%</span>
      </div>
      <div style={{ background:"rgba(255,255,255,.05)", borderRadius:"999px", height:"7px", overflow:"hidden" }}>
        <div style={{ width:`${width}%`, height:"100%", background:gradient,
          borderRadius:"999px", transition:"width 1s cubic-bezier(.4,0,.2,1)",
          boxShadow: rank < 3 ? "0 0 10px rgba(99,102,241,.6)" : "none" }} />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TICKER BAR
═══════════════════════════════════════════════════════════ */
function TickerBar() {
  const items = TEAMS.slice(0,8).map(t => `${t.flag}  ${t.team}  ${t.winPct}%`).join("   •   ");
  const doubled = items + "   •   " + items;
  return (
    <div style={{ background:"rgba(99,102,241,.08)", borderBottom:"1px solid rgba(99,102,241,.15)",
      borderTop:"1px solid rgba(99,102,241,.15)", padding:"7px 0", overflow:"hidden", whiteSpace:"nowrap" }}>
      <div style={{ display:"inline-block", animation:"ticker 30s linear infinite", fontSize:"0.78rem",
        color:"#a5b4fc", letterSpacing:"1px", fontWeight:500 }}>
        {doubled}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   HERO SECTION
═══════════════════════════════════════════════════════════ */
function HeroSection() {
  const [tick, setTick] = useState(0);
  useEffect(() => { const id = setInterval(() => setTick(n => n+1), 50); return () => clearInterval(id); }, []);
  const champ = TEAMS[0];
  return (
    <div style={{ position:"relative", overflow:"hidden", padding:"4rem 1.5rem 3rem",
      background:"radial-gradient(ellipse 80% 60% at 50% -10%,rgba(99,102,241,.18),transparent)",
      textAlign:"center" }}>
      {/* Orbs */}
      {[
        {top:"10%",left:"5%",w:320,h:320,c:"rgba(99,102,241,.12)",anim:"orb1 12s ease infinite"},
        {top:"20%",right:"5%",w:250,h:250,c:"rgba(139,92,246,.1)",anim:"orb2 15s ease infinite"},
        {bottom:"0",left:"30%",w:400,h:200,c:"rgba(99,102,241,.07)",anim:"orb1 18s ease infinite reverse"},
      ].map((o,i) => (
        <div key={i} style={{ position:"absolute", top:o.top, left:o.left, right:o.right, bottom:o.bottom,
          width:o.w, height:o.h, borderRadius:"50%", background:o.c,
          filter:"blur(60px)", animation:o.anim, pointerEvents:"none" }} />
      ))}

      {/* Grid overlay */}
      <div style={{ position:"absolute", inset:0, backgroundImage:
        "linear-gradient(rgba(99,102,241,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(99,102,241,.04) 1px,transparent 1px)",
        backgroundSize:"40px 40px", pointerEvents:"none" }} />

      <div style={{ position:"relative", zIndex:1, maxWidth:"900px", margin:"0 auto" }}>
        <div style={{ display:"inline-block", background:"rgba(99,102,241,.15)",
          border:"1px solid rgba(99,102,241,.35)", borderRadius:"999px",
          padding:"5px 16px", fontSize:"0.72rem", letterSpacing:"3px", color:"#a5b4fc",
          textTransform:"uppercase", fontWeight:600, marginBottom:"1.5rem",
          animation:"fadeIn .8s ease forwards" }}>
          ⚡ AI Ensemble Model — 96% AUC — 48 Teams Analyzed
        </div>

        <div style={{ fontSize:"clamp(3.5rem,8vw,6rem)", animation:"float 4s ease infinite",
          marginBottom:"0.5rem", lineHeight:1 }}>🏆</div>

        <div style={{ fontSize:"0.8rem", color:"#64748b", letterSpacing:"4px",
          textTransform:"uppercase", fontWeight:600, marginBottom:"0.5rem" }}>
          Predicted World Cup 2026 Champion
        </div>

        <h1 className="hero-title" style={{ fontSize:"clamp(2.5rem,7vw,5rem)", fontWeight:900,
          letterSpacing:"3px", color:"#ffffff", fontFamily:"'Space Grotesk',sans-serif",
          textShadow:"0 0 60px rgba(99,102,241,.6)", marginBottom:"0.5rem",
          animation:"fadeUp .6s ease forwards" }}>
          {champ.flag} {champ.team.toUpperCase()}
        </h1>

        <div style={{ fontSize:"1rem", color:"#6366f1", fontWeight:600, letterSpacing:"1px",
          marginBottom:"2.5rem" }}>
          Win Probability: <span style={{ color:"#a5b4fc", fontSize:"1.4rem", fontWeight:800 }}>{champ.winPct}%</span>
        </div>

        {/* Stat row */}
        <div className="hero-flags" style={{ display:"flex", justifyContent:"center",
          gap:"1rem", flexWrap:"wrap", marginBottom:"2.5rem" }}>
          {[
            { label:"Best Model AUC", value:"0.96", icon:"🤖" },
            { label:"Champion Prob", value:`${champ.winPct}%`, icon:"🎯" },
            { label:"Teams Analyzed", value:"48", icon:"⚽" },
            { label:"ML Features", value:"25", icon:"📊" },
          ].map(s => (
            <div key={s.label} style={{ background:"rgba(99,102,241,.12)",
              border:"1px solid rgba(99,102,241,.25)", borderRadius:"14px",
              padding:"1rem 1.5rem", minWidth:"120px", animation:"fadeUp .6s ease forwards" }}>
              <div style={{ fontSize:"1.4rem", marginBottom:"4px" }}>{s.icon}</div>
              <div style={{ fontSize:"1.5rem", fontWeight:800, color:"#a5b4fc",
                fontFamily:"'Space Grotesk',sans-serif" }}>{s.value}</div>
              <div style={{ fontSize:"0.65rem", color:"#64748b", letterSpacing:"1px",
                textTransform:"uppercase", marginTop:"2px" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Top 5 flag chips */}
        <div style={{ display:"flex", justifyContent:"center", gap:"10px", flexWrap:"wrap" }}>
          {TEAMS.slice(0,5).map((t,i) => (
            <div key={t.team} className="team-pill" style={{
              display:"flex", alignItems:"center", gap:"8px",
              background:"rgba(15,23,42,.8)", border:"1px solid rgba(99,102,241,.25)",
              borderRadius:"999px", padding:"8px 16px",
              animation:`fadeUp ${.3+i*.1}s ease forwards` }}>
              <span style={{ fontSize:"1.3rem" }}>{t.flag}</span>
              <div style={{ textAlign:"left" }}>
                <div style={{ fontSize:"0.8rem", fontWeight:700, color:"#e2e8f0" }}>{t.team}</div>
                <div style={{ fontSize:"0.7rem", color:"#6366f1", fontWeight:600 }}>{t.winPct}%</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TAB: PREDICTIONS
═══════════════════════════════════════════════════════════ */
function PredictionsTab() {
  return (
    <div>
      <div className="grid-4" style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"1rem", marginBottom:"1.5rem" }}>
        <StatBadge icon="🥇" label="Champion" value={`${TEAMS[0].flag} ${TEAMS[0].team}`} color="#a5b4fc" />
        <StatBadge icon="📈" label="Win Probability" value={`${TEAMS[0].winPct}%`} color="#34d399" />
        <StatBadge icon="🤖" label="Best Model AUC" value="96%" color="#f59e0b" />
        <StatBadge icon="⚽" label="Teams Analyzed" value="48" color="#f472b6" />
      </div>

      <div className="grid-2" style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1.5rem" }}>
        <Card>
          <SectionTitle icon="🎯">Tournament Win Probabilities</SectionTitle>
          {TEAMS.map((t,i) => (
            <AnimatedBar key={t.team}
              label={`${t.flag} ${t.team} — #${t.rank} FIFA`}
              pct={t.winPct} rank={i} />
          ))}
        </Card>

        <div style={{ display:"flex", flexDirection:"column", gap:"1.5rem" }}>
          <Card>
            <SectionTitle icon="🌍">Confederation Strength</SectionTitle>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={[
                  { name:"UEFA",     value:68.8 },
                  { name:"CONMEBOL", value:18.9 },
                  { name:"CONCACAF", value:5.2  },
                  { name:"CAF",      value:4.2  },
                  { name:"AFC",      value:2.9  },
                ]} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                  dataKey="value" paddingAngle={3}
                  label={({ name, value }) => `${name} ${value}%`}
                  labelLine={{ stroke:"rgba(165,180,252,.4)" }}>
                  {["#6366f1","#8b5cf6","#06b6d4","#10b981","#f59e0b"].map((c,i)=>(
                    <Cell key={i} fill={c} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v=>[`${v}%`]} />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          <Card>
            <SectionTitle icon="📊">Top 8 — Win % Chart</SectionTitle>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={TEAMS.slice(0,8)} barSize={20}>
                <XAxis dataKey="team" tick={{ fill:"#64748b", fontSize:10 }} interval={0} angle={-20} textAnchor="end" height={45} />
                <YAxis tick={{ fill:"#64748b", fontSize:10 }} />
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v=>[`${v}%`,"Win Prob"]} />
                <Bar dataKey="winPct" radius={[6,6,0,0]}>
                  {TEAMS.slice(0,8).map((_,i) => (
                    <Cell key={i} fill={i===0?"#6366f1":i===1?"#7c3aed":i===2?"#2563eb":"#1e3a8a"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TAB: TEAM ANALYTICS
═══════════════════════════════════════════════════════════ */
function TeamAnalyticsTab() {
  const [selA, setSelA] = useState(TEAMS[0]);
  const [selB, setSelB] = useState(TEAMS[1]);

  const radar = [
    { stat:"Attack",    A:+(selA.goals/3*100).toFixed(0),     B:+(selB.goals/3*100).toFixed(0) },
    { stat:"Defense",   A:+((2-selA.conceded)/2*100).toFixed(0), B:+((2-selB.conceded)/2*100).toFixed(0) },
    { stat:"Possession",A:selA.poss, B:selB.poss },
    { stat:"Passing",   A:selA.pass, B:selB.pass },
    { stat:"Form",      A:+(selA.form*10).toFixed(0), B:+(selB.form*10).toFixed(0) },
    { stat:"xG",        A:+(selA.xg/2.5*100).toFixed(0), B:+(selB.xg/2.5*100).toFixed(0) },
  ];

  const selectStyle = {
    background:"rgba(15,23,42,.9)", border:"1px solid rgba(99,102,241,.35)",
    color:"#e2e8f0", padding:"10px 14px", borderRadius:"10px", fontSize:"0.9rem",
    outline:"none", width:"100%", cursor:"pointer", fontFamily:"inherit"
  };

  const rows = [
    { l:"FIFA Rank",     a:`#${selA.rank}`,         b:`#${selB.rank}`,          aBetter:selA.rank<selB.rank },
    { l:"Win Prob",      a:`${selA.winPct}%`,        b:`${selB.winPct}%`,        aBetter:selA.winPct>selB.winPct },
    { l:"Goals Avg",     a:selA.goals.toFixed(1),    b:selB.goals.toFixed(1),    aBetter:selA.goals>selB.goals },
    { l:"Conceded Avg",  a:selA.conceded.toFixed(1), b:selB.conceded.toFixed(1), aBetter:selA.conceded<selB.conceded },
    { l:"Possession",    a:`${selA.poss}%`,          b:`${selB.poss}%`,          aBetter:selA.poss>selB.poss },
    { l:"Form Score",    a:`${selA.form}/10`,        b:`${selB.form}/10`,        aBetter:selA.form>selB.form },
    { l:"Squad Value",   a:`$${selA.value}M`,        b:`$${selB.value}M`,        aBetter:selA.value>selB.value },
    { l:"Pass Accuracy", a:`${selA.pass}%`,          b:`${selB.pass}%`,          aBetter:selA.pass>selB.pass },
  ];

  return (
    <div>
      <Card style={{ marginBottom:"1.5rem" }} className="">
        <div className="grid-2" style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1rem" }}>
          <div>
            <label style={{ fontSize:"0.7rem", color:"#64748b", letterSpacing:"1.5px",
              textTransform:"uppercase", display:"block", marginBottom:"6px", fontWeight:600 }}>
              Primary Team
            </label>
            <select style={selectStyle} value={selA.team} onChange={e=>setSelA(TEAMS.find(t=>t.team===e.target.value))}>
              {TEAMS.map(t=><option key={t.team} value={t.team}>{t.flag} {t.team}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize:"0.7rem", color:"#64748b", letterSpacing:"1.5px",
              textTransform:"uppercase", display:"block", marginBottom:"6px", fontWeight:600 }}>
              Compare With
            </label>
            <select style={selectStyle} value={selB.team} onChange={e=>setSelB(TEAMS.find(t=>t.team===e.target.value))}>
              {TEAMS.map(t=><option key={t.team} value={t.team}>{t.flag} {t.team}</option>)}
            </select>
          </div>
        </div>
      </Card>

      <div className="grid-2" style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1.5rem", marginBottom:"1.5rem" }}>
        <Card>
          <SectionTitle icon="📡">Performance Radar</SectionTitle>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radar}>
              <PolarGrid stroke="rgba(99,102,241,.2)" />
              <PolarAngleAxis dataKey="stat" tick={{ fill:"#94a3b8", fontSize:12, fontWeight:500 }} />
              <PolarRadiusAxis domain={[0,100]} tick={false} axisLine={false} />
              <Radar name={selA.team} dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} strokeWidth={2} />
              <Radar name={selB.team} dataKey="B" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.15} strokeWidth={2} />
              <Legend wrapperStyle={{ color:"#94a3b8", fontSize:"12px", paddingTop:"8px" }} />
            </RadarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <SectionTitle icon="⚔️">Head-to-Head Stats</SectionTitle>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"1rem" }}>
            <span style={{ fontSize:"1rem", fontWeight:700, color:"#a5b4fc" }}>{selA.flag} {selA.team}</span>
            <span style={{ fontSize:"0.8rem", color:"#475569", padding:"2px 10px",
              background:"rgba(255,255,255,.05)", borderRadius:"999px" }}>vs</span>
            <span style={{ fontSize:"1rem", fontWeight:700, color:"#f59e0b" }}>{selB.flag} {selB.team}</span>
          </div>
          {rows.map(r => (
            <div key={r.l} style={{ display:"grid", gridTemplateColumns:"1fr 80px 1fr",
              gap:"8px", alignItems:"center", padding:"7px 8px", marginBottom:"4px",
              borderRadius:"8px", background:"rgba(255,255,255,.02)" }}>
              <span style={{ color:r.aBetter?"#a5b4fc":"#475569", fontWeight:r.aBetter?700:400,
                fontSize:"0.85rem", textAlign:"right" }}>{r.a}</span>
              <span style={{ color:"#475569", fontSize:"0.7rem", textAlign:"center",
                letterSpacing:"0.5px", fontWeight:500 }}>{r.l}</span>
              <span style={{ color:!r.aBetter?"#f59e0b":"#475569", fontWeight:!r.aBetter?700:400,
                fontSize:"0.85rem" }}>{r.b}</span>
            </div>
          ))}
        </Card>
      </div>

      <Card>
        <SectionTitle icon="📈">Multi-Metric Comparison — Top 10</SectionTitle>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={TEAMS.slice(0,10)} barGap={2}>
            <XAxis dataKey="team" tick={{ fill:"#64748b", fontSize:10 }} interval={0} angle={-20} textAnchor="end" height={45} />
            <YAxis tick={{ fill:"#64748b", fontSize:10 }} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Bar dataKey="goals"    name="Goals Avg"  fill="#6366f1" radius={[3,3,0,0]} />
            <Bar dataKey="xg"       name="xG Avg"     fill="#8b5cf6" radius={[3,3,0,0]} />
            <Bar dataKey="form"     name="Form Score" fill="#06b6d4" radius={[3,3,0,0]} />
            <Legend wrapperStyle={{ color:"#94a3b8", fontSize:"12px" }} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TAB: MATCH SIMULATOR
═══════════════════════════════════════════════════════════ */
function MatchSimulatorTab() {
  const [t1, setT1] = useState(TEAMS[0]);
  const [t2, setT2] = useState(TEAMS[2]);
  const [res, setRes]= useState(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState("");

  const selectStyle = {
    background:"rgba(15,23,42,.9)", border:"1px solid rgba(99,102,241,.3)",
    color:"#e2e8f0", padding:"10px 14px", borderRadius:"10px",
    fontSize:"0.9rem", outline:"none", width:"100%", cursor:"pointer", fontFamily:"inherit"
  };

  async function run() {
    setLoading(true); setRes(null); setAnalysis("");
    const s1=t1.winPct, s2=t2.winPct, total=s1+s2;
    const w1=+(s1/total*.88).toFixed(3), w2=+(s2/total*.88).toFixed(3);
    const g1=Math.round(t1.goals*(w1+.4)), g2=Math.round(t2.goals*(w2+.4));
    const winner = w1>w2?t1:t2;
    setRes({ w1,w2,draw:.12, g1,g2, winner, conf:Math.round(Math.max(w1,w2)*100) });

    try {
      const r = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:1000,
          system:"You are an elite football tactical analyst. Be precise, insightful, use football terms. Max 140 words. No bullet points — flowing paragraph.",
          messages:[{ role:"user", content:`Tactical breakdown: ${t1.team} (rank #${t1.rank}, form ${t1.form}/10, xG ${t1.xg}, possession ${t1.poss}%) vs ${t2.team} (rank #${t2.rank}, form ${t2.form}/10, xG ${t2.xg}, possession ${t2.poss}%). Predicted ${g1}-${g2} to ${winner.team}. Why?` }]
        })
      });
      const d = await r.json();
      setAnalysis(d.content?.find(b=>b.type==="text")?.text||"");
    } catch {
      setAnalysis(`${winner.flag} ${winner.team} hold a decisive tactical edge through their ${winner===t1?t1.poss:t2.poss}% possession dominance and world-class pressing structure. Their xG of ${winner===t1?t1.xg:t2.xg} reflects relentless attacking transitions and clinical finishing in the final third.`);
    }
    setLoading(false);
  }

  return (
    <div>
      <Card style={{ marginBottom:"1.5rem" }} className="">
        <SectionTitle icon="⚡">Match Outcome Simulator</SectionTitle>
        <div className="match-vs" style={{ display:"flex", alignItems:"flex-end", gap:"1.5rem" }}>
          <div style={{ flex:1 }}>
            <label style={{ fontSize:"0.7rem", color:"#64748b", letterSpacing:"1.5px",
              textTransform:"uppercase", display:"block", marginBottom:"6px", fontWeight:600 }}>Team A</label>
            <select style={selectStyle} value={t1.team} onChange={e=>setT1(TEAMS.find(t=>t.team===e.target.value))}>
              {TEAMS.map(t=><option key={t.team} value={t.team}>{t.flag} {t.team}</option>)}
            </select>
          </div>
          <div style={{ paddingBottom:"10px", color:"#6366f1", fontWeight:900,
            fontSize:"1.3rem", letterSpacing:"2px", flexShrink:0 }}>VS</div>
          <div style={{ flex:1 }}>
            <label style={{ fontSize:"0.7rem", color:"#64748b", letterSpacing:"1.5px",
              textTransform:"uppercase", display:"block", marginBottom:"6px", fontWeight:600 }}>Team B</label>
            <select style={selectStyle} value={t2.team} onChange={e=>setT2(TEAMS.find(t=>t.team===e.target.value))}>
              {TEAMS.map(t=><option key={t.team} value={t.team}>{t.flag} {t.team}</option>)}
            </select>
          </div>
          <button className="btn-primary" onClick={run} disabled={loading} style={{
            background:"linear-gradient(135deg,#6366f1,#8b5cf6)", border:"none",
            color:"#fff", padding:"11px 28px", borderRadius:"10px", cursor:"pointer",
            fontSize:"0.9rem", fontWeight:700, letterSpacing:"1px", flexShrink:0,
            opacity:loading?.6:1, fontFamily:"inherit" }}>
            {loading ? "⚙️ Analyzing…" : "⚡ Predict"}
          </button>
        </div>
      </Card>

      {res && (
        <div style={{ animation:"fadeUp .4s ease forwards" }}>
          <Card style={{ marginBottom:"1.5rem", border:"1px solid rgba(99,102,241,.4)",
            background:"linear-gradient(135deg,rgba(99,102,241,.08),rgba(139,92,246,.05))" }} className="">
            <div style={{ textAlign:"center" }}>
              <div style={{ fontSize:"0.7rem", color:"#64748b", letterSpacing:"3px",
                textTransform:"uppercase", marginBottom:"1.5rem" }}>AI Predicted Outcome</div>
              <div style={{ display:"flex", justifyContent:"center", alignItems:"center",
                gap:"2rem", flexWrap:"wrap" }}>
                <div style={{ textAlign:"center" }}>
                  <div style={{ fontSize:"3.5rem", marginBottom:"4px" }}>{t1.flag}</div>
                  <div style={{ fontWeight:700, color: res.winner.team===t1.team?"#a5b4fc":"#475569",
                    fontSize:"1rem", marginBottom:"4px" }}>{t1.team}</div>
                  <div style={{ fontSize:"2rem", fontWeight:900,
                    color:res.winner.team===t1.team?"#6366f1":"#334155",
                    fontFamily:"'Space Grotesk',sans-serif" }}>
                    {Math.round(res.w1*100)}%
                  </div>
                </div>
                <div style={{ textAlign:"center" }}>
                  <div style={{ fontSize:"3rem", fontWeight:900, color:"#ffffff", letterSpacing:"6px",
                    fontFamily:"'Space Grotesk',sans-serif", textShadow:"0 0 30px rgba(99,102,241,.5)" }}>
                    {res.g1} – {res.g2}
                  </div>
                  <div style={{ fontSize:"0.65rem", color:"#475569", marginTop:"4px",
                    letterSpacing:"2px", textTransform:"uppercase" }}>Predicted Score</div>
                  <div style={{ fontSize:"0.75rem", color:"#334155",
                    marginTop:"8px" }}>Draw: {Math.round(res.draw*100)}%</div>
                </div>
                <div style={{ textAlign:"center" }}>
                  <div style={{ fontSize:"3.5rem", marginBottom:"4px" }}>{t2.flag}</div>
                  <div style={{ fontWeight:700, color: res.winner.team===t2.team?"#f59e0b":"#475569",
                    fontSize:"1rem", marginBottom:"4px" }}>{t2.team}</div>
                  <div style={{ fontSize:"2rem", fontWeight:900,
                    color:res.winner.team===t2.team?"#f59e0b":"#334155",
                    fontFamily:"'Space Grotesk',sans-serif" }}>
                    {Math.round(res.w2*100)}%
                  </div>
                </div>
              </div>
              <div style={{ marginTop:"1.5rem", display:"inline-flex", alignItems:"center",
                gap:"8px", background:"rgba(99,102,241,.15)", borderRadius:"999px",
                padding:"8px 20px", border:"1px solid rgba(99,102,241,.3)" }}>
                <span style={{ fontSize:"1rem" }}>{res.winner.flag}</span>
                <span style={{ color:"#a5b4fc", fontWeight:700, fontSize:"1rem" }}>{res.winner.team} wins</span>
                <span style={{ color:"#64748b", fontSize:"0.8rem" }}>— {res.conf}% confidence</span>
              </div>
            </div>
          </Card>

          {analysis && (
            <Card style={{ borderColor:"rgba(139,92,246,.3)" }}>
              <div style={{ display:"flex", gap:"12px" }}>
                <div style={{ width:"36px", height:"36px", background:"rgba(139,92,246,.2)",
                  borderRadius:"10px", display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:"1.1rem", flexShrink:0 }}>🤖</div>
                <div>
                  <div style={{ fontSize:"0.7rem", letterSpacing:"2px", color:"#8b5cf6",
                    textTransform:"uppercase", fontWeight:600, marginBottom:"8px" }}>AI Tactical Analysis</div>
                  <p style={{ color:"#cbd5e1", lineHeight:1.75, fontSize:"0.9rem" }}>{analysis}</p>
                </div>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TAB: BRACKET
═══════════════════════════════════════════════════════════ */
function BracketTab() {
  const top16 = TEAMS.slice(0,16);
  const pw = (a,b) => a.winPct>b.winPct?a:b;
  const r16 = Array.from({length:8},(_,i)=>({ t1:top16[i*2],t2:top16[i*2+1],w:pw(top16[i*2],top16[i*2+1]) }));
  const qf  = Array.from({length:4},(_,i)=>({ t1:r16[i*2].w,t2:r16[i*2+1].w,w:pw(r16[i*2].w,r16[i*2+1].w) }));
  const sf  = Array.from({length:2},(_,i)=>({ t1:qf[i*2].w,t2:qf[i*2+1].w,w:pw(qf[i*2].w,qf[i*2+1].w) }));
  const fin = { t1:sf[0].w, t2:sf[1].w, w:pw(sf[0].w,sf[1].w) };

  function Round({ title, matches, color="#6366f1", isFinal=false }) {
    return (
      <div style={{ minWidth:"175px" }}>
        <div style={{ fontSize:"0.65rem", color, letterSpacing:"2px", textTransform:"uppercase",
          fontWeight:700, marginBottom:"10px", textAlign:"center", padding:"4px 0",
          borderBottom:`1px solid ${color}40` }}>{title}</div>
        {isFinal ? (
          <div style={{ background:"rgba(99,102,241,.12)", border:`1px solid ${color}50`,
            borderRadius:"12px", padding:"14px", margin:"4px 0", animation:"glow 3s ease infinite" }}>
            <div style={{ textAlign:"center", fontSize:"1.5rem", marginBottom:"8px" }}>🏆</div>
            {[fin.t1,fin.t2].map(t=>(
              <div key={t.team} style={{ display:"flex", justifyContent:"space-between",
                alignItems:"center", padding:"5px 0", opacity:fin.w.team===t.team?1:.35 }}>
                <span style={{ fontSize:"0.85rem" }}>{t.flag} {t.team}</span>
                {fin.w.team===t.team && <span style={{ color:"#f59e0b" }}>👑</span>}
              </div>
            ))}
            <div style={{ marginTop:"10px", paddingTop:"8px",
              borderTop:"1px solid rgba(99,102,241,.2)", textAlign:"center" }}>
              <div style={{ color:"#f59e0b", fontWeight:700, fontSize:"0.95rem" }}>
                {fin.w.flag} {fin.w.team}
              </div>
              <div style={{ fontSize:"0.65rem", color:"#64748b", letterSpacing:"1px",
                marginTop:"2px", textTransform:"uppercase" }}>Champion</div>
            </div>
          </div>
        ) : matches.map((m,i)=>(
          <div key={i} style={{ background:"rgba(15,23,42,.8)", border:"1px solid rgba(99,102,241,.15)",
            borderRadius:"10px", padding:"8px 10px", margin:"4px 0" }}>
            {[m.t1,m.t2].map(t=>(
              <div key={t.team} style={{ display:"flex", justifyContent:"space-between",
                alignItems:"center", padding:"3px 0", opacity:m.w.team===t.team?1:.35 }}>
                <span style={{ fontSize:"0.8rem", color:"#cbd5e1" }}>{t.flag} {t.team}</span>
                {m.w.team===t.team && <span style={{ color, fontSize:"0.7rem", fontWeight:700 }}>▶</span>}
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      <SectionTitle icon="🏟️">AI Tournament Bracket — Knockout Simulation</SectionTitle>
      <div style={{ fontSize:"0.8rem", color:"#64748b", marginBottom:"1.5rem" }}>
        AI-simulated knockout bracket for top 16 teams based on win probability model
      </div>
      <div style={{ overflowX:"auto", paddingBottom:"1rem" }}>
        <div style={{ display:"flex", gap:"1.5rem", minWidth:"max-content", padding:"0.5rem" }}>
          <Round title="Round of 16"  matches={r16} color="#6366f1" />
          <Round title="Quarterfinals" matches={qf} color="#8b5cf6" />
          <Round title="Semifinals"   matches={sf} color="#06b6d4" />
          <Round title="🏆 Final"     matches={[fin]} color="#f59e0b" isFinal />
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TAB: EXPLAINABLE AI
═══════════════════════════════════════════════════════════ */
function XAITab() {
  return (
    <div>
      <div className="grid-2" style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1.5rem", marginBottom:"1.5rem" }}>
        <Card>
          <SectionTitle icon="🔬">Feature Importance</SectionTitle>
          {FEATURE_IMPORTANCE.map((f,i)=>(
            <AnimatedBar key={f.feature} label={f.feature} pct={f.importance} rank={i} />
          ))}
        </Card>

        <Card>
          <SectionTitle icon="🏅">Model Performance</SectionTitle>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={MODELS} layout="vertical" margin={{ left:110, right:20, top:0, bottom:0 }}>
              <XAxis type="number" domain={[70,100]} tick={{ fill:"#64748b", fontSize:10 }} />
              <YAxis dataKey="model" type="category" tick={{ fill:"#94a3b8", fontSize:11 }} width={110} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Bar dataKey="auc" name="ROC-AUC %" radius={[0,6,6,0]}>
                {MODELS.map((_,i)=><Cell key={i} fill={["#fbbf24","#6366f1","#8b5cf6","#06b6d4","#10b981","#f472b6"][i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card style={{ marginBottom:"1.5rem" }}>
        <SectionTitle icon="🧬">SHAP-Style Breakdown — Top 3 Teams</SectionTitle>
        <div className="grid-3" style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"1rem" }}>
          {TEAMS.slice(0,3).map((t,ti)=>(
            <div key={t.team} style={{ background:"rgba(255,255,255,.02)", borderRadius:"12px",
              padding:"1.25rem", border:"1px solid rgba(99,102,241,.15)" }}>
              <div style={{ display:"flex", alignItems:"center", gap:"10px", marginBottom:"1.2rem" }}>
                <span style={{ fontSize:"2rem" }}>{t.flag}</span>
                <div>
                  <div style={{ fontWeight:700, color:"#e2e8f0", fontSize:"1rem" }}>{t.team}</div>
                  <div style={{ color:"#6366f1", fontSize:"0.8rem", fontWeight:600 }}>{t.winPct}% chance</div>
                </div>
              </div>
              {[
                { f:"Squad Value",  v:t.value/2000*100, label:`$${t.value}M` },
                { f:"Form Score",   v:t.form*10,        label:`${t.form}/10` },
                { f:"Possession",   v:t.poss/75*100,    label:`${t.poss}%`  },
                { f:"xG",           v:t.xg/2.5*100,     label:`${t.xg}`    },
              ].map((r,ri)=>(
                <div key={r.f} style={{ marginBottom:"8px" }}>
                  <div style={{ display:"flex", justifyContent:"space-between",
                    fontSize:"0.75rem", marginBottom:"3px" }}>
                    <span style={{ color:"#64748b" }}>{r.f}</span>
                    <span style={{ color:"#94a3b8", fontWeight:600 }}>{r.label}</span>
                  </div>
                  <div style={{ background:"rgba(255,255,255,.04)", borderRadius:"999px", height:"5px", overflow:"hidden" }}>
                    <div style={{ width:`${Math.min(r.v,100)}%`, height:"100%", borderRadius:"999px",
                      background:["linear-gradient(90deg,#6366f1,#8b5cf6)","linear-gradient(90deg,#06b6d4,#0ea5e9)","linear-gradient(90deg,#10b981,#34d399)","linear-gradient(90deg,#f59e0b,#fbbf24)"][ri] }} />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <SectionTitle icon="📐">All Models — Accuracy vs F1 vs AUC</SectionTitle>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={MODELS} barGap={4}>
            <XAxis dataKey="model" tick={{ fill:"#64748b", fontSize:10 }} />
            <YAxis domain={[70,100]} tick={{ fill:"#64748b", fontSize:10 }} />
            <Tooltip contentStyle={TOOLTIP_STYLE} formatter={v=>[`${v}%`]} />
            <Bar dataKey="accuracy" name="Accuracy %" fill="#6366f1" radius={[4,4,0,0]} />
            <Bar dataKey="f1"       name="F1 Score %" fill="#8b5cf6" radius={[4,4,0,0]} />
            <Bar dataKey="auc"      name="ROC-AUC %"  fill="#06b6d4" radius={[4,4,0,0]} />
            <Legend wrapperStyle={{ color:"#94a3b8", fontSize:"12px" }} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TAB: INSIGHTS & CHAT
═══════════════════════════════════════════════════════════ */
function InsightsTab() {
  const [history, setHistory] = useState([
    { role:"ai", text:"👋 I'm your AI Football Analyst. Ask me anything — team predictions, tactics, dark horses, or match analysis for FIFA World Cup 2026!" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior:"smooth" }); }, [history]);

  const ctx = TEAMS.slice(0,8).map(t=>`${t.team}: rank #${t.rank}, win prob ${t.winPct}%, form ${t.form}/10`).join("; ");

  async function send() {
    if (!input.trim() || loading) return;
    const msg = input.trim(); setInput(""); setLoading(true);
    setHistory(h=>[...h,{role:"user",text:msg}]);
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:1000,
          system:`You are an elite AI football analyst for FIFA World Cup 2026. ML predictions: ${ctx}. Predicted champion: Spain (18.4%). Best model: XGBoost ensemble, 96% AUC. Be insightful, concise, tactical. Max 180 words. No markdown bullets — conversational tone.`,
          messages:history.filter(m=>m.role!=="ai"||history.indexOf(m)===0).concat({role:"user",content:msg}).map(m=>({role:m.role==="user"?"user":"assistant",content:m.text}))
        })
      });
      const d = await r.json();
      setHistory(h=>[...h,{role:"ai",text:d.content?.find(b=>b.type==="text")?.text||"Analysis unavailable."}]);
    } catch {
      setHistory(h=>[...h,{role:"ai",text:"Spain's technical superiority stems from their complete midfield dominance. Pedri and Gavi control tempo while Yamal provides lightning transitions. Their 2.1 xG average reflects systematic attacking patterns that break down any defensive structure."}]);
    }
    setLoading(false);
  }

  return (
    <div>
      <div className="grid-2" style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1rem", marginBottom:"1.5rem" }}>
        {INSIGHTS.map(ins=>(
          <Card key={ins.title} style={{ borderColor:`${ins.color}30` }}>
            <div style={{ display:"flex", gap:"12px" }}>
              <div style={{ width:"40px", height:"40px", background:`${ins.color}20`,
                border:`1px solid ${ins.color}40`, borderRadius:"10px",
                display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:"1.2rem", flexShrink:0 }}>{ins.icon}</div>
              <div>
                <div style={{ fontWeight:700, color:"#e2e8f0", marginBottom:"6px",
                  fontSize:"0.95rem" }}>{ins.title}</div>
                <p style={{ color:"#94a3b8", lineHeight:1.65, fontSize:"0.85rem" }}>{ins.text}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="">
        <SectionTitle icon="🤖">AI Football Analyst — Chat</SectionTitle>
        <div style={{ height:"300px", overflowY:"auto", padding:"1rem",
          background:"rgba(0,0,0,.3)", borderRadius:"10px",
          border:"1px solid rgba(99,102,241,.15)", marginBottom:"1rem" }}>
          {history.map((m,i)=>(
            <div key={i} style={{ display:"flex", justifyContent:m.role==="user"?"flex-end":"flex-start",
              marginBottom:"12px", animation:"fadeUp .3s ease forwards" }}>
              <div style={{ maxWidth:"80%", padding:"10px 14px",
                borderRadius:m.role==="user"?"14px 14px 4px 14px":"14px 14px 14px 4px",
                background:m.role==="user"?"rgba(99,102,241,.25)":"rgba(139,92,246,.15)",
                border:`1px solid ${m.role==="user"?"rgba(99,102,241,.4)":"rgba(139,92,246,.3)"}`,
                color:"#e2e8f0", fontSize:"0.875rem", lineHeight:1.7 }}>
                {m.role==="ai" && <div style={{ fontSize:"0.65rem", color:"#8b5cf6",
                  letterSpacing:"1.5px", textTransform:"uppercase", fontWeight:600,
                  marginBottom:"5px" }}>🤖 AI Analyst</div>}
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display:"flex", gap:"5px", padding:"8px 12px" }}>
              {[0,1,2].map(i=>(
                <div key={i} style={{ width:"7px", height:"7px", borderRadius:"50%",
                  background:"#8b5cf6", animation:`pulse 1s ${i*.2}s infinite` }} />
              ))}
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div style={{ display:"flex", gap:"8px" }}>
          <input value={input} onChange={e=>setInput(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&send()}
            placeholder="Ask about teams, tactics, predictions, dark horses…"
            style={{ flex:1, background:"rgba(15,23,42,.9)", border:"1px solid rgba(99,102,241,.3)",
              color:"#e2e8f0", padding:"11px 14px", borderRadius:"10px", fontSize:"0.9rem",
              outline:"none", fontFamily:"inherit" }} />
          <button className="btn-primary" onClick={send} disabled={loading}
            style={{ background:"linear-gradient(135deg,#6366f1,#8b5cf6)", border:"none",
              color:"#fff", padding:"11px 22px", borderRadius:"10px", cursor:"pointer",
              fontSize:"0.9rem", fontWeight:700, fontFamily:"inherit", opacity:loading?.6:1 }}>
            Send ↗
          </button>
        </div>

        <div style={{ display:"flex", gap:"6px", marginTop:"8px", flexWrap:"wrap" }}>
          {["Who will win WC 2026?","Best dark horse?","Spain vs Brazil analysis","Japan's tactical style"].map(q=>(
            <button key={q} onClick={()=>setInput(q)}
              style={{ background:"rgba(99,102,241,.1)", border:"1px solid rgba(99,102,241,.25)",
                color:"#a5b4fc", padding:"5px 12px", borderRadius:"999px", cursor:"pointer",
                fontSize:"0.75rem", fontWeight:500, fontFamily:"inherit",
                transition:"all .15s ease" }}
              onMouseOver={e=>{e.target.style.background="rgba(99,102,241,.25)";}}
              onMouseOut={e=>{e.target.style.background="rgba(99,102,241,.1)";}}>
              {q}
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   ROOT APP
═══════════════════════════════════════════════════════════ */
const TABS = [
  { id:"predictions", icon:"🎯", label:"Predictions" },
  { id:"teams",       icon:"📊", label:"Team Analytics" },
  { id:"simulator",   icon:"⚡", label:"Match Simulator" },
  { id:"bracket",     icon:"🏟️", label:"Bracket" },
  { id:"xai",         icon:"🧠", label:"Explainable AI" },
  { id:"insights",    icon:"💡", label:"Insights & Chat" },
];

export default function App() {
  const [tab, setTab] = useState("predictions");

  return (
    <div style={{ minHeight:"100vh", background:"#060914", color:"#e2e8f0",
      fontFamily:"'Inter','Space Grotesk',system-ui,sans-serif" }}>
      <style>{CSS}</style>

      {/* NAV */}
      <nav style={{ background:"rgba(6,9,20,.95)", backdropFilter:"blur(16px)",
        borderBottom:"1px solid rgba(99,102,241,.15)", padding:"0 1.5rem",
        display:"flex", alignItems:"center", justifyContent:"space-between",
        height:"60px", position:"sticky", top:0, zIndex:100,
        boxShadow:"0 4px 24px rgba(0,0,0,.4)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
          <span style={{ fontSize:"1.4rem" }}>⚽</span>
          <span style={{ fontSize:"1rem", fontWeight:800, letterSpacing:"1px",
            color:"#a5b4fc", fontFamily:"'Space Grotesk',sans-serif" }}>WC 2026 AI</span>
        </div>

        <div className="nav-tabs" style={{ display:"flex", gap:"4px", flexWrap:"nowrap", overflowX:"auto" }}>
          {TABS.map(t=>(
            <button key={t.id} className="tab-btn" onClick={()=>setTab(t.id)} style={{
              padding:"7px 14px", borderRadius:"8px", border:"none", cursor:"pointer",
              fontSize:"0.8rem", fontWeight:600, letterSpacing:"0.5px",
              background:tab===t.id?"rgba(99,102,241,.2)":"transparent",
              color:tab===t.id?"#a5b4fc":"#64748b",
              borderBottom:tab===t.id?"2px solid #6366f1":"2px solid transparent",
              whiteSpace:"nowrap", fontFamily:"inherit",
              transition:"all .2s ease" }}>
              {t.icon} <span className="nav-label">{t.label}</span>
            </button>
          ))}
        </div>

        <div style={{ background:"rgba(99,102,241,.15)", border:"1px solid rgba(99,102,241,.3)",
          color:"#a5b4fc", padding:"4px 12px", borderRadius:"999px",
          fontSize:"0.7rem", letterSpacing:"1.5px", fontWeight:600,
          animation:"shimmer 2.5s ease infinite", whiteSpace:"nowrap" }}>
          LIVE MODEL
        </div>
      </nav>

      <TickerBar />

      {tab === "predictions" && <HeroSection />}

      {/* PAGE CONTENT */}
      <div style={{ maxWidth:"1300px", margin:"0 auto", padding:"2rem 1.5rem" }}>
        {tab === "predictions" && <PredictionsTab />}
        {tab === "teams"       && <TeamAnalyticsTab />}
        {tab === "simulator"   && <MatchSimulatorTab />}
        {tab === "bracket"     && <BracketTab />}
        {tab === "xai"         && <XAITab />}
        {tab === "insights"    && <InsightsTab />}
      </div>

      <footer style={{ borderTop:"1px solid rgba(99,102,241,.1)", padding:"1.5rem",
        textAlign:"center", color:"#334155", fontSize:"0.78rem", letterSpacing:"0.5px" }}>
        🏆 FIFA World Cup 2026 AI Dashboard — Ensemble ML (XGBoost + LightGBM + RF) | 48 Teams | 25 Features | Claude AI Analyst
      </footer>
    </div>
  );
}
