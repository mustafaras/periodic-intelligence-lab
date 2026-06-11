/* =====================================================================
   comp_extra_views.jsx — two new flagship views
   • ReactionPredictor — pick 2 elements → predicted bond + product
   • TimelineView      — animated horizontal history of discovery
   ===================================================================== */

/* ---------------- chemistry helpers ---------------- */
const RXN_METALS = ["alkali", "alkaline", "transition", "post-transition", "lanthanide", "actinide"];
function rxnIsMetal(e) { return RXN_METALS.includes(e.category); }
function rxnGcd(a, b) { return b ? rxnGcd(b, a % b) : a; }
function rxnSub(n) { return n > 1 ? String(n).replace(/\d/g, d => "₀₁₂₃₄₅₆₇₈₉"[+d]) : ""; }

/* ---- B9 · equation balancing for binary combination reactions ---- */
function rxnSubToNum(s) { return String(s).replace(/[₀-₉]/g, d => "₀₁₂₃₄₅₆₇₈₉".indexOf(d)); }
function parseFormulaCounts(f) {
  const ascii = rxnSubToNum(f), counts = {}; let m;
  const re = /([A-Z][a-z]?)(\d*)/g;
  while ((m = re.exec(ascii))) { if (!m[1]) continue; counts[m[1]] = (counts[m[1]] || 0) + (m[2] ? parseInt(m[2], 10) : 1); }
  return counts;
}
function formulaToHTML(f) { return rxnSubToNum(f).replace(/(\d+)/g, "<sub>$1</sub>"); }
const RXN_DIATOMIC = ["H", "N", "O", "F", "Cl", "Br", "I"];
// Balance  α·A(pₐ) + β·B(p_b) → γ·AₓBᵧ  for a clean binary product.
function rxnBalance(a, b, formula) {
  const counts = parseFormulaCounts(formula);
  if (Object.keys(counts).length !== 2) return null;
  const x = counts[a.symbol], y = counts[b.symbol];
  if (!x || !y) return null;
  const pA = RXN_DIATOMIC.includes(a.symbol) ? 2 : 1, pB = RXN_DIATOMIC.includes(b.symbol) ? 2 : 1;
  let gamma = 1;
  while (((gamma * x) % pA !== 0 || (gamma * y) % pB !== 0) && gamma < 60) gamma++;
  let alpha = gamma * x / pA, beta = gamma * y / pB;
  const g = [alpha, beta, gamma].reduce((acc, n) => rxnGcd(acc, n)) || 1;
  return { alpha: alpha / g, beta: beta / g, gamma: gamma / g, pA, pB };
}
const RXN_SOLID_PROD = ["SiO₂", "P₂O₅"], RXN_LIQUID_PROD = ["H₂O", "CS₂", "CCl₄", "PCl₃"];
function buildEqHTML(a, b, formula, bal, ionic) {
  const stOf = el => ({ solid: "s", liquid: "l", gas: "g" }[el.phaseAtSTP] || "s");
  const stP = ionic ? "s" : RXN_SOLID_PROD.includes(formula) ? "s" : RXN_LIQUID_PROD.includes(formula) ? "l" : "g";
  const coef = n => n > 1 ? `<span class="coef">${n}</span>` : "";
  const sp = (sym, p) => p === 2 ? `${sym}<sub>2</sub>` : sym;
  const st = s => `<span class="state">(${s})</span>`;
  const A = `${coef(bal.alpha)}${sp(a.symbol, bal.pA)}${st(stOf(a))}`;
  const B = `${coef(bal.beta)}${sp(b.symbol, bal.pB)}${st(stOf(b))}`;
  const P = `${coef(bal.gamma)}${formulaToHTML(formula)}${st(stP)}`;
  return `${A}<span class="plus">+</span>${B}<span class="arrow">→</span>${P}`;
}
function rxnIonCharge(e) {
  const g = e.group;
  if (g === 1) return 1;
  if (g === 2) return 2;
  if (e.symbol === "Al" || e.symbol === "Ga" || e.symbol === "B" || g === 13) return 3;
  if (g === 17) return -1;
  if (g === 16) return -2;
  if (g === 15) return -3;
  if (e.category === "transition") return 2; // common default
  return null;
}
const RXN_COVALENT = {
  "H,O": ["H₂O", "Water"], "Cl,H": ["HCl", "Hydrogen chloride"], "H,N": ["NH₃", "Ammonia"],
  "C,O": ["CO₂", "Carbon dioxide"], "C,H": ["CH₄", "Methane"], "H,S": ["H₂S", "Hydrogen sulfide"],
  "F,H": ["HF", "Hydrogen fluoride"], "Br,H": ["HBr", "Hydrogen bromide"], "H,I": ["HI", "Hydrogen iodide"],
  "N,O": ["NO₂", "Nitrogen dioxide"], "O,S": ["SO₂", "Sulfur dioxide"], "O,Si": ["SiO₂", "Silicon dioxide"],
  "H,P": ["PH₃", "Phosphine"], "C,S": ["CS₂", "Carbon disulfide"], "Cl,P": ["PCl₃", "Phosphorus trichloride"],
  "C,Cl": ["CCl₄", "Carbon tetrachloride"], "F,S": ["SF₆", "Sulfur hexafluoride"], "F,N": ["NF₃", "Nitrogen trifluoride"],
  "B,F": ["BF₃", "Boron trifluoride"], "O,P": ["P₂O₅", "Phosphorus pentoxide"],
};
function rxnPredict(a, b) {
  if (!a || !b) return null;
  const dchi = (a.electronegativity != null && b.electronegativity != null)
    ? Math.abs(a.electronegativity - b.electronegativity) : null;
  const ionicPct = dchi != null ? Math.round(100 * (1 - Math.exp(-0.25 * dchi * dchi))) : null;

  if (a.atomicNumber === b.atomicNumber) {
    const dia = ["H", "N", "O", "F", "Cl", "Br", "I"].includes(a.symbol);
    return {
      bondType: "Nonpolar covalent", dchi: 0, ionicPct: 0,
      formula: dia ? a.symbol + "₂" : a.symbol,
      name: dia ? a.name + " — diatomic molecule" : a.name + " — single element",
      verdict: dia
        ? `${a.name} naturally pairs as a diatomic molecule. Two identical atoms share electrons equally, so the bond is perfectly nonpolar.`
        : `Two atoms of the same element form a pure substance, not a compound — identical electronegativity means any bond is nonpolar.`,
    };
  }
  const noble = a.category === "noble" || b.category === "noble";
  if (noble) return {
    bondType: "Inert", dchi, ionicPct, formula: "—", name: "No common compound",
    verdict: `A noble gas has a complete valence shell, so it is essentially unreactive and does not form compounds under ordinary conditions.`,
  };
  const am = rxnIsMetal(a), bm = rxnIsMetal(b);
  if (am && bm) return {
    bondType: "Metallic alloy", dchi, ionicPct, formula: `${a.symbol}·${b.symbol}`, name: "Alloy — solid solution",
    verdict: `Two metals don't form a molecular compound — they blend into an alloy, sharing a delocalised "sea" of electrons rather than transferring or pairing them.`,
  };
  if (am !== bm) {
    const metal = am ? a : b, non = am ? b : a;
    const qc = rxnIonCharge(metal), qa = rxnIonCharge(non);
    let formula = `${metal.symbol}/${non.symbol}`;
    if (qc != null && qa != null) {
      let nc = Math.abs(qa), na = qc; const g = rxnGcd(nc, na) || 1; nc /= g; na /= g;
      formula = `${metal.symbol}${rxnSub(nc)}${non.symbol}${rxnSub(na)}`;
    }
    const eqI = formula.indexOf("/") === -1 ? rxnBalance(metal, non, formula) : null;
    return {
      bondType: (dchi != null && dchi < 1.7) ? "Polar / ionic" : "Ionic", dchi, ionicPct, formula,
      name: `${metal.name} ${non.name.toLowerCase()} — ionic salt`,
      rxnType: "Combination · redox (ionic salt)",
      eqHTML: eqI ? buildEqHTML(metal, non, formula, eqI, true) : null,
      verdict: `${metal.name} (a metal) donates valence electrons to ${non.name}; the resulting cations and anions lock into a crystal lattice held by electrostatic attraction. With Δχ = ${dchi != null ? dchi.toFixed(2) : "—"}, the bond is about ${ionicPct != null ? ionicPct + "% ionic" : "strongly ionic"}.`,
    };
  }
  const key = [a.symbol, b.symbol].sort().join(",");
  const cov = RXN_COVALENT[key];
  const cls = dchi == null ? "Covalent" : dchi < 0.5 ? "Nonpolar covalent" : "Polar covalent";
  const covFormula = cov ? cov[0] : null;
  const eqC = covFormula ? rxnBalance(a, b, covFormula) : null;
  return {
    bondType: cls, dchi, ionicPct,
    formula: cov ? cov[0] : `${a.symbol}–${b.symbol}`,
    name: cov ? cov[1] : "Covalent compound",
    rxnType: "Combination · synthesis (covalent)",
    eqHTML: eqC ? buildEqHTML(a, b, covFormula, eqC, false) : null,
    verdict: `${a.name} and ${b.name} are both non-metals, so they share electron pairs. ${dchi != null ? `Δχ = ${dchi.toFixed(2)} makes the bond ${cls.toLowerCase()} (~${ionicPct}% ionic character).` : ""} ${cov ? "" : "Several stoichiometries are possible depending on conditions."}`.trim(),
  };
}

/* ---------------- element picker modal ---------------- */
function RxnElementPicker({ onPick, onClose }) {
  const [q, setQ] = React.useState("");
  const els = window.CHEM.ELEMENTS;
  const filtered = q
    ? els.filter(e => e.name.toLowerCase().includes(q.toLowerCase()) || e.symbol.toLowerCase() === q.toLowerCase() || String(e.atomicNumber) === q)
    : els;
  const ref = React.useRef(null);
  React.useEffect(() => { ref.current && ref.current.focus(); }, []);
  return (
    <div className="rxn-picker" onClick={onClose}>
      <div className="search-modal" onClick={e => e.stopPropagation()} style={{ width: "min(720px,94vw)" }}>
        <div className="search-input-row">
          <Icon name="search" size={20} style={{ color: "var(--accent)" }} />
          <input ref={ref} value={q} onChange={e => setQ(e.target.value)} placeholder="Pick an element — name, symbol or number…" />
          <span className="kbd">ESC</span>
        </div>
        <div style={{ maxHeight: "56vh", overflowY: "auto", padding: 12, display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(110px,1fr))", gap: 8 }}>
          {filtered.map(e => {
            const c = Util.catColor(e.category);
            return (
              <button key={e.atomicNumber} className="a2-role" style={{ "--el-c": c, padding: "8px 10px" }} onClick={() => onPick(e.atomicNumber)}>
                <span className="a2r-badge" style={{ flex: "0 0 34px", height: 34 }}><span className="a2r-sym" style={{ fontSize: 14 }}>{e.symbol}</span><span className="a2r-num">{e.atomicNumber}</span></span>
                <span className="a2r-text"><b style={{ fontSize: 11.5 }}>{e.name}</b></span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------------- reaction predictor view ---------------- */
function ReactionPredictor({ pair, setPair, onPickEl }) {
  const [picking, setPicking] = React.useState(null); // 0 | 1 | null
  const [result, setResult] = React.useState(null);
  const a = pair[0] != null ? window.CHEM.byNumber[pair[0]] : null;
  const b = pair[1] != null ? window.CHEM.byNumber[pair[1]] : null;

  React.useEffect(() => {
    if (a && b) setResult(rxnPredict(a, b));
  }, [pair[0], pair[1]]);

  const setSlot = (idx, z) => { const n = pair.slice(); n[idx] = z; setPair(n); setResult(null); };
  const go = () => setResult(rxnPredict(a, b));

  const Well = ({ idx, el }) => {
    const c = el ? Util.catColor(el.category) : "var(--border-2)";
    return (
      <div className={"rxn-well" + (el ? " filled" : "")} style={{ "--el-c": c }} onClick={() => setPicking(idx)}>
        {el ? (
          <>
            <span className="rxn-sym" style={{ "--el-c": c }}>{el.symbol}</span>
            <span className="rxn-elname">{el.name}</span>
            <span className="rxn-elmeta">Z{el.atomicNumber} · χ {el.electronegativity ?? "—"} · {Util.catLabel(el.category)}</span>
          </>
        ) : (
          <div className="rxn-well-empty"><b>Reactant {idx + 1}</b>Click to choose an element</div>
        )}
      </div>
    );
  };

  return (
    <div className="rxn">
      <div className="rxn-head">
        <span className="hs-k">PREDICTOR · ELECTRONEGATIVITY MODEL</span>
        <h2>Reaction &amp; bonding predictor</h2>
        <p>Pick any two elements. The model applies the electronegativity difference (Δχ) and metal/non-metal character to predict the bond type, the likely product, and its percent ionic character — the same rules you apply on paper, computed live.</p>
      </div>

      <div className="rxn-builder">
        <Well idx={0} el={a} />
        <span className="rxn-op">+</span>
        <Well idx={1} el={b} />
        <span className="rxn-op">→</span>
        <button className="rxn-go" disabled={!a || !b} onClick={go}>Predict</button>
      </div>

      {result && (
        <div className="rxn-result">
          {result.eqHTML && (
            <div className="rxn-balanced">
              <div className="rxn-eq" aria-label="Balanced chemical equation" dangerouslySetInnerHTML={{ __html: result.eqHTML }} />
              <span className="rxn-eq-tag">{result.rxnType}</span>
              <span className="rxn-eq-unbal">states approx. at STP</span>
            </div>
          )}
          <div className="rxn-product">
            <span className="rxn-formula" dangerouslySetInnerHTML={{ __html: result.formula }} />
            <span className="rxn-verdict"><b style={{ color: "var(--text)" }}>{result.name}.</b> {result.verdict}</span>
          </div>
          <div className="rxn-metrics">
            <div className="rxn-metric"><span>Bond type</span><b>{result.bondType}</b></div>
            <div className="rxn-metric"><span>Δ electronegativity</span><b>{result.dchi != null ? result.dchi.toFixed(2) : "—"}</b></div>
            <div className="rxn-metric"><span>Ionic character</span><b>{result.ionicPct != null ? result.ionicPct + "%" : "—"}</b></div>
            <div className="rxn-metric"><span>Reactants</span><b style={{ fontSize: 16 }}>{a.symbol} + {b.symbol}</b></div>
          </div>
          <div className="notice info" style={{ marginTop: 16 }}>
            <Icon name="spark" size={14} style={{ color: "var(--text-dim)" }} />
            <span>Educational model: real chemistry depends on conditions, oxidation states and kinetics. Predicted formulae show the most common product for teaching the periodic trends — open <b style={{ cursor: "pointer", color: "var(--accent)" }} onClick={() => onPickEl(a.symbol)}>{a.name}</b> or <b style={{ cursor: "pointer", color: "var(--accent)" }} onClick={() => onPickEl(b.symbol)}>{b.name}</b> for full profiles.</span>
          </div>
        </div>
      )}

      {!result && (a && b) && (
        <div className="notice info"><Icon name="trend" size={14} /><span>Press <b style={{ color: "var(--text)" }}>Predict</b> to compute the bond between {a.name} and {b.name}.</span></div>
      )}

      {window.ReactionCinema && <ReactionCinema />}

      {picking != null && <RxnElementPicker onClose={() => setPicking(null)} onPick={z => { setSlot(picking, z); setPicking(null); }} />}
    </div>
  );
}

/* ---------------- discovery timeline view ---------------- */
const TLV_ERAS = [
  { x: 0.0,  label: "Antiquity" },
  { x: 0.12, label: "Alchemy · 1600s" },
  { x: 0.28, label: "Chemical revolution · 1700s" },
  { x: 0.52, label: "Spectroscopy · 1800s" },
  { x: 0.76, label: "Nuclear age · 1900+" },
];
const TLV_TICKS = [1700, 1750, 1800, 1850, 1900, 1950, 2000];
function tlvFrac(year) {
  if (year == null) return null;
  if (year < 1600) return Math.max(0, ((year + 3000) / (1600 + 3000)) * 0.12);
  return 0.12 + Math.min(1, (year - 1600) / (2025 - 1600)) * 0.88;
}
function TimelineView({ onPickEl }) {
  const els = window.CHEM.ELEMENTS;
  const placed = React.useMemo(() => {
    const arr = els.map(e => ({ e, year: Util.discoveryYear(e.symbol) })).filter(o => o.year != null)
      .sort((a, b) => a.year - b.year);
    // simple lane packing to avoid horizontal overlap
    const laneLastX = [];
    const TRACK = 1600, MIN_GAP = 30;
    return arr.map(o => {
      const x = tlvFrac(o.year) * TRACK;
      let lane = 0;
      while (laneLastX[lane] != null && x - laneLastX[lane] < MIN_GAP) lane++;
      laneLastX[lane] = x;
      return { ...o, x, lane };
    });
  }, []);
  const maxLane = placed.reduce((m, p) => Math.max(m, p.lane), 0);

  const [yearCut, setYearCut] = React.useState(2025);
  const [playing, setPlaying] = React.useState(false);
  React.useEffect(() => {
    if (!playing) return;
    let raf, start = null, from = -3000, to = 2025, dur = 9000;
    const step = t => {
      if (start == null) start = t;
      const k = Math.min(1, (t - start) / dur);
      setYearCut(Math.round(from + (to - from) * k));
      if (k < 1) raf = requestAnimationFrame(step); else setPlaying(false);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
  const play = () => { setYearCut(-3000); setPlaying(true); };

  return (
    <div className="timeline-view">
      <div className="tlv-head">
        <div>
          <h2>The discovery of the elements</h2>
          <p>Every element plotted by the year it was first isolated or identified — from antiquity to the synthetic age. {playing ? `Revealing up to ${yearCut < 0 ? -yearCut + " BCE" : yearCut}…` : "Press play to watch matter being mapped across history."}</p>
        </div>
        <button className="tlv-play" onClick={play}><Icon name={playing ? "spark" : "route"} size={15} />{playing ? "Playing…" : "Play history"}</button>
      </div>
      <div className="tlv-stage">
        <div className="tlv-track" style={{ minWidth: 1660 }}>
          {TLV_ERAS.map((era, i) => (
            <div key={i} className="tlv-era" style={{ left: era.x * 1600 + "px" }}><span>{era.label}</span></div>
          ))}
          <div className="tlv-axis" />
          {TLV_TICKS.map(y => (
            <div key={y} className="tlv-tick" style={{ left: tlvFrac(y) * 1600 + "px" }}>{y}</div>
          ))}
          {placed.map(({ e, x, lane, year }) => {
            const c = Util.catColor(e.category);
            const hidden = year > yearCut;
            const top = 24 + lane * 34;
            return (
              <div key={e.atomicNumber} className={"tlv-el" + (hidden ? " hidden-future" : "")}
                   style={{ left: x + "px", top: top + "px", background: hexA(c, 0.2), border: `1px solid ${hexA(c, 0.6)}` }}
                   title={`${e.name} · ${year < 0 ? -year + " BCE" : year}`}
                   onClick={() => onPickEl(e.symbol)}>
                <b>{e.symbol}</b><i>{e.atomicNumber}</i>
              </div>
            );
          })}
          <div style={{ height: (24 + (maxLane + 1) * 34 + 60) + "px" }} />
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { ReactionPredictor, TimelineView, rxnPredict });
