/* =====================================================================
   comp_shell.jsx — utilities, icons, command bar, search, help
   ===================================================================== */

/* ---------------- utilities ---------------- */
const Util = {
  clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
  hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; },
  rgb2hex(r, g, b) { return "#" + [r, g, b].map(x => Math.round(Util.clamp(x,0,255)).toString(16).padStart(2, "0")).join(""); },
  ramp(stops, t) {
    t = Util.clamp(t, 0, 1);
    const seg = t * (stops.length - 1);
    const i = Math.min(Math.floor(seg), stops.length - 2);
    const f = seg - i;
    const a = Util.hex2rgb(stops[i]), b = Util.hex2rgb(stops[i + 1]);
    return Util.rgb2hex(a[0]+(b[0]-a[0])*f, a[1]+(b[1]-a[1])*f, a[2]+(b[2]-a[2])*f);
  },
  catColor: (cat) => (window.CHEM.CAT[cat] || window.CHEM.CAT.unknown).color,
  catLabel: (cat) => (window.CHEM.CAT[cat] || window.CHEM.CAT.unknown).label,
  fmt(v, dp) {
    if (v === null || v === undefined) return null;
    if (typeof v !== "number") return v;
    if (dp !== undefined) return v.toFixed(dp);
    return (Math.abs(v) < 1 && v !== 0) ? v.toPrecision(3) : (v % 1 === 0 ? v.toString() : v.toFixed(2));
  },
  phaseAt(el, T) {
    const mp = el.meltingPointK, bp = el.boilingPointK;
    if (mp == null && bp == null) return el.phaseAtSTP || "unknown";
    if (mp != null && T < mp) return "solid";
    if (bp != null && T >= bp) return "gas";
    if (mp != null && bp != null && T >= mp && T < bp) return "liquid";
    if (mp != null && T >= mp) return "liquid";
    return el.phaseAtSTP || "unknown";
  },
  phaseColor: { solid: "#54aeff", liquid: "#46d4e0", gas: "#ff7b72", unknown: "#7d8590" },
  blockColor: { s: "#FF7B72", p: "#6BE08A", d: "#54AEFF", f: "#F087C0" },
  discoveryYear(sym) { const d = window.CHEM_DATA.DISCOVERY[sym]; return Array.isArray(d) ? d[0] : (d ?? null); },
  discoveredBy(sym) { const d = window.CHEM_DATA.DISCOVERY[sym]; return Array.isArray(d) ? d[1] : null; },
  profile(sym) { return window.CHEM_DATA.PROFILES[sym] || null; },
};

/* ---------------- icon set ---------------- */
function Icon({ name, size = 16, style }) {
  const p = {
    search: "M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3",
    table: "M3 3h18v18H3zM3 9h18M9 3v18",
    atom: "ATOM",
    orbital: "M12 12m-2 0a2 2 0 104 0 2 2 0 10-4 0 M3 12h4M17 12h4M12 3v4M12 17v4",
    trend: "M3 17l6-6 4 4 8-8M21 7v6M21 7h-6",
    compare: "M9 3v18M4 7h5M4 12h5M4 17h5M15 3v18M15 8h5M15 13h5",
    compound: "MOL",
    apps: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    help: "M12 22a10 10 0 100-20 10 10 0 000 20zM9.5 9a2.5 2.5 0 014.8.9c0 1.7-2.5 2.5-2.5 2.5M12 17h.01",
    theme: "M12 3a9 9 0 109 9c-5 0-9-4-9-9z",
    star: "M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6L12 17l-5.3 2.6 1.1-6L3.4 9.4l6-.8z",
    close: "M6 6l12 12M18 6L6 18",
    plus: "M12 5v14M5 12h14",
    minus: "M5 12h14",
    reset: "M3 12a9 9 0 109-9 M3 12v-5M3 12h5",
    tag: "M3 12l9-9 9 9-9 9z",
    filter: "M3 5h18l-7 8v6l-4 2v-8z",
    temp: "M14 14V5a2 2 0 10-4 0v9a4 4 0 104 0z",
    clock: "M12 22a10 10 0 100-20 10 10 0 000 20zM12 7v5l3 2",
    book: "M4 5a2 2 0 012-2h12v18H6a2 2 0 01-2-2z M8 3v18",
    flask: "M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3",
    spark: "M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18",
    chevron: "M9 6l6 6-6 6",
    grid: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z",
    label: "M3 7h12l5 5-5 5H3z M3 7v10",
    eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z M12 12m-3 0a3 3 0 106 0 3 3 0 10-6 0",
    quiz: "M9.1 9a2.9 2.9 0 015.6 1c0 2-2.9 2.6-2.9 2.6M12 17h.01M4 5h16v12a2 2 0 01-2 2H8l-4 3z",
    units: "M4 7h16M4 12h10M4 17h7M18 14l3 3-3 3",
    route: "M5 19a2 2 0 100-4 2 2 0 000 4zM19 9a2 2 0 100-4 2 2 0 000 4zM7 17h6a4 4 0 004-4V9",
    home: "M3 11l9-8 9 8M5 10v10a1 1 0 001 1h12a1 1 0 001-1V10",
    link: "M9 15l6-6M11 6l1-1a4 4 0 015.66 5.66l-1 1M13 18l-1 1a4 4 0 01-5.66-5.66l1-1",
    check: "M5 13l4 4L19 7",
  }[name];

  if (p === "ATOM") return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" style={style}>
      <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
      <ellipse cx="12" cy="12" rx="10" ry="4.2" />
      <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)" />
    </svg>
  );
  if (p === "MOL") return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" style={style}>
      <circle cx="6" cy="7" r="2.4" /><circle cx="18" cy="7" r="2.4" /><circle cx="12" cy="17" r="2.6" />
      <path d="M7.6 8.6L10.5 15M16.4 8.6L13.5 15" />
    </svg>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={style}>
      <path d={p} />
    </svg>
  );
}

/* ---------------- accessibility: focus trap for modal dialogs ---------------- */
function trapFocus(container, e) {
  if (e.key !== "Tab" || !container) return;
  const f = container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

/* ---------------- command bar ---------------- */
const VIEWS = [
  { id: "home",     label: "Home",       icon: "home" },
  { id: "table",    label: "Table",      icon: "table" },
  { id: "atom",     label: "Atom 3D",    icon: "atom" },
  { id: "orbital",  label: "Orbitals",   icon: "orbital" },
  { id: "compound", label: "Compounds",  icon: "compound" },
  { id: "reaction", label: "React",      icon: "flask" },
  { id: "compare",  label: "Compare",    icon: "compare" },
  { id: "apps",     label: "Real-world", icon: "apps" },
  { id: "timeline", label: "Timeline",   icon: "clock" },
  { id: "quiz",     label: "Quiz",       icon: "quiz" },
];

function CommandBar({ view, setView, onSearch, onHelp, onTour, onSaved, savedCount, compareCount }) {
  const [unitsOpen, setUnitsOpen] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const doShare = () => {
    const url = location.href;
    const ok = () => { setCopied(true); const s = document.getElementById("a11y-status"); if (s) s.textContent = "Link copied to clipboard"; setTimeout(() => setCopied(false), 1700); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(ok).catch(() => fallbackCopy(url, ok));
    } else fallbackCopy(url, ok);
  };
  const fallbackCopy = (text, ok) => {
    try { const t = document.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); document.execCommand("copy"); document.body.removeChild(t); ok(); } catch (e) {}
  };
  const navRef = React.useRef(null);
  const [pill, setPill] = React.useState({ x: 0, w: 0, show: false });
  React.useLayoutEffect(() => {
    const sync = () => {
      const nav = navRef.current; if (!nav) return;
      const a = nav.querySelector(".viewtab.active");
      if (a) setPill({ x: a.offsetLeft, w: a.offsetWidth, show: true });
      else setPill(p => ({ ...p, show: false }));
    };
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, [view]);
  React.useEffect(() => {
    if (!unitsOpen) return;
    const h = () => setUnitsOpen(false);
    window.addEventListener("click", h);
    return () => window.removeEventListener("click", h);
  }, [unitsOpen]);
  return (
    <header className="cmdbar">
      <div className="brand" onClick={() => setView("home")} style={{ cursor: "pointer" }}>
        <div className="brand-mark"><span className="brand-dot" /></div>
        <div className="brand-name">Periodic Intelligence Lab<small>INTERACTIVE ATLAS OF MATTER</small></div>
      </div>

      <div className="cmd-search" onClick={onSearch} role="button" tabIndex={0}
           aria-label="Search elements, properties and compounds" aria-keyshortcuts="/"
           onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSearch(); } }}>
        <Icon name="search" size={15} style={{ color: "var(--text-faint)" }} />
        <input readOnly tabIndex={-1} aria-hidden="true" placeholder="Search elements, properties, compounds…" />
        <span className="kbd">/</span>
      </div>

      <nav className="viewtabs" ref={navRef} aria-label="Views">
        <span className="vt-pill" style={{ transform: `translateX(${pill.x}px)`, width: pill.w, opacity: pill.show ? 1 : 0 }} />
        {VIEWS.map(v => (
          <button key={v.id} className={"viewtab" + (view === v.id ? " active" : "")} onClick={() => setView(v.id)}
                  aria-current={view === v.id ? "page" : undefined}>
            <Icon name={v.icon} size={14} style={{ className: "ico" }} />
            <span className="vt-label">{v.label}{v.id === "compare" && compareCount > 0 ? ` · ${compareCount}` : ""}</span>
          </button>
        ))}
      </nav>

      <div className="cmd-actions">
        <button className={"iconbtn" + (copied ? " on" : "")} title={copied ? "Link copied" : "Copy shareable link"} aria-label="Copy a shareable link to this view" onClick={doShare}><Icon name={copied ? "check" : "link"} /></button>
        <button className="iconbtn has-badge" title="Saved elements" aria-label={`Saved elements${savedCount > 0 ? ", " + savedCount : ""}`} onClick={onSaved}><Icon name="star" />{savedCount > 0 && <span className="ib-badge">{savedCount}</span>}</button>
        <button className="iconbtn" title="Guided tour" aria-label="Start guided tour" onClick={onTour}><Icon name="route" /></button>
        <div style={{ position: "relative" }}>
          <button className={"iconbtn" + (unitsOpen ? " on" : "")} title="Units" onClick={e => { e.stopPropagation(); setUnitsOpen(o => !o); }}><Icon name="units" /></button>
          {unitsOpen && <UnitsPopover onClose={() => setUnitsOpen(false)} />}
        </div>
        <button className="iconbtn" title="Help & shortcuts (?)" onClick={onHelp}><Icon name="help" /></button>
      </div>
    </header>
  );
}

/* ---------------- smart search ---------------- */
function runSearch(q) {
  const els = window.CHEM.ELEMENTS;
  q = q.trim().toLowerCase();
  if (!q) return [];
  // semantic phrases
  const sem = [
    { test: ["most electronegative"], fn: e => e.electronegativity, sort: -1 },
    { test: ["noble gas", "noble gases"], fn: e => e.category === "noble" },
    { test: ["radioactive", "synthetic"], fn: e => e.synthetic },
    { test: ["liquid"], fn: e => e.phaseAtSTP === "liquid" },
    { test: ["gas", "gases"], fn: e => e.phaseAtSTP === "gas" },
    { test: ["alkali metal", "alkali"], fn: e => e.category === "alkali" },
    { test: ["transition metal"], fn: e => e.category === "transition" },
    { test: ["metalloid"], fn: e => e.category === "metalloid" },
    { test: ["halogen"], fn: e => e.category === "halogen" },
    { test: ["lanthanide"], fn: e => e.category === "lanthanide" },
    { test: ["actinide"], fn: e => e.category === "actinide" },
    { test: ["human body", "biological", "in the body"], fn: e => ["C","H","O","N","Ca","P","K","S","Na","Cl","Mg","Fe","Zn","I"].includes(e.symbol) },
    { test: ["battery", "batteries"], fn: e => window.CHEM_DATA.APPLICATIONS["Batteries & energy storage"].includes(e.symbol) },
    { test: ["semiconductor"], fn: e => window.CHEM_DATA.APPLICATIONS["Semiconductors"].includes(e.symbol) },
    { test: ["after 1900", "modern"], fn: e => (Util.discoveryYear(e.symbol) || 0) > 1900 },
    { test: ["2 valence", "two valence"], fn: e => e.valenceElectrons === 2 },
  ];
  for (const s of sem) {
    if (s.test.some(t => q.includes(t))) {
      let r = els.filter(s.fn);
      if (s.sort) r = r.slice().sort((a, b) => ((b.electronegativity||0) - (a.electronegativity||0)) * (s.sort > 0 ? 1 : 1));
      if (s.test.includes("most electronegative")) r = els.filter(e=>e.electronegativity!=null).sort((a,b)=>b.electronegativity-a.electronegativity);
      return r.slice(0, 30);
    }
  }
  // compound match
  const comp = window.CHEM_COMPOUNDS.list.find(c => c.key.toLowerCase() === q.replace(/[₀-₉]/g, m => "0123456789"["₀₁₂₃₄₅₆₇₈₉".indexOf(m)]) || c.name.toLowerCase().includes(q));
  // direct element match
  let r = els.filter(e =>
    e.name.toLowerCase().includes(q) ||
    e.symbol.toLowerCase() === q ||
    String(e.atomicNumber) === q ||
    Util.catLabel(e.category).toLowerCase().includes(q)
  );
  r.sort((a, b) => {
    const ax = a.symbol.toLowerCase() === q ? 0 : a.name.toLowerCase().startsWith(q) ? 1 : 2;
    const bx = b.symbol.toLowerCase() === q ? 0 : b.name.toLowerCase().startsWith(q) ? 1 : 2;
    return ax - bx || a.atomicNumber - b.atomicNumber;
  });
  return r.slice(0, 30);
}

const SEARCH_HINTS = ["most electronegative", "noble gases", "radioactive", "in the human body", "batteries", "semiconductors", "liquid", "discovered after 1900"];

function runCompoundSearch(q) {
  q = (q || "").trim().toLowerCase();
  if (!q || !window.CHEM_COMPOUNDS) return [];
  const norm = s => s.replace(/[₀-₉]/g, m => "0123456789"["₀₁₂₃₄₅₆₇₈₉".indexOf(m)]).toLowerCase();
  return window.CHEM_COMPOUNDS.list.filter(c =>
    c.name.toLowerCase().includes(q) || norm(c.formula).includes(q) || (c.key || "").toLowerCase().includes(q)
  ).slice(0, 8);
}

function SearchOverlay({ onClose, onPick, onPickCompound }) {
  const [q, setQ] = React.useState("");
  const [cur, setCur] = React.useState(0);
  const inputRef = React.useRef(null);
  const results = React.useMemo(() => runSearch(q), [q]);
  const comps = React.useMemo(() => runCompoundSearch(q), [q]);
  React.useEffect(() => { inputRef.current && inputRef.current.focus(); }, []);
  React.useEffect(() => { setCur(0); }, [q]);

  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setCur(c => Math.min(c + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setCur(c => Math.max(c - 1, 0)); }
    else if (e.key === "Enter") { if (results[cur]) onPick(results[cur].atomicNumber); else if (comps[0]) onPickCompound(comps[0].key); }
    else if (e.key === "Escape") { onClose(); }
  };

  const both = results.length > 0 && comps.length > 0;
  const modalRef = React.useRef(null);
  return (
    <div className="overlay" onClick={onClose}>
      <div className="search-modal" ref={modalRef} role="dialog" aria-modal="true" aria-label="Search elements and compounds"
           onClick={e => e.stopPropagation()} onKeyDown={e => trapFocus(modalRef.current, e)}>
        <div className="search-input-row">
          <Icon name="search" size={20} style={{ color: "var(--accent)" }} />
          <input ref={inputRef} value={q} onChange={e => setQ(e.target.value)} onKeyDown={onKey}
                 placeholder="Try “most electronegative”, “noble gases”, “Fe”, “8”, “water”…" />
          <span className="kbd">ESC</span>
        </div>
        {!q && (
          <div className="search-hints">
            {SEARCH_HINTS.map(h => <div key={h} className="search-hint" onClick={() => setQ(h)}>{h}</div>)}
          </div>
        )}
        <div className="search-results">
          {q && results.length === 0 && comps.length === 0 && <div className="sr-empty">No matches. Try an element name, symbol, atomic number, category, a compound like “water”, or a phrase like “radioactive”.</div>}
          {both && <div className="sr-group-label">Elements · {results.length}</div>}
          {results.map((e, i) => (
            <div key={e.atomicNumber} className={"sr-item" + (i === cur ? " cursor" : "")} style={{ "--i": i }}
                 onMouseEnter={() => setCur(i)} onClick={() => onPick(e.atomicNumber)}>
              <div className="sr-badge" style={{ "--el-c": Util.catColor(e.category) }}>
                <span className="b-sym">{e.symbol}</span><span className="b-num">{e.atomicNumber}</span>
              </div>
              <div className="sr-text">
                <div className="sr-name">{e.name}</div>
                <div className="sr-meta">{Util.catLabel(e.category)} · {e.phaseAtSTP} · {Util.fmt(e.atomicMass)} u</div>
              </div>
            </div>
          ))}
          {comps.length > 0 && <div className="sr-group-label">Compounds · {comps.length}</div>}
          {comps.map((c, i) => (
            <div key={c.key} className="sr-comp" style={{ "--i": results.length + i }} onClick={() => onPickCompound(c.key)}>
              <div className="sr-comp-badge">{c.formula}</div>
              <div className="sr-text">
                <div className="sr-name">{c.name}</div>
                <div className="sr-meta">{c.bondType} · {c.molarMass} · open in Compounds</div>
              </div>
            </div>
          ))}
        </div>
        <div className="search-foot">
          <span><span className="kbd">↑</span><span className="kbd">↓</span> navigate</span>
          <span><span className="kbd">↵</span> open</span>
          <span>{results.length + comps.length} result{results.length + comps.length === 1 ? "" : "s"}</span>
        </div>
      </div>
    </div>
  );
}

/* ---------------- saved / bookmarks panel ---------------- */
function SavedPanel({ bookmarks, toggleBookmark, onClose, onPick }) {
  const list = [...bookmarks].map(z => window.CHEM.byNumber[z]).filter(Boolean).sort((a, b) => a.atomicNumber - b.atomicNumber);
  return (
    <>
      <div style={{ position: "fixed", inset: 0, zIndex: 69, background: "rgba(3,6,12,0.5)", backdropFilter: "blur(4px)", WebkitBackdropFilter: "blur(4px)", animation: "fade .15s ease" }} onClick={onClose} />
      <div className="saved-panel">
        <div className="saved-head">
          <Icon name="star" size={16} style={{ color: "var(--warn)" }} />
          <h3>Saved elements</h3>
          <span className="saved-count">{list.length}</span>
          <button className="iconbtn sm" onClick={onClose}><Icon name="close" size={14} /></button>
        </div>
        {list.length === 0 ? (
          <div className="saved-empty">
            <Icon name="star" size={34} style={{ color: "var(--text-faint)" }} />
            <p>No saved elements yet. Open any element and press <b style={{ color: "var(--text)" }}>Save</b> (or ★) to build your collection here.</p>
          </div>
        ) : (
          <div className="saved-body">
            {list.map((e, i) => (
              <div key={e.atomicNumber} className="saved-item" style={{ "--el-c": Util.catColor(e.category), "--i": i }} onClick={() => onPick(e.atomicNumber)}>
                <div className="saved-badge" style={{ "--el-c": Util.catColor(e.category) }}><span className="b-sym">{e.symbol}</span><span className="b-num">{e.atomicNumber}</span></div>
                <div className="saved-text"><div className="s-name">{e.name}</div><div className="s-meta">{Util.catLabel(e.category)} · {e.phaseAtSTP}</div></div>
                <button className="saved-rm" title="Remove" onClick={ev => { ev.stopPropagation(); toggleBookmark(e.atomicNumber); }}><Icon name="close" size={13} /></button>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

/* ---------------- help modal ---------------- */
const SHORTCUTS = [
  ["/", "Focus search"], ["Esc", "Close panel or overlay"], ["← → ↑ ↓", "Move between elements"],
  ["C", "Add selected element to compare"], ["T", "Cycle trend layers"], ["?", "Show this help"],
];
function HelpModal({ onClose }) {
  const ref = React.useRef(null);
  React.useEffect(() => { ref.current && ref.current.focus(); }, []);
  return (
    <div className="overlay" onClick={onClose}>
      <div className="help-modal" ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Guide and keyboard shortcuts"
           onClick={e => e.stopPropagation()} onKeyDown={e => trapFocus(ref.current, e)}>
        <div className="help-head">
          <h3>Guide & Shortcuts</h3>
          <button className="iconbtn" onClick={onClose}><Icon name="close" /></button>
        </div>
        <div className="help-body">
          <h5>Keyboard shortcuts</h5>
          {SHORTCUTS.map(([k, d]) => (
            <div className="kb-row" key={k}><span>{d}</span><span className="kbd">{k}</span></div>
          ))}
          <h5>View modes</h5>
          <div className="summary-txt" style={{ marginBottom: 8 }}>
            <b style={{color:"var(--text)"}}>Table</b> — explore all 118 elements and recolor them by any scientific layer from the left panel.<br/>
            <b style={{color:"var(--text)"}}>Atom 3D</b> — a simplified shell model of the selected element you can rotate and zoom.<br/>
            <b style={{color:"var(--text)"}}>Orbitals</b> — the electron configuration drawn as filled orbital boxes.<br/>
            <b style={{color:"var(--text)"}}>Compounds</b> — guided ball-and-stick profiles of common molecules.<br/>
            <b style={{color:"var(--text)"}}>Compare</b> — line up 2–4 elements side by side.<br/>
            <b style={{color:"var(--text)"}}>Real-world</b> — elements grouped by where they matter in industry and life.
          </div>
          <h5>About the data</h5>
          <div className="notice info" style={{ marginTop: 4 }}>
            <Icon name="book" size={14} style={{ color: "var(--text-dim)" }} />
            <span>Values are standard educational reference figures (IUPAC-style naming, standard atomic weights, common trend datasets). Where a value is unknown it reads “Data unavailable.” Visual models such as the shell atom are simplified for clarity, not exact quantum mechanics.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { Util, Icon, CommandBar, SearchOverlay, SavedPanel, HelpModal, VIEWS });
