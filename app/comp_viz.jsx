/* =====================================================================
   comp_viz.jsx — atom 3D, orbital diagram, compounds, applications
   ===================================================================== */

/* ---------------- 3D shell atom ---------------- */
function AtomViewer({ el, setView }) {
  const sceneRef = React.useRef(null);
  const rot = React.useRef({ x: -16, y: 0 });
  const drag = React.useRef(null);
  const auto = React.useRef(true);
  const [zoom, setZoom] = React.useState(1);
  const [labels, setLabels] = React.useState(true);
  const zoomRef = React.useRef(1);
  zoomRef.current = zoom;

  React.useEffect(() => {
    let raf;
    const loop = () => {
      if (auto.current && !drag.current) rot.current.y += 0.25;
      if (sceneRef.current)
        sceneRef.current.style.transform = `rotateX(${rot.current.x}deg) rotateY(${rot.current.y}deg) scale(${zoomRef.current})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onDown = e => { drag.current = { px: e.clientX, py: e.clientY, ...rot.current }; auto.current = false; };
  const onMove = e => {
    if (!drag.current) return;
    rot.current.y = drag.current.y + (e.clientX - drag.current.px) * 0.4;
    rot.current.x = Util.clamp(drag.current.x - (e.clientY - drag.current.py) * 0.4, -80, 80);
  };
  const onUp = () => { drag.current = null; };
  const reset = () => { rot.current = { x: -16, y: 0 }; setZoom(1); auto.current = true; };

  if (!el) return (
    <div className="viz-stage"><div className="compare-empty">
      <Icon name="atom" size={40} style={{ color: "var(--text-faint)" }} />
      <div style={{ fontSize: 15, color: "var(--text-dim)" }}>Select an element to view its atom</div>
      <p style={{ maxWidth: 300, fontSize: 12.5 }}>Choose any tile in the <b style={{ color: "var(--accent)", cursor: "pointer" }} onClick={() => setView("table")}>Table</b> to load its shell model here.</p>
    </div></div>
  );

  const baseR = 46, step = Math.min(38, (180) / (el.shells.length + 1));
  const c = Util.catColor(el.category);

  return (
    <div className="viz-stage">
      <div className="atom-canvas" onMouseDown={onDown} onMouseMove={onMove} onMouseUp={onUp} onMouseLeave={onUp}
           style={{ perspective: "1100px" }}>
        <div className="atom-scene" ref={sceneRef}>
          <div className="nucleus" style={{ width: 56, height: 56 }}>
            <div className="nuc-label">{el.symbol}<br />{el.atomicNumber}p</div>
          </div>
          {el.shells.map((count, i) => {
            const r = baseR + i * step;
            const tilt = 74, spin = (i * 150) / el.shells.length;
            return (
              <div className="shell-plane" key={i} style={{ transform: `rotateX(${tilt}deg) rotateZ(${spin}deg)` }}>
                <div className="shell-ring" style={{ width: r * 2, height: r * 2 }} />
                <div className="shell-rotor" style={{ animationDuration: `${7 + i * 2.4}s`, animationDirection: i % 2 ? "reverse" : "normal" }}>
                  {Array.from({ length: count }).map((_, k) => (
                    <div className="e-orbit" key={k} style={{ transform: `rotate(${(k * 360) / count}deg)` }}>
                      <div className="electron" style={{ transform: `translateX(${r}px)` }} />
                    </div>
                  ))}
                </div>
                {labels && <div className="shell-num" style={{ transform: `translateX(${r + 10}px)` }}>{count}e⁻</div>}
              </div>
            );
          })}
        </div>

        <div className="viz-note">
          <div className="notice info" style={{ maxWidth: 340 }}><Icon name="atom" size={14} /><span>Educational shell (Bohr-style) model. Electron shells are drawn as tidy orbits for clarity — real quantum orbitals are probability clouds.</span></div>
        </div>
        <div className="shell-readout">
          <div className="sr-row"><span>Element</span><b>{el.symbol} · {el.name}</b></div>
          <div className="sr-row"><span>Protons</span><b>{el.atomicNumber}</b></div>
          <div className="sr-row"><span>Electrons</span><b>{el.atomicNumber}</b></div>
          <div className="sr-row"><span>Shells</span><b>{el.shells.length}</b></div>
          <div className="sr-row"><span>Per shell</span><b>{el.shells.join(" · ")}</b></div>
          <div className="sr-row"><span>Valence</span><b>{el.valenceElectrons}</b></div>
        </div>

        <div className="viz-controls">
          <button className="iconbtn" title="Zoom in" onClick={() => setZoom(z => Util.clamp(z + 0.15, 0.5, 2.2))}><Icon name="plus" /></button>
          <button className="iconbtn" title="Zoom out" onClick={() => setZoom(z => Util.clamp(z - 0.15, 0.5, 2.2))}><Icon name="minus" /></button>
          <button className={"iconbtn" + (labels ? " on" : "")} title="Toggle labels" onClick={() => setLabels(l => !l)}><Icon name="label" /></button>
          <button className="iconbtn" title="Reset view" onClick={reset}><Icon name="reset" /></button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- orbital diagram ---------------- */
const SUB_CAP = { s: 1, p: 3, d: 5, f: 7 };
const SUB_LABELS = {
  s: ["s"],
  p: ["z", "x", "y"],
  d: ["z²", "xz", "yz", "xy", "x²−y²"],
  f: ["z³", "xz²", "yz²", "z(x²−y²)", "xyz", "x(x²−3y²)", "y(3x²−y²)"],
};
function OrbitalView({ el, setView }) {
  if (!el) return (
    <div className="viz-stage"><div className="compare-empty">
      <Icon name="orbital" size={40} style={{ color: "var(--text-faint)" }} />
      <div style={{ fontSize: 15, color: "var(--text-dim)" }}>Select an element to see its orbitals</div>
    </div></div>
  );
  const maxN = Math.max(...el.orbitals.map(o => parseInt(o.orb[0], 10)));
  const cfgNodes = el.electronConfiguration.split(" ").map((part, i) => {
    const m = part.match(/(\d)([spdf])(\d+)/);
    return <span key={i}>{m[1]}{m[2]}<sup style={{ color: "var(--accent-2)" }}>{m[3]}</sup> </span>;
  });

  return (
    <div className="viz-stage">
      <div className="orbital-view2">
        <div className="ov2-stage">
          {window.OrbitalCloud3D ? <OrbitalCloud3D el={el} key={el.atomicNumber} /> : null}
        </div>
        <div className="ov2-side">
          <div style={{ display: "flex", alignItems: "baseline", gap: 14, flexWrap: "wrap", marginBottom: 4 }}>
            <div className="hero-sym" style={{ fontSize: 30 }}>{el.symbol}</div>
            <div style={{ fontSize: 16, fontWeight: 600 }}>{el.name}</div>
            <span className="cat-pill" style={{ "--cat": Util.catColor(el.category) }}><span className="d" />{el.block}-block</span>
          </div>
          <div className="orb-config">{cfgNodes}</div>
          <div className="orb-shorthand">{el.electronConfigShort || "—"} · pick any orbital at left to see its true 3-D probability cloud</div>

          {el.orbitals.map((o, i) => {
            const sub = o.orb[1], n = parseInt(o.orb[0], 10);
            const boxes = SUB_CAP[sub];
            const valence = n === maxN;
            const labels = SUB_LABELS[sub] || [];
            // distribute electrons by Hund's rule
            const arr = Array.from({ length: boxes }).map(() => []);
            let e = o.e;
            for (let pass = 0; pass < 2 && e > 0; pass++)
              for (let b = 0; b < boxes && e > 0; b++) { arr[b].push(pass === 0 ? "up" : "dn"); e--; }
            return (
              <div className="orb-block" key={i}>
                <div className="orb-block-head"><b style={{ color: valence ? "var(--accent)" : "var(--text)" }}>{o.orb}</b><span style={{ color: "var(--text-faint)" }}>{o.e} electron{o.e > 1 ? "s" : ""} · {boxes} orbital{boxes > 1 ? "s" : ""}{valence ? " · valence" : ""}</span></div>
                <div className="orb-boxes">
                  {arr.map((cell, ci) => (
                    <div className="orb-orbital" key={ci}>
                      <div className={"orb-cell" + (valence ? " valence" : "")}>
                        {cell.map((d, di) => <span key={di} className={"orb-arrow " + (d === "dn" ? "dn" : "")}>{d === "dn" ? "↓" : "↑"}</span>)}
                      </div>
                      <div className={"orb-olabel" + (valence ? " valence" : "")}>{sub}{boxes > 1 ? <sub>{labels[ci] || ci + 1}</sub> : ""}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}

          <div className="notice info" style={{ marginTop: 14 }}><Icon name="orbital" size={14} /><span>Boxes fill by the aufbau principle and Hund's rule (singly first, then paired). This idealised filling explains why {el.name} sits in the <b>{el.block}-block</b>, group {el.group ?? "—"} — a few elements (e.g. Cr, Cu) deviate slightly for extra subshell stability.</span></div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- molecule renderer ---------------- */
function MoleculeSVG({ compound, onPickEl, size = 260 }) {
  const { CPK, RAD } = window.CHEM_COMPOUNDS;
  const S = size, cx = S / 2, cy = S / 2, k = 0.95;
  const px = a => cx + a.x * k, py = a => cy + a.y * k;
  const bonds = [];
  compound.bonds.forEach(([i, j, order], bi) => {
    const a = compound.atoms[i], b = compound.atoms[j];
    const x1 = px(a), y1 = py(a), x2 = px(b), y2 = py(b);
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    if (order === 0) { // ionic
      bonds.push(<line key={bi} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(180,200,230,0.4)" strokeWidth="2" strokeDasharray="3 4" />);
    } else {
      const offs = order === 1 ? [0] : order === 2 ? [-3, 3] : [-4.5, 0, 4.5];
      offs.forEach((o, oi) => bonds.push(
        <line key={bi + "-" + oi} x1={x1 + nx * o} y1={y1 + ny * o} x2={x2 + nx * o} y2={y2 + ny * o}
              stroke="rgba(200,215,240,0.7)" strokeWidth="2.4" strokeLinecap="round" />));
    }
  });
  return (
    <svg width={S} height={S} viewBox={`0 0 ${S} ${S}`}>
      {bonds}
      {compound.atoms.map((a, i) => {
        const col = CPK[a.el] || CPK.Default, r = RAD[a.el] || RAD.Default;
        const dark = a.el === "H" || a.el === "S";
        return (
          <g key={i} style={{ cursor: onPickEl ? "pointer" : "default" }} onClick={() => onPickEl && onPickEl(a.el)}>
            <circle cx={px(a)} cy={py(a)} r={r} fill={col} stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
            <circle cx={px(a) - r * 0.32} cy={py(a) - r * 0.32} r={r * 0.42} fill="rgba(255,255,255,0.28)" />
            <text x={px(a)} y={py(a) + 4} textAnchor="middle" fontFamily="var(--font-display)" fontWeight="700"
                  fontSize={r * 0.82} fill={dark ? "#1a2030" : "#0c1322"}>{a.el}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ---------------- compound bonding theory + analysis ---------------- */
const MOL_THEORY = {
  H2O:   { hyb: "sp³ (O)", angle: "104.5°", dipole: "1.85 D", axe: "AX₂E₂", theory: "Oxygen is sp³-hybridised with two bonding pairs and two lone pairs. Lone-pair repulsion squeezes the H–O–H angle below the ideal 109.5°; the bent shape leaves a net dipole — the root of water's solvent power." },
  CO2:   { hyb: "sp (C)", angle: "180°", dipole: "0 D", axe: "AX₂", theory: "Carbon is sp-hybridised with two σ- and two π-bonds. The linear, symmetric geometry makes the two C=O bond dipoles cancel, so CO₂ is non-polar despite polar bonds." },
  CH4:   { hyb: "sp³ (C)", angle: "109.5°", dipole: "0 D", axe: "AX₄", theory: "Four sp³ orbitals point to the corners of a tetrahedron. The symmetric set of identical C–H bonds cancels all dipoles." },
  NH3:   { hyb: "sp³ (N)", angle: "107°", dipole: "1.47 D", axe: "AX₃E", theory: "Nitrogen is sp³ with three bonds and one lone pair. The lone pair forces a trigonal-pyramidal shape and gives ammonia a permanent dipole." },
  O2:    { hyb: "—", angle: "—", dipole: "0 D", axe: "diatomic", theory: "A homonuclear double bond. Molecular-orbital theory places two electrons in antibonding π* orbitals, which explains O₂'s paramagnetism." },
  N2:    { hyb: "sp (N)", angle: "180°", dipole: "0 D", axe: "triple bond", theory: "A triple bond (one σ, two π) gives N₂ a bond order of 3 — one of the strongest bonds in chemistry, and why nitrogen gas is so inert." },
  O3:    { hyb: "sp² (O)", angle: "116.8°", dipole: "0.53 D", axe: "AX₂E", theory: "The central oxygen is sp²; resonance delocalises one π-bond across both O–O bonds, giving equal bond lengths and a small dipole." },
  H2O2:  { hyb: "sp³ (O)", angle: "~100°", dipole: "2.26 D", axe: "AX₂E₂", theory: "Each oxygen is sp³ with two lone pairs; the molecule twists into a skewed, non-planar 'open-book' shape about the O–O bond." },
  HCl:   { hyb: "—", angle: "180°", dipole: "1.08 D", axe: "diatomic", theory: "A polar covalent bond: chlorine's higher electronegativity pulls electron density, giving a δ⁻ chlorine and δ⁺ hydrogen." },
  CH3OH: { hyb: "sp³ (C, O)", angle: "≈109°", dipole: "1.70 D", axe: "AX₄ / AX₂E₂", theory: "A tetrahedral sp³ carbon bonded to a bent sp³ –OH group; the polar hydroxyl makes methanol fully miscible with water." },
  C2H5OH:{ hyb: "sp³", angle: "≈109°", dipole: "1.69 D", axe: "chain + –OH", theory: "An sp³ carbon chain ending in a polar hydroxyl; ethanol has a non-polar tail and a hydrogen-bonding head." },
  H2SO4: { hyb: "sp³ (S)", angle: "≈109.5°", dipole: "polar", axe: "AX₄", theory: "Sulfur centres a tetrahedron of oxygens (two S=O, two S–OH). Strong electron withdrawal makes the O–H bonds highly acidic." },
  HNO3:  { hyb: "sp² (N)", angle: "120°", dipole: "polar", axe: "AX₃", theory: "Trigonal-planar sp² nitrogen with a π-system delocalised over the N–O bonds; a strong, essentially fully-dissociating acid." },
  CH3COOH:{ hyb: "sp² / sp³", angle: "120° / 109.5°", dipole: "1.74 D", axe: "carboxyl", theory: "A methyl (sp³) group on an sp² carboxyl carbon; resonance in –COOH stabilises the acetate ion once the acidic proton leaves." },
  C6H12O6:{ hyb: "sp³", angle: "109.5°", dipole: "polar", axe: "ring + –OH", theory: "A ring of sp³ carbons dressed in hydroxyl groups; extensive hydrogen bonding makes glucose very water-soluble." },
  C3H8:  { hyb: "sp³ (C)", angle: "109.5°", dipole: "≈0.08 D", axe: "AX₄", theory: "A short chain of tetrahedral sp³ carbons — essentially non-polar, so it liquefies easily for storage as fuel." },
};
function molTheory(comp) {
  if (MOL_THEORY[comp.key]) return MOL_THEORY[comp.key];
  const g = (comp.geometry || "").toLowerCase();
  const hyb = g.includes("tetrahed") ? "sp³" : g.includes("trigonal") ? "sp²" : g.includes("linear") ? "sp" : g.includes("octahed") ? "sp³d²" : "—";
  const am = (comp.geometry || "").match(/([\d.]+)\s*°/);
  const ionic = comp.bondType.toLowerCase().includes("ionic");
  return {
    hyb, angle: am ? am[1] + "°" : "—", dipole: ionic ? "ionic" : (comp.bondType.includes("Polar") ? "polar" : "—"), axe: "—",
    theory: ionic
      ? "An ionic compound: electrons transfer from metal to non-metal, forming a cation and anion held in a regular crystal lattice by Coulombic attraction. High lattice energy gives these salts high melting points."
      : "A covalent compound: atoms share electron pairs to complete their valence shells, with geometry set by valence-shell electron-pair repulsion (VSEPR).",
  };
}
function bondAnalysis(comp) {
  const bins = {};
  comp.bonds.forEach(([i, j, order]) => {
    const a = comp.atoms[i].el, b = comp.atoms[j].el;
    const ea = window.CHEM.bySymbol[a], eb = window.CHEM.bySymbol[b];
    if (!ea || !eb || ea.electronegativity == null || eb.electronegativity == null) return;
    const dchi = Math.round(Math.abs(ea.electronegativity - eb.electronegativity) * 100) / 100;
    const key = [a, b].sort().join("–");
    if (!bins[key] || dchi > bins[key].dchi) bins[key] = { a, b, dchi, order };
  });
  return Object.values(bins).map(x => {
    const ionic = Math.round(100 * (1 - Math.exp(-0.25 * x.dchi * x.dchi)));
    const cls = x.dchi < 0.5 ? "Nonpolar covalent" : x.dchi < 1.7 ? "Polar covalent" : "Ionic";
    return Object.assign({}, x, { ionic, cls });
  }).sort((a, b) => b.dchi - a.dchi);
}

/* ---- molecular mathematics: molar mass, mass %, bond-enthalpy budget ---- */
const BOND_E = {
  "H-H|1":436, "C-H|1":413, "C-C|1":348, "C-C|2":614, "C-C|3":839,
  "C-O|1":358, "C-O|2":799, "O-H|1":463, "O-O|1":146, "O-O|2":498,
  "N-H|1":391, "N-N|1":163, "N-N|2":418, "N-N|3":941, "N-O|1":201, "N-O|2":607,
  "C-N|1":293, "C-N|2":615, "C-N|3":891, "O-S|1":265, "O-S|2":523, "H-S|1":347,
  "Cl-H|1":431, "C-Cl|1":328, "Cl-Cl|1":242, "O-Si|1":452, "O-Si|2":452,
  "C-S|1":259, "O-P|1":335, "O-P|2":544, "Br-H|1":366, "Br-C|1":276,
};
const BOND_GLYPH = { 1: "–", 2: "=", 3: "≡" };
function molMath(comp) {
  const atoms = comp.atoms;
  let mm = 0; const parts = [];
  comp.composition.forEach(([s, n]) => {
    const e = window.CHEM.bySymbol[s]; const ar = e ? e.atomicMass : 0;
    mm += ar * n; parts.push({ s, n, ar, sub: ar * n });
  });
  const massPct = parts.map(p => Object.assign({}, p, { pct: mm ? (p.sub / mm) * 100 : 0 })).sort((a, b) => b.pct - a.pct);
  let be = 0, covered = 0, total = 0; const rows = {};
  comp.bonds.forEach(([i, j, order]) => {
    if (order === 0) return;
    total++;
    const a = atoms[i].el, b = atoms[j].el;
    const key = [a, b].sort().join("-") + "|" + order;
    const e = BOND_E[key];
    const label = [a, b].sort().join(BOND_GLYPH[order] || "–");
    if (!rows[label]) rows[label] = { label, count: 0, e: e != null ? e : null };
    rows[label].count++;
    if (e != null) { be += e; covered++; }
  });
  return { mm, parts, massPct, rows: Object.values(rows), be, covered, total, hasIonic: comp.bonds.some(b => b[2] === 0) };
}

function CompoundExplorer({ active, setActive, onPickEl }) {
  const list = window.CHEM_COMPOUNDS.list;
  const comp = list.find(c => c.key === active) || list[0];
  const [molMode, setMolMode] = React.useState("stick");
  const [molLabels, setMolLabels] = React.useState(true);
  const th = molTheory(comp);
  const bonds = bondAnalysis(comp);
  const math = molMath(comp);
  const atomCount = comp.composition.reduce((s, [, n]) => s + n, 0);

  return (
    <div className="viz-stage">
      <div className="compound-layout">
        <div className="compound-list">
          <div className="cl-head">MOLECULE LIBRARY</div>
          {list.map(c => (
            <div key={c.key} className={"compound-item" + (c.key === comp.key ? " active" : "")} onClick={() => setActive(c.key)}>
              <div className="ci-formula">{c.formula}</div>
              <div className="ci-name">{c.name}</div>
            </div>
          ))}
        </div>

        <div className="compound-main">
          <header className="cmp-head">
            <div className="cmp-title"><span className="cmp-formula">{comp.formula}</span><span className="cmp-name">{comp.name}</span></div>
            <div className="cmp-tags">
              <span className="cmp-pill">{comp.bondType}</span>
              <span className="cmp-pill ghost">{comp.geometry}</span>
              <span className="cmp-pill ghost">{comp.molarMass}</span>
            </div>
          </header>

          <div className="cmp-top">
            <div className="cmp-stage">
              <Molecule3DGL compound={comp} onPickEl={onPickEl} height={400} mode={molMode} labels={molLabels} />
              <div className="cmp-stage-ctrls">
                <div className="seg">
                  <button className={"seg-btn" + (molMode === "stick" ? " on" : "")} onClick={() => setMolMode("stick")}>Ball &amp; stick</button>
                  <button className={"seg-btn" + (molMode === "cpk" ? " on" : "")} onClick={() => setMolMode("cpk")}>Space-filling</button>
                </div>
                <button className={"iconbtn" + (molLabels ? " on" : "")} title="Toggle atom labels" onClick={() => setMolLabels(l => !l)}><Icon name="label" size={14} /></button>
              </div>
              <div className="cmp-stage-foot"><Icon name="compound" size={13} /><span>Drag to rotate · scroll to zoom · click an atom to open its element</span></div>
            </div>
            <div className="cmp-side" key={comp.key}>
              <p className="summary-txt">{comp.description}</p>
              <div className="cmp-metrics">
                <div className="cm-cell"><span>Hybridisation</span><b>{th.hyb}</b></div>
                <div className="cm-cell"><span>Bond angle</span><b>{th.angle}</b></div>
                <div className="cm-cell"><span>Dipole moment</span><b>{th.dipole}</b></div>
                <div className="cm-cell"><span>VSEPR (AXE)</span><b>{th.axe}</b></div>
                <div className="cm-cell"><span>Molar mass</span><b>{comp.molarMass}</b></div>
                <div className="cm-cell"><span>Atoms</span><b>{atomCount}</b></div>
              </div>
            </div>
          </div>

          <div className="cmp-grid" key={comp.key}>
            <div className="cmp-card span2">
              <div className="cc-title"><Icon name="atom" size={13} />Bonding theory · VSEPR &amp; hybridisation</div>
              <p>{th.theory}</p>
            </div>
            <div className="cmp-card span2 mol-math">
              <div className="cc-title"><Icon name="trend" size={13} />Molecular mathematics</div>
              <div className="mm-top">
                <div className="mm-cell">
                  <span className="mm-k">Molar mass · Σ nᵢ Arᵢ</span>
                  <b className="mm-big">{math.mm.toFixed(2)}<i>g/mol</i></b>
                  <div className="mm-eq">{math.parts.map((p, i) => <span key={p.s}>{i ? " + " : ""}{p.n}×{p.ar.toFixed(2)}<sub>{p.s}</sub></span>)}</div>
                </div>
                {math.be > 0 && (
                  <div className="mm-cell accent">
                    <span className="mm-k">Σ bond enthalpy</span>
                    <b className="mm-big">{math.be}<i>kJ/mol</i></b>
                    <div className="mm-eq">≈ atomisation energy · {math.covered}/{math.total} bonds modelled</div>
                  </div>
                )}
              </div>
              <div className="mm-sub">Mass composition by element</div>
              <div className="mm-bars">
                {math.massPct.map(p => {
                  const e = window.CHEM.bySymbol[p.s]; const c = e ? Util.catColor(e.category) : "#7d8590";
                  return (
                    <div className="mm-bar-row" key={p.s}>
                      <span className="mmb-sym" style={{ color: c }}>{p.s}</span>
                      <div className="mmb-track"><div className="mmb-fill" style={{ width: Math.max(2, p.pct) + "%", background: c }} /></div>
                      <span className="mmb-val">{p.pct.toFixed(1)}%</span>
                    </div>
                  );
                })}
              </div>
              {math.rows.length > 0 && (
                <>
                  <div className="mm-sub">Bond-enthalpy budget</div>
                  <div className="mm-bonds">
                    {math.rows.map((b, i) => (
                      <div className="mm-bond" key={i}>
                        <span className="mmd-n">{b.count}×</span><b className="mmd-l">{b.label}</b>
                        <span className="mmd-e">{b.e != null ? b.e + " kJ/mol" : "—"}</span>
                        <em className="mmd-sub">{b.e != null ? (b.count * b.e) + " kJ" : "n/a"}</em>
                      </div>
                    ))}
                  </div>
                  {math.hasIonic && <div className="mm-note">Ionic bonds carry lattice energy rather than a discrete bond enthalpy, so they are excluded from the covalent budget above.</div>}
                </>
              )}
            </div>
            <div className="cmp-card">
              <div className="cc-title"><Icon name="trend" size={13} />Bond polarity</div>
              {bonds.length ? (
                <div className="bond-list">
                  {bonds.map((b, i) => (
                    <div className="bond-row" key={i}>
                      <span className="br-pair">{b.a}<em>–</em>{b.b}</span>
                      <div className="br-track"><div className="br-fill" style={{ width: Math.min(100, (b.dchi / 3.3) * 100) + "%" }} /></div>
                      <span className="br-val">Δχ {b.dchi.toFixed(2)}</span>
                      <span className="br-ionic">{b.ionic}% ionic</span>
                    </div>
                  ))}
                  <div className="bond-note">% ionic character from Pauling's relation 1 − e^(−Δχ²/4). Δχ &lt; 0.5 non-polar · 0.5–1.7 polar · &gt; 1.7 ionic.</div>
                </div>
              ) : <div className="bond-note">Single-element molecule — bonds are non-polar by symmetry.</div>}
            </div>
            <div className="cmp-card">
              <div className="cc-title"><Icon name="flask" size={13} />Composition</div>
              <div className="chips">
                {comp.composition.map(([s, n]) => {
                  const e = window.CHEM.bySymbol[s];
                  return e ? <span key={s} className="chip link" style={{ borderColor: hexA(Util.catColor(e.category), 0.4) }} onClick={() => onPickEl(s)}><b style={{ color: Util.catColor(e.category) }}>{s}</b> {e.name} ×{n}</span> : null;
                })}
              </div>
            </div>
            <div className="cmp-card">
              <div className="cc-title"><Icon name="apps" size={13} />Common uses</div>
              <ul className="ul-list">{comp.uses.map((u, i) => <li key={i}>{u}</li>)}</ul>
            </div>
            <div className="cmp-card span2 safety">
              <div className="notice warn" style={{ margin: 0 }}><Icon name="flask" size={14} /><span>{comp.safety}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- applied chemistry — academic master/detail ---------------- */
/* Each domain carries the real scientific basis, a governing relation, a verifiable
   headline figure, per-element roles and concrete deployments. */
const DOMAIN_DEEP = {
  "Batteries & energy storage": {
    icon: "spark", tag: "Electrochemistry",
    principle: "Reversible redox couples store energy in chemical bonds. A strongly negative electrode potential and a low mass per transferred electron together maximise gravimetric energy density.",
    mechanism: "Li → Li⁺ + e⁻   ·   E° = −3.04 V",
    metric: { v: "−3.04 V", l: "Li/Li⁺ standard potential — the most negative of any element" },
    roles: { Li:"Lightest metal — largest cell voltage and capacity per gram", Co:"Stabilises the layered LiCoO₂ cathode lattice", Ni:"Raises cathode capacity in NMC chemistries", Mn:"Cheap, thermally safe spinel cathode framework", Pb:"Lead–acid: recyclable, huge surge current", Zn:"Anode of alkaline and zinc–air cells", Cd:"Ni–Cd ruggedness (now largely retired)", Na:"Earth-abundant alternative to lithium", V:"Vanadium redox-flow cells for grid storage" },
    examples: ["Li-ion in phones, EVs and laptops", "Lead–acid engine-starter batteries", "Grid-scale vanadium flow storage"],
  },
  "Semiconductors": {
    icon: "grid", tag: "Solid-state physics",
    principle: "Group-14 atoms have four valence electrons and a tunable band gap. Doping with group-13 acceptors or group-15 donors builds the p–n junctions that switch and amplify current.",
    mechanism: "Si band gap  E_g ≈ 1.12 eV (300 K)",
    metric: { v: "1.12 eV", l: "Silicon band gap — the basis of all CMOS logic" },
    roles: { Si:"Substrate of nearly all logic; self-passivating oxide", Ge:"First transistor material; SiGe high-speed RF", Ga:"GaAs/GaN — fast, optoelectronic, power devices", As:"n-type dopant; GaAs compound", In:"InGaN blue LEDs; transparent ITO", Se:"Photoconductor in early imaging drums", Te:"CdTe thin-film solar; phase-change memory", B:"p-type dopant for silicon", P:"n-type dopant for silicon" },
    examples: ["CMOS logic and memory", "GaN/SiC power electronics", "LEDs and laser diodes"],
  },
  "Medicine & imaging": {
    icon: "spark", tag: "Nuclear & bio-inorganic",
    principle: "Diagnosis and therapy exploit specific nuclear and electronic traits — paramagnetic spin, clean gamma emission, X-ray opacity or biochemical mimicry.",
    mechanism: "⁹⁹ᵐTc → ⁹⁹Tc + γ (140 keV)",
    metric: { v: "140 keV", l: "⁹⁹ᵐTc gamma — near-ideal for SPECT cameras" },
    roles: { O:"¹⁵O blood-flow and oxygen-metabolism PET", I:"Thyroid uptake; ¹³¹I therapy; CT contrast", Tc:"⁹⁹ᵐTc — the workhorse of nuclear imaging", Ba:"Barium-sulfate X-ray contrast (GI tract)", Gd:"Paramagnetic MRI contrast agent", F:"¹⁸F-FDG — the standard PET tracer", Li:"Lithium-carbonate mood stabiliser", Pt:"Cisplatin and platinum chemotherapy", Co:"⁶⁰Co external-beam radiotherapy" },
    examples: ["SPECT / PET functional imaging", "Gadolinium-enhanced MRI", "Platinum chemotherapy"],
  },
  "Agriculture & fertiliser": {
    icon: "flask", tag: "Industrial chemistry",
    principle: "Crops need the primary macronutrients N–P–K plus secondary and trace elements. Industrial nitrogen fixation by the Haber–Bosch process underpins the modern food supply.",
    mechanism: "N₂ + 3H₂ ⇌ 2NH₃   (Fe catalyst)",
    metric: { v: "≈50%", l: "Share of the nitrogen in your body fixed by Haber–Bosch" },
    roles: { N:"Amino acids, chlorophyll and nucleic acids", P:"ATP, DNA backbone and root growth", K:"Osmotic balance and enzyme activation", Ca:"Cell-wall structure (pectin cross-links)", S:"Cysteine/methionine and protein folding", Mg:"The central atom of every chlorophyll", B:"Cell-wall integrity and pollen development", Mo:"Cofactor of nitrogenase and nitrate reductase" },
    examples: ["Ammonia and urea fertiliser", "Phosphate-rock processing", "Potash (KCl) mining"],
  },
  "Aerospace & alloys": {
    icon: "atom", tag: "Materials science",
    principle: "Flight rewards a high strength-to-weight ratio with resistance to heat and corrosion. Light metals are alloyed with refractory and grain-refining additions for the job.",
    mechanism: "specific strength  σ / ρ  →  max",
    metric: { v: "3422 °C", l: "Tungsten melting point — the highest of all metals" },
    roles: { Al:"Light, corrosion-resistant airframe skin", Ti:"High strength-to-weight; jet-engine fans", Ni:"Superalloys for turbine hot sections", W:"Refractory high-temperature reinforcement", C:"Carbon-fibre composites; alloying in steel", Mg:"Lightest structural metal", Cr:"Oxide passivation for corrosion resistance", V:"Grain refinement and strength in steel/Ti" },
    examples: ["Titanium engine compressors", "Nickel-superalloy turbine blades", "Aluminium-lithium fuselage skin"],
  },
  "Nuclear technology": {
    icon: "spark", tag: "Nuclear physics",
    principle: "Fissile heavy nuclei release roughly 200 MeV per split. Moderators slow neutrons, absorbers damp the reaction and fertile isotopes breed new fuel.",
    mechanism: "²³⁵U + n → fission + ≈2.4 n",
    metric: { v: "≈200 MeV", l: "Energy released per ²³⁵U fission (~2.5M× a C–H bond)" },
    roles: { U:"²³⁵U fissile fuel; ²³⁸U fertile blanket", Pu:"²³⁹Pu fissile, bred from ²³⁸U", Th:"²³²Th fertile fuel — breeds ²³³U", Pa:"Key intermediate in the thorium cycle", Np:"By-product; ²³⁷Np in research", H:"Deuterium moderator; fusion fuel", B:"Neutron-absorbing control rods", Li:"⁶Li breeds tritium for fusion" },
    examples: ["PWR / BWR fission power", "Thorium breeder concepts", "Boron-carbide control rods"],
  },
  "Rare-earth magnets": {
    icon: "atom", tag: "Magnetism",
    principle: "Unpaired 4f electrons give lanthanides large magnetic moments and strong anisotropy. Alloyed with iron-group metals they form the strongest permanent magnets known.",
    mechanism: "Nd₂Fe₁₄B  hard magnetic phase",
    metric: { v: "≈1.4 T", l: "Remanence of sintered Nd-Fe-B magnets" },
    roles: { Nd:"Nd₂Fe₁₄B — the strongest commercial magnet", Sm:"SmCo magnets for high-temperature stability", Fe:"Bulk magnetisation and high Curie point", Co:"Raises Curie temperature and coercivity", B:"Forms the hard Nd₂Fe₁₄B phase", Dy:"Boosts coercivity for hot motors", Pr:"Substitutes for neodymium in alloys" },
    examples: ["EV traction motors", "Wind-turbine generators", "Hard-drive actuators & speakers"],
  },
  "Pigments & colour": {
    icon: "eye", tag: "Coordination chemistry",
    principle: "Colour comes from electronic transitions — d–d splitting in transition metals, charge-transfer bands and band-gap absorption. Stable metal oxides make durable pigments.",
    mechanism: "d–d & charge-transfer absorption",
    metric: { v: "TiO₂", l: "Most-used white pigment — exceptional refractive index" },
    roles: { Ti:"TiO₂ — brilliant white opacifier", Cr:"Chrome greens/yellows; ruby red in corundum", Cd:"Cadmium yellow, orange and red", Co:"Cobalt blue (CoAl₂O₄)", Fe:"Ochres, siennas and Prussian blue", Pb:"Historic white and red lead (now restricted)", Cu:"Azurite and malachite blues and greens" },
    examples: ["Titanium-white paint & plastics", "Cobalt-blue glass & ceramics", "Iron-oxide earth pigments"],
  },
  "Catalysts": {
    icon: "spark", tag: "Reaction kinetics",
    principle: "Catalysts bind intermediates on partly-filled d-orbitals, lowering activation energy, then release the products unchanged. Platinum-group metals excel at this.",
    mechanism: "lowers Eₐ — regenerated each cycle",
    metric: { v: "3-way", l: "Pt-Pd-Rh converter scrubs CO, NOₓ and hydrocarbons" },
    roles: { Pt:"Hydrogenation; fuel-cell & converter catalyst", Pd:"Cross-coupling; converter reduction", Rh:"NOₓ reduction in catalytic converters", Ni:"Raney-nickel hydrogenation", V:"V₂O₅ in the sulfuric-acid contact process", Fe:"Haber–Bosch ammonia catalyst", Mo:"Hydrodesulfurisation of fuels", Mn:"Selective oxidation catalysis" },
    examples: ["Automotive catalytic converters", "Haber–Bosch ammonia", "Catalytic petroleum reforming"],
  },
  "Biological essentials": {
    icon: "flask", tag: "Biochemistry",
    principle: "Life is assembled mostly from light p-block elements — CHNOPS — with a small set of metal ions driving catalysis, signalling and transport.",
    mechanism: "CHNOPS  +  K⁺ Na⁺ Ca²⁺ …",
    metric: { v: "≈96%", l: "Of body mass that is oxygen, carbon, hydrogen and nitrogen" },
    roles: { C:"Backbone of every organic molecule", H:"Water, acids and hydrogen bonding", O:"Respiration and water", N:"Proteins and nucleic acids", Ca:"Bone, signalling and muscle contraction", P:"ATP, DNA and membranes", K:"Intracellular nerve impulses", S:"Disulfide bridges fix protein shape", Na:"Extracellular nerve impulses", Cl:"Electrolyte and stomach acid", Mg:"Enzyme cofactor and chlorophyll core", Fe:"Oxygen transport in haemoglobin", Zn:"Hundreds of enzymes and zinc-finger DNA", I:"Thyroid hormones T3/T4" },
    examples: ["Haemoglobin oxygen transport", "ATP energy currency", "Nerve action potentials"],
  },
  "Electronics & contacts": {
    icon: "grid", tag: "Electrical engineering",
    principle: "Interconnects demand the highest electrical conductivity with corrosion resistance. Coinage and refractory metals carry and switch signals reliably.",
    mechanism: "σ_Ag > σ_Cu > σ_Au",
    metric: { v: "6.3×10⁷ S/m", l: "Silver conductivity — the highest of any metal" },
    roles: { Cu:"Primary wiring and PCB traces", Au:"Corrosion-free contacts and bond wires", Ag:"Highest conductivity; contacts and paste", Si:"The chip substrate itself", Ta:"Compact, stable tantalum capacitors", In:"ITO transparent electrodes and solder", Ga:"High-speed and RF compound chips", W:"Via plugs and interconnect barriers" },
    examples: ["Copper interconnect & wiring", "Gold-plated connectors", "Tantalum capacitors"],
  },
  "Construction": {
    icon: "grid", tag: "Civil materials",
    principle: "Infrastructure relies on abundant, cheap, strong materials — iron for steel, calcium-silicate chemistry for cement, and aluminosilicates for glass.",
    mechanism: "CaCO₃ →(heat) CaO + CO₂",
    metric: { v: "≈4 Gt/yr", l: "Global cement output — ~8% of CO₂ emissions" },
    roles: { Fe:"Steel — the structural backbone", Ca:"Cement and lime (calcium silicates)", Si:"Silicates in cement, glass and sand", Al:"Lightweight frames, cladding and foil", C:"Carbon content sets steel hardness", O:"Bound in every oxide and silicate", Cu:"Plumbing, roofing and wiring" },
    examples: ["Reinforced-concrete structures", "Structural steel framing", "Float glass & aluminosilicates"],
  },
  "Optics & lasers": {
    icon: "spark", tag: "Photonics",
    principle: "Lasers need a medium with a metastable upper energy level so that a population inversion can build and release coherent light. Rare-earth ions and noble gases provide sharp, long-lived transitions at useful wavelengths.",
    mechanism: "E = hν = hc/λ",
    metric: { v: "1064 nm", l: "Nd:YAG emission — the workhorse infrared laser line" },
    roles: { Nd:"Nd:YAG / Nd:glass — industrial & medical IR lasers", Er:"Erbium-doped fibre amplifiers carry the internet at 1550 nm", Cr:"Chromium ions make the original ruby laser (694 nm)", He:"He-Ne gas laser — the classic red 633 nm beam", Ne:"Neon supplies the lasing transition in He-Ne tubes", Ar:"Argon-ion lasers for bright blue-green light", Y:"YAG host crystal (Y₃Al₅O₁₂) for rare-earth ions", Yb:"Ytterbium fibre lasers — high-efficiency cutting", Ti:"Ti:sapphire — tunable ultrafast femtosecond pulses" },
    examples: ["Fibre-optic communication amplifiers", "Industrial cutting & welding lasers", "Ti:sapphire ultrafast science"],
  },
  "Superconductors": {
    icon: "trend", tag: "Quantum materials",
    principle: "Below a critical temperature, electrons pair into Cooper pairs that flow without resistance. Conventional superconductors are described by BCS theory; cuprate ceramics reach far higher temperatures through copper-oxide planes.",
    mechanism: "2Δ ≈ 3.5 k_B T_c",
    metric: { v: "92 K", l: "YBa₂Cu₃O₇ critical temperature — above liquid-nitrogen's 77 K" },
    roles: { Nb:"Nb-Ti & Nb₃Sn wire for MRI and accelerator magnets", Pb:"A classic elemental BCS superconductor (T_c 7.2 K)", Hg:"Where superconductivity was first discovered (1911)", Y:"Yttrium in the YBCO high-temperature cuprate", Ba:"Barium in the YBCO lattice", Cu:"Copper-oxide planes carry the supercurrent", La:"Lanthanum in the first cuprate superconductor (1986)", Ti:"Nb-Ti — the most-used practical superconducting wire", Sn:"Nb₃Sn — high-field magnet conductor" },
    examples: ["MRI scanner magnets", "Maglev & particle accelerators", "Lossless power transmission research"],
  },
  "Environmental & remediation": {
    icon: "eye", tag: "Green chemistry",
    principle: "Heavy metals are toxic because they bind sulfur in enzymes and accumulate in tissue. Remediation uses chemistry to immobilise, extract or transform pollutants back into harmless forms.",
    mechanism: "M²⁺ + 2e⁻ → M (recovery)",
    metric: { v: "10 µg/L", l: "WHO arsenic-in-drinking-water limit — a remediation benchmark" },
    roles: { Pb:"Legacy pollutant from paint, petrol and pipes", Hg:"Bioaccumulates as methylmercury in fish", Cd:"Toxic metal from mining and old batteries", As:"Groundwater contaminant affecting millions", Cr:"Cr(VI) is carcinogenic; reduced to safer Cr(III)", Fe:"Zero-valent iron strips contaminants from water", Mn:"Filters that oxidise and trap dissolved metals", Al:"Coagulant that clarifies drinking water", S:"Sulfide precipitation locks up heavy metals" },
    examples: ["Arsenic & lead water treatment", "Zero-valent-iron groundwater barriers", "Phytoremediation of contaminated soil"],
  },
  "Jewellery & precious metals": {
    icon: "star", tag: "Noble metals",
    principle: "The noble metals resist oxidation because their filled d-bands and high electronegativity make electron loss unfavourable. That corrosion resistance, plus rarity and lustre, makes them enduring stores of value.",
    mechanism: "high E° ⟹ resists oxidation",
    metric: { v: "24 carat", l: "Pure gold — chemically inert and never tarnishes" },
    roles: { Au:"Gold — inert, malleable, the benchmark of value", Ag:"Silver — brilliant white lustre; tarnishes slightly", Pt:"Platinum — dense, durable, hypoallergenic settings", Pd:"Palladium — light white-gold alloys & catalysis", Rh:"Rhodium plating gives white gold its bright finish", Ir:"Iridium — extreme hardness and corrosion resistance", Ru:"Ruthenium hardens platinum & palladium alloys", Os:"Osmium — densest element; hard alloy tips" },
    examples: ["Gold & platinum fine jewellery", "Rhodium-plated white gold", "Investment bullion & coinage"],
  },
};

function ApplicationsView({ onPickEl }) {
  const apps = window.CHEM_DATA.APPLICATIONS;
  const domains = Object.keys(apps);
  const [active, setActive] = React.useState(() => {
    const wanted = window.__pilURLState && window.__pilURLState.appDomain;
    return wanted && apps[wanted] ? wanted : domains[0];
  });
  const deep = DOMAIN_DEEP[active] || {};
  const syms = apps[active] || [];
  const totalEls = React.useMemo(() => new Set(Object.values(apps).flat()).size, []);
  const heroSym = syms[0];
  const heroEl = heroSym && window.CHEM.bySymbol[heroSym];

  return (
    <div className="apps2">
      <aside className="apps2-rail">
        <div className="a2-rail-head">
          <span className="hs-k">APPLIED CHEMISTRY</span>
          <h2>Where the elements matter</h2>
          <p>Every industry rests on a few elements chosen for their electronic structure. Each domain below opens its governing science.</p>
          <div className="a2-rail-stats">
            <div><b>{domains.length}</b><span>Domains</span></div>
            <div><b>{totalEls}</b><span>Key elements</span></div>
            <div><b>118</b><span>Surveyed</span></div>
          </div>
        </div>
        <div className="a2-domains">
          {domains.map((d, i) => {
            const dd = DOMAIN_DEEP[d] || {};
            const els = apps[d];
            return (
              <button key={d} className={"a2-domain" + (d === active ? " on" : "")} onClick={() => setActive(d)}>
                <span className="a2d-idx">{String(i + 1).padStart(2, "0")}</span>
                <span className="a2d-body">
                  <span className="a2d-name">{d}</span>
                  <span className="a2d-tag">{dd.tag} · {els.length} elements</span>
                </span>
                <span className="a2d-swatch">
                  {els.slice(0, 5).map(s => { const e = window.CHEM.bySymbol[s]; return e ? <i key={s} style={{ background: Util.catColor(e.category) }} /> : null; })}
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      <div className="apps2-detail" key={active}>
        <header className="a2-hero">
          <div className="a2-hero-top">
            <span className="a2-hero-ico"><Icon name={deep.icon || "apps"} size={20} /></span>
            <div>
              <span className="a2-eyebrow">{deep.tag}</span>
              <h3>{active}</h3>
            </div>
          </div>
          <p className="a2-principle">{deep.principle}</p>
        </header>

        <div className="a2-science">
          <div className="a2-mech">
            <span className="a2-lbl">Governing relation</span>
            <Formula block>{deep.mechanism}</Formula>
          </div>
          {deep.metric && (
            <div className="a2-metric">
              <span className="a2-lbl">Headline figure</span>
              <b>{deep.metric.v}</b>
              <span className="a2-metric-cap">{deep.metric.l}</span>
            </div>
          )}
        </div>

        <div className="a2-sect-h"><Icon name="atom" size={13} /><span>Key elements & their role</span><span className="a2-line" /></div>
        <div className="a2-roles">
          {syms.map(s => {
            const e = window.CHEM.bySymbol[s];
            if (!e) return null;
            const c = Util.catColor(e.category);
            return (
              <button key={s} className="a2-role" style={{ "--el-c": c }} onClick={() => onPickEl(s)}>
                <span className="a2r-badge"><span className="a2r-sym">{s}</span><span className="a2r-num">{e.atomicNumber}</span></span>
                <span className="a2r-text">
                  <b>{e.name}</b>
                  <span>{(deep.roles && deep.roles[s]) || Util.catLabel(e.category)}</span>
                </span>
                <Icon name="chevron" size={13} style={{ color: "var(--text-faint)", flex: "0 0 auto" }} />
              </button>
            );
          })}
        </div>

        {deep.examples && (
          <>
            <div className="a2-sect-h"><Icon name="apps" size={13} /><span>In practice</span><span className="a2-line" /></div>
            <div className="a2-examples">
              {deep.examples.map((x, i) => <span key={i} className="a2-ex"><span className="a2-ex-dot" />{x}</span>)}
            </div>
          </>
        )}

        {heroEl && (
          <div className="a2-foot">
            <span className="a2-foot-k">Anchor element</span>
            <span className="a2-foot-el" onClick={() => onPickEl(heroSym)} style={{ "--el-c": Util.catColor(heroEl.category) }}>
              <b>{heroSym}</b> {heroEl.name} — open full scientific profile <Icon name="chevron" size={12} />
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

Object.assign(window, { AtomViewer, OrbitalView, MoleculeSVG, CompoundExplorer, ApplicationsView });
