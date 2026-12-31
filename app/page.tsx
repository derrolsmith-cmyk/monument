"use client";

import { useState } from "react";
import MonumentScene from "./MonumentScene";

const APP_VERSION = "v0.8.0";

type Lane = "base" | "middle" | "top";
type Piece = { name: string; glyph: string; className: string; stability: number; harmony: number; tag: string; asset: string; lane: Lane };
type Level = { number: number; name: string; subtitle: string; objective: string; height: number; stability: number; harmony: number; reward: number; sky: string; hint: string; starter: number[] };
type BuildSnapshot = { placed: number[]; rotation: number; selected: number };

const pieces: Piece[] = [
  { name: "Grand Arcade", glyph: "⌒", className: "base-arches", stability: 11, harmony: 5, tag: "FOUNDATION", asset: "/monument-mod-base-arches.png", lane: "base" },
  { name: "Sky Drum", glyph: "◉", className: "base-drum", stability: 10, harmony: 7, tag: "FOUNDATION", asset: "/monument-mod-base-drum.png", lane: "base" },
  { name: "Cloud Gate", glyph: "∩", className: "base-gate", stability: 9, harmony: 8, tag: "FOUNDATION", asset: "/monument-mod-base-gate.png", lane: "base" },
  { name: "Window Tower", glyph: "▥", className: "middle-tower", stability: 8, harmony: 9, tag: "STRUCTURE", asset: "/monument-mod-middle-tower.png", lane: "middle" },
  { name: "Buttress Core", glyph: "⌗", className: "middle-pillar", stability: 10, harmony: 7, tag: "STRUCTURE", asset: "/monument-mod-middle-pillar.png", lane: "middle" },
  { name: "Sky Bridge", glyph: "═", className: "middle-bridge", stability: 7, harmony: 12, tag: "STRUCTURE", asset: "/monument-mod-middle-bridge.png", lane: "middle" },
  { name: "Dome Crown", glyph: "◒", className: "top-dome", stability: 5, harmony: 14, tag: "CROWN", asset: "/monument-mod-top-dome.png", lane: "top" },
  { name: "Crystal Spire", glyph: "◇", className: "top-spire", stability: 4, harmony: 16, tag: "CROWN", asset: "/monument-mod-top-spire.png", lane: "top" },
  { name: "Beacon Lantern", glyph: "✦", className: "top-beacon", stability: 6, harmony: 18, tag: "CROWN", asset: "/monument-mod-top-beacon.png", lane: "top" },
];

const laneMeta: Record<Lane, { label: string; subtitle: string; icon: string }> = {
  base: { label: "BASE", subtitle: "Anchor the monument", icon: "▰" },
  middle: { label: "MIDDLE", subtitle: "Raise the structure", icon: "▥" },
  top: { label: "TOP", subtitle: "Crown the skyline", icon: "✦" },
};

const levels: Level[] = [
  { number: 1, name: "First Light", subtitle: "A foundation in the clouds", objective: "Raise a balanced foundation", height: 5, stability: 74, harmony: 68, reward: 120, sky: "dawn", hint: "Start with an Arch. Wide foundations resist the first wind.", starter: [] },
  { number: 2, name: "Cloud Gate", subtitle: "Open the way upward", objective: "Create a graceful gateway", height: 6, stability: 76, harmony: 73, reward: 160, sky: "pearl", hint: "Pair a Bridge with an Arch to keep the silhouette calm.", starter: [] },
  { number: 3, name: "Sunken Star", subtitle: "A city remembers", objective: "Balance light and stone", height: 6, stability: 78, harmony: 76, reward: 190, sky: "rose", hint: "One Spire is enough. Let the lower levels carry the weight.", starter: [] },
  { number: 4, name: "The Crossing", subtitle: "Two horizons, one path", objective: "Connect the distant towers", height: 7, stability: 79, harmony: 80, reward: 230, sky: "violet", hint: "Bridges earn harmony without sacrificing too much stability.", starter: [] },
  { number: 5, name: "Golden Hour", subtitle: "Hold the last warmth", objective: "Reach the amber horizon", height: 7, stability: 82, harmony: 82, reward: 280, sky: "amber", hint: "Dome pieces make elegant crowns, but use a firm base first.", starter: [] },
  { number: 6, name: "Moonwell", subtitle: "Build for the quiet sky", objective: "Make a monument that glows", height: 8, stability: 83, harmony: 84, reward: 340, sky: "moon", hint: "A Beacon adds the most harmony. Place it near the summit.", starter: [] },
  { number: 7, name: "Windward", subtitle: "The storm is listening", objective: "Stand through the crosswind", height: 8, stability: 87, harmony: 82, reward: 400, sky: "storm", hint: "Stability is the priority. Alternate Arch and Bridge.", starter: [] },
  { number: 8, name: "Hanging Gardens", subtitle: "Give the skyline a pulse", objective: "Invite life above the clouds", height: 9, stability: 86, harmony: 87, reward: 470, sky: "garden", hint: "A rhythmic mix of forms scores better than repeating one piece.", starter: [] },
  { number: 9, name: "Celestial Court", subtitle: "A capital for the stars", objective: "Build with royal proportion", height: 9, stability: 89, harmony: 90, reward: 560, sky: "royal", hint: "Keep the final three levels varied for a regal profile.", starter: [] },
  { number: 10, name: "Skyline Eternal", subtitle: "The summit awaits", objective: "Complete the impossible skyline", height: 10, stability: 92, harmony: 94, reward: 800, sky: "summit", hint: "Everything you learned belongs in this final silhouette.", starter: [] },
];

export default function Home() {
  const [view, setView] = useState<"title" | "build" | "leaderboard">("title");
  const [levelIndex, setLevelIndex] = useState(0);
  const [selected, setSelected] = useState(0);
  const [selectedLane, setSelectedLane] = useState<Lane>("base");
  const [placed, setPlaced] = useState<number[]>([]);
  const [unlocked, setUnlocked] = useState(1);
  const [message, setMessage] = useState("Choose a piece to continue the ascent.");
  const [completed, setCompleted] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [history, setHistory] = useState<BuildSnapshot[]>([]);
  const [future, setFuture] = useState<BuildSnapshot[]>([]);
  const level = levels[levelIndex];
  const activePiece = pieces[selected];
  const lanePieces = pieces.filter((piece) => piece.lane === selectedLane);
  const hasBase = placed.some((index) => pieces[index].lane === "base");
  const hasMiddle = placed.some((index) => pieces[index].lane === "middle");
  const laneUnlocked = (lane: Lane) => lane === "base" || (lane === "middle" && hasBase) || (lane === "top" && hasMiddle);
  const canPlacePiece = activePiece.lane === "base" ? !placed.length : activePiece.lane === "middle" ? hasBase && !placed.some((index) => pieces[index].lane === "top") : hasMiddle && !placed.some((index) => pieces[index].lane === "top");
  const stability = Math.min(99, 52 + placed.reduce((sum, index) => sum + pieces[index].stability, 0) + Math.max(0, 3 - Math.abs(rotation) / 20));
  const harmony = Math.min(99, 47 + placed.reduce((sum, index) => sum + pieces[index].harmony, 0) + (new Set(placed).size - 1) * 2);
  const height = placed.length + 2;
  const progress = Math.min(100, Math.round((height / level.height) * 100));
  const score = Math.round(stability * 4 + harmony * 3 + height * 24 + (completed ? level.reward : 0));
  const canPlace = height < level.height && !completed && canPlacePiece;

  function commitBuild(nextPlaced: number[], nextRotation = rotation) {
    setHistory((current) => [...current, { placed: [...placed], rotation, selected }].slice(-40));
    setFuture([]);
    setPlaced(nextPlaced);
    setRotation(nextRotation);
  }

  function undo() {
    const previous = history.at(-1);
    if (!previous) { setMessage("There is nothing to undo yet."); return; }
    setFuture((current) => [{ placed: [...placed], rotation, selected }, ...current]);
    setHistory((current) => current.slice(0, -1));
    setPlaced(previous.placed); setRotation(previous.rotation); setSelected(previous.selected); setCompleted(false);
    setMessage("Last architectural move undone.");
  }

  function redo() {
    const next = future[0];
    if (!next) { setMessage("There is nothing to redo yet."); return; }
    setHistory((current) => [...current, { placed: [...placed], rotation, selected }]);
    setFuture((current) => current.slice(1));
    setPlaced(next.placed); setRotation(next.rotation); setSelected(next.selected); setCompleted(false);
    setMessage("Architectural move restored.");
  }

  function selectLevel(index: number) {
    if (index >= unlocked) return;
    setView("build");
    setLevelIndex(index); setPlaced(levels[index].starter); setSelected(0); setSelectedLane("base"); setCompleted(false); setRotation(0); setHistory([]); setFuture([]);
    setMessage(`Level ${index + 1} ready. ${levels[index].hint}`);
  }

  function selectLane(lane: Lane) {
    setSelectedLane(lane);
    const first = pieces.findIndex((piece) => piece.lane === lane);
    if (first >= 0) setSelected(first);
    if (!laneUnlocked(lane)) setMessage(lane === "middle" ? "Place a base module before raising the middle structure." : "Raise a middle module before choosing a crown.");
  }

  function addPiece() {
    if (!canPlace) { setMessage(completed ? "This skyline is complete. Choose the next trial when you are ready." : !canPlacePiece ? (activePiece.lane === "base" ? "Base modules can only begin a new monument." : activePiece.lane === "middle" ? "Place a base module before adding structure." : "Place a middle module before adding a crown.") : "The build zone is full. Tune the silhouette or claim your score."); return; }
    const nextPlaced = [...placed, selected]; commitBuild(nextPlaced);
    const nextHeight = nextPlaced.length + 2;
    if (nextHeight >= level.height) setMessage("The monument has reached the summit. Review the silhouette, then submit the build.");
    else setMessage(`${activePiece.name} placed. ${level.height - nextHeight} tiers remain before the summit.`);
  }

  function removeLast() { if (!placed.length) { setMessage("The platform is already empty."); return; } commitBuild(placed.slice(0, -1)); setCompleted(false); setMessage("The top piece was removed. Rebuild the crown."); }
  function replaceLast() { if (!placed.length) { setMessage("Place a piece before replacing the crown."); return; } const next = [...placed]; next[next.length - 1] = selected; commitBuild(next); setCompleted(false); setMessage(`${activePiece.name} now crowns the monument.`); }
  function submitBuild() {
    if (!placed.length) { setMessage("Your platform is empty. Place at least one form before submitting."); return; }
    if (height < level.height) { setMessage(`Add ${level.height - height} more tier${level.height - height === 1 ? "" : "s"} before submitting this trial.`); return; }
    if (stability < level.stability || harmony < level.harmony) { setMessage(`Tune the build before submitting: you need ${Math.max(0, level.stability - stability)} more stability and ${Math.max(0, level.harmony - harmony)} more harmony.`); return; }
    setCompleted(true); setUnlocked((current) => Math.max(current, Math.min(levels.length, levelIndex + 2))); setMessage(`Trial complete. The ${level.name} skyline is ready for the archive.`);
  }
  function nextLevel() { if (levelIndex + 1 < unlocked) selectLevel(levelIndex + 1); else setMessage("Submit this build to unlock the next skyline trial."); }
  function reset() { commitBuild([]); setSelectedLane("base"); setSelected(0); setCompleted(false); setHistory([]); setFuture([]); setMessage(`The ${level.name} platform is empty. Choose your first form.`); }
  function rotate(delta: number) { setRotation((current) => Math.max(-30, Math.min(30, current + delta))); setMessage(delta > 0 ? "Platform rotated east. Find the cleanest skyline." : "Platform rotated west. A new silhouette emerges."); }

  if (view === "title") return <TitleScreen onStart={() => setView("build")} onLeaderboard={() => setView("leaderboard")} />;
  if (view === "leaderboard") return <LeaderboardScreen onBack={() => setView("title")} />;

  return (
    <main className={`game-shell sky-${level.sky}`}>
      <div className="starfield" aria-hidden="true" /><div className="aurora aurora-one" /><div className="aurora aurora-two" />
      <header className="topbar"><button className="brand brand-button" onClick={() => setView("title")}><span className="brand-mark">✦</span><span>MONUMENT</span><small className="version-badge">{APP_VERSION}</small></button><div className="season">SKYLINE TRIAL <span>·</span> SEASON ONE</div><div className="header-actions"><button className="ghost-button" onClick={() => setView("leaderboard")}>Skyline</button><button className="ghost-button" onClick={reset}>Reset build</button></div></header>
      <section className="level-rail" aria-label="Monument levels">{levels.map((item, index) => <button key={item.number} className={`level-node ${index === levelIndex ? "active" : ""} ${index < unlocked ? "unlocked" : "locked"}`} onClick={() => selectLevel(index)} disabled={index >= unlocked} aria-label={`Level ${item.number}: ${item.name}`}><span>{index < unlocked && index < levelIndex ? "✓" : item.number}</span><small>{item.name}</small></button>)}</section>

      <section className="game-grid">
        <aside className="challenge-panel glass-panel"><div className="eyebrow">LEVEL {String(level.number).padStart(2, "0")} / 10</div><h1>{level.name}<br /><em>{level.subtitle}</em></h1><p className="challenge-copy">{level.objective}. Build a monument that holds its balance above the clouds. Beauty is rewarded, but only structure survives the wind.</p><div className="challenge-rule"><span>OBJECTIVE</span><strong>Reach height {level.height}</strong></div><div className="challenge-rule"><span>REQUIREMENT</span><strong>{level.stability} stability · {level.harmony} harmony</strong></div><div className="score-card"><div><span>TRIAL SCORE</span><strong>{score.toLocaleString()}</strong></div><div><span>REWARD</span><strong>+{level.reward}</strong></div></div><div className="tip"><span className="tip-icon">◈</span><p><strong>Builder&apos;s note</strong>{level.hint}</p></div></aside>
        <section className="build-stage"><div className="stage-label"><span>BUILD PLATFORM 0{level.number}</span><span>{completed ? "TRIAL COMPLETE" : "LIVE SKYLINE"}</span></div><div className="world"><MonumentScene pieces={[]} rotation={rotation} completed={completed} /><div className="atmosphere" /><div className="horizon-light" /><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="moon" /><div className="constellation" aria-hidden="true"><i /><i /><i /><i /><i /></div><div className="distant-city"><i /><i /><i /><i /><i /><i /></div><div className="cloud cloud-a" /><div className="cloud cloud-b" />{placed.length > 0 && <div className="asset-stack">{placed.map((pieceIndex, index) => <img key={`${pieceIndex}-${index}`} className={`asset-piece asset-${pieces[pieceIndex].className}`} src={pieces[pieceIndex].asset} alt="" style={{ zIndex: index }} />)}</div>}{!placed.length && <div className="empty-platform-note"><span>✦</span><strong>YOUR PLATFORM AWAITS</strong><small>Choose a form below to begin</small></div>}{!completed && <img className={`asset-preview asset-${activePiece.className}`} src={activePiece.asset} alt="" aria-hidden="true" />}{completed && <div className="completion-ribbon"><span>✦</span> SKYLINE ARCHIVED <span>✦</span></div>}</div><div className="stage-footer"><span>{message}</span><span className="rotate-tools"><button onClick={() => rotate(-8)} aria-label="Rotate platform left">↶</button> Rotate platform <button onClick={() => rotate(8)} aria-label="Rotate platform right">↷</button></span></div></section>
        <aside className="stats-panel glass-panel"><div className="eyebrow">MONUMENT HEALTH</div><Stat icon="♎" label="STABILITY" value={stability} target={level.stability} tone="blue" /><Stat icon="❋" label="HARMONY" value={harmony} target={level.harmony} tone="gold" /><div className="progress-block"><div><span>ASCENT PROGRESS</span><strong>{progress}%</strong></div><div className="progress-track"><i style={{ width: `${progress}%` }} /></div><small>{height} of {level.height} tiers</small></div><div className="divider" /><div className="eyebrow">BUILD MATERIALS</div><div className="materials"><span><b className="material-dot stone" />Marble <strong>{18 - placed.length}</strong></span><span><b className="material-dot light" />Starlight <strong>{String(6 + levelIndex).padStart(2, "0")}</strong></span><span><b className="material-dot moss" />Verdant <strong>{9 + Math.floor(levelIndex / 2)}</strong></span></div><div className="wind-readout"><span>WIND PRESSURE</span><strong>{levelIndex > 5 ? "RISING" : "LOW"} <i>↘</i></strong></div></aside>
      </section>

      <section className="edit-toolbar glass-panel"><div className="edit-group"><span className="eyebrow">EDIT BUILD</span><button className="tool-button" onClick={undo} disabled={!history.length}>↶ <span>Undo</span></button><button className="tool-button" onClick={redo} disabled={!future.length}>↷ <span>Redo</span></button></div><div className="edit-group"><button className="tool-button" onClick={removeLast} disabled={!placed.length}>− <span>Remove top</span></button><button className="tool-button" onClick={replaceLast} disabled={!placed.length}>◇ <span>Replace top</span></button></div></section>
      <section className="builder-dock glass-panel"><div className="dock-heading"><div><div className="eyebrow">ARCHITECT&apos;S TABLE</div><h2>Choose a form</h2></div><div className="selection-readout"><span className="selection-dot" /> {activePiece.name} / {activePiece.tag}</div></div><div className="lane-tabs" role="tablist" aria-label="Piece lanes">{(Object.keys(laneMeta) as Lane[]).map((lane) => <button key={lane} className={`lane-tab ${selectedLane === lane ? "active" : ""} ${laneUnlocked(lane) ? "ready" : "locked"}`} onClick={() => selectLane(lane)} role="tab" aria-selected={selectedLane === lane}><span>{laneMeta[lane].icon}</span><b>{laneMeta[lane].label}</b><small>{laneMeta[lane].subtitle}</small>{!laneUnlocked(lane) && <i>LOCKED</i>}</button>)}</div><div className="piece-row">{lanePieces.map((piece) => { const index = pieces.indexOf(piece); return <button key={piece.name} className={`piece-card ${selected === index ? "selected" : ""} ${!canPlacePiece && selected === index ? "blocked" : ""}`} onClick={() => setSelected(index)} aria-pressed={selected === index}><span className={`piece-preview ${piece.className}`}><img src={piece.asset} alt="" /></span><span className="piece-name">{piece.name}</span><small>+{piece.harmony} harmony · +{piece.stability} stability</small></button>; })}<button className={`place-button ${!canPlace ? "disabled" : ""}`} onClick={addPiece}><span>{completed ? "LEVEL COMPLETE" : "PLACE PIECE"}</span><b>{completed ? "✓" : "↗"}</b></button></div><button className={`submit-button ${completed ? "submitted" : ""}`} onClick={completed ? nextLevel : submitBuild}><span>{completed ? (levelIndex + 1 < unlocked ? "NEXT LEVEL" : "BUILD ARCHIVED") : "SUBMIT BUILD"}</span><b>{completed ? "✓" : "↑"}</b></button></section>
      <footer className="footer"><span>MONUMENT / A BUILDING CHALLENGE</span><span>{completed ? "ARCHIVE UPDATED" : `LEVEL ${level.number} OF 10 · THE CELESTIAL CITIES`}</span></footer>
    </main>
  );
}

function TitleScreen({ onStart, onLeaderboard }: { onStart: () => void; onLeaderboard: () => void }) {
  return <main className="title-screen"><div className="starfield" aria-hidden="true" /><div className="title-planet" /><div className="title-city"><i /><i /><i /><i /><i /></div><div className="title-cloud cloud-a" /><div className="title-cloud cloud-b" /><div className="title-content"><div className="title-kicker">A BUILDING CHALLENGE ABOVE THE CLOUDS</div><div className="title-mark">✦</div><h1>MONUMENT</h1><div className="title-rule"><span /><b>◇</b><span /></div><p>Shape a skyline worthy of the stars.</p><div className="title-actions"><button className="primary-button" onClick={onStart}>BUILD <span>›</span></button><button className="title-link" onClick={onLeaderboard}>View the skyline <span>↗</span></button></div></div><div className="title-footer"><span>SEASON ONE / THE CELESTIAL CITIES</span><span>10 TRIALS · {APP_VERSION}</span></div></main>;
}

function LeaderboardScreen({ onBack }: { onBack: () => void }) {
  const rows = [{ rank: 1, name: "Aster Vale", score: "1,248", harmony: "968", stability: "946" }, { rank: 2, name: "Mira Sol", score: "1,201", harmony: "932", stability: "945" }, { rank: 3, name: "Orin Glass", score: "1,176", harmony: "928", stability: "938" }];
  return <main className="leaderboard-screen"><div className="starfield" aria-hidden="true" /><header className="topbar"><button className="brand brand-button" onClick={onBack}><span className="brand-mark">✦</span><span>MONUMENT</span><small className="version-badge">{APP_VERSION}</small></button><button className="ghost-button" onClick={onBack}>Back to title</button></header><section className="leaderboard-wrap"><div className="eyebrow">THE CELESTIAL CITIES</div><h1>SKYLINE</h1><div className="title-rule"><span /><b>◇</b><span /></div><p>Architects who have carried their monuments beyond the clouds.</p><div className="leaderboard-card">{rows.map((row, index) => <div className={`leader-row ${index === 0 ? "leader-row-top" : ""}`} key={row.rank}><strong>{row.rank}</strong><span className="avatar">◯</span><span className="mini-tower">♜</span><span className="leader-name">{row.name}</span><b>{row.score}</b><b>{row.harmony}</b><b>{row.stability}</b></div>)}</div><button className="primary-button" onClick={onBack}>RETURN TO TITLE <span>›</span></button></section></main>;
}

function Stat({ icon, label, value, target, tone }: { icon: string; label: string; value: number; target: number; tone: string }) { return <div className="stat"><div className="stat-top"><span className={`stat-icon ${tone}`}>{icon}</span><span>{label}</span><strong>{value}</strong></div><div className="meter"><i className={tone} style={{ width: `${value}%` }} /><b style={{ left: `${target}%` }} /></div><small className="target-label">target {target}</small></div>; }
