"use client";

import { useMemo, useState } from "react";

type Piece = {
  name: string;
  glyph: string;
  className: string;
  stability: number;
  harmony: number;
};

const pieces: Piece[] = [
  { name: "Arch", glyph: "⌒", className: "arch", stability: 8, harmony: 6 },
  { name: "Spire", glyph: "◇", className: "spire", stability: 3, harmony: 12 },
  { name: "Bridge", glyph: "∩", className: "bridge", stability: 6, harmony: 9 },
  { name: "Dome", glyph: "◒", className: "dome", stability: 5, harmony: 10 },
];

export default function Home() {
  const [selected, setSelected] = useState(0);
  const [placed, setPlaced] = useState<number[]>([0, 2, 0]);
  const [message, setMessage] = useState("Choose a piece to continue the ascent.");

  const stability = Math.min(99, 68 + placed.reduce((sum, index) => sum + pieces[index].stability, 0));
  const harmony = Math.min(99, 62 + placed.reduce((sum, index) => sum + pieces[index].harmony, 0));
  const height = placed.length + 2;
  const activePiece = pieces[selected];

  const tower = useMemo(() => [...placed].reverse(), [placed]);

  function addPiece() {
    if (placed.length >= 7) {
      setMessage("The monument has reached the summit. Claim your score.");
      return;
    }
    setPlaced((current) => [...current, selected]);
    setMessage(`${activePiece.name} placed. The skyline grows brighter.`);
  }

  function reset() {
    setPlaced([0, 2, 0]);
    setMessage("The foundation is ready. Build with intention.");
  }

  return (
    <main className="game-shell">
      <div className="aurora aurora-one" />
      <div className="aurora aurora-two" />
      <header className="topbar">
        <div className="brand"><span className="brand-mark">✦</span><span>MONUMENT</span></div>
        <div className="season">SKYLINE TRIAL <span>·</span> 04</div>
        <button className="ghost-button" onClick={reset}>Reset build</button>
      </header>

      <section className="game-grid">
        <aside className="challenge-panel glass-panel">
          <div className="eyebrow">CURRENT CHALLENGE</div>
          <h1>Reach the<br /><em>morning star.</em></h1>
          <p className="challenge-copy">Build a monument that holds its balance above the clouds. Beauty is rewarded, but only structure survives the wind.</p>

          <div className="challenge-rule"><span>OBJECTIVE</span><strong>Build to height 7</strong></div>
          <div className="challenge-rule"><span>REWARD</span><strong>+250 starlight</strong></div>

          <div className="score-card">
            <div><span>BEST HEIGHT</span><strong>12</strong></div>
            <div><span>YOUR HEIGHT</span><strong>{height}</strong></div>
          </div>

          <div className="tip"><span className="tip-icon">◈</span><p><strong>Builder&apos;s note</strong>Symmetry increases harmony. A wide base protects stability.</p></div>
        </aside>

        <section className="build-stage">
          <div className="stage-label"><span>BUILD PLATFORM 07</span><span>LIVE SKYLINE</span></div>
          <div className="world">
            <div className="moon" />
            <div className="distant-city"><i /><i /><i /><i /><i /></div>
            <div className="cloud cloud-a" /><div className="cloud cloud-b" />
            <div className="tower-wrap">
              <div className="tower-glow" />
              <div className="tower">
                <div className="tower-cap" />
                {tower.map((pieceIndex, index) => (
                  <div key={`${pieceIndex}-${index}`} className={`tower-piece ${pieces[pieceIndex].className} tower-piece-${index}`}>
                    <span>{pieces[pieceIndex].glyph}</span>
                    <i /><i />
                  </div>
                ))}
                <div className="foundation"><span>✦</span></div>
              </div>
              <div className="platform"><span /><span /><span /></div>
            </div>
          </div>
          <div className="stage-footer"><span>Tap a piece below to preview</span><span>Drag to rotate platform <b>↔</b></span></div>
        </section>

        <aside className="stats-panel glass-panel">
          <div className="eyebrow">MONUMENT HEALTH</div>
          <Stat icon="♎" label="STABILITY" value={stability} tone="blue" />
          <Stat icon="❋" label="HARMONY" value={harmony} tone="gold" />
          <div className="divider" />
          <div className="eyebrow">BUILD MATERIALS</div>
          <div className="materials"><span><b className="material-dot stone" />Marble <strong>18</strong></span><span><b className="material-dot light" />Starlight <strong>06</strong></span><span><b className="material-dot moss" />Verdant <strong>09</strong></span></div>
          <div className="wind-readout"><span>WIND PRESSURE</span><strong>LOW <i>↘</i></strong></div>
        </aside>
      </section>

      <section className="builder-dock glass-panel">
        <div className="dock-heading"><div><div className="eyebrow">ARCHITECT&apos;S TABLE</div><h2>Choose a form</h2></div><p>{message}</p></div>
        <div className="piece-row">
          {pieces.map((piece, index) => (
            <button key={piece.name} className={`piece-card ${selected === index ? "selected" : ""}`} onClick={() => setSelected(index)} aria-pressed={selected === index}>
              <span className={`piece-preview ${piece.className}`}><b>{piece.glyph}</b></span><span className="piece-name">{piece.name}</span><small>+{piece.harmony} harmony</small>
            </button>
          ))}
          <button className="place-button" onClick={addPiece}><span>PLACE PIECE</span><b>↗</b></button>
        </div>
      </section>
      <footer className="footer"><span>MONUMENT / A BUILDING CHALLENGE</span><span>SEASON ONE · THE CELESTIAL CITIES</span></footer>
    </main>
  );
}

function Stat({ icon, label, value, tone }: { icon: string; label: string; value: number; tone: string }) {
  return <div className="stat"><div className="stat-top"><span className={`stat-icon ${tone}`}>{icon}</span><span>{label}</span><strong>{value}</strong></div><div className="meter"><i className={tone} style={{ width: `${value}%` }} /></div></div>;
}
