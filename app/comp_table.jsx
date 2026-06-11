/* =====================================================================
   comp_table.jsx — layer panel, periodic table, tiles, legend, filters
   ===================================================================== */
function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16 & 255}, ${n >> 8 & 255}, ${n & 255}, ${a})`;
}

/* B8 · colour-blind safe, perceptually-uniform scale (viridis) */
const CB_RAMP = ["#440154", "#46327e", "#365c8d", "#277f8e", "#1fa187", "#4ac16d", "#a0da39", "#fde725"];
const DISCOVERY_RAMP = ["#46d4e0", "#54aeff", "#b197fc", "#ff7b72"];
const cbOn = () => !!(window.UnitStore && window.UnitStore.state && window.UnitStore.state.colorblind);

/* ---------- layer panel ---------- */
const LAYER_GROUPS = [
  { label: "Classification", keys: ["category", "block", "phase"] },
  { label: "Periodic trends", keys: ["electronegativity", "atomicRadiusPm", "ionizationEnergyKjMol", "electronAffinityKjMol", "meltingPointK", "density", "thermalConductivity"] },
  { label: "Origin & abundance", keys: ["cosmicOrigin", "abundanceCrust"] },
  { label: "Time", keys: ["discovery"] },
];

function LayerPanel({ layer, setLayer }) {
  const L = window.CHEM.LAYERS;
  return (
    <aside className="col-left">
      <div className="panel-head"><span>Data Layers</span><span className="line" /></div>
      <div className="layer-list">
        {LAYER_GROUPS.map(g => (
          <div key={g.label}>
            <div className="layer-group-label">{g.label}</div>
            {g.keys.map(k => {
              const meta = L[k];
              const active = layer === k;
              const sw = meta.kind === "trend" ? meta.ramp[meta.ramp.length - 2]
                : meta.kind === "discovery" ? "#46d4e0"
                : meta.kind === "cosmic" ? "#FFD166"
                : meta.kind === "phase" ? "#54aeff"
                : meta.kind === "block" ? "#F087C0" : "#6BE08A";
              return (
                <div key={k} className={"layer-item" + (active ? " active" : "")} onClick={() => setLayer(k)}>
                  <span className="swatch" style={{ background: sw, color: sw }} />
                  <span className="lbl">{meta.label}</span>
                  {meta.kind === "trend" && <Icon name="trend" size={13} style={{ opacity: 0.5 }} />}
                </div>
              );
            })}
          </div>
        ))}
        <div className="layer-group-label">Tip</div>
        <div style={{ fontSize: 11.5, color: "var(--text-dim)", lineHeight: 1.5, padding: "2px 10px 8px" }}>
          Each layer recolours the table and updates the legend below. Press <span className="kbd">T</span> to cycle trends.
        </div>
      </div>
    </aside>
  );
}

/* ---------- tile color logic ---------- */
function tileVisual(el, layer, ctx) {
  const L = window.CHEM.LAYERS[layer];
  let color = "#7d8590", nodata = false, faded = false, label = null;
  if (L.kind === "category") color = Util.catColor(el.category);
  else if (L.kind === "block") color = Util.blockColor[el.block] || "#7d8590";
  else if (L.kind === "phase") { var phaseNow = Util.phaseAt(el, ctx.temperature); color = Util.phaseColor[phaseNow]; }
  else if (L.kind === "discovery") {
    const y = Util.discoveryYear(el.symbol);
    faded = y != null && y > ctx.timelineYear;
    const t = y == null ? 0 : Util.clamp((Math.max(y, -2000) + 2000) / (2025 + 2000), 0, 1);
    color = Util.ramp(cbOn() ? CB_RAMP : DISCOVERY_RAMP, t);
  } else if (L.kind === "cosmic") {
    const om = window.CHEM.ORIGIN_META[el.cosmicOrigin];
    color = om ? om.color : "#7d8590";
  } else if (L.kind === "trend") {
    const v = el[L.field];
    if (v == null) { nodata = true; color = "#3a4254"; }
    else {
      let t;
      if (L.log) {
        const lv = Math.log10(Math.max(v, 1e-6)), lo = Math.log10(Math.max(ctx.min, 1e-6)), hi = Math.log10(Math.max(ctx.max, 1e-6));
        t = (lv - lo) / (hi - lo || 1);
      } else {
        t = (v - ctx.min) / (ctx.max - ctx.min || 1);
      }
      if (L.reverse) t = 1 - t;
      color = Util.ramp(cbOn() ? CB_RAMP : L.ramp, t);
      label = Util.fmt(v);
    }
  }
  return { color, nodata, faded, label, phase: typeof phaseNow === "string" ? phaseNow : null };
}

/* ---------- element tile ---------- */
const ElementTile = React.memo(function ElementTile({ el, vis, state, onSelect, onHover, onLeave }) {
  const cls = ["tile"];
  if (state.selected) cls.push("selected");
  if (state.compared) cls.push("compared");
  if (state.dimmed) cls.push("dimmed");
  if (vis.faded) cls.push("faded");
  if (vis.nodata) cls.push("nodata");
  if (vis.phase) cls.push("ph-" + vis.phase);
  const style = {
    "--tile-color": vis.color,
    "--tile-bg": vis.nodata ? "rgba(28,32,44,0.45)" : hexA(vis.color, 0.16),
    "--tile-border": hexA(vis.color, 0.45),
    "--ti": el.x,            /* column index — drives the left→right calibration sweep */
    gridColumn: el.x, gridRow: el.y,
  };
  return (
    <button className={cls.join(" ")} style={style}
            onClick={e => { if (window.PIL_FX) window.PIL_FX.tileMorph(e.currentTarget, vis.color, el.symbol); onSelect(el.atomicNumber); }}
            onMouseEnter={e => onHover(el, e)} onMouseMove={e => onHover(el, e)} onMouseLeave={onLeave}
            aria-label={`${el.name}, atomic number ${el.atomicNumber}, ${Util.catLabel(el.category)}`}>
      <span className="t-cat-bar" />
      <span className="t-num">{el.atomicNumber}</span>
      <span className="t-sym">{el.symbol}</span>
      <span className="t-name">{el.name}</span>
      {vis.label ? <span className="t-val">{vis.label}</span> : <span className="t-mass">{Util.fmt(el.atomicMass)}</span>}
    </button>
  );
});

/* ---------- filter chips ---------- */
const isMetal = e => ["alkali", "alkaline", "transition", "post-transition", "lanthanide", "actinide"].includes(e.category);
const FILTER_CHIPS = [
  { id: "metal", label: "Metals", fn: isMetal },
  { id: "nonmetal", label: "Nonmetals", fn: e => ["nonmetal", "halogen", "noble"].includes(e.category) },
  { id: "metalloid", label: "Metalloids", fn: e => e.category === "metalloid" },
  { id: "solid", label: "Solid", fn: e => e.phaseAtSTP === "solid" },
  { id: "liquid", label: "Liquid", fn: e => e.phaseAtSTP === "liquid" },
  { id: "gas", label: "Gas", fn: e => e.phaseAtSTP === "gas" },
  { id: "synthetic", label: "Synthetic", fn: e => e.synthetic },
  { id: "profiled", label: "Rich profile", fn: e => !!Util.profile(e.symbol) },
];
function FilterBar({ filter, setFilter, compareMode, setCompareMode, shape, setShape }) {
  return (
    <div className="filterbar">
      <Icon name="filter" size={13} style={{ color: "var(--text-faint)" }} />
      {FILTER_CHIPS.map(c => (
        <div key={c.id} className={"fchip" + (filter === c.id ? " on" : "")}
             onClick={() => setFilter(filter === c.id ? null : c.id)}>
          {c.label}{filter === c.id && <span className="x"><Icon name="close" size={11} /></span>}
        </div>
      ))}
      <div className="shape-seg" style={{ marginLeft: "auto" }}>
        <button className={"shape-btn" + (shape === "classic" ? " on" : "")} onClick={() => setShape("classic")} title="Classic grid"><Icon name="table" size={13} />Grid</button>
        <button className={"shape-btn" + (shape === "radial" ? " on" : "")} onClick={() => setShape("radial")} title="Radial / circular"><Icon name="orbital" size={13} />Radial</button>
      </div>
      <div className={"fchip" + (compareMode ? " on" : "")}
           onClick={() => setCompareMode(m => !m)}>
        <Icon name="compare" size={12} /> Compare {compareMode ? "on" : "off"}
      </div>
    </div>
  );
}

/* ---------- periodic table ---------- */
function PeriodicTable({ selected, compareSet, layer, ctx, filterFn, onSelect, onHover, onLeave }) {
  const els = window.CHEM.ELEMENTS;
  useUnits(); // re-render when the colour-scale / units setting changes
  const [flash, setFlash] = React.useState(false);
  const firstRef = React.useRef(true);
  React.useEffect(() => {
    if (firstRef.current) { firstRef.current = false; return; }
    setFlash(true);
    const t = setTimeout(() => setFlash(false), 950);
    return () => clearTimeout(t);
  }, [layer]);
  return (
    <div className="table-wrap">
      <div className="table-scaler">
        <div className={"ptable" + (flash ? " layer-flash" : "")} role="grid" aria-label="Periodic table of the elements">
          {els.map(el => {
            const vis = tileVisual(el, layer, ctx);
            const state = {
              selected: selected === el.atomicNumber,
              compared: compareSet.has(el.atomicNumber),
              dimmed: filterFn ? !filterFn(el) : false,
            };
            return <ElementTile key={el.atomicNumber} el={el} vis={vis} state={state}
                                onSelect={onSelect} onHover={onHover} onLeave={onLeave} />;
          })}
          {/* f-block group-3 markers + spacer */}
          <div className="fblock-marker" style={{ gridColumn: 3, gridRow: 6 }}>57–71</div>
          <div className="fblock-marker" style={{ gridColumn: 3, gridRow: 7 }}>89–103</div>
          <div className="fblock-gap" style={{ gridRow: 8 }} />
        </div>
      </div>
    </div>
  );
}

/* ---------- radial / circular periodic table ---------- */
function RadialTable({ selected, compareSet, layer, ctx, filterFn, onSelect, onHover, onLeave }) {
  const els = window.CHEM.ELEMENTS;
  useUnits();
  const S = 1080, cx = S / 2, cy = S / 2;
  // concentric rings: main periods, with lanthanides/actinides as dedicated rings
  const ringR = { 1: 132, 2: 178, 3: 224, 4: 270, 5: 316, 6: 362, la: 408, 7: 454, ac: 500 };
  const TS = 34; // tile size
  const SPAN = 300, MID = 9.5;
  const angleFor = x => (-90 + ((x - MID) / 17) * SPAN) * Math.PI / 180;

  const ringOf = e => {
    if (e.category === "lanthanide") return "la";
    if (e.category === "actinide") return "ac";
    return e.period;
  };

  const placed = els.map(e => {
    const ring = ringOf(e);
    const r = ringR[ring];
    // f-block elements use their grid column (4–17); spread to fill arc nicely
    let col = e.x;
    if (ring === "la" || ring === "ac") {
      const series = els.filter(z => ringOf(z) === ring).sort((a, b) => a.atomicNumber - b.atomicNumber);
      const idx = series.findIndex(z => z.atomicNumber === e.atomicNumber);
      col = 2 + (idx / (series.length - 1)) * 15; // span groups ~2..17
    }
    const th = angleFor(col);
    return { e, x: cx + r * Math.cos(th), y: cy + r * Math.sin(th), ring };
  });

  const ringLabels = [
    { r: ringR[1], t: "1" }, { r: ringR[2], t: "2" }, { r: ringR[3], t: "3" }, { r: ringR[4], t: "4" },
    { r: ringR[5], t: "5" }, { r: ringR[6], t: "6" }, { r: ringR.la, t: "Ln" }, { r: ringR[7], t: "7" }, { r: ringR.ac, t: "An" },
  ];
  const selEl = selected != null ? window.CHEM.byNumber[selected] : null;

  return (
    <div className="table-wrap radial-wrap">
      <div className="radial-scaler">
        <svg viewBox={`0 0 ${S} ${S}`} className="radial-svg" preserveAspectRatio="xMidYMid meet">
          {/* guide rings */}
          {ringLabels.map((rl, i) => (
            <circle key={i} cx={cx} cy={cy} r={rl.r} fill="none" stroke="rgba(120,160,220,0.07)" strokeWidth="1" />
          ))}
          {/* ring labels at bottom gap */}
          {ringLabels.map((rl, i) => (
            <text key={"l" + i} x={cx} y={cy + rl.r + 4} textAnchor="middle" className="rt-ring-lab">{rl.t}</text>
          ))}
          {/* center readout */}
          <text x={cx} y={cy - 14} textAnchor="middle" className="rt-center-k">{window.CHEM.LAYERS[layer].label}</text>
          {selEl ? (
            <>
              <text x={cx} y={cy + 26} textAnchor="middle" className="rt-center-sym" style={{ fill: Util.catColor(selEl.category) }}>{selEl.symbol}</text>
              <text x={cx} y={cy + 50} textAnchor="middle" className="rt-center-name">{selEl.name} · {selEl.atomicNumber}</text>
            </>
          ) : <text x={cx} y={cy + 26} textAnchor="middle" className="rt-center-name">Radial periodic table</text>}

          {placed.map(({ e, x, y }) => {
            const vis = tileVisual(e, layer, ctx);
            const isSel = selected === e.atomicNumber;
            const isCmp = compareSet.has(e.atomicNumber);
            const dim = filterFn ? !filterFn(e) : false;
            const fill = vis.nodata ? "rgba(28,32,44,0.5)" : hexA(vis.color, 0.18);
            const stroke = isSel ? "#fff" : isCmp ? "var(--accent)" : hexA(vis.color, 0.5);
            return (
              <g key={e.atomicNumber} className={"rtile" + (isSel ? " sel" : "") + (dim ? " dim" : "")}
                 transform={`translate(${x.toFixed(1)},${y.toFixed(1)})`}
                 onClick={() => onSelect(e.atomicNumber)}
                 onMouseEnter={ev => onHover(e, ev)} onMouseMove={ev => onHover(e, ev)} onMouseLeave={onLeave}>
                <rect x={-TS / 2} y={-TS / 2} width={TS} height={TS} rx="7" fill={fill} stroke={stroke} strokeWidth={isSel ? 2.4 : isCmp ? 2 : 1} />
                <text x="0" y="-2" textAnchor="middle" className="rt-sym">{e.symbol}</text>
                <text x="0" y="11" textAnchor="middle" className="rt-num">{e.atomicNumber}</text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
function HoverSpark({ el, layer }) {
  const L = window.CHEM.LAYERS[layer];
  if (!L || L.kind !== "trend") return null;
  const field = L.field;
  const v = el[field];
  if (v == null) return null;
  const all = window.CHEM.ELEMENTS.filter(e => e[field] != null).slice().sort((a, b) => a.atomicNumber - b.atomicNumber);
  const vals = all.map(e => e[field]);
  const min = Math.min(...vals), max = Math.max(...vals);
  const W = 192, H = 28;
  const xs = e => ((e.atomicNumber - 1) / 117) * W;
  const ys = val => H - 3 - ((val - min) / (max - min || 1)) * (H - 6);
  const d = all.map((e, i) => (i ? "L" : "M") + xs(e).toFixed(1) + " " + ys(e[field]).toFixed(1)).join(" ");
  const rank = vals.slice().sort((a, b) => b - a).indexOf(v) + 1;
  return (
    <div className="hc-spark">
      <div className="hc-spark-k"><span>{L.label}</span><b>#{rank} / {all.length}</b></div>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <path d={d} fill="none" stroke="rgba(120,160,220,0.45)" strokeWidth="1" />
        <circle cx={xs(el)} cy={ys(v)} r="3.2" fill={Util.catColor(el.category)} stroke="#fff" strokeWidth="1.2" />
      </svg>
    </div>
  );
}
function HoverCard({ el, pos, layer }) {
  if (!el) return null;
  const c = Util.catColor(el.category);
  const flip = pos.x > window.innerWidth - 250;
  const stats = [
    ["Mass", `${Util.fmt(el.atomicMass)} u`],
    ["Phase", el.phaseAtSTP],
    ["Config", el.electronConfigShort || el.electronConfiguration.split(" ").slice(-2).join(" ")],
    ["E-neg", el.electronegativity != null ? el.electronegativity : "—"],
  ];
  return (
    <div className="hover-card" style={{ left: flip ? pos.x - 232 : pos.x + 16, top: Math.min(pos.y + 14, window.innerHeight - 170) }}>
      <div className="hc-top">
        <span className="hc-sym" style={{ color: "#fff" }}>{el.symbol}</span>
        <span className="hc-num">#{el.atomicNumber}</span>
      </div>
      <div className="hc-name">{el.name}</div>
      <div className="hc-cat" style={{ color: c }}>{Util.catLabel(el.category)}</div>
      <div className="hc-stats">
        {stats.map(([k, v]) => <div key={k} className="hc-stat">{k} <b>{v}</b></div>)}
      </div>
      <HoverSpark el={el} layer={layer} />
    </div>
  );
}

/* ---------- legend / status bar ---------- */
function trendBounds(layer) {
  const L = window.CHEM.LAYERS[layer];
  if (L.kind !== "trend") return null;
  const vals = window.CHEM.ELEMENTS.map(e => e[L.field]).filter(v => v != null);
  return { min: Math.min(...vals), max: Math.max(...vals) };
}

function StatusBar({ layer, ctx, setTemperature, setTimelineYear, explainAdv, setExplainAdv }) {
  const L = window.CHEM.LAYERS[layer];
  useUnits();

  if (L.kind === "phase") {
    const marks = [["Abs. zero", 0], ["N₂ boils", 77], ["H₂O freezes", 273], ["Room", 298], ["Body", 310], ["H₂O boils", 373]];
    return (
      <div className="statusbar">
        <div className="legend-chips">
          {Object.entries({ Solid: "#54aeff", Liquid: "#46d4e0", Gas: "#ff7b72", Unknown: "#7d8590" }).map(([k, v]) =>
            <span key={k} className="lchip"><span className="sw" style={{ background: v, color: v }} />{k}</span>)}
        </div>
        <div className="slider-row" style={{ flex: 1, maxWidth: 520 }}>
          <label><Icon name="temp" size={12} /> Temp</label>
          <input type="range" className="sci" style={{ flex: 1 }} min="0" max="6000" step="1"
                 value={ctx.temperature} onChange={e => setTemperature(+e.target.value)} />
          <span className="tval">{ctx.temperature} K</span>
        </div>
        <div className="status-meta">
          <div className="status-explain">Phase shown at ≈1 atm where data exists. Markers: {marks.map(m => m[0] + " " + m[1] + "K").join(" · ")}.</div>
        </div>
      </div>
    );
  }

  if (L.kind === "discovery") {
    return (
      <div className="statusbar">
        <div className="legend-grad">
          <span className="legend-cap">Ancient</span>
          <span className="legend-bar" style={{ background: `linear-gradient(90deg, ${(cbOn() ? CB_RAMP : DISCOVERY_RAMP).join(",")})` }} />
          <span className="legend-cap">2025</span>
        </div>
        <div className="slider-row" style={{ flex: 1, maxWidth: 520 }}>
          <label><Icon name="clock" size={12} /> Year</label>
          <input type="range" className="sci" style={{ flex: 1 }} min="-3000" max="2025" step="1"
                 value={ctx.timelineYear} onChange={e => setTimelineYear(+e.target.value)} />
          <span className="tval">{ctx.timelineYear < 0 ? `${-ctx.timelineYear} BCE` : ctx.timelineYear}</span>
        </div>
        <div className="status-meta">
          <div className="status-explain">Elements discovered after the selected year fade out. Drag back through history to watch the table empty toward antiquity.</div>
        </div>
      </div>
    );
  }

  if (L.kind === "cosmic") {
    return (
      <div className="statusbar">
        <div className="legend-chips">
          {Object.values(window.CHEM.ORIGIN_META).map(o =>
            <span key={o.label} className="lchip"><span className="sw" style={{ background: o.color, color: o.color }} />{o.label}</span>)}
        </div>
        <div className="status-meta">
          <div className="status-explain"><b style={{ color: "var(--accent-2)" }}>The origin of matter</b> · Each element was forged by a different astrophysical process — from the Big Bang to merging neutron stars. Colours show the dominant production source.</div>
        </div>
      </div>
    );
  }

  if (L.kind === "trend") {
    const b = ctx;
    const cb = cbOn();
    const ramp = cb ? CB_RAMP : L.ramp;
    const grad = (L.reverse ? [...ramp].reverse() : ramp).join(",");
    const mid = (b.min + b.max) / 2;
    return (
      <div className="statusbar">
        <div className="legend-grad">
          <span className="legend-cap">{Util.fmt(L.reverse ? b.max : b.min)}</span>
          <div>
            <span className="legend-bar" style={{ display: "block", background: `linear-gradient(90deg, ${grad})` }} />
            <div className="legend-ticks"><span>{Util.fmt(b.min)}</span><span>{Util.fmt(mid)}</span><span>{Util.fmt(b.max)}</span></div>
          </div>
          <span className="legend-cap">{Util.fmt(L.reverse ? b.min : b.max)} {L.unit}</span>
          {cb && <span className="cb-note"><Icon name="eye" size={12} /> Viridis · colour-blind safe</span>}
        </div>
        <div className="status-meta" style={{ marginLeft: 22 }}>
          <div className="status-explain">
            <b>{L.direction}</b><br />
            {explainAdv ? L.advanced : L.beginner}
            {L.exceptions && <span style={{ color: "var(--text-faint)" }}> · Exceptions: {L.exceptions}</span>}
          </div>
          <button className="minibtn" onClick={() => setExplainAdv(a => !a)}>
            <Icon name="spark" size={12} /> {explainAdv ? "Beginner" : "Advanced"}
          </button>
        </div>
      </div>
    );
  }

  // category / block legend
  const items = L.kind === "block"
    ? [["s-block", "#FF7B72"], ["p-block", "#6BE08A"], ["d-block", "#54AEFF"], ["f-block", "#F087C0"]]
    : Object.entries(window.CHEM.CAT).map(([k, v]) => [v.label, v.color]);
  return (
    <div className="statusbar">
      <div className="legend-chips">
        {items.map(([k, v]) => <span key={k} className="lchip"><span className="sw" style={{ background: v, color: v }} />{k}</span>)}
      </div>
    </div>
  );
}

Object.assign(window, { LayerPanel, PeriodicTable, RadialTable, ElementTile, FilterBar, FILTER_CHIPS, HoverCard, StatusBar, tileVisual, trendBounds, hexA });
