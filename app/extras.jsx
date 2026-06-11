/* =====================================================================
   extras.jsx — cross-cutting helpers:
   • Units store + useUnits() hook + conversion formatters
   • SpectrumStrip — characteristic emission spectrum visual
   • AbundanceBars — crust / universe abundance mini chart
   • UnitsPopover — control surface for the unit selector
   ===================================================================== */

/* ---------------- units store ---------------- */
const UnitStore = {
  state: (() => {
    try { return Object.assign({ temp: "K", energy: "kJ", length: "pm", colorblind: false }, JSON.parse(localStorage.getItem("pil-units") || "{}")); }
    catch (e) { return { temp: "K", energy: "kJ", length: "pm", colorblind: false }; }
  })(),
  subs: new Set(),
  set(patch) {
    this.state = Object.assign({}, this.state, patch);
    try { localStorage.setItem("pil-units", JSON.stringify(this.state)); } catch (e) {}
    this.subs.forEach(f => f());
  },
  sub(f) { this.subs.add(f); return () => this.subs.delete(f); },
};
function useUnits() {
  const [, force] = React.useReducer(x => x + 1, 0);
  React.useEffect(() => UnitStore.sub(force), []);
  return UnitStore.state;
}

/* ---------------- conversions ---------------- */
const Conv = {
  temp(K, unit) {
    if (K == null) return null;
    if (unit === "C") return { v: Math.round((K - 273.15) * 10) / 10, u: "°C" };
    if (unit === "F") return { v: Math.round(((K - 273.15) * 9 / 5 + 32) * 10) / 10, u: "°F" };
    return { v: Math.round(K * 10) / 10, u: "K" };
  },
  energy(kJ, unit) {
    if (kJ == null) return null;
    if (unit === "eV") return { v: Math.round((kJ / 96.485) * 1000) / 1000, u: "eV" };
    return { v: Math.round(kJ), u: "kJ/mol" };
  },
  length(pm, unit) {
    if (pm == null) return null;
    if (unit === "A") return { v: Math.round((pm / 100) * 1000) / 1000, u: "Å" };
    return { v: Math.round(pm), u: "pm" };
  },
};
function fmtUnit(o) { return o == null ? null : `${o.v} ${o.u}`; }

/* ---------------- units popover ---------------- */
const UNIT_OPTS = {
  temp: [["K", "Kelvin"], ["C", "Celsius"], ["F", "Fahrenheit"]],
  energy: [["kJ", "kJ/mol"], ["eV", "eV"]],
  length: [["pm", "pm"], ["A", "Ångström"]],
};
function UnitsPopover({ onClose }) {
  const u = useUnits();
  const Row = ({ field, label }) => (
    <div className="units-row">
      <span className="units-k">{label}</span>
      <div className="seg">
        {UNIT_OPTS[field].map(([val, lbl]) => (
          <button key={val} className={"seg-btn" + (u[field] === val ? " on" : "")} onClick={() => UnitStore.set({ [field]: val })}>{lbl}</button>
        ))}
      </div>
    </div>
  );
  return (
    <div className="popover units-pop" onClick={e => e.stopPropagation()}>
      <div className="pop-head">Display &amp; units<button className="iconbtn sm" onClick={onClose} aria-label="Close"><Icon name="close" size={13} /></button></div>
      <Row field="temp" label="Temperature" />
      <Row field="energy" label="Energy" />
      <Row field="length" label="Length" />
      <div className="units-row">
        <span className="units-k">Colour scale</span>
        <div className="seg" role="group" aria-label="Colour scale">
          <button className={"seg-btn" + (!u.colorblind ? " on" : "")} onClick={() => UnitStore.set({ colorblind: false })}>Default</button>
          <button className={"seg-btn" + (u.colorblind ? " on" : "")} onClick={() => UnitStore.set({ colorblind: true })}>Colour-blind safe</button>
        </div>
      </div>
      <div className="pop-note">Colour-blind safe uses the perceptually-uniform <b style={{ color: "var(--accent-2)" }}>viridis</b> scale for every trend. Applies across all views and is saved.</div>
    </div>
  );
}

/* ---------------- emission spectrum strip ---------------- */
function SpectrumStrip({ el, height = 64, showScale = true, compact = false }) {
  const { wavelengthToRGB, getSpectrum } = window.CHEM_SPECTRA;
  const spec = getSpectrum(el);
  const lo = 380, hi = 780;
  const pos = wl => ((wl - lo) / (hi - lo)) * 100;
  const [revealKey, setRevealKey] = React.useState(0);
  React.useEffect(() => { setRevealKey(k => k + 1); }, [el && el.atomicNumber]);
  return (
    <div className="spectrum-wrap">
      <div className="spectrum-strip reveal" key={revealKey} style={{ height }}>
        <span className="spec-scan" />
        {spec.lines.map(([wl, intensity], i) => {
          const col = wavelengthToRGB(wl);
          const op = 0.35 + intensity * 0.65;
          return (
            <div key={i} className="spec-line"
                 style={{ left: pos(wl) + "%", background: col, opacity: op,
                          "--wl-pos": (pos(wl) / 100).toFixed(3), "--line-op": op,
                          width: (0.8 + intensity * 1.6) + "px", boxShadow: `0 0 ${4 + intensity * 10}px ${col}` }}
                 title={`${wl} nm`} />
          );
        })}
      </div>
      {showScale && (
        <div className="spectrum-scale">
          <span>380</span><span>500</span><span>620</span><span>740 nm</span>
        </div>
      )}
      {!compact && (
        <div className={"spectrum-note " + (spec.real ? "real" : "ill")}>
          {spec.real
            ? "Curated prominent visible emission lines — this element's spectral fingerprint."
            : "Illustrative fingerprint (educational; measured lines for this element are not curated here)."}
        </div>
      )}
    </div>
  );
}

/* ---------------- abundance bars ---------------- */
function AbundanceBars({ el }) {
  const items = [
    ["Earth's crust", el.abundanceCrust, "mg/kg"],
    ["Universe", el.abundanceUniverse, "mg/kg"],
  ].filter(x => x[1] != null);
  if (!items.length) return (
    <div className="notice info"><Icon name="book" size={14} /><span>Abundance data is not curated for this element.</span></div>
  );
  const logScale = v => Math.max(0, Math.min(1, (Math.log10(v) + 4) / (10 + 4)));
  return (
    <div className="mini-bar-wrap">
      {items.map(([label, v, u]) => (
        <div className="mini-bar-row" key={label}>
          <span className="mb-label">{label}</span>
          <div className="mini-bar-track"><div className="mini-bar-fill" style={{ width: Math.max(3, logScale(v) * 100) + "%" }} /></div>
          <span className="mb-val">{v >= 1000 ? v.toExponential(1) : v} {u}</span>
        </div>
      ))}
      <div className="notice info" style={{ marginTop: 6 }}><Icon name="trend" size={14} /><span>Logarithmic scale — values span many orders of magnitude.</span></div>
    </div>
  );
}

Object.assign(window, { UnitStore, useUnits, Conv, fmtUnit, UnitsPopover, SpectrumStrip, AbundanceBars });
