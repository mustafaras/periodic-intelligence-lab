/* =====================================================================
   comp_quantum.jsx — Wave 3 · quantum depth
   • RadialWavefunction — true hydrogen-like R_nl(r) and radial
     distribution P(r)=r²R² with node markers (Slater Z_eff scaled).
   • EnergyLevels — interactive Bohr/Grotrian energy ladder; pick a
     series (Lyman/Balmer/Paschen) and click a level to draw the
     transition, compute λ and render the emitted colour.
   • SeriesSpectrum — computed hydrogen series overlaid on a spectrum.
   • QuantumTab — the element "Quantum" detail tab tying them together.
   Constants: CODATA 2018.
   ===================================================================== */

const QPHYS = { a0: 52.917721, Ry: 13.605693, Rinf: 1.0973731568e7, c: 2.99792458e8, h: 4.135667696e-15 };
const Q_SUB_L = { s: 0, p: 1, d: 2, f: 3 };

/* associated Laguerre L_p^α(x) — stable recurrence */
function qLaguerre(p, alpha, x) {
  if (p <= 0) return 1;
  let l0 = 1, l1 = 1 + alpha - x;
  for (let k = 2; k <= p; k++) { const lk = ((2 * (k - 1) + 1 + alpha - x) * l1 - ((k - 1) + alpha) * l0) / k; l0 = l1; l1 = lk; }
  return l1;
}
/* signed radial wavefunction in units where r is measured in a0, scaled by Zeff */
function qRadial(n, l, r, Zeff) {
  const rho = 2 * Zeff * r / n;
  return Math.pow(rho, l) * Math.exp(-rho / 2) * qLaguerre(n - l - 1, 2 * l + 1, rho);
}

/* ---- generic SVG line path from sampled points ---- */
function linePath(pts) {
  return pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
}

/* ===================================================================
   RadialWavefunction — R_nl(r) + radial distribution function
   =================================================================== */
function RadialWavefunction({ el }) {
  const occ = el.orbitals;
  const [idx, setIdx] = React.useState(occ.length - 1);
  const cur = occ[Math.min(idx, occ.length - 1)];
  const n = parseInt(cur.orb[0], 10), sub = cur.orb[1], l = Q_SUB_L[sub];
  const Zeff = React.useMemo(() => slaterZeff(el.orbitals, el.atomicNumber, cur).zeff, [el.atomicNumber, idx]);

  const W = 560, H = 260, padL = 46, padR = 16, padT = 16, padB = 34;
  const plotW = W - padL - padR, plotH = H - padT - padB;

  const data = React.useMemo(() => {
    const rMaxA0 = (n * n / Zeff) * 3.2 + 4;          // a0 units
    const N = 420, R = [], P = [];
    let maxR = 0, maxP = 0;
    for (let i = 0; i <= N; i++) {
      const r = (i / N) * rMaxA0;
      const Rv = qRadial(n, l, r, Zeff);
      const Pv = r * r * Rv * Rv;
      R.push([r, Rv]); P.push([r, Pv]);
      if (Math.abs(Rv) > maxR) maxR = Math.abs(Rv);
      if (Pv > maxP) maxP = Pv;
    }
    // radial nodes (sign changes of R, ignoring r≈0)
    const nodes = [];
    for (let i = 2; i < R.length; i++) {
      if (R[i - 1][1] === 0) continue;
      if (R[i][1] * R[i - 1][1] < 0) {
        const r0 = R[i - 1][0], r1 = R[i][0], v0 = R[i - 1][1], v1 = R[i][1];
        nodes.push(r0 + (r1 - r0) * (-v0 / (v1 - v0)));
      }
    }
    // expectation-ish peak of P (most probable radius)
    let peakR = 0, peakV = 0;
    P.forEach(([r, v]) => { if (v > peakV) { peakV = v; peakR = r; } });
    return { R, P, maxR, maxP, rMaxA0, nodes, peakR };
  }, [n, l, Zeff]);

  const rToPm = r => r * QPHYS.a0;
  const xMap = r => padL + (r / data.rMaxA0) * plotW;
  const yR = v => padT + plotH / 2 - (v / (data.maxR || 1)) * (plotH / 2 - 6);
  const yP = v => padT + plotH - (v / (data.maxP || 1)) * (plotH - 8);

  const rTicks = [];
  const tickStep = niceStep(data.rMaxA0 * QPHYS.a0, 5);
  for (let pm = 0; pm <= data.rMaxA0 * QPHYS.a0; pm += tickStep) rTicks.push(pm);

  return (
    <div className="q-radial">
      <div className="q-orbpick">
        {occ.map((o, i) => (
          <button key={i} className={"o3-chip" + (i === idx ? " on" : "")} onClick={() => setIdx(i)}>{o.orb}<sup>{o.e}</sup></button>
        ))}
      </div>
      <div className="q-chart-wrap">
        <svg viewBox={`0 0 ${W} ${H}`} className="q-svg" preserveAspectRatio="xMidYMid meet">
          {/* zero axis for R */}
          <line x1={padL} y1={yR(0)} x2={W - padR} y2={yR(0)} stroke="rgba(120,160,220,0.22)" strokeDasharray="3 4" />
          {/* baseline for P */}
          <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="rgba(120,160,220,0.3)" />
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="rgba(120,160,220,0.3)" />
          {/* r ticks */}
          {rTicks.map((pm, i) => {
            const x = xMap(pm / QPHYS.a0);
            return <g key={i}><line x1={x} y1={padT + plotH} x2={x} y2={padT + plotH + 4} stroke="rgba(120,160,220,0.35)" />
              <text x={x} y={padT + plotH + 16} textAnchor="middle" className="q-tick">{Math.round(pm)}</text></g>;
          })}
          <text x={padL + plotW / 2} y={H - 4} textAnchor="middle" className="q-axis-label">radius r (pm)</text>
          {/* radial distribution fill */}
          <path d={linePath(data.P.map(([r, v]) => [xMap(r), yP(v)])) + ` L ${xMap(data.rMaxA0)} ${padT + plotH} L ${padL} ${padT + plotH} Z`}
                fill="rgba(70,212,224,0.14)" stroke="none" />
          <path d={linePath(data.P.map(([r, v]) => [xMap(r), yP(v)]))} fill="none" stroke="#46d4e0" strokeWidth="2" />
          {/* R(r) curve */}
          <path d={linePath(data.R.map(([r, v]) => [xMap(r), yR(v)]))} fill="none" stroke="#54aeff" strokeWidth="2" />
          {/* node markers */}
          {data.nodes.map((r, i) => (
            <g key={i}>
              <line x1={xMap(r)} y1={padT} x2={xMap(r)} y2={padT + plotH} stroke="rgba(255,123,114,0.4)" strokeDasharray="2 3" />
              <circle cx={xMap(r)} cy={yR(0)} r="3.2" fill="#ff7b72" />
            </g>
          ))}
          {/* most-probable radius marker */}
          <line x1={xMap(data.peakR)} y1={yP(data.maxP)} x2={xMap(data.peakR)} y2={padT + plotH} stroke="rgba(255,224,102,0.6)" strokeWidth="1.4" />
        </svg>
      </div>
      <div className="q-legend">
        <span><i className="ql-dot" style={{ background: "#54aeff" }} />R(r) — wavefunction</span>
        <span><i className="ql-dot" style={{ background: "#46d4e0" }} />r²R² — radial probability</span>
        <span><i className="ql-dot" style={{ background: "#ff7b72" }} />radial node</span>
        <span><i className="ql-dot" style={{ background: "#ffe066" }} />most probable r</span>
      </div>
      <div className="q-stat-row">
        <div className="q-stat"><span>Orbital</span><b>{cur.orb}</b></div>
        <div className="q-stat"><span>Radial nodes (n−ℓ−1)</span><b>{n - l - 1}</b></div>
        <div className="q-stat"><span>Z<sub>eff</sub> (Slater)</span><b>{Zeff.toFixed(2)}</b></div>
        <div className="q-stat"><span>Most probable r</span><b>{Math.round(rToPm(data.peakR))} pm</b></div>
      </div>
      <div className="notice info"><Icon name="orbital" size={14} /><span>The wavefunction is hydrogen-like with a Slater effective charge for {el.symbol}'s {cur.orb} electrons. The probability curve r²R² crosses zero exactly <b>{n - l - 1}</b> time{n - l - 1 === 1 ? "" : "s"} — the radial nodes — and peaks at the most probable distance from the nucleus.</span></div>
    </div>
  );
}

/* ===================================================================
   EnergyLevels — interactive hydrogen-like energy ladder + transitions
   =================================================================== */
const SERIES = [
  { n1: 1, name: "Lyman", band: "ultraviolet", color: "#b197fc" },
  { n1: 2, name: "Balmer", band: "visible", color: "#54aeff" },
  { n1: 3, name: "Paschen", band: "infrared", color: "#ff7b72" },
  { n1: 4, name: "Brackett", band: "infrared", color: "#ffb454" },
];

function EnergyLevels({ defaultSeries = 2 }) {
  const NMAX = 7;
  const [n1, setN1] = React.useState(defaultSeries);
  const [n2, setN2] = React.useState(defaultSeries + 1);
  const W = 560, H = 360, padL = 70, padR = 150, padT = 18, padB = 20;
  const plotW = W - padL - padR, plotH = H - padT - padB;

  // E_n = -13.606 / n² (Z=1). Map energy → y; top (y=padT) is ionization limit (E=0).
  const E = n => -QPHYS.Ry / (n * n);
  const eMin = E(1); // most negative
  const yE = e => padT + (e / eMin) * plotH; // e/eMin in [0,1]; e=0→top, e=eMin→bottom

  const inv = QPHYS.Rinf * (1 / (n1 * n1) - 1 / (n2 * n2));
  const lambdaNm = inv > 0 ? (1 / inv) * 1e9 : null;
  const eV = lambdaNm ? (QPHYS.h * QPHYS.c) / (lambdaNm * 1e-9) : null;
  const visible = lambdaNm && lambdaNm >= 380 && lambdaNm <= 780;
  const color = visible ? window.CHEM_SPECTRA.wavelengthToRGB(lambdaNm) : "#7d8590";
  const ser = SERIES.find(s => s.n1 === n1);
  const band = lambdaNm ? (lambdaNm < 380 ? "UV" : lambdaNm > 780 ? "IR" : "visible") : "—";

  return (
    <div className="q-energy">
      <div className="q-series-pick">
        <span className="q-series-lab">Series (lands on n₁ =)</span>
        {SERIES.map(s => (
          <button key={s.n1} className={"o3-chip" + (n1 === s.n1 ? " on" : "")}
                  onClick={() => { setN1(s.n1); if (n2 <= s.n1) setN2(s.n1 + 1); }}>
            {s.name} · {s.n1}
          </button>
        ))}
      </div>
      <div className="q-energy-grid">
        <svg viewBox={`0 0 ${W} ${H}`} className="q-svg" preserveAspectRatio="xMidYMid meet">
          {/* ionization limit */}
          <line x1={padL} y1={padT} x2={W - padR} y2={padT} stroke="rgba(120,160,220,0.5)" strokeDasharray="4 4" />
          <text x={padL - 8} y={padT + 4} textAnchor="end" className="q-tick">0 eV</text>
          <text x={W - padR + 8} y={padT + 4} className="q-elab" fill="var(--text-faint)">ionization limit (n→∞)</text>
          {/* levels */}
          {Array.from({ length: NMAX }, (_, i) => i + 1).map(n => {
            const y = yE(E(n));
            const active = n === n1 || n === n2;
            return (
              <g key={n} style={{ cursor: n > n1 ? "pointer" : "default" }} onClick={() => { if (n > n1) setN2(n); }}>
                <line x1={padL} y1={y} x2={W - padR} y2={y} stroke={active ? (n === n1 ? ser.color : "#fff") : "rgba(120,160,220,0.28)"} strokeWidth={active ? 2 : 1.2} />
                <text x={padL - 8} y={y + 4} textAnchor="end" className="q-tick">{E(n).toFixed(2)}</text>
                <text x={W - padR + 8} y={y + 4} className="q-elab">n = {n}</text>
              </g>
            );
          })}
          {/* transition arrow n2 → n1 */}
          {(() => {
            const x = padL + plotW * 0.42;
            const y2 = yE(E(n2)), y1 = yE(E(n1));
            return (
              <g>
                <defs><marker id="qarrow" markerWidth="9" markerHeight="9" refX="5" refY="4.5" orient="auto"><path d="M1 1 L8 4.5 L1 8 Z" fill={color} /></marker></defs>
                <line x1={x} y1={y2} x2={x} y2={y1 - 6} stroke={color} strokeWidth="2.6" markerEnd="url(#qarrow)" />
                <circle cx={x} cy={y2} r="4" fill="#fff" />
              </g>
            );
          })()}
          {/* emitted photon swatch */}
          <g>
            <rect x={padL + plotW * 0.55} y={padT + plotH * 0.34} width="118" height="74" rx="10" fill="rgba(8,12,24,0.6)" stroke="rgba(120,160,220,0.25)" />
            <rect x={padL + plotW * 0.55 + 12} y={padT + plotH * 0.34 + 12} width="22" height="50" rx="5" fill={color} opacity={visible ? 1 : 0.4} />
            <text x={padL + plotW * 0.55 + 44} y={padT + plotH * 0.34 + 24} className="q-elab" fill="#fff" fontWeight="600">{lambdaNm ? Math.round(lambdaNm) + " nm" : "—"}</text>
            <text x={padL + plotW * 0.55 + 44} y={padT + plotH * 0.34 + 41} className="q-elab">{eV ? eV.toFixed(2) + " eV" : ""}</text>
            <text x={padL + plotW * 0.55 + 44} y={padT + plotH * 0.34 + 58} className="q-elab" fill="var(--text-faint)">{band}</text>
          </g>
        </svg>
      </div>
      <div className="q-trans-readout">
        <Formula><i>n</i>={n2} → <i>n</i>={n1} · {ser.name} series</Formula>
        <span className="q-trans-hint">Click any level above n₁ to change the upper state.</span>
      </div>
    </div>
  );
}

/* ===================================================================
   SeriesSpectrum — computed hydrogen series lines on a 380–780 strip
   =================================================================== */
function computeSeriesLines(n1, n2max) {
  const out = [];
  for (let n2 = n1 + 1; n2 <= n2max; n2++) {
    const inv = QPHYS.Rinf * (1 / (n1 * n1) - 1 / (n2 * n2));
    const nm = (1 / inv) * 1e9;
    out.push({ n2, nm });
  }
  return out;
}
function SeriesSpectrum() {
  const lo = 380, hi = 780;
  const balmer = computeSeriesLines(2, 8).filter(l => l.nm >= lo && l.nm <= hi);
  const pos = wl => ((wl - lo) / (hi - lo)) * 100;
  return (
    <div className="q-series-spec">
      <div className="spectrum-wrap">
        <div className="spectrum-strip" style={{ height: 70 }}>
          {balmer.map((l, i) => {
            const col = window.CHEM_SPECTRA.wavelengthToRGB(l.nm);
            return (
              <div key={i}>
                <div className="spec-line" style={{ left: pos(l.nm) + "%", background: col, width: "2.4px", boxShadow: `0 0 12px ${col}`, opacity: 1 }} />
                <div className="q-spec-lab" style={{ left: pos(l.nm) + "%" }}>H<sub>{["α", "β", "γ", "δ", "ε", "ζ"][i] || l.n2}</sub></div>
              </div>
            );
          })}
        </div>
        <div className="spectrum-scale"><span>380</span><span>500</span><span>620</span><span>740 nm</span></div>
      </div>
      <div className="q-series-list">
        {balmer.map((l, i) => (
          <div key={i} className="q-series-item">
            <span className="qsi-name">3→2 line H<sub>{["α", "β", "γ", "δ", "ε", "ζ"][i] || ""}</sub></span>
            <span className="qsi-tr">{l.n2}→2</span>
            <span className="qsi-nm" style={{ color: window.CHEM_SPECTRA.wavelengthToRGB(l.nm) }}>{l.nm.toFixed(1)} nm</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ===================================================================
   QuantumTab — assembled element detail tab
   =================================================================== */
function QuantumTab({ el }) {
  return (
    <>
      <Section title="Radial wavefunction · R(r) and r²R²">
        <RadialWavefunction el={el} />
      </Section>
      <Section title="Energy levels & transitions">
        <EnergyLevels defaultSeries={2} />
        <div className="notice info"><Icon name="spark" size={14} /><span>Energies follow the hydrogen-like ladder <i>E<sub>n</sub></i> = −13.606/<i>n</i>² eV. As <i>n</i> rises the levels crowd toward the ionization limit, so spectral lines in each series bunch toward a short-wavelength edge.</span></div>
      </Section>
      <Section title="Hydrogen Balmer series in the visible">
        <SeriesSpectrum />
        <div className="phys-cap">These are the visible (n→2) lines computed directly from the Rydberg formula — the classic red, cyan, blue and violet hydrogen lines an astronomer reads in a stellar spectrum.</div>
      </Section>
    </>
  );
}

Object.assign(window, { QuantumTab, RadialWavefunction, EnergyLevels, SeriesSpectrum, computeSeriesLines, qRadial });

/* small helper: a "nice" tick step for an axis up to max with ~target ticks */
function niceStep(max, target) {
  const raw = max / target;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / pow;
  const step = norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10;
  return step * pow;
}
