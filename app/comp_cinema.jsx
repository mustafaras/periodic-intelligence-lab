/* =====================================================================
   comp_cinema.jsx — Reaction Cinema (Faz Final · 03)
   Choreographed 2D reaction sequences: approach → transition state
   (auto slow-motion) → bond snap → products, with a live-synced
   energy profile, scrubber, speed control and persistent position.
   ===================================================================== */

/* ---------- atom palette + molecule templates ---------- */
const CIN_COL = {
  H: "#cfe0ff", O: "#ff6b6b", N: "#54aeff", C: "#9fb2cc", Na: "#e3b341",
  Cl: "#6be08a", Fe: "#ff9866", Ca: "#e8eef8", I: "#b197fc", S: "#ffd166", Mg: "#7ee0c0",
};
const cinCol = s => CIN_COL[s] || (window.CHEM.bySymbol[s] ? Util.catColor(window.CHEM.bySymbol[s].category) : "#9fb2cc");
const CIN_R = { H: 6.5, C: 9.5, N: 9.5, O: 9, Na: 11, Cl: 10, Fe: 10.5, Ca: 11.5, I: 11, S: 10 };
const cinR = s => CIN_R[s] || 10;

const CIN_MOLS = {
  H2: { atoms: [["H", -8, 0], ["H", 8, 0]], bonds: [[0, 1]] },
  O2: { atoms: [["O", -10, 0], ["O", 10, 0]], bonds: [[0, 1]] },
  N2: { atoms: [["N", -10, 0], ["N", 10, 0]], bonds: [[0, 1]] },
  Cl2: { atoms: [["Cl", -11, 0], ["Cl", 11, 0]], bonds: [[0, 1]] },
  I2: { atoms: [["I", -12, 0], ["I", 12, 0]], bonds: [[0, 1]] },
  H2O: { atoms: [["O", 0, -4], ["H", -12, 8], ["H", 12, 8]], bonds: [[0, 1], [0, 2]] },
  NaCl: { atoms: [["Na", -12, 0], ["Cl", 12, 0]], bonds: [[0, 1]] },
  CO2: { atoms: [["C", 0, 0], ["O", -21, 0], ["O", 21, 0]], bonds: [[0, 1], [0, 2]] },
  NH3: { atoms: [["N", 0, -5], ["H", -13, 8], ["H", 0, 12], ["H", 13, 8]], bonds: [[0, 1], [0, 2], [0, 3]] },
  CH4: { atoms: [["C", 0, 0], ["H", -13, -11], ["H", 13, -11], ["H", -13, 11], ["H", 13, 11]], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]] },
  Fe2O3: { atoms: [["Fe", -14, -5], ["Fe", 14, -5], ["O", 0, 6], ["O", -26, 7], ["O", 26, 7]], bonds: [[0, 2], [1, 2], [0, 3], [1, 4]] },
  CaCO3: { atoms: [["Ca", -26, 0], ["C", 6, 0], ["O", 24, -11], ["O", 24, 11], ["O", -6, -15]], bonds: [[1, 2], [1, 3], [1, 4]] },
  CaO: { atoms: [["Ca", -12, 0], ["O", 12, 0]], bonds: [[0, 1]] },
  NO: { atoms: [["N", -10, 0], ["O", 10, 0]], bonds: [[0, 1]] },
  HI: { atoms: [["H", -10, 0], ["I", 10, 0]], bonds: [[0, 1]] },
  Fe: { atoms: [["Fe", 0, 0]], bonds: [] },
  Na: { atoms: [["Na", 0, 0]], bonds: [] },
};

/* ---------- curated iconic reactions ---------- */
const CIN_REACTIONS = [
  { id: "h2o", eq: "2 H₂ + O₂ → 2 H₂O", name: "Hydrogen combustion", sub: "One spark, and two gases become water — rocket fuel chemistry.", dH: -572, ea: 0.78, left: [["H2", 2], ["O2", 1]], right: [["H2O", 2]] },
  { id: "nacl", eq: "2 Na + Cl₂ → 2 NaCl", name: "Sodium meets chlorine", sub: "A violent gift of one electron makes table salt.", dH: -822, ea: 0.22, transfer: ["Na", "Cl"], left: [["Na", 2], ["Cl2", 1]], right: [["NaCl", 2]] },
  { id: "haber", eq: "N₂ + 3 H₂ → 2 NH₃", name: "Haber–Bosch synthesis", sub: "Breaking N₂'s triple bond — the reaction that feeds half the world.", dH: -92, ea: 0.95, left: [["N2", 1], ["H2", 3]], right: [["NH3", 2]] },
  { id: "methane", eq: "CH₄ + 2 O₂ → CO₂ + 2 H₂O", name: "Methane combustion", sub: "The blue flame on your stove, frame by frame.", dH: -890, ea: 0.62, left: [["CH4", 1], ["O2", 2]], right: [["CO2", 1], ["H2O", 2]] },
  { id: "rust", eq: "4 Fe + 3 O₂ → 2 Fe₂O₃", name: "Rusting of iron", sub: "A fire slow enough to take years.", dH: -1648, ea: 0.5, left: [["Fe", 4], ["O2", 3]], right: [["Fe2O3", 2]] },
  { id: "no", eq: "N₂ + O₂ → 2 NO", name: "Nitric oxide in lightning", sub: "Endothermic — only a lightning bolt pays the energy bill.", dH: 180, ea: 0.88, left: [["N2", 1], ["O2", 1]], right: [["NO", 2]] },
  { id: "lime", eq: "CaCO₃ → CaO + CO₂", name: "Limestone decomposition", sub: "The kiln reaction behind cement — heat in, CO₂ out.", dH: 178, ea: 0.7, left: [["CaCO3", 1]], right: [["CaO", 1], ["CO2", 1]] },
  { id: "hi", eq: "H₂ + I₂ → 2 HI", name: "Hydrogen iodide", sub: "The textbook equilibrium, gently endothermic.", dH: 53, ea: 0.55, left: [["H2", 1], ["I2", 1]], right: [["HI", 2]] },
];

/* time→progress remap: slow motion through the transition state */
const CIN_SEGS = [
  [0.00, 0.34, 2.1],   // approach
  [0.34, 0.55, 3.0],   // transition state (slow-mo)
  [0.55, 0.62, 0.55],  // snap
  [0.62, 1.00, 2.6],   // products
];
const CIN_TOTAL = CIN_SEGS.reduce((s, x) => s + x[2], 0);
function cinP(timeSec) {
  let t = timeSec % CIN_TOTAL;
  for (const [p0, p1, d] of CIN_SEGS) {
    if (t <= d) return p0 + (p1 - p0) * (t / d);
    t -= d;
  }
  return 1;
}
function cinT(p) { // inverse: progress → seconds
  let acc = 0;
  for (const [p0, p1, d] of CIN_SEGS) {
    if (p <= p1) return acc + d * ((p - p0) / (p1 - p0));
    acc += d;
  }
  return CIN_TOTAL;
}
const cinEase = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);

/* ---------- drawing ---------- */
function drawMol(ctx, mol, x, y, opts) {
  const { alpha = 1, jit = 0, stretch = 1, glow = 0, t = 0 } = opts || {};
  if (alpha <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y);
  const pos = mol.atoms.map(([s, ax, ay], i) => {
    const jx = jit ? Math.sin(t * 43 + i * 2.7) * jit : 0;
    const jy = jit ? Math.cos(t * 39 + i * 1.9) * jit : 0;
    return [ax * stretch + jx, ay * stretch + jy];
  });
  ctx.strokeStyle = `rgba(190,210,240,${0.55 * alpha})`; ctx.lineWidth = 2;
  (mol.bonds || []).forEach(([a, b]) => {
    ctx.beginPath(); ctx.moveTo(pos[a][0], pos[a][1]); ctx.lineTo(pos[b][0], pos[b][1]); ctx.stroke();
  });
  mol.atoms.forEach(([s], i) => {
    const [px, py] = pos[i], r = cinR(s), c = cinCol(s);
    if (glow > 0) {
      ctx.globalAlpha = alpha * glow * 0.4;
      const g = ctx.createRadialGradient(px, py, 0, px, py, r * 2.6);
      g.addColorStop(0, c); g.addColorStop(1, "rgba(4,6,12,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(px, py, r * 2.6, 0, 6.29); ctx.fill();
      ctx.globalAlpha = alpha;
    }
    const grad = ctx.createRadialGradient(px - r * 0.3, py - r * 0.35, r * 0.2, px, py, r);
    grad.addColorStop(0, "#ffffff"); grad.addColorStop(0.25, c); grad.addColorStop(1, shade(c, 0.45));
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(px, py, r, 0, 6.29); ctx.fill();
    ctx.fillStyle = "rgba(8,12,20,0.85)";
    ctx.font = `600 ${Math.max(7, r * 0.95)}px 'Space Grotesk', sans-serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(s, px, py + 0.5);
  });
  ctx.restore();
}
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16 & 255) * k | 0, g = (n >> 8 & 255) * k | 0, b = (n & 255) * k | 0;
  return `rgb(${r},${g},${b})`;
}

/* expand [["H2",2]] → flat list of mol instances */
function cinGroups(side) {
  const out = [];
  side.forEach(([key, n]) => { for (let i = 0; i < n; i++) out.push(CIN_MOLS[key] || CIN_MOLS.H2); });
  return out;
}
function spread(n, H, cy) {
  if (n === 1) return [cy];
  const gap = Math.min(64, (H * 0.6) / (n - 1));
  return Array.from({ length: n }, (_, i) => cy + (i - (n - 1) / 2) * gap);
}

/* ---------- main component ---------- */
function ReactionCinema() {
  const saved = React.useMemo(() => {
    try { return JSON.parse(localStorage.getItem("pil_cinema_v1")) || {}; } catch (e) { return {}; }
  }, []);
  const [rid, setRid] = React.useState(saved.id && CIN_REACTIONS.some(r => r.id === saved.id) ? saved.id : "h2o");
  const [speed, setSpeed] = React.useState(saved.speed || 1);
  const [playing, setPlaying] = React.useState(true);
  const [pUi, setPUi] = React.useState(saved.p || 0);
  const timeRef = React.useRef(cinT(saved.p || 0));
  const canvasRef = React.useRef(null);
  const rxn = CIN_REACTIONS.find(r => r.id === rid) || CIN_REACTIONS[0];

  const persist = (p) => {
    try { localStorage.setItem("pil_cinema_v1", JSON.stringify({ id: rid, p, speed })); } catch (e) {}
  };

  React.useEffect(() => {
    const cv = canvasRef.current; if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = cv.clientWidth || 640, HT = 300, HE = 104, H = HT + HE;
    cv.width = W * dpr; cv.height = H * dpr;
    const ctx = cv.getContext("2d"); ctx.scale(dpr, dpr);
    const exo = rxn.dH < 0;
    const L = cinGroups(rxn.left), R = cinGroups(rxn.right);
    const cy = HT * 0.52;
    const yL = spread(L.length, HT, cy), yR = spread(R.length, HT, cy);
    const xStartL = W * 0.13, xCenter = W * 0.5, xEndR = W * 0.85;
    // energy curve lookup
    const ex0 = 46, ex1 = W - 20, ebase = HT + HE * 0.62;
    const eaH = 26 + rxn.ea * 38;
    const dhPix = Math.min(26, Math.abs(rxn.dH) / 36 + 8) * (exo ? 1 : -1);
    const curveY = (px) => {
      const u = (px - ex0) / (ex1 - ex0);
      if (u <= 0.5) { const k = cinEase(u / 0.5); return ebase - eaH * k; }
      const k = cinEase((u - 0.5) / 0.5); return (ebase - eaH) + (eaH + dhPix) * k;
    };
    let raf, last = performance.now(), frame = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const draw = (now) => {
      const dt = Math.min(0.06, (now - last) / 1000); last = now;
      if (playingRef.current && !reduce) timeRef.current += dt * speedRef.current;
      const p = cinP(timeRef.current);
      if ((frame++ & 7) === 0) setPUi(p);
      if ((frame & 63) === 0) persist(p);

      ctx.clearRect(0, 0, W, H);
      // stage bg + ambient tint after snap
      ctx.fillStyle = "#04060c"; ctx.fillRect(0, 0, W, HT);
      if (p > 0.55) {
        const k = Math.min(1, (p - 0.55) / 0.2) * (1 - cinEase((p - 0.62) / 0.38) * 0.7);
        ctx.fillStyle = exo ? `rgba(255,120,60,${0.10 * k})` : `rgba(60,120,255,${0.10 * k})`;
        ctx.fillRect(0, 0, W, HT);
      }
      // phase captions
      ctx.font = "10px 'IBM Plex Mono', monospace"; ctx.textAlign = "left"; ctx.textBaseline = "top";
      ctx.fillStyle = "rgba(125,133,144,0.9)";
      const phase = p < 0.34 ? "APPROACH" : p < 0.55 ? "TRANSITION STATE · slow motion" : p < 0.62 ? (exo ? "BONDS SNAP · energy released" : "BONDS SNAP · energy absorbed") : "PRODUCTS";
      ctx.fillText(phase, 14, 12);

      // --- reactants ---
      const ap = cinEase(p / 0.34);
      const tsJit = p >= 0.34 && p < 0.58 ? (2.2 + rxn.ea * 3.4) * Math.min(1, (p - 0.34) / 0.06) : 0;
      const stretch = p >= 0.34 && p < 0.58 ? 1 + 0.3 * cinEase((p - 0.34) / 0.21) : 1;
      const rAlpha = p < 0.55 ? 1 : Math.max(0, 1 - (p - 0.55) / 0.09);
      L.forEach((mol, i) => {
        const sx = xStartL + (i % 2) * 26, sy = yL[i];
        const txn = xCenter + ((i % 3) - 1) * 30, tyn = cy + ((i % 2) - 0.5) * 34;
        const x = sx + (txn - sx) * ap, y = sy + (tyn - sy) * ap;
        drawMol(ctx, mol, x, y, { alpha: rAlpha, jit: tsJit, stretch, t: timeRef.current, glow: tsJit ? 0.5 : 0 });
      });
      // electron transfer (ionic)
      if (rxn.transfer && p > 0.38 && p < 0.56) {
        const k = cinEase((p - 0.38) / 0.18);
        const x = xCenter - 30 + 60 * k, y = cy - 26 - Math.sin(k * Math.PI) * 16;
        ctx.fillStyle = "#9fd3ff";
        ctx.beginPath(); ctx.arc(x, y, 3, 0, 6.29); ctx.fill();
        ctx.font = "9px 'IBM Plex Mono', monospace"; ctx.fillStyle = "rgba(159,211,255,0.8)";
        ctx.fillText("e⁻", x + 6, y - 4);
      }
      // --- snap flash + shockwave ---
      if (p >= 0.55 && p < 0.75) {
        const k = (p - 0.55) / 0.2;
        if (k < 0.3) { ctx.fillStyle = `rgba(255,255,255,${0.75 * (1 - k / 0.3)})`; ctx.fillRect(0, 0, W, HT); }
        ctx.strokeStyle = exo ? `rgba(255,160,90,${0.8 * (1 - k)})` : `rgba(120,170,255,${0.8 * (1 - k)})`;
        ctx.lineWidth = 2.5 * (1 - k) + 0.5;
        ctx.beginPath(); ctx.arc(xCenter, cy, cinEase(k) * W * 0.4, 0, 6.29); ctx.stroke();
        // energy particles
        for (let i = 0; i < 12; i++) {
          const a = i * 0.524, d = cinEase(k) * (30 + (i % 4) * 26) * (exo ? 1 : -0.5);
          ctx.fillStyle = exo ? `rgba(255,200,120,${1 - k})` : `rgba(140,180,255,${1 - k})`;
          ctx.beginPath(); ctx.arc(xCenter + Math.cos(a) * Math.abs(d), cy + Math.sin(a) * Math.abs(d), 1.8, 0, 6.29); ctx.fill();
        }
      }
      // --- products ---
      if (p > 0.58) {
        const pp = cinEase((p - 0.58) / 0.42);
        R.forEach((mol, i) => {
          const tx = xEndR - (i % 2) * 40, ty = yR[i];
          const x = xCenter + (tx - xCenter) * pp, y = cy + (ty - cy) * pp;
          drawMol(ctx, mol, x, y, { alpha: Math.min(1, pp * 2.4), glow: Math.max(0, 0.8 - pp), t: timeRef.current });
        });
      }

      // ================= energy profile strip =================
      ctx.fillStyle = "#070b14"; ctx.fillRect(0, HT, W, HE);
      ctx.strokeStyle = "rgba(120,160,220,0.14)";
      ctx.beginPath(); ctx.moveTo(0, HT + 0.5); ctx.lineTo(W, HT + 0.5); ctx.stroke();
      // curve
      ctx.strokeStyle = "rgba(160,190,230,0.75)"; ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let px = ex0; px <= ex1; px += 3) { const y = curveY(px); px === ex0 ? ctx.moveTo(px, y) : ctx.lineTo(px, y); }
      ctx.stroke();
      // Ea marker
      const peakX = (ex0 + ex1) / 2;
      ctx.strokeStyle = "rgba(255,209,102,0.4)"; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(peakX, ebase); ctx.lineTo(peakX, ebase - eaH); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = "9.5px 'IBM Plex Mono', monospace"; ctx.fillStyle = "rgba(255,209,102,0.85)"; ctx.textAlign = "left";
      ctx.fillText("Eₐ", peakX + 5, ebase - eaH + 2);
      // ΔH label
      ctx.fillStyle = exo ? "rgba(255,140,90,0.9)" : "rgba(120,170,255,0.9)";
      ctx.textAlign = "right";
      ctx.fillText(`ΔH ${rxn.dH > 0 ? "+" : ""}${rxn.dH} kJ/mol`, W - 14, HT + 12);
      // synced dot
      const dotX = ex0 + (ex1 - ex0) * p, dotY = curveY(dotX);
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(dotX, dotY, 4, 0, 6.29); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.3)";
      ctx.beginPath(); ctx.arc(dotX, dotY, 7 + Math.sin(now * 0.006) * 1.5, 0, 6.29); ctx.stroke();
      ctx.fillStyle = "rgba(125,133,144,0.85)"; ctx.textAlign = "left";
      ctx.fillText("reaction coordinate →", ex0, HT + HE - 14);

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [rid]);

  // refs so the raf loop sees live values without restarting
  const playingRef = React.useRef(playing); playingRef.current = playing;
  const speedRef = React.useRef(speed); speedRef.current = speed;

  const seek = (p) => { timeRef.current = cinT(p); setPUi(p); persist(p); };
  const pick = (id) => { setRid(id); timeRef.current = 0; setPUi(0); setPlaying(true); };

  return (
    <div className="cinema">
      <div className="cin-head">
        <span className="hs-k">REACTION CINEMA</span>
        <h3>{rxn.name}</h3>
        <p className="cin-sub">{rxn.sub}</p>
        <div className="cin-eq">{rxn.eq}<span className={"cin-dh " + (rxn.dH < 0 ? "exo" : "endo")}>{rxn.dH < 0 ? "exothermic" : "endothermic"}</span></div>
      </div>
      <div className="cin-chips">
        {CIN_REACTIONS.map(r => (
          <button key={r.id} className={"cin-chip" + (r.id === rid ? " on" : "")} onClick={() => pick(r.id)}>{r.eq}</button>
        ))}
      </div>
      <canvas ref={canvasRef} className="cin-canvas" key={rid} />
      <div className="cin-controls">
        <button className="cin-btn" onClick={() => setPlaying(x => !x)} aria-label={playing ? "Pause" : "Play"}>{playing ? "❚❚" : "▶"}</button>
        <input type="range" className="sci cin-scrub" min="0" max="1000" value={Math.round(pUi * 1000)}
               onChange={e => { setPlaying(false); seek(+e.target.value / 1000); }} />
        <div className="cin-speeds">
          {[0.25, 0.5, 1, 2].map(s => (
            <button key={s} className={"cin-spd" + (speed === s ? " on" : "")} onClick={() => { setSpeed(s); persist(pUi); }}>{s}×</button>
          ))}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { ReactionCinema });
