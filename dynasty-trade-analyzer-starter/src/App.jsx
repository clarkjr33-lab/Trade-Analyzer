import React, { useEffect, useMemo, useState } from "react";

/**
 * Dynasty Trade Analyzer — Plain CSS version (no Tailwind/PostCSS)
 * - Self‑contained React file with embedded <style> block
 * - Same features & tests as the Tailwind version
 * - Should run with a stock Vite React app (no extra tooling)
 */

/************************************
 * Embedded CSS (scoped via simple classes)
 ************************************/
const GlobalStyles = () => (
  <style>{`
    :root {
      --bg: #f7f7fb;
      --card: #ffffff;
      --text: #0f172a;
      --muted: #64748b;
      --border: #e5e7eb;
      --brand: #4f46e5;
      --brand-600: #4f46e5;
      --brand-500: #6366f1;
      --danger: #ef4444;
      --success: #22c55e;
      --shadow: 0 6px 24px rgba(0,0,0,0.08);
      --radius-lg: 16px;
      --radius-xl: 20px;
    }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; color: var(--text); background: linear-gradient(to bottom, #ffffff, var(--bg)); }
    .container { max-width: 1120px; margin: 0 auto; padding: 24px; }
    header.header { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .title { font-size: 28px; font-weight: 800; letter-spacing: -0.02em; margin: 0 0 4px; }
    .subtitle { color: var(--muted); font-size: 13px; margin: 0; }

    .row { display: grid; grid-template-columns: 1fr; gap: 24px; }
    @media (min-width: 900px) { .row.cols-2 { grid-template-columns: 1fr 1fr; } }

    .card { background: var(--card); border: 1px solid var(--border); border-radius: var(--radius-xl); box-shadow: var(--shadow); overflow: hidden; }
    .card-header { padding: 16px; border-bottom: 1px solid var(--border); }
    .card-title { font-weight: 700; font-size: 18px; margin: 0; display: flex; align-items: center; gap: 8px; }
    .card-content { padding: 16px; }

    .label { display: block; font-size: 13px; color: var(--text); font-weight: 600; margin-bottom: 6px; }
    .input, .select { width: 100%; padding: 10px 12px; border: 1px solid var(--border); border-radius: 10px; font-size: 14px; outline: none; }
    .input:focus, .select:focus { border-color: var(--brand-500); box-shadow: 0 0 0 3px rgba(99,102,241,0.2); }

    .btn { appearance: none; border: 0; cursor: pointer; font-weight: 600; font-size: 14px; padding: 10px 14px; border-radius: 12px; transition: transform .02s ease-in-out, filter .2s; }
    .btn:active { transform: translateY(1px); }
    .btn-primary { background: var(--brand-600); color: white; }
    .btn-primary:hover { filter: brightness(1.05); }
    .btn-outline { background: white; border: 1px solid var(--border); color: var(--text); }
    .btn-outline:hover { background: #fafafa; }

    .grid { display: grid; gap: 12px; }
    .grid-2 { grid-template-columns: 1fr 1fr; }
    .grid-3 { grid-template-columns: repeat(3, 1fr); }

    .muted { color: var(--muted); font-size: 12px; }

    .autocomplete { position: relative; }
    .listbox { position: absolute; z-index: 20; margin-top: 8px; width: 100%; max-height: 260px; overflow: auto; background: white; border: 1px solid var(--border); border-radius: 14px; box-shadow: var(--shadow); }
    .listitem { width: 100%; text-align: left; padding: 10px 12px; display: flex; align-items: center; justify-content: space-between; border: 0; background: white; }
    .listitem:hover { background: #f6f7fb; cursor: pointer; }

    .asset-row { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; border: 1px solid var(--border); border-radius: 12px; }

    .fairness-wrap { display: flex; flex-direction: column; gap: 6px; }
    .fairness-scale { display: flex; justify-content: space-between; font-size: 12px; color: var(--muted); }
    .fairness-bar { position: relative; width: 100%; height: 12px; border-radius: 999px; background: linear-gradient(to right, var(--danger) 0%, var(--success) 50%, var(--danger) 100%); }
    .fairness-dot { position: absolute; top: 50%; transform: translate(-50%, -70%); height: 28px; width: 28px; border-radius: 50%; background: white; border: 2px solid white; box-shadow: 0 3px 8px rgba(0,0,0,0.25); z-index: 1; }
    .ring { position: absolute; inset: 0; border-radius: 999px; box-shadow: inset 0 0 0 1px rgba(0,0,0,0.06); pointer-events: none; }

    .total { font-size: 28px; font-weight: 800; }
    .space-y > * + * { margin-top: 12px; }
  `}</style>
);

/************************************
 * Small UI primitives (plain CSS)
 ************************************/
function Button({ variant = "primary", className = "", ...props }) {
  const cls = `btn ${variant === 'outline' ? 'btn-outline' : 'btn-primary'} ${className}`;
  return <button className={cls} {...props} />;
}
function Card({ children }) { return <div className="card">{children}</div>; }
function CardHeader({ children }) { return <div className="card-header">{children}</div>; }
function CardTitle({ children }) { return <h2 className="card-title">{children}</h2>; }
function CardContent({ children }) { return <div className="card-content">{children}</div>; }
function Label({ children, className="" }) { return <label className={`label ${className}`}>{children}</label>; }
function Input(props) { return <input className="input" {...props} />; }
function Select(props) { return <select className="select" {...props} />; }
function Option(props) { return <option {...props} />; }

function Slider({ value, onChange, min=0, max=100, step=1 }) {
  return (
    <input type="range" value={value} min={min} max={max} step={step}
      onChange={(e)=>onChange(Number(e.target.value))} style={{ width: '100%' }} />
  );
}

/********************
 * Sample Data
 ********************/
const SAMPLE_PLAYERS = [
  { id: "p1", name: "Justin Jefferson", team: "MIN", pos: "WR", age: 26, rosPointsPerGame: 18.8, last6WeeksPPG: 20.5, dynastyECR: 2, injuryRisk: 0.14 },
  { id: "p2", name: "Ja'Marr Chase", team: "CIN", pos: "WR", age: 25, rosPointsPerGame: 18.2, last6WeeksPPG: 16.9, dynastyECR: 3, injuryRisk: 0.18 },
  { id: "p3", name: "Breece Hall", team: "NYJ", pos: "RB", age: 24, rosPointsPerGame: 17.1, last6WeeksPPG: 15.4, dynastyECR: 5, injuryRisk: 0.22 },
  { id: "p4", name: "CeeDee Lamb", team: "DAL", pos: "WR", age: 26, rosPointsPerGame: 17.5, last6WeeksPPG: 19.2, dynastyECR: 4, injuryRisk: 0.16 },
  { id: "p5", name: "Bijan Robinson", team: "ATL", pos: "RB", age: 23, rosPointsPerGame: 16.9, last6WeeksPPG: 18.1, dynastyECR: 1, injuryRisk: 0.20 },
  { id: "p6", name: "Sam LaPorta", team: "DET", pos: "TE", age: 24, rosPointsPerGame: 12.5, last6WeeksPPG: 11.2, dynastyECR: 12, injuryRisk: 0.15 },
  { id: "p7", name: "Anthony Richardson", team: "IND", pos: "QB", age: 23, rosPointsPerGame: 20.1, last6WeeksPPG: 19.8, dynastyECR: 18, injuryRisk: 0.28 },
  { id: "p8", name: "Puka Nacua", team: "LAR", pos: "WR", age: 24, rosPointsPerGame: 15.8, last6WeeksPPG: 14.1, dynastyECR: 14, injuryRisk: 0.17 },
  { id: "p9", name: "Malik Nabers", team: "NYG", pos: "WR", age: 22, rosPointsPerGame: 13.6, last6WeeksPPG: 12.2, dynastyECR: 22, injuryRisk: 0.19 },
  { id: "p10", name: "Trey McBride", team: "ARI", pos: "TE", age: 25, rosPointsPerGame: 11.4, last6WeeksPPG: 10.9, dynastyECR: 26, injuryRisk: 0.16 },
];

const BASE_PICK_VALUES = { 1: 600, 2: 250, 3: 100, 4: 40 };
const DEFAULT_CLASS_STRENGTH = { 2026: 0.95, 2027: 1.0, 2028: 1.05 };
const TIME_DISCOUNT_PER_YEAR = 0.9;

/********************
 * Utilities & Scoring
 ********************/
const normName = (n = "") => n.toLowerCase().replace(/\s+/g, " ").trim();
const pickKey = (p) => `${p.year}-${p.round}`;

function pprWeight(format) { return format === "PPR" ? 1 : format === "Half-PPR" ? 0.5 : 0; }
function positionReceptionBonus(pos, scoring) { if (pos === "TE") return scoring.tePremium; if (pos === "RB") return scoring.rbReceptionBonus; return 0; }
function posPpgBaseline(pos, scoring) {
  const ppr = pprWeight(scoring.format); const tePrem = scoring.tePremium; const rbRec = scoring.rbReceptionBonus;
  switch (pos) { case "QB": return scoring.qbPassTD === 6 ? 20 : 18; case "RB": return 10 + ppr * 2 + rbRec * 6; case "WR": return 10 + ppr * 3; case "TE": return 7 + ppr * 1.5 + tePrem * 4; default: return 0; }
}
function vorpReplacementRank(roster, pos) {
  const starters = { QB: roster.qb + roster.superflex, RB: roster.rb + roster.flex, WR: roster.wr + roster.flex, TE: roster.te + Math.max(0, roster.flex - 0) };
  const teams = 12, buffer = 3; return starters[pos] * teams + buffer;
}
function ageCurveMultiplier(age, pos = "WR") {
  if (!age) return 1.0; const c = {
    QB: (a)=> a<=28?1.05:a<=32?1.0:a<=36?0.95:0.9,
    RB: (a)=> a<=23?1.08:a<=26?1.0:a<=28?0.92:0.82,
    WR: (a)=> a<=24?1.06:a<=27?1.0:a<=29?0.95:0.9,
    TE: (a)=> a<=24?1.08:a<=27?1.05:a<=29?1.0:a<=31?0.96:0.9,
  }; return (c[pos]||c.WR)(age);
}
function injuryRiskMultiplier(risk){ if(risk==null) return 1; const r=Math.min(1,Math.max(0,risk)); return 1.05-0.25*r; }
function normalizedECRComponent(ecr){ if(!ecr||ecr<=0) return 0; return Math.max(0,200-ecr); }
function getEffectiveECR(p){ return typeof p.dynastyECR==='number'&&p.dynastyECR>0?p.dynastyECR:undefined; }
function computePlayerScore(player, league){
  const { roster, scoring, mode } = league;
  const ros = (player.rosPointsPerGame ?? 0) || posPpgBaseline(player.pos, scoring);
  const recent = (player.last6WeeksPPG ?? 0) || ros * 0.9;
  const effECR = getEffectiveECR(player); const ecrComp = normalizedECRComponent(effECR);
  const blended = mode === 'Redraft' ? 0.6*recent + 0.4*ros : 0.3*recent + 0.7*ros;
  const recAdj = pprWeight(scoring.format) + positionReceptionBonus(player.pos, scoring);
  const pprNudge = (player.pos==='WR'||player.pos==='TE'||player.pos==='RB') ? 1 + recAdj*0.1 : 1;
  const repl = vorpReplacementRank(roster, player.pos); const baseRank = effECR ?? 150 - blended; const vorp = Math.max(0, repl - baseRank);
  const ageMul = mode==='Redraft'?1.0:ageCurveMultiplier(player.age, player.pos); const injMul = injuryRiskMultiplier(player.injuryRisk); const ecrFactor = mode==='Redraft'?0.25:1.0;
  const raw = blended*10*pprNudge + vorp*2 + ecrComp*ecrFactor; return Math.round(raw*ageMul*injMul);
}
function computePickValue(pick, classStrength, todayYear = new Date().getFullYear()){
  const base = BASE_PICK_VALUES[String(pick.round)] ?? 0; const yearsOut = Math.max(0, pick.year - todayYear);
  const timeDisc = Math.pow(TIME_DISCOUNT_PER_YEAR, yearsOut); const strength = classStrength[pick.year] ?? 1.0; return Math.round(base*timeDisc*strength);
}
function computePickValueForLeague(pick, league, classStrength, y = new Date().getFullYear()){
  if(league.mode==='Redraft') return 0; return computePickValue(pick, classStrength, y);
}

/***************************
 * Fairness helpers
 ***************************/
function clampPercent(n){ const x = Number.isFinite(n)?n:Number(n); if(!Number.isFinite(x)) return 50; return Math.max(0, Math.min(100, x)); }
function fairnessToPercent(value){ const num=Number(value); const safe=Number.isFinite(num)?num:0; const pct=(safe+100)/2; return clampPercent(pct); }
function ordinal(n){ return n===1?"1st":n===2?"2nd":n===3?"3rd":`${n}th`; }
function computeFairnessPercent(scoreA, scoreB){ const a=Number(scoreA)||0, b=Number(scoreB)||0; const total=a+b; if(total===0) return 0; const netAdvA=b-a; return Math.round((netAdvA/total)*100); }

/********************
 * Components
 ********************/
function Autocomplete({ options, onSelect, placeholder="Search player..." }){
  const [q,setQ] = useState("");
  const filtered = useMemo(()=>{
    const s=(q??"").toLowerCase();
    return options.filter(o=>o.name.toLowerCase().includes(s) || (o.team||"").toLowerCase().includes(s) || o.pos.toLowerCase().includes(s)).slice(0,10);
  },[q,options]);
  return (
    <div className="autocomplete">
      <Input value={q} onChange={(e)=>setQ(e.target.value)} placeholder={placeholder} />
      {q && (
        <div className="listbox">
          {filtered.map(p=> (
            <button key={p.id} className="listitem" onClick={()=>{ onSelect(p); setQ(""); }}>
              <span style={{fontWeight:600}}>{p.name}</span>
              <span className="muted">{p.team} • {p.pos}</span>
            </button>
          ))}
          {filtered.length===0 && <div className="listitem"><span className="muted">No matches</span></div>}
        </div>
      )}
    </div>
  );
}

function ClassStrengthPanel({ strength, setStrength }){
  const years = Object.keys(strength).map(Number).sort((a,b)=>a-b);
  return (
    <Card>
      <CardHeader><CardTitle>Draft Class Strength</CardTitle></CardHeader>
      <CardContent>
        <div className="space-y">
          {years.map(year=> (
            <div key={year} className="grid grid-3" style={{alignItems:'center'}}>
              <Label>{year}</Label>
              <div style={{gridColumn:'span 2'}}>
                <Slider value={Math.round((strength[year]??1)*100)} min={70} max={130} step={1}
                  onChange={(v)=> setStrength(s=> ({...s, [year]: v/100}))} />
                <div className="muted" style={{marginTop:6}}>{Math.round((strength[year]??1)*100)}%</div>
              </div>
            </div>
          ))}
          <div className="muted">100% = neutral; 110% = strong; 90% = weak.</div>
        </div>
      </CardContent>
    </Card>
  );
}

function SideEditor({ title, players, picks, onAddPlayer, onRemovePlayer, onAddPick, onRemovePick, playerIndex }){
  const [pickYear,setPickYear]=useState(2026);
  const [pickRound,setPickRound]=useState(1);
  return (
    <Card>
      <CardHeader><CardTitle>➕ {title}</CardTitle></CardHeader>
      <CardContent>
        <div className="space-y">
          <Autocomplete options={playerIndex} onSelect={onAddPlayer} />
          <div className="space-y">
            {players.map(p=> (
              <div key={p.id} className="asset-row">
                <div>
                  <div style={{fontWeight:600}}>{p.name} <span className="muted">{p.team} • {p.pos}</span></div>
                </div>
                <Button variant="outline" onClick={()=>onRemovePlayer(p.id)}>🗑 Remove</Button>
              </div>
            ))}
            {players.length===0 && <div className="muted">No players added</div>}
          </div>

          <div className="grid grid-3" style={{alignItems:'end'}}>
            <div>
              <Label>Year</Label>
              <Input type="number" value={pickYear} onChange={(e)=>setPickYear(Number(e.target.value))} />
            </div>
            <div>
              <Label>Round</Label>
              <Select value={String(pickRound)} onChange={(e)=>setPickRound(Number(e.target.value))}>
                <Option value="1">1</Option>
                <Option value="2">2</Option>
                <Option value="3">3</Option>
                <Option value="4">4</Option>
              </Select>
            </div>
            <div>
              <Button className="btn-primary" onClick={()=> onAddPick({ id: `${pickYear}-${pickRound}rd`, year: pickYear, round: pickRound })}>Add Pick</Button>
            </div>
          </div>

          <div className="space-y">
            {picks.map(pk=> (
              <div key={pk.id} className="asset-row">
                <div style={{fontWeight:600}}>{pk.year} {ordinal(pk.round)} Round</div>
                <Button variant="outline" onClick={()=>onRemovePick(pk.id)}>🗑 Remove</Button>
              </div>
            ))}
            {picks.length===0 && <div className="muted">No picks added</div>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function FairnessBar({ value=0, labelValue }){
  const padding=2; const raw = fairnessToPercent(value);
  let pos = Math.max(padding, Math.min(100-padding, raw)); if(!Number.isFinite(pos)) pos=50;
  const labelNum = Number.isFinite(labelValue)?labelValue:Number.isFinite(value)?value:0;
  return (
    <div className="fairness-wrap">
      <div className="fairness-scale"><span>Team A</span><span>Even</span><span>Team B</span></div>
      <div className="fairness-bar">
        <div className="fairness-dot" style={{ left: `${pos}%` }} />
        <div className="ring" />
      </div>
      <div className="muted">
        {labelNum===0?"Fair": labelNum>0? `Leans Team A by ${Math.abs(labelNum).toFixed(0)}%` : `Leans Team B by ${Math.abs(labelNum).toFixed(0)}%`}
      </div>
    </div>
  );
}

function Breakdown({ side, league, classStrength, valueSource, externalMaps }){
  const todayYear = new Date().getFullYear();
  const pVal = (p)=> computePlayerScore(p, league);
  const pkVal = (pk)=> computePickValueForLeague(pk, league, classStrength, todayYear);
  const rows = [
    ...side.players.map(p=> ({ label: `${p.name} (${p.team} • ${p.pos})`, val: pVal(p) })),
    ...side.picks.map(pk=> ({ label: `${pk.year} ${ordinal(pk.round)} Round${league.mode==='Redraft'? ' (redraft)': ''}`, val: pkVal(pk) })),
  ];
  if(rows.length===0) return <div className="muted">No assets</div>;
  return (
    <div className="space-y">
      {rows.map((r,i)=> (
        <div key={i} className="asset-row" style={{borderColor:'transparent'}}>
          <span className="muted">{r.label}</span>
          <span style={{fontWeight:700}}>{r.val.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}

function Results({ teamA, teamB, league, classStrength }){
  const todayYear = new Date().getFullYear();
  const playerValue = (p)=> computePlayerScore(p, league);
  const pickValue = (pk)=> computePickValueForLeague(pk, league, classStrength, todayYear);
  const scoreA = useMemo(()=> teamA.players.reduce((a,p)=>a+playerValue(p),0) + teamA.picks.reduce((a,p)=>a+pickValue(p),0), [teamA, league, classStrength, todayYear]);
  const scoreB = useMemo(()=> teamB.players.reduce((a,p)=>a+playerValue(p),0) + teamB.picks.reduce((a,p)=>a+pickValue(p),0), [teamB, league, classStrength, todayYear]);
  const fairness = computeFairnessPercent(scoreA, scoreB);
  return (
    <Card>
      <CardHeader><CardTitle>⚖️ Trade Result</CardTitle></CardHeader>
      <CardContent>
        <div className="row cols-2">
          <div className="space-y">
            <div style={{fontWeight:600, fontSize:13}}>Team A Total (sending)</div>
            <div className="total">{scoreA.toLocaleString()}</div>
            <Breakdown side={teamA} league={league} classStrength={classStrength} />
          </div>
          <div className="space-y">
            <div style={{fontWeight:600, fontSize:13}}>Team B Total (sending)</div>
            <div className="total">{scoreB.toLocaleString()}</div>
            <Breakdown side={teamB} league={league} classStrength={classStrength} />
          </div>
          <div style={{gridColumn:'1 / -1'}}>
            <FairnessBar value={-fairness} labelValue={fairness} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/********************
 * Main App
 ********************/
export default function TradeAnalyzerApp(){
  const [players,setPlayers] = useState(SAMPLE_PLAYERS);
  const [classStrength,setClassStrength] = useState(()=>{
    try { const raw = typeof window!=="undefined" && window.localStorage.getItem('classStrength'); return raw? JSON.parse(raw) : DEFAULT_CLASS_STRENGTH; } catch { return DEFAULT_CLASS_STRENGTH; }
  });
  const [league,setLeague] = useState({
    mode: 'Dynasty',
    roster: { qb:1, rb:2, wr:2, te:1, flex:2, superflex:0, bench:8 },
    scoring: { format:'PPR', tePremium:0, rbReceptionBonus:0.25, longPlayBonus:true, qbPassTD:6 }
  });
  const [teamA,setTeamA] = useState({ players:[], picks:[] });
  const [teamB,setTeamB] = useState({ players:[], picks:[] });

  useEffect(()=>{ try { window.localStorage.setItem('classStrength', JSON.stringify(classStrength)); } catch {} }, [classStrength]);

  const reset = ()=> { setTeamA({players:[],picks:[]}); setTeamB({players:[],picks:[]}); };

  return (
    <>
      <GlobalStyles />
      <div className="container">
        <header className="header">
          <div>
            <h1 className="title">Dynasty Trade Analyzer</h1>
            <p className="subtitle">Autocomplete • Internal scoring • Picks with time discount & class strength</p>
          </div>
          <div style={{display:'flex', gap:8}}>
            <Button variant="outline" onClick={reset}>🔀 Reset Trade</Button>
          </div>
        </header>

        <div className="row">
          <Card>
            <CardHeader><CardTitle>⚙️ League Settings</CardTitle></CardHeader>
            <CardContent>
              <div className="row cols-2">
                <div className="space-y">
                  <div>
                    <Label>League Type</Label>
                    <Select value={league.mode} onChange={(e)=> setLeague({...league, mode:e.target.value})}>
                      <Option value="Dynasty">Dynasty</Option>
                      <Option value="Redraft">Redraft</Option>
                    </Select>
                  </div>

                  <div className="grid grid-3">
                    <div><Label>QB</Label><Input type="number" value={league.roster.qb} onChange={(e)=> setLeague({...league, roster:{...league.roster, qb:Number(e.target.value)}})} /></div>
                    <div><Label>RB</Label><Input type="number" value={league.roster.rb} onChange={(e)=> setLeague({...league, roster:{...league.roster, rb:Number(e.target.value)}})} /></div>
                    <div><Label>WR</Label><Input type="number" value={league.roster.wr} onChange={(e)=> setLeague({...league, roster:{...league.roster, wr:Number(e.target.value)}})} /></div>
                    <div><Label>TE</Label><Input type="number" value={league.roster.te} onChange={(e)=> setLeague({...league, roster:{...league.roster, te:Number(e.target.value)}})} /></div>
                    <div><Label>FLEX</Label><Input type="number" value={league.roster.flex} onChange={(e)=> setLeague({...league, roster:{...league.roster, flex:Number(e.target.value)}})} /></div>
                    <div><Label>Superflex</Label><Input type="number" value={league.roster.superflex} onChange={(e)=> setLeague({...league, roster:{...league.roster, superflex:Number(e.target.value)}})} /></div>
                  </div>

                  <div className="grid grid-2">
                    <div>
                      <Label>Format</Label>
                      <Select value={league.scoring.format} onChange={(e)=> setLeague({...league, scoring:{...league.scoring, format:e.target.value}})}>
                        <Option value="PPR">PPR</Option>
                        <Option value="Half-PPR">Half-PPR</Option>
                        <Option value="Standard">Standard</Option>
                      </Select>
                    </div>
                    <div>
                      <Label>QB Pass TD</Label>
                      <Select value={String(league.scoring.qbPassTD)} onChange={(e)=> setLeague({...league, scoring:{...league.scoring, qbPassTD:Number(e.target.value)}})}>
                        <Option value="4">4</Option>
                        <Option value="6">6</Option>
                      </Select>
                    </div>
                    <div>
                      <Label>TE Premium (+/rec)</Label>
                      <Input type="number" step="0.25" value={league.scoring.tePremium} onChange={(e)=> setLeague({...league, scoring:{...league.scoring, tePremium:Number(e.target.value)}})} />
                    </div>
                    <div>
                      <Label>RB Rec Bonus (+/rec)</Label>
                      <Input type="number" step="0.25" value={league.scoring.rbReceptionBonus} onChange={(e)=> setLeague({...league, scoring:{...league.scoring, rbReceptionBonus:Number(e.target.value)}})} />
                    </div>
                  </div>

                  <div className="muted">ℹ️ Long-play bonuses are implicitly captured by ROS/recent inputs.</div>
                  <Button onClick={()=>{ /* settings already live-bound */ }}>Save Settings</Button>
                </div>

                <ClassStrengthPanel strength={classStrength} setStrength={setClassStrength} />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="row cols-2">
          <SideEditor title="Team A sends" players={teamA.players} picks={teamA.picks} playerIndex={players}
            onAddPlayer={(p)=> setTeamA(s=> ({...s, players: uniqBy([...s.players, p], x=>x.id)}))}
            onRemovePlayer={(id)=> setTeamA(s=> ({...s, players: s.players.filter(x=>x.id!==id)}))}
            onAddPick={(pk)=> setTeamA(s=> ({...s, picks: uniqBy([...s.picks, pk], x=>x.id)}))}
            onRemovePick={(id)=> setTeamA(s=> ({...s, picks: s.picks.filter(x=>x.id!==id)}))}
          />
          <SideEditor title="Team B sends" players={teamB.players} picks={teamB.picks} playerIndex={players}
            onAddPlayer={(p)=> setTeamB(s=> ({...s, players: uniqBy([...s.players, p], x=>x.id)}))}
            onRemovePlayer={(id)=> setTeamB(s=> ({...s, players: s.players.filter(x=>x.id!==id)}))}
            onAddPick={(pk)=> setTeamB(s=> ({...s, picks: uniqBy([...s.picks, pk], x=>x.id)}))}
            onRemovePick={(id)=> setTeamB(s=> ({...s, picks: s.picks.filter(x=>x.id!==id)}))}
          />
        </div>

        <Results teamA={teamA} teamB={teamB} league={league} classStrength={classStrength} />

        {/* Dev tests */}
        <DevTests />
      </div>
    </>
  );
}

function uniqBy(arr, key){ const seen=new Set(); return arr.filter(x=>{ const k=key(x); if(seen.has(k)) return false; seen.add(k); return true; }); }

/************************************
 * Runtime Dev Tests
 ************************************/
function assert(name, cond){ if(!cond){ console.error(`❌ TEST FAILED: ${name}`); } else { console.log(`✅ ${name}`); } }
function DevTests(){
  useEffect(()=>{
    const league = { mode:'Dynasty', roster:{ qb:1, rb:2, wr:2, te:1, flex:2, superflex:0, bench:8 }, scoring:{ format:'PPR', tePremium:0.5, rbReceptionBonus:0.25, longPlayBonus:true, qbPassTD:6 } };
    assert('fairness 50/50 is 0', computeFairnessPercent(100,100)===0);
    assert('fairness favors A when B > A', computeFairnessPercent(50,100)>0);
    const cls={2026:1.0, 2027:1.0}; const p26=computePickValue({year:2026,round:1}, cls, 2025); const p27=computePickValue({year:2027,round:1}, cls, 2025); assert('2027 1st discounted vs 2026 1st', p26>p27);
    assert('PPR > Half-PPR >= Standard', pprWeight('PPR')>pprWeight('Half-PPR') && pprWeight('Half-PPR')>=pprWeight('Standard'));
    assert('ECR comp high when rank small', normalizedECRComponent(5)>normalizedECRComponent(50));
    const jj = SAMPLE_PLAYERS.find(p=>p.name==='Justin Jefferson'); const scoreJJ = computePlayerScore(jj, league); assert('JJ score positive', scoreJJ>0);
    assert('fairnessToPercent handles NaN => 50', fairnessToPercent(NaN)===50);
    assert('fairnessToPercent clamps low', fairnessToPercent(-200)===0);
    assert('fairnessToPercent clamps high', fairnessToPercent(200)===100);
    assert('computeFairnessPercent safe on invalid', computeFairnessPercent('bad', undefined)===0);
  },[]);
  return null;
}
