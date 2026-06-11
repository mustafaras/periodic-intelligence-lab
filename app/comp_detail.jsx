/* =====================================================================
   comp_detail.jsx — right-hand scientific detail panel + compare view
   ===================================================================== */
const FIELD_META = {
  electronegativity: { label: "Electronegativity", unit: "", ramp: ["#1d6fb8", "#46d4e0", "#ffe066", "#ff6b6b"] },
  atomicRadiusPm: { label: "Atomic radius", unit: "pm", ramp: ["#1d6fb8", "#46d4e0", "#ffe066", "#ff6b6b"] },
  ionizationEnergyKjMol: { label: "Ionization energy", unit: "kJ/mol", ramp: ["#1d6fb8", "#46d4e0", "#ffe066", "#ff6b6b"] },
  meltingPointK: { label: "Melting point", unit: "K", ramp: ["#1d6fb8", "#46d4e0", "#ffe066", "#ff6b6b"] },
  density: { label: "Density", unit: "g/cm³", ramp: ["#1d6fb8", "#46d4e0", "#ffe066", "#ff6b6b"] },
};
const _bounds = {};
function fieldBounds(field) {
  if (_bounds[field]) return _bounds[field];
  const vals = window.CHEM.ELEMENTS.map(e => e[field]).filter(v => v != null);
  return (_bounds[field] = { min: Math.min(...vals), max: Math.max(...vals) });
}

function Stat({ k, u, v, wide }) {
  const na = v === null || v === undefined;
  return (
    <div className={"stat" + (na ? " na" : "") + (wide ? " wide" : "")}>
      <div className="k">{k}</div>
      <div className="v">{na ? "Data unavailable" : <>{v}{u && <span className="u">{u}</span>}</>}</div>
    </div>
  );
}
function Section({ title, children }) {
  return (<><div className="sect-title">{title}<span className="line" /></div>{children}</>);
}

function MiniShellDiagram({ shells, size = 140 }) {
  const cx = size / 2, cy = size / 2;
  const maxR = size / 2 - 12;
  const step = maxR / (shells.length + 0.4);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: "block", margin: "0 auto" }}>
      <defs><radialGradient id="nucg"><stop offset="0%" stopColor="#ffd9a3" /><stop offset="60%" stopColor="#ff7b72" /><stop offset="100%" stopColor="#b8322e" /></radialGradient></defs>
      {shells.map((count, si) => {
        const r = step * (si + 1.2);
        const dots = [];
        for (let i = 0; i < count; i++) {
          const ang = (i / count) * Math.PI * 2 - Math.PI / 2;
          dots.push(<circle key={i} cx={cx + r * Math.cos(ang)} cy={cy + r * Math.sin(ang)} r="2.4" fill="#9fd3ff" />);
        }
        return <g key={si}><circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(120,180,255,0.25)" strokeWidth="1" />{dots}</g>;
      })}
      <circle cx={cx} cy={cy} r="9" fill="url(#nucg)" />
    </svg>
  );
}

function TrendBar({ field, el }) {
  const v = el[field];
  const m = FIELD_META[field];
  if (v == null) return (
    <div className="mini-bar-row"><span className="mb-label">{m.label}</span>
      <div className="mini-bar-track" /><span className="mb-val" style={{ color: "var(--text-faint)" }}>n/a</span></div>
  );
  const b = fieldBounds(field);
  const t = (v - b.min) / (b.max - b.min || 1);
  return (
    <div className="mini-bar-row">
      <span className="mb-label">{m.label}</span>
      <div className="mini-bar-track"><div className="mini-bar-fill" style={{ width: `${Math.max(3, t * 100)}%`, background: `linear-gradient(90deg, ${m.ramp.join(",")})` }} /></div>
      <span className="mb-val">{Util.fmt(v)} {m.unit}</span>
    </div>
  );
}

function Related({ el, onSelect }) {
  const els = window.CHEM.ELEMENTS;
  const group = el.group != null ? els.filter(e => e.group === el.group && e.atomicNumber !== el.atomicNumber).slice(0, 6) : [];
  const period = els.filter(e => e.period === el.period && e.atomicNumber !== el.atomicNumber && Math.abs((e.x||0) - (el.x||0)) <= 2).slice(0, 6);
  const Grp = ({ title, list }) => list.length ? (
    <div style={{ marginBottom: 10 }}>
      <div style={{ fontSize: 11, color: "var(--text-faint)", marginBottom: 6 }}>{title}</div>
      <div className="chips">{list.map(e => (
        <span key={e.atomicNumber} className="chip link" style={{ borderColor: hexA(Util.catColor(e.category), 0.4) }} onClick={() => onSelect(e.atomicNumber)}>
          <b style={{ color: Util.catColor(e.category) }}>{e.symbol}</b> {e.name}
        </span>))}</div>
    </div>
  ) : null;
  return (<><Grp title={`Same group${el.group ? " (" + el.group + ")" : ""}`} list={group} /><Grp title="Neighbours in period" list={period} /></>);
}

const TABS = ["Overview", "Atomic", "Physics", "Quantum", "Properties", "Spectrum", "Isotopes", "Compounds", "Cosmos", "Uses", "Safety", "References", "History"];

const TAB_META = {
  Overview:   { icon: "eye",      group: "Core",              hint: "Profile & context" },
  Atomic:     { icon: "atom",     group: "Core",              hint: "Shells & configuration" },
  Properties: { icon: "grid",     group: "Core",              hint: "Physical data & lattice" },
  Physics:    { icon: "trend",    group: "Quantum & physics", hint: "Slater · Bohr · Rydberg" },
  Quantum:    { icon: "orbital",  group: "Quantum & physics", hint: "Wavefunction & levels" },
  Spectrum:   { icon: "spark",    group: "Quantum & physics", hint: "Emission fingerprint" },
  Isotopes:   { icon: "tag",      group: "Composition",       hint: "Stable & radioactive" },
  Compounds:  { icon: "compound", group: "Composition",       hint: "Notable molecules" },
  Cosmos:     { icon: "star",     group: "Composition",       hint: "Origin & abundance" },
  Uses:       { icon: "apps",     group: "Applied",           hint: "Real-world roles" },
  Safety:     { icon: "flask",    group: "Applied",           hint: "Hazards & handling" },
  References:  { icon: "book",    group: "Sources",           hint: "Data provenance" },
  History:    { icon: "clock",    group: "Sources",           hint: "Discovery & naming" },
};
const TAB_GROUPS = [
  { label: "Core",              sub: "Identity & structure" },
  { label: "Quantum & physics", sub: "The mathematics" },
  { label: "Composition",       sub: "Isotopes · molecules · cosmos" },
  { label: "Applied",           sub: "Where it matters" },
  { label: "Sources",           sub: "Evidence trail" },
];

function TabNavigator({ tab, setTab }) {
  const [open, setOpen] = React.useState(false);
  const meta = TAB_META[tab] || TAB_META.Overview;
  const idx = Math.max(0, TABS.indexOf(tab));
  React.useEffect(() => { setOpen(false); }, [tab]);
  React.useEffect(() => {
    if (!open) return;
    const onKey = e => { if (e.key === "Escape") { e.stopPropagation(); setOpen(false); } };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open]);

  const go = dir => { const n = (idx + dir + TABS.length) % TABS.length; setTab(TABS[n]); };
  const stripRef = React.useRef(null);
  React.useEffect(() => {
    const strip = stripRef.current; if (!strip) return;
    const active = strip.querySelector(".tn-chip.active");
    if (active) { const sl = active.offsetLeft - strip.clientWidth / 2 + active.offsetWidth / 2; strip.scrollTo({ left: Math.max(0, sl), behavior: "smooth" }); }
  }, [tab]);

  return (
    <div className={"tabnav" + (open ? " open" : "")}>
      <div className="tabnav-bar">
        <button className="tn-step" title="Previous section" onClick={() => go(-1)}><Icon name="chevron" size={13} style={{ transform: "rotate(180deg)" }} /></button>
        <button className="tn-cur" onClick={() => setOpen(o => !o)} aria-expanded={open}>
          <span className="tn-ico"><Icon name={meta.icon} size={15} /></span>
          <span className="tn-cur-text">
            <span className="tn-k">SECTION {String(idx + 1).padStart(2, "0")} <em>/ {TABS.length}</em></span>
            <span className="tn-cur-name">{tab}<span className="tn-cur-hint">{meta.hint}</span></span>
          </span>
          <span className="tn-grip">
            <span className="tn-dots">{TABS.map((t, i) => <i key={i} className={i === idx ? "on" : ""} />)}</span>
            <span className="tn-chev"><Icon name="chevron" size={14} /></span>
          </span>
        </button>
        <button className="tn-step" title="Next section" onClick={() => go(1)}><Icon name="chevron" size={13} /></button>
      </div>

      <div className="tn-strip" ref={stripRef}>
        {TABS.map(t => (
          <button key={t} className={"tn-chip" + (t === tab ? " active" : "")} onClick={() => setTab(t)} title={TAB_META[t].hint}>
            <Icon name={TAB_META[t].icon} size={12} /><span>{t}</span>
          </button>
        ))}
      </div>

      {open && (
      <div className="tabnav-panel" onClick={() => setOpen(false)}>
        <div className="tabnav-panel-inner" onClick={e => e.stopPropagation()}>
          <div className="tn-panel-head"><Icon name="grid" size={13} /><span>All {TABS.length} sections</span><span className="tn-line" /><button className="tn-close" onClick={() => setOpen(false)}><Icon name="close" size={13} /></button></div>
          {TAB_GROUPS.map(g => (
            <div className="tn-group" key={g.label}>
              <div className="tn-group-h"><b>{g.label}</b><span>{g.sub}</span></div>
              <div className="tn-grid">
                {TABS.filter(t => TAB_META[t].group === g.label).map(t => (
                  <button key={t} className={"tn-item" + (t === tab ? " active" : "")} onClick={() => setTab(t)}>
                    <span className="tni-ico"><Icon name={TAB_META[t].icon} size={14} /></span>
                    <span className="tni-text"><b>{t}</b><span>{TAB_META[t].hint}</span></span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      )}
    </div>
  );
}

function DetailPanel({ el, onSelect, onCompare, compareSet, bookmarks, toggleBookmark, setView, openCompound }) {
  const pickURLTab = () => {
    const tab = window.__pilURLState && window.__pilURLState.detailTab;
    return TABS.includes(tab) ? tab : "Overview";
  };
  const [tab, setTab] = React.useState(pickURLTab);
  const units = useUnits();
  React.useEffect(() => { setTab(pickURLTab()); }, [el && el.atomicNumber]);

  if (!el) return (
    <aside className="col-right">
      <div className="detail-empty">
        <div className="ring" />
        <p>Select an element to open its full scientific profile — structure, trends, isotopes, uses and safety.</p>
      </div>
    </aside>
  );

  const c = Util.catColor(el.category);
  const prof = Util.profile(el.symbol);
  const year = Util.discoveryYear(el.symbol);
  const by = Util.discoveredBy(el.symbol);
  const inCompare = compareSet.has(el.atomicNumber);
  const booked = bookmarks.has(el.atomicNumber);

  return (
    <aside className="col-right" style={{ "--cat": c }}>
      <div className="detail">
        <div className="detail-hero">
          <div className="bignum">{el.atomicNumber}</div>
          <div className="hero-sym">{el.symbol}</div>
          <div className="hero-name">{el.name}</div>
          <div className="hero-sub">
            <span className="cat-pill"><span className="d" />{Util.catLabel(el.category)}</span>
            <span>Group {el.group ?? "—"}</span><span>Period {el.period}</span><span>{el.block}-block</span>
          </div>
          {el.synthetic && <div className="notice warn" style={{ marginTop: 11 }}><Icon name="spark" size={14} /><span>Synthetic / rare element — some properties are predicted or poorly characterised.</span></div>}
          <div className="hero-actions">
            <button className={"minibtn" + (inCompare ? " on" : "")} onClick={() => onCompare(el.atomicNumber)}><Icon name="compare" size={13} />{inCompare ? "In compare" : "Compare"}</button>
            <button className="minibtn" onClick={() => setView("atom")}><Icon name="atom" size={13} />Atom 3D</button>
            <button className={"minibtn" + (booked ? " on" : "")} onClick={() => toggleBookmark(el.atomicNumber)}><Icon name="star" size={13} />{booked ? "Saved" : "Save"}</button>
          </div>
        </div>

        <TabNavigator tab={tab} setTab={setTab} />

        <div className="tab-body fadein" key={tab}>
          {tab === "Overview" && (
            <>
              {prof ? <p className="summary-txt">{prof.summary}</p> : <p className="summary-txt" style={{ color: "var(--text-faint)" }}>A concise narrative profile has not yet been written for this element. Core data and structure are available in the other tabs.</p>}
              {window.ElementStory && <ElementStory el={el} />}
              <Section title="At a glance">
                <div className="stat-grid">
                  <Stat k="Atomic mass" u="u" v={Util.fmt(el.atomicMass)} />
                  <Stat k="Phase (STP)" v={el.phaseAtSTP} />
                  <Stat k="Electronegativity" v={el.electronegativity} />
                  <Stat k="Oxidation states" v={prof ? prof.oxidationStates.join(", ") : null} wide />
                  <Stat k="Electron config" v={el.electronConfigShort || el.electronConfiguration} wide />
                </div>
              </Section>
              {prof && (
                <Section title="Why it behaves this way">
                  <div className="edu-card"><div className="q"><Icon name="spark" size={12} />Why it sits in this group</div><div className="a">{prof.edu.group}</div></div>
                  <div className="edu-card"><div className="q"><Icon name="spark" size={12} />Its reactivity</div><div className="a">{prof.edu.reactivity}</div></div>
                  <div className="edu-card"><div className="q"><Icon name="eye" size={12} />Where you meet it daily</div><div className="a">{prof.edu.daily}</div></div>
                  <div className="edu-card"><div className="q"><Icon name="book" size={12} />Common misconception</div><div className="a">{prof.edu.misconception}</div></div>
                </Section>
              )}
              <Section title="Related elements"><Related el={el} onSelect={onSelect} /></Section>
            </>
          )}

          {tab === "Atomic" && (
            <>
              <Section title="Shell model">
                <MiniShellDiagram shells={el.shells} />
                <div className="notice info" style={{ marginTop: 12 }}><Icon name="atom" size={14} /><span>Simplified shell model shown for educational clarity. Quantum orbitals are not exact rings — open <b style={{cursor:"pointer", color:"var(--accent)"}} onClick={()=>setView("atom")}>Atom 3D</b> or <b style={{cursor:"pointer", color:"var(--accent)"}} onClick={()=>setView("orbital")}>Orbitals</b> for more.</span></div>
              </Section>
              <Section title="Electron configuration">
                <div className="stat-grid">
                  <Stat k="Full configuration" v={el.electronConfiguration} wide />
                  <Stat k="Noble-gas core" v={el.electronConfigShort || "—"} wide />
                  <Stat k="Shells (K→)" v={el.shells.join(" · ")} />
                  <Stat k="Valence electrons" v={el.valenceElectrons} />
                </div>
                {prof && <div className="edu-card" style={{ marginTop: 10 }}><div className="q"><Icon name="spark" size={12} />What its valence means</div><div className="a">{prof.edu.valence}</div></div>}
              </Section>
            </>
          )}

          {tab === "Physics" && <PhysicsTab el={el} />}

          {tab === "Quantum" && <QuantumTab el={el} />}

          {tab === "Properties" && (
            <>
              <Section title="Physical properties">
                <div className="stat-grid">
                  <Stat k="Atomic radius" v={fmtUnit(Conv.length(el.atomicRadiusPm, units.length))} />
                  <Stat k="Density" u="g/cm³" v={el.density != null ? Util.fmt(el.density) : null} />
                  <Stat k="Melting point" v={fmtUnit(Conv.temp(el.meltingPointK, units.temp))} />
                  <Stat k="Boiling point" v={fmtUnit(Conv.temp(el.boilingPointK, units.temp))} />
                  <Stat k="Ionization energy" v={fmtUnit(Conv.energy(el.ionizationEnergyKjMol, units.energy))} />
                  <Stat k="Electron affinity" v={fmtUnit(Conv.energy(el.electronAffinityKjMol, units.energy))} />
                  <Stat k="Electronegativity" v={el.electronegativity} />
                  <Stat k="Thermal conductivity" u="W/m·K" v={el.thermalConductivity != null ? Util.fmt(el.thermalConductivity) : null} />
                  <Stat k="Crystal structure" v={el.crystalStructure} wide />
                </div>
                <div className="notice info" style={{ marginTop: 10 }}><Icon name="units" size={14} /><span>Open the unit selector in the top bar to switch temperature, energy and length units.</span></div>
              </Section>
              <Section title="Crystal structure · unit cell">
                <CrystalLattice3D el={el} />
              </Section>
              <Section title="Trend position">
                <div className="mini-bar-wrap">
                  {Object.keys(FIELD_META).map(f => <TrendBar key={f} field={f} el={el} />)}
                </div>
                <div className="notice info"><Icon name="trend" size={14} /><span>Bars show where this element sits between the lowest and highest values across all elements that have data.</span></div>
              </Section>
            </>
          )}

          {tab === "Spectrum" && (
            <Section title="Emission spectrum">
              <SpectrumStrip el={el} height={70} />
              <div className="edu-card" style={{ marginTop: 12 }}><div className="q"><Icon name="spark" size={12} />What is this?</div><div className="a">When an element is excited, its electrons jump between discrete energy levels and emit light at characteristic wavelengths. These coloured lines form a unique fingerprint — exactly how astronomers read the composition of stars.</div></div>
            </Section>
          )}

          {tab === "Cosmos" && (
            window.CosmosTab
              ? <CosmosTab el={el} />
              : <Section title="Abundance in the universe"><AbundanceBars el={el} /></Section>
          )}

          {tab === "Isotopes" && (
            <>
              <Section title="Notable isotopes">
                {prof && prof.isotopes ? prof.isotopes.map((iso, i) => (
                  <div className="isotope" key={i}>
                    <div className="iso-mass">{el.symbol}<sup>{iso.mass}</sup></div>
                    <div className="iso-info">
                      <div><span className={"iso-tag " + (iso.stable ? "stable" : "radio")}>{iso.stable ? "STABLE" : "RADIOACTIVE"}</span></div>
                      <div className="iso-note" style={{ marginTop: 4 }}>{iso.note}</div>
                      <div className="iso-meta">{iso.abundance != null ? `Abundance ≈ ${iso.abundance}%` : "Abundance — trace/variable"}{iso.half ? ` · Half-life ${iso.half}` : ""}</div>
                    </div>
                  </div>
                )) : <div className="notice info"><Icon name="book" size={14} /><span>Isotope detail has not yet been curated for this element. Most elements have several isotopes; this dataset highlights well-known ones.</span></div>}
              </Section>
            </>
          )}

          {tab === "Compounds" && (
            <Section title="Notable compounds">
              {prof && prof.compounds ? (
                <div className="chips">{prof.compounds.map(f => {
                  const comp = window.CHEM_COMPOUNDS.list.find(c => c.formula.replace(/[₀-₉]/g, m => "0123456789"["₀₁₂₃₄₅₆₇₈₉".indexOf(m)]) === f || c.key === f);
                  return <span key={f} className={"chip" + (comp ? " link" : "")} onClick={() => comp && openCompound(comp.key)}>{comp ? comp.formula : f}{comp ? ` · ${comp.name}` : ""}</span>;
                })}</div>
              ) : <div className="notice info"><Icon name="flask" size={14} /><span>Compound list not yet curated for this element.</span></div>}
              <div className="notice info" style={{ marginTop: 12 }}><Icon name="flask" size={14} /><span>Open the <b style={{cursor:"pointer", color:"var(--accent)"}} onClick={() => setView("compound")}>Compounds</b> view for ball-and-stick models and molecular data.</span></div>
            </Section>
          )}

          {tab === "Uses" && (
            <Section title="Real-world uses">
              {prof && prof.commonUses ? <ul className="ul-list">{(prof.uses || prof.commonUses).map((u, i) => <li key={i}>{u}</li>)}</ul>
                : <div className="notice info"><Icon name="apps" size={14} /><span>Application notes not yet curated for this element.</span></div>}
              {prof && prof.appearance && <div style={{ marginTop: 14 }}><div style={{ fontSize: 11, color: "var(--text-faint)", marginBottom: 4 }}>Typical appearance</div><div className="summary-txt">{prof.appearance}</div></div>}
            </Section>
          )}

          {tab === "Safety" && (
            <Section title="Safety & hazards">
              {prof && prof.hazards ? (
                <>
                  <ul className="ul-list warn">{prof.hazards.map((h, i) => <li key={i}>{h}</li>)}</ul>
                  <div className="notice warn" style={{ marginTop: 14 }}><Icon name="spark" size={14} /><span>Educational safety awareness only — not handling or laboratory instructions. Always follow professional guidance with real materials.</span></div>
                </>
              ) : <div className="notice info"><Icon name="book" size={14} /><span>No specific hazards curated. Treat all unfamiliar substances with caution; this profile is educational only.</span></div>}
            </Section>
          )}

          {tab === "References" && <ReferencesTab el={el} />}

          {tab === "History" && (
            <Section title="Discovery">
              <div className="stat-grid">
                <Stat k="Discovery year" v={year == null ? null : (year < 0 ? `${-year} BCE (approx.)` : year)} />
                <Stat k="Credited to" v={by || "—"} wide />
              </div>
              {el.etymology && (
                <div className="edu-card" style={{ marginTop: 12 }}><div className="q"><Icon name="book" size={12} />Name origin</div><div className="a">{el.etymology}</div></div>
              )}
              <div className="notice info" style={{ marginTop: 12 }}><Icon name="clock" size={14} /><span>{year != null && year < 0 ? "Known since antiquity — exact discovery date is not recorded." : "Discovery dates reflect the first isolation or identification commonly credited in the literature."}</span></div>
            </Section>
          )}
        </div>
      </div>
    </aside>
  );
}

/* ---------------- property radar for compare ---------------- */
function RadarCompare({ els }) {
  const metrics = [
    { k: "electronegativity", label: "Electroneg." },
    { k: "atomicRadiusPm", label: "Radius" },
    { k: "ionizationEnergyKjMol", label: "Ionisation" },
    { k: "meltingPointK", label: "Melting" },
    { k: "density", label: "Density" },
    { k: "atomicMass", label: "Mass" },
  ];
  const N = metrics.length, S = 340, cx = S / 2, cy = S / 2, R = S / 2 - 52;
  const ang = i => (-90 + i * 360 / N) * Math.PI / 180;
  const bounds = metrics.map(m => fieldBounds(m.k));
  const norm = (i, v) => v == null ? 0 : Math.max(0.02, Math.min(1, (v - bounds[i].min) / ((bounds[i].max - bounds[i].min) || 1)));
  const ringPts = t => metrics.map((m, i) => { const a = ang(i); return [cx + R * t * Math.cos(a), cy + R * t * Math.sin(a)]; });
  const poly = pts => pts.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");

  return (
    <div className="radar-block">
      <svg viewBox={`0 0 ${S} ${S}`} className="radar-svg">
        {[0.25, 0.5, 0.75, 1].map((t, i) => (
          <polygon key={i} points={poly(ringPts(t))} fill="none" stroke="rgba(120,160,220,0.12)" strokeWidth="1" />
        ))}
        {metrics.map((m, i) => {
          const a = ang(i), ex = cx + R * Math.cos(a), ey = cy + R * Math.sin(a);
          const lx = cx + (R + 22) * Math.cos(a), ly = cy + (R + 22) * Math.sin(a);
          return (
            <g key={i}>
              <line x1={cx} y1={cy} x2={ex} y2={ey} stroke="rgba(120,160,220,0.14)" />
              <text x={lx} y={ly} textAnchor={Math.abs(lx - cx) < 6 ? "middle" : lx > cx ? "start" : "end"} dominantBaseline="middle" className="radar-axis">{m.label}</text>
            </g>
          );
        })}
        {els.map((e, ei) => {
          const c = Util.catColor(e.category);
          const pts = metrics.map((m, i) => { const a = ang(i), t = norm(i, e[m.k]); return [cx + R * t * Math.cos(a), cy + R * t * Math.sin(a)]; });
          return (
            <g key={e.atomicNumber} className="radar-poly" style={{ "--rc": c, animationDelay: (ei * 90) + "ms" }}>
              <polygon points={poly(pts)} fill={hexA(c, 0.16)} stroke={c} strokeWidth="2" />
              {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="2.6" fill={c} />)}
            </g>
          );
        })}
      </svg>
      <div className="radar-legend">
        {els.map(e => <span key={e.atomicNumber} className="radar-leg"><i style={{ background: Util.catColor(e.category) }} />{e.symbol}</span>)}
      </div>
    </div>
  );
}

/* ---------------- compare view (center) ---------------- */
function CompareView({ compare, onSelect, onRemove, onSearch }) {
  const els = compare.map(z => window.CHEM.byNumber[z]);
  if (els.length === 0) return (
    <div className="viz-stage"><div className="compare-empty">
      <Icon name="compare" size={40} style={{ color: "var(--text-faint)" }} />
      <div style={{ fontSize: 15, color: "var(--text-dim)" }}>Compare 2–4 elements side by side</div>
      <p style={{ maxWidth: 320, fontSize: 12.5, lineHeight: 1.5 }}>Turn on <b style={{color:"var(--text)"}}>Compare mode</b> and click tiles, use the “Compare” button on any element, or <b style={{ color: "var(--accent)", cursor: "pointer" }} onClick={onSearch}>search</b> to add elements.</p>
      <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
        {[["C", "Si"], ["Na", "K"], ["Fe", "Cu"]].map(pair => (
          <button key={pair.join()} className="minibtn" onClick={() => pair.forEach(s => onSelect(window.CHEM.bySymbol[s].atomicNumber, true))}>
            {pair[0]} vs {pair[1]}
          </button>
        ))}
      </div>
    </div></div>
  );

  const rows = [
    ["Atomic number", e => e.atomicNumber, e => e.atomicNumber],
    ["Atomic mass", e => Util.fmt(e.atomicMass) + " u", e => e.atomicMass],
    ["Category", e => Util.catLabel(e.category)],
    ["Group · Period", e => `${e.group ?? "—"} · ${e.period}`],
    ["Block", e => e.block],
    ["Phase (STP)", e => e.phaseAtSTP],
    ["Config", e => e.electronConfigShort || e.electronConfiguration],
    ["Valence e⁻", e => e.valenceElectrons, e => e.valenceElectrons],
    ["Electronegativity", e => e.electronegativity ?? "—", e => e.electronegativity],
    ["Atomic radius", e => e.atomicRadiusPm != null ? e.atomicRadiusPm + " pm" : "—", e => e.atomicRadiusPm],
    ["Ionization", e => e.ionizationEnergyKjMol != null ? e.ionizationEnergyKjMol + " kJ/mol" : "—", e => e.ionizationEnergyKjMol],
    ["Melting pt", e => e.meltingPointK != null ? e.meltingPointK + " K" : "—", e => e.meltingPointK],
    ["Density", e => e.density != null ? Util.fmt(e.density) + " g/cm³" : "—", e => e.density],
    ["Oxidation", e => { const p = Util.profile(e.symbol); return p ? p.oxidationStates.join(", ") : "—"; }],
    ["Discovered", e => { const y = Util.discoveryYear(e.symbol); return y == null ? "—" : (y < 0 ? `${-y} BCE` : y); }, e => Util.discoveryYear(e.symbol)],
  ];
  // precompute winner / loser index per comparable row (only when 2+ distinct values)
  const rowCmp = rows.map(([, , cmp]) => {
    if (!cmp || els.length < 2) return null;
    const vs = els.map(cmp);
    const valid = vs.filter(v => v != null);
    if (valid.length < 2) return null;
    const hi = Math.max(...valid), lo = Math.min(...valid);
    if (hi === lo) return null;
    return { hi, lo, vs };
  });

  const TREND_METRICS = [
    { key: "electronegativity", label: "Electronegativity", unit: "Pauling", reverse: false },
    { key: "atomicRadiusPm", label: "Atomic radius", unit: "pm", reverse: false },
    { key: "ionizationEnergyKjMol", label: "Ionization energy", unit: "kJ/mol", reverse: false },
    { key: "meltingPointK", label: "Melting point", unit: "K", reverse: false },
    { key: "density", label: "Density", unit: "g/cm³", reverse: false },
  ];

  return (
    <div className="viz-stage">
      <div className="compare-stage">
        <div className="compare-grid" style={{ gridAutoColumns: `minmax(210px, ${els.length <= 2 ? "320px" : "1fr"})` }}>
          {els.map((e, colIdx) => {
            const c = Util.catColor(e.category);
            return (
              <div className="compare-col" key={e.atomicNumber} style={{ "--cc-c": c }}>
                <div className="cc-head" style={{ background: hexA(c, 0.1) }}>
                  <span className="cc-watermark" style={{ "--cc-c": c }}>{e.symbol}</span>
                  <div className="cc-rm" onClick={() => onRemove(e.atomicNumber)}><Icon name="close" size={14} /></div>
                  <div className="cc-sym" style={{ color: "#fff" }}>{e.symbol}</div>
                  <div className="cc-name">{e.name}</div>
                  <span className="cat-pill" style={{ "--cat": c, marginTop: 8 }}><span className="d" />{Util.catLabel(e.category)}</span>
                </div>
                {rows.map(([k, fn], ri) => {
                  const cmp = rowCmp[ri];
                  let vcls = "cr-v";
                  if (cmp) { const v = cmp.vs[colIdx]; if (v === cmp.hi) vcls += " win"; else if (v === cmp.lo) vcls += " lose"; }
                  return <div className="compare-row" key={k}><span className="cr-k">{k}</span><span className={vcls}>{String(fn(e))}</span></div>;
                })}
              </div>
            );
          })}
        </div>

        <div className="cmp-analysis">
          <div className="hs-head"><span className="hs-k">ANALYSIS</span><h2>Periodic trend comparison</h2><span className="hs-line" /></div>
          <div className="cmp-analysis-grid">
            <aside className="cmp-radar-card">
              <div className="cra-h"><Icon name="trend" size={13} />Property radar</div>
              <RadarCompare els={els} />
              <div className="cra-note">Each axis is normalised across all 118 elements — the outer edge is the table maximum, the centre its minimum.</div>
            </aside>
            <div className="trend-charts">
            {TREND_METRICS.map(m => {
              const vals = els.map(e => e[m.key]);
              const valid = vals.filter(v => v != null);
              const min = Math.min(...valid), max = Math.max(...valid);
              const leadIdx = vals.reduce((bi, v, i) => (v != null && (vals[bi] == null || v > vals[bi]) ? i : bi), 0);
              return (
                <div className="trend-chart" key={m.key}>
                  <div className="tc-head">{m.label}<span>{m.unit}</span></div>
                  {els.map((e, i) => {
                    const v = vals[i], c = Util.catColor(e.category);
                    const t = v == null ? 0 : (max === min ? 1 : (v - min) / (max - min));
                    return (
                      <div className={"tc-row" + (i === leadIdx && v != null ? " lead" : "")} key={e.atomicNumber}>
                        <span className="tc-sym" style={{ color: c }}>{e.symbol}</span>
                        <div className="tc-track"><div className="tc-fill" style={{ width: v == null ? 0 : Math.max(4, 8 + t * 92) + "%", background: c }} /></div>
                        <span className="tc-val">{v == null ? "—" : Util.fmt(v)}</span>
                      </div>
                    );
                  })}
                </div>
              );
            })}
            </div>
          </div>

          <div className="home-law" style={{ marginTop: 18 }}>
            <div className="law-card">
              <h3>Across a period →</h3>
              <Formula block><i>Z</i><Sub>eff</Sub> ↑ ⟹ <i>r</i><Sub>atomic</Sub> ↓</Formula>
              <p>Protons are added to the same shell, so effective nuclear charge rises and pulls electrons inward. Atoms shrink while <b>electronegativity</b> and <b>ionization energy</b> climb.</p>
            </div>
            <div className="law-card">
              <h3>Down a group ↓</h3>
              <Formula block><i>n</i> ↑ ⟹ <i>r</i><Sub>atomic</Sub> ↑</Formula>
              <p>Each period adds a new principal shell further from the nucleus, and inner electrons shield the charge. Atoms grow; ionization energy and electronegativity fall.</p>
            </div>
            <div className="law-card">
              <h3>Coulombic attraction</h3>
              <Formula block><i>F</i> ∝ <Frac n={<><i>Z</i><Sub>eff</Sub> · <i>e</i><Sup>2</Sup></>} d={<><i>r</i><Sup>2</Sup></>} /></Formula>
              <p>Every trend traces back to the electrostatic pull between the nucleus and its electrons. Stronger, closer attraction means tighter binding — higher ionization energy and melting point.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { DetailPanel, CompareView, MiniShellDiagram, Section, Stat });
