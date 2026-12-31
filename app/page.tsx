"use client";

import { useMemo, useState } from "react";

type Piece = { name: string; glyph: string; className: string; stability: number; harmony: number; tag: string };
type Level = { number: number; name: string; subtitle: string; objective: string; height: number; stability: number; harmony: number; reward: number; sky: string; hint: string; starter: number[] };

const pieces: Piece[] = [
  { name: "Arch", glyph: "⌒", className: "arch", stability: 9, harmony: 5, tag: "ANCHOR" },
  { name: "Spire", glyph: "◇", className: "spire", stability: 3, harmony: 13, tag: "ASCEND" },
  { name: "Bridge", glyph: "∩", className: "bridge", stability: 7, harmony: 9, tag: "CONNECT" },
  { name: "Dome", glyph: "◒", className: "dome", stability: 5, harmony: 11, tag: "CROWN" },
  { name: "Beacon", glyph: "✦", className: "beacon", stability: 4, harmony: 15, tag: "RADIATE" },
];

const levels: Level[] = [
  { number: 1, name: "First Light", subtitle: "A foundation in the clouds", objective: "Raise a balanced foundation", height: 5, stability: 74, harmony: 68, reward: 120, sky: "dawn", hint: "Start with an Arch. Wide foundations resist the first wind.", starter: [0, 2] },
  { number: 2, name: "Cloud Gate", subtitle: "Open the way upward", objective: "Create a graceful gateway", height: 6, stability: 76, harmony: 73, reward: 160, sky: "pearl", hint: "Pair a Bridge with an Arch to keep the silhouette calm.", starter: [0, 2, 0] },
  { number: 3, name: "Sunken Star", subtitle: "A city remembers", objective: "Balance light and stone", height: 6, stability: 78, harmony: 76, reward: 190, sky: "rose", hint: "One Spire is enough. Let the lower levels carry the weight.", starter: [0, 0, 2] },
  { number: 4, name: "The Crossing", subtitle: "Two horizons, one path", objective: "Connect the distant towers", height: 7, stability: 79, harmony: 80, reward: 230, sky: "violet", hint: "Bridges earn harmony without sacrificing too much stability.", starter: [0, 2, 0] },
  { number: 5, name: "Golden Hour", subtitle: "Hold the last warmth", objective: "Reach the amber horizon", height: 7, stability: 82, harmony: 82, reward: 280, sky: "amber", hint: "Dome pieces make elegant crowns, but use a firm base first.", starter: [0, 0, 2] },
  { number: 6, name: "Moonwell", subtitle: "Build for the quiet sky", objective: "Make a monument that glows", height: 8, stability: 83, harmony: 84, reward: 340, sky: "moon", hint: "A Beacon adds the most harmony. Place it near the summit.", starter: [0, 2, 0] },
  { number: 7, name: "Windward", subtitle: "The storm is listening", objective: "Stand through the crosswind", height: 8, stability: 87, harmony: 82, reward: 400, sky: "storm", hint: "Stability is the priority. Alternate Arch and Bridge.", starter: [0, 0, 2] },
  { number: 8, name: "Hanging Gardens", subtitle: "Give the skyline a pulse", objective: "Invite life above the clouds", height: 9, stability: 86, harmony: 87, reward: 470, sky: "garden", hint: "A rhythmic mix of forms scores better than repeating one piece.", starter: [0, 2, 0] },
  { number: 9, name: "Celestial Court", subtitle: "A capital for the stars", objective: "Build with royal proportion", height: 9, stability: 89, harmony: 90, reward: 560, sky: "royal", hint: "Keep the final three levels varied for a regal profile.", starter: [0, 0, 2] },
  { number: 10, name: "Skyline Eternal", subtitle: "The summit awaits", objective: "Complete the impossible skyline", height: 10, stability: 92, harmony: 94, reward: 800, sky: "summit", hint: "Everything you learned belongs in this final silhouette.", starter: [0, 2, 0] },
];

export default function Home() {
  const [levelIndex, setLevelIndex] = useState(0);
  const [selected, setSelected] = useState(0);
  const [placed, setPlaced] = useState<number[]>(levels[0].starter);
  const [unlocked, setUnlocked] = useState(1);
  const [message, setMessage] = useState("Choose a piece to continue the ascent.");
  const [completed, setCompleted] = useState(false);
  const [rotation, setRotation] = useState(0);
  const level = levels[levelIndex];
  const activePiece = pieces[selected];
  const tower = useMemo(() => [...placed].reverse(), [placed]);
  const stability = Math.min(99, 52 + placed.reduce((sum, index) => sum + pieces[index].stability, 0) + Math.max(0, 3 - Math.abs(rotation) / 20));
  const harmony = Math.min(99, 47 + placed.reduce((sum, index) => sum + pieces[index].harmony, 0) + (new Set(placed).size - 1) * 2);
  const height = placed.length + 2;
  const progress = Math.min(100, Math.round((height / level.height) * 100));
  const score = Math.round(stability * 4 + harmony * 3 + height * 24 + (completed ? level.reward : 0));
  const canPlace = height < level.height && !completed;

  function selectLevel(index: number) {
    if (index >= unlocked) return;
    setLevelIndex(index); setPlaced(levels[index].starter); setSelected(0); setCompleted(false); setRotation(0);
    setMessage(`Level ${index + 1} ready. ${levels[index].hint}`);
  }

  function addPiece() {
    if (!canPlace) { setMessage(completed ? "This skyline is complete. Choose the next trial when you are ready." : "The build zone is full. Tune the silhouette or claim your score."); return; }
    const nextPlaced = [...placed, selected]; setPlaced(nextPlaced);
    const nextHeight = nextPlaced.length + 2;
    const nextStability = Math.min(99, 52 + nextPlaced.reduce((sum, index) => sum + pieces[index].stability, 0) + Math.max(0, 3 - Math.abs(rotation) / 20));
    const nextHarmony = Math.min(99, 47 + nextPlaced.reduce((sum, index) => sum + pieces[index].harmony, 0) + (new Set(nextPlaced).size - 1) * 2);
    if (nextHeight >= level.height && nextStability >= level.stability && nextHarmony >= level.harmony) { setCompleted(true); setUnlocked((current) => Math.max(current, Math.min(levels.length, levelIndex + 2))); setMessage(`Trial complete. The ${level.name} skyline is ready for the archive.`); }
    else if (nextHeight >= level.height) setMessage(`The summit is close, but the monument needs ${Math.max(0, level.stability - nextStability)} more stability and ${Math.max(0, level.harmony - nextHarmony)} more harmony.`);
    else setMessage(`${activePiece.name} placed. ${level.height - nextHeight} tiers remain before the summit.`);
  }

  function reset() { setPlaced(level.starter); setCompleted(false); setRotation(0); setMessage(`The ${level.name} foundation is ready. Build with intention.`); }
  function rotate(delta: number) { setRotation((current) => Math.max(-30, Math.min(30, current + delta))); setMessage(delta > 0 ? "Platform rotated east. Find the cleanest skyline." : "Platform rotated west. A new silhouette emerges."); }

  return (
    <main className={`game-shell sky-${level.sky}`}>
      <div className="starfield" aria-hidden="true" /><div className="aurora aurora-one" /><div className="aurora aurora-two" />
      <header className="topbar"><div className="brand"><span className="brand-mark">✦</span><span>MONUMENT</span></div><div className="season">SKYLINE TRIAL <span>·</span> SEASON ONE</div><button className="ghost-button" onClick={reset}>Reset build</button></header>
      <section className="level-rail" aria-label="Monument levels">{levels.map((item, index) => <button key={item.number} className={`level-node ${index === levelIndex ? "active" : ""} ${index < unlocked ? "unlocked" : "locked"}`} onClick={() => selectLevel(index)} disabled={index >= unlocked} aria-label={`Level ${item.number}: ${item.name}`}><span>{index < unlocked && index < levelIndex ? "✓" : item.number}</span><small>{item.name}</small></button>)}</section>

      <section className="game-grid">
        <aside className="challenge-panel glass-panel"><div className="eyebrow">LEVEL {String(level.number).padStart(2, "0")} / 10</div><h1>{level.name}<br /><em>{level.subtitle}</em></h1><p className="challenge-copy">{level.objective}. Build a monument that holds its balance above the clouds. Beauty is rewarded, but only structure survives the wind.</p><div className="challenge-rule"><span>OBJECTIVE</span><strong>Reach height {level.height}</strong></div><div className="challenge-rule"><span>REQUIREMENT</span><strong>{level.stability} stability · {level.harmony} harmony</strong></div><div className="score-card"><div><span>TRIAL SCORE</span><strong>{score.toLocaleString()}</strong></div><div><span>REWARD</span><strong>+{level.reward}</strong></div></div><div className="tip"><span className="tip-icon">◈</span><p><strong>Builder&apos;s note</strong>{level.hint}</p></div></aside>
        <section className="build-stage"><div className="stage-label"><span>BUILD PLATFORM 0{level.number}</span><span>{completed ? "TRIAL COMPLETE" : "LIVE SKYLINE"}</span></div><div className="world"><div className="moon" /><div className="constellation" aria-hidden="true"><i /><i /><i /><i /><i /></div><div className="distant-city"><i /><i /><i /><i /><i /><i /></div><div className="cloud cloud-a" /><div className="cloud cloud-b" /><div className="tower-wrap" style={{ transform: `translateX(-50%) rotate(${rotation / 16}deg)` }}><div className="tower-glow" /><div className="tower"><div className="tower-cap" />{tower.map((pieceIndex, index) => <div key={`${pieceIndex}-${index}`} className={`tower-piece ${pieces[pieceIndex].className} tower-piece-${index}`} style={{ animationDelay: `${index * 55}ms` }}><span>{pieces[pieceIndex].glyph}</span><i /><i /></div>)}<div className="foundation"><span>✦</span></div></div><div className="platform"><span /><span /><span /></div></div>{completed && <div className="completion-ribbon"><span>✦</span> SKYLINE ARCHIVED <span>✦</span></div>}</div><div className="stage-footer"><span>{message}</span><span className="rotate-tools"><button onClick={() => rotate(-8)} aria-label="Rotate platform left">↶</button> Rotate platform <button onClick={() => rotate(8)} aria-label="Rotate platform right">↷</button></span></div></section>
        <aside className="stats-panel glass-panel"><div className="eyebrow">MONUMENT HEALTH</div><Stat icon="♎" label="STABILITY" value={stability} target={level.stability} tone="blue" /><Stat icon="❋" label="HARMONY" value={harmony} target={level.harmony} tone="gold" /><div className="progress-block"><div><span>ASCENT PROGRESS</span><strong>{progress}%</strong></div><div className="progress-track"><i style={{ width: `${progress}%` }} /></div><small>{height} of {level.height} tiers</small></div><div className="divider" /><div className="eyebrow">BUILD MATERIALS</div><div className="materials"><span><b className="material-dot stone" />Marble <strong>{18 - placed.length}</strong></span><span><b className="material-dot light" />Starlight <strong>{String(6 + levelIndex).padStart(2, "0")}</strong></span><span><b className="material-dot moss" />Verdant <strong>{9 + Math.floor(levelIndex / 2)}</strong></span></div><div className="wind-readout"><span>WIND PRESSURE</span><strong>{levelIndex > 5 ? "RISING" : "LOW"} <i>↘</i></strong></div></aside>
      </section>

      <section className="builder-dock glass-panel"><div className="dock-heading"><div><div className="eyebrow">ARCHITECT&apos;S TABLE</div><h2>Choose a form</h2></div><div className="selection-readout"><span className="selection-dot" /> {activePiece.name} / {activePiece.tag}</div></div><div className="piece-row">{pieces.map((piece, index) => <button key={piece.name} className={`piece-card ${selected === index ? "selected" : ""}`} onClick={() => setSelected(index)} aria-pressed={selected === index}><span className={`piece-preview ${piece.className}`}><b>{piece.glyph}</b></span><span className="piece-name">{piece.name}</span><small>+{piece.harmony} harmony · +{piece.stability} stability</small></button>)}<button className={`place-button ${!canPlace ? "disabled" : ""}`} onClick={addPiece}><span>{completed ? "LEVEL COMPLETE" : "PLACE PIECE"}</span><b>{completed ? "✓" : "↗"}</b></button></div></section>
      <footer className="footer"><span>MONUMENT / A BUILDING CHALLENGE</span><span>{completed ? "ARCHIVE UPDATED" : `LEVEL ${level.number} OF 10 · THE CELESTIAL CITIES`}</span></footer>
    </main>
  );
}

function Stat({ icon, label, value, target, tone }: { icon: string; label: string; value: number; target: number; tone: string }) { return <div className="stat"><div className="stat-top"><span className={`stat-icon ${tone}`}>{icon}</span><span>{label}</span><strong>{value}</strong></div><div className="meter"><i className={tone} style={{ width: `${value}%` }} /><b style={{ left: `${target}%` }} /></div><small className="target-label">target {target}</small></div>; }
