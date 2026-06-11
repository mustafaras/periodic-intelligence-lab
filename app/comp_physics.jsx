/* =====================================================================
   comp_physics.jsx — quantitative layer
   • Slater's-rules effective nuclear charge
   • Live Bohr-model quantities (rₙ, Eₙ, vₙ) per shell
   • Rydberg / photon-energy calculator
   • References & data-provenance tab
   Physical constants: CODATA 2018.
   ===================================================================== */

/* ---- CODATA 2018 constants ---- */
const PHYS = {
  a0: 52.917721,       // Bohr radius, pm
  Ry: 13.605693,       // Rydberg energy, eV
  Rinf: 1.0973731568e7,// Rydberg constant, 1/m
  c: 2.99792458e8,     // speed of light, m/s
  h: 4.135667696e-15,  // Planck constant, eV·s
  alphaC: 2.18769126e6,// α·c = v in n=1, Z=1 (m/s)
};

/* ---- formula primitives (KaTeX-style without the dependency) ---- */
function Sub({ children }) { return <sub className="f-sub">{children}</sub>; }
function Sup({ children }) { return <sup className="f-sup">{children}</sup>; }
function Frac({ n, d }) {
  return <span className="f-frac"><span className="f-num">{n}</span><span className="f-den">{d}</span></span>;
}
function Formula({ children, block }) {
  return <span className={"formula" + (block ? " block" : "")}>{children}</span>;
}

/* ---- Slater's rules: effective nuclear charge for one orbital ---- */
function slaterGroups(orbitals) {
  const grp = {};
  orbitals.forEach(o => {
    const n = parseInt(o.orb[0], 10);
    const l = o.orb[1];
    const type = (l === "s" || l === "p") ? "sp" : l;
    const key = n + type;
    const rank = type === "sp" ? n : type === "d" ? n + 0.5 : n + 0.7;
    if (!grp[key]) grp[key] = { rank, n, type, e: 0, key };
    grp[key].e += o.e;
  });
  return grp;
}
function slaterZeff(orbitals, Z, target) {
  const grp = slaterGroups(orbitals);
  const tn = parseInt(target.orb[0], 10);
  const tl = target.orb[1];
  const ttype = (tl === "s" || tl === "p") ? "sp" : tl;
  const tkey = tn + ttype;
  if (!grp[tkey]) return { zeff: Z, S: 0 };
  const trank = grp[tkey].rank;
  let S = 0;
  Object.values(grp).forEach(g => {
    if (g.key === tkey) {
      const same = (tn === 1 && ttype === "sp") ? 0.30 : 0.35;
      S += Math.max(0, g.e - 1) * same;
    } else if (ttype === "sp") {
      if (g.n === tn - 1) S += g.e * 0.85;
      else if (g.n <= tn - 2) S += g.e * 1.0;
    } else {
      if (g.rank < trank) S += g.e * 1.0;
    }
  });
  return { zeff: Math.max(0.3, Z - S), S: Math.round(S * 100) / 100 };
}

/* per principal shell: representative (outermost) orbital + Bohr quantities */
function shellPhysics(el) {
  const Z = el.atomicNumber;
  const byN = {};
  el.orbitals.forEach(o => {
    const n = parseInt(o.orb[0], 10);
    (byN[n] = byN[n] || []).push(o);
  });
  return Object.keys(byN).map(Number).sort((a, b) => a - b).map(n => {
    const orbs = byN[n];
    const eCount = orbs.reduce((s, o) => s + o.e, 0);
    const rep = orbs[orbs.length - 1];
    const { zeff } = slaterZeff(el.orbitals, Z, rep);
    const r = (n * n / zeff) * PHYS.a0;          // pm
    const E = -PHYS.Ry * (zeff * zeff) / (n * n); // eV
    const v = PHYS.alphaC * zeff / n;             // m/s
    return { n, eCount, zeff, r, E, v };
  });
}

/* ===================================================================
   PhysicsTab — live quantitative model
   =================================================================== */
function PhysicsTab({ el }) {
  const Z = el.atomicNumber;
  const valence = el.orbitals[el.orbitals.length - 1];
  const { zeff, S } = slaterZeff(el.orbitals, Z, valence);
  const shells = React.useMemo(() => shellPhysics(el), [el.atomicNumber]);

  const fmt = (v, dp) => (v == null ? "—" : v.toLocaleString("en-US", { maximumFractionDigits: dp, minimumFractionDigits: 0 }));

  // Rydberg calculator state
  const [n1, setN1] = React.useState(2);
  const [n2, setN2] = React.useState(3);
  const useH = Z === 1;
  const Zeff2 = useH ? 1 : 1; // spectral lines: hydrogen-like baseline (Z=1) for visible series
  const inv = PHYS.Rinf * Zeff2 * Zeff2 * (1 / (n1 * n1) - 1 / (n2 * n2));
  const lambdaM = inv > 0 ? 1 / inv : Infinity;
  const lambdaNm = lambdaM === Infinity ? null : lambdaM * 1e9;
  const E_eV = lambdaNm ? (PHYS.h * PHYS.c) / lambdaM : null;
  const visible = lambdaNm && lambdaNm >= 380 && lambdaNm <= 780;
  const color = visible ? window.CHEM_SPECTRA.wavelengthToRGB(lambdaNm) : "#7d8590";
  const series = { 1: "Lyman (UV)", 2: "Balmer (visible)", 3: "Paschen (IR)", 4: "Brackett (IR)" }[n1] || "—";

  return (
    <>
      <Section title="Effective nuclear charge · Slater's rules">
        <div className="phys-hero">
          <div className="phys-bignum"><span className="pb-label">Z<sub>eff</sub> (valence)</span><b>{fmt(zeff, 2)}</b></div>
          <div className="phys-eq">
            <Formula><i>Z</i><Sub>eff</Sub> = <i>Z</i> − <i>S</i> = {Z} − {fmt(S, 2)} = <b>{fmt(zeff, 2)}</b></Formula>
            <div className="phys-cap">Screening constant <i>S</i> computed from Slater's rules over the {valence.orb} valence group. The {(Z - zeff > 0.01 ? fmt(((Z - zeff) / Z) * 100, 0) : 0)}% reduction from {Z} is the shielding by inner electrons.</div>
          </div>
        </div>
      </Section>

      <Section title="Bohr model · per shell">
        <div className="phys-eqrow">
          <Formula block><i>r</i><Sub>n</Sub> = <Frac n={<><i>n</i><Sup>2</Sup></>} d={<><i>Z</i><Sub>eff</Sub></>} /> <i>a</i><Sub>0</Sub></Formula>
          <Formula block><i>E</i><Sub>n</Sub> = −<Frac n={<><i>Z</i><Sub>eff</Sub><Sup>2</Sup></>} d={<><i>n</i><Sup>2</Sup></>} /> · 13.606 eV</Formula>
          <Formula block><i>v</i><Sub>n</Sub> = <Frac n={<><i>Z</i><Sub>eff</Sub></>} d={<><i>n</i></>} /> · α<i>c</i></Formula>
        </div>
        <div className="phys-table">
          <div className="pt-head"><span>n</span><span>e⁻</span><span>Z<sub>eff</sub></span><span>rₙ (pm)</span><span>Eₙ (eV)</span><span>vₙ (m/s)</span></div>
          {shells.map(s => (
            <div className="pt-row" key={s.n}>
              <span className="pt-n">{s.n}</span>
              <span>{s.eCount}</span>
              <span>{fmt(s.zeff, 2)}</span>
              <span>{fmt(s.r, 1)}</span>
              <span className="pt-neg">{fmt(s.E, 1)}</span>
              <span>{s.v.toExponential(2)}</span>
            </div>
          ))}
        </div>
        <div className="notice info"><Icon name="atom" size={14} /><span>The Bohr model is exact only for one-electron systems; here we apply it per shell with a Slater Z<sub>eff</sub> as a first-order approximation. Inner shells are tightly bound (large negative E) and fast; valence electrons are loosely held.</span></div>
      </Section>

      <Section title="Ionization estimate">
        <div className="stat-grid">
          <Stat k="Bohr estimate −E(valence)" u="eV" v={fmt(Math.abs(shells[shells.length - 1].E), 2)} />
          <Stat k="Measured 1st ionization" u="eV" v={el.ionizationEnergyKjMol != null ? fmt(el.ionizationEnergyKjMol / 96.485, 2) : null} />
        </div>
        <div className="phys-cap" style={{ marginTop: 8 }}>The Bohr binding energy of the valence electron is a rough proxy for the first ionization energy. Divergence reflects electron–electron correlation the single-particle model omits.</div>
      </Section>

      <Section title="Rydberg & photon calculator">
        <div className="ryd">
          <div className="ryd-controls">
            <label>n<sub>1</sub> (lower)
              <select value={n1} onChange={e => { const v = +e.target.value; setN1(v); if (n2 <= v) setN2(v + 1); }}>
                {[1, 2, 3, 4].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <span className="ryd-arrow">←</span>
            <label>n<sub>2</sub> (upper)
              <select value={n2} onChange={e => setN2(+e.target.value)}>
                {[2, 3, 4, 5, 6, 7].filter(n => n > n1).map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
          </div>
          <Formula block>
            <Frac n={1} d={<>λ</>} /> = <i>R</i><Sub>∞</Sub> <span className="f-paren">(</span><Frac n={1} d={<><i>n</i><Sub>1</Sub><Sup>2</Sup></>} /> − <Frac n={1} d={<><i>n</i><Sub>2</Sub><Sup>2</Sup></>} /><span className="f-paren">)</span>
          </Formula>
          <div className="ryd-out">
            <div className="ryd-res">
              <div><span>Wavelength λ</span><b>{lambdaNm ? fmt(lambdaNm, 1) + " nm" : "∞"}</b></div>
              <div><span>Photon energy</span><b>{E_eV ? fmt(E_eV, 3) + " eV" : "—"}</b></div>
              <div><span>Series</span><b>{series}</b></div>
            </div>
            <div className="ryd-swatch" style={{ background: color, boxShadow: visible ? `0 0 22px ${color}` : "none" }}>
              <span>{visible ? "visible" : (lambdaNm && lambdaNm < 380 ? "UV" : "IR")}</span>
            </div>
          </div>
          <div className="phys-cap"><i>E</i> = <i>hν</i> = <i>hc</i>/λ. Hydrogen-like baseline (Z=1); for the Balmer series (n₁=2) the lines fall in the visible band and reproduce the classic red/cyan/blue hydrogen spectrum.</div>
        </div>
      </Section>
    </>
  );
}

/* ===================================================================
   ReferencesTab — data provenance & citations
   =================================================================== */
const REFS = [
  { tag: "Atomic weights", cite: "IUPAC Commission on Isotopic Abundances and Atomic Weights — Standard Atomic Weights 2021.", doi: "10.1515/pac-2019-0603", note: "Standard atomic masses and element identity." },
  { tag: "Fundamental constants", cite: "CODATA Internationally Recommended 2018 Values of the Fundamental Physical Constants. NIST.", doi: "10.1103/RevModPhys.93.025010", note: "a₀, R∞, c, h, α used in the Bohr / Rydberg calculations." },
  { tag: "Spectra", cite: "NIST Atomic Spectra Database (ASD), v5.11. Kramida, A. et al.", doi: "10.18434/T4W30F", note: "Prominent emission lines and wavelengths." },
  { tag: "Physical & chemical", cite: "Kaye & Laby — Tables of Physical and Chemical Constants, 16th ed. NPL.", doi: null, note: "Melting/boiling points, density, thermal conductivity." },
  { tag: "Compounds", cite: "PubChem & the CRC Handbook of Chemistry and Physics, 104th ed.", doi: null, note: "Molecular geometry, bond data and compound properties." },
  { tag: "Trends", cite: "Allen / Pauling electronegativity scales; Slater, J. C. Phys. Rev. 36, 57 (1930).", doi: "10.1103/PhysRev.36.57", note: "Electronegativity and the shielding rules applied here." },
];
function ReferencesTab({ el }) {
  return (
    <>
      <Section title="Data sources & provenance">
        <div className="ref-list">
          {REFS.map((r, i) => (
            <div className="ref-item" key={i}>
              <div className="ref-tag">{r.tag}</div>
              <div className="ref-body">
                <div className="ref-cite">{r.cite}</div>
                <div className="ref-meta">
                  {r.doi ? <a className="ref-doi" href={"https://doi.org/" + r.doi} target="_blank" rel="noreferrer">doi:{r.doi}</a> : <span className="ref-doi off">reference work</span>}
                  <span className="ref-use">{r.note}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Precision & uncertainty">
        <div className="notice info"><Icon name="book" size={14} /><span>Fundamental constants are quoted to CODATA-2018 precision. Element trend values are standard reference figures; where measurement methods differ (e.g. covalent vs. metallic radii) the figure shown is the most commonly cited. Synthetic and superheavy elements carry predicted or poorly-characterised values — flagged in their profile.</span></div>
        <div className="ref-prov">
          <div className="rp-row"><span>Atomic mass</span><b>{Util.fmt(el.atomicMass)} u</b><em>IUPAC 2021</em></div>
          <div className="rp-row"><span>Bohr radius a₀</span><b>52.9177 pm</b><em>CODATA 2018</em></div>
          <div className="rp-row"><span>Rydberg energy</span><b>13.6057 eV</b><em>CODATA 2018</em></div>
          <div className="rp-row"><span>Rydberg constant R∞</span><b>1.0974×10⁷ m⁻¹</b><em>CODATA 2018</em></div>
        </div>
      </Section>
    </>
  );
}

Object.assign(window, { PhysicsTab, ReferencesTab, slaterZeff, shellPhysics });
