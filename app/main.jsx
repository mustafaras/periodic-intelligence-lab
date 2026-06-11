/* =====================================================================
   main.jsx — application shell, state, keyboard, layout router
   ===================================================================== */
const { useState, useEffect, useMemo, useRef, useCallback } = React;
const TREND_KEYS = ["electronegativity", "atomicRadiusPm", "ionizationEnergyKjMol", "meltingPointK", "density"];
const VIEW_ORDER = ["home", "table", "atom", "orbital", "compound", "reaction", "compare", "apps", "timeline", "quiz"];
const INTRO_PARTICLES = Array.from({ length: 44 }, (_, i) => {
  const ang = (i / 44) * Math.PI * 2 + Math.random() * 0.5, dist = 130 + Math.random() * 250;
  const cols = ["#54aeff", "#46d4e0", "#b197fc", "#6be08a"];
  return { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist, c: cols[i % cols.length] };
});

// position lookup for keyboard navigation
const POS = {};
window.CHEM.ELEMENTS.forEach(e => { POS[e.x + "," + e.y] = e.atomicNumber; });

function loadState() {
  try { return JSON.parse(localStorage.getItem("pil-state") || "{}"); } catch (e) { return {}; }
}

/* ---- A4 · URL state — deep-linkable, shareable views ---- */
function readURLState() {
  const s = {};
  try {
    const p = new URLSearchParams(location.search);
    const v = p.get("view"); if (v && VIEW_ORDER.includes(v)) s.view = v;
    const l = p.get("layer"); if (l && window.CHEM.LAYERS[l]) s.layer = l;
    const el = p.get("el"); if (el && window.CHEM.bySymbol[el]) s.selected = window.CHEM.bySymbol[el].atomicNumber;
    const c = p.get("compound"); if (c) s.compoundActive = c;
    const shape = p.get("shape"); if (shape === "classic" || shape === "radial") s.tableShape = shape;
    const tab = p.get("tab"); if (tab) s.detailTab = tab;
    const mode = p.get("mode"); if (mode === "shells" || mode === "orbital") s.atomMode = mode;
    const app = p.get("app"); if (app) s.appDomain = app;
    const cine = p.get("cine"); if (cine === "1" || cine === "true") s.cinematic = true;
    const rxn = p.get("rxn");
    if (rxn) {
      const pair = rxn.split(",").map(x => x.trim()).filter(Boolean).map(sym => window.CHEM.bySymbol[sym]).filter(Boolean).slice(0, 2);
      if (pair.length === 2) s.rxn = pair.map(e => e.atomicNumber);
    }
  } catch (e) {}
  return s;
}
function announce(msg) {
  const n = document.getElementById("a11y-status");
  if (n) n.textContent = msg;
}

function App() {
  const saved = useRef(loadState()).current;
  const urlInit = useRef(readURLState()).current;
  window.__pilURLState = urlInit;
  const [view, setView] = useState(urlInit.view || saved.view || "home");
  const [layer, setLayer] = useState(urlInit.layer || saved.layer || "category");
  const [selected, setSelected] = useState(urlInit.selected ?? saved.selected ?? 8);
  const [filter, setFilter] = useState(null);
  const [compareMode, setCompareMode] = useState(false);
  const [tableShape, setTableShape] = useState(urlInit.tableShape || saved.tableShape || "classic");
  const [compare, setCompare] = useState(saved.compare || []);
  const [temperature, setTemperature] = useState(saved.temperature ?? 298);
  const [timelineYear, setTimelineYear] = useState(saved.timelineYear ?? 2025);
  const [searchOpen, setSearchOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [explainAdv, setExplainAdv] = useState(false);
  const [compoundActive, setCompoundActive] = useState(urlInit.compoundActive || "H2O");
  const [hover, setHover] = useState(null);
  const [bookmarks, setBookmarks] = useState(new Set(saved.bookmarks || []));
  const [tour, setTour] = useState(false);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [intro, setIntro] = useState(!reduce);
  const [introOut, setIntroOut] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [viewDir, setViewDir] = useState("");
  const prevViewRef = useRef(view);
  const [rxn, setRxn] = useState(urlInit.rxn || [null, null]);

  // persist
  useEffect(() => {
    localStorage.setItem("pil-state", JSON.stringify({
      view, layer, selected, compare, temperature, timelineYear, bookmarks: [...bookmarks], tableShape,
    }));
  }, [view, layer, selected, compare, temperature, timelineYear, bookmarks]);

  // intro timing
  useEffect(() => {
    if (!intro) return;
    const t1 = setTimeout(() => setIntroOut(true), 1500);
    const t2 = setTimeout(() => setIntro(false), 2200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  // view-transition direction
  useEffect(() => {
    const a = VIEW_ORDER.indexOf(prevViewRef.current), b = VIEW_ORDER.indexOf(view);
    setViewDir(b > a ? "dir-right" : b < a ? "dir-left" : "");
    prevViewRef.current = view;
  }, [view]);

  const el = selected != null ? window.CHEM.byNumber[selected] : null;
  const layerMeta = window.CHEM.LAYERS[layer];
  const bounds = useMemo(() => layerMeta.kind === "trend" ? trendBounds(layer) : null, [layer]);
  const ctx = useMemo(() => ({ temperature, timelineYear, min: bounds && bounds.min, max: bounds && bounds.max }), [temperature, timelineYear, bounds]);

  // A4 · reflect state into the URL (shareable) + document title + screen-reader announce
  useEffect(() => {
    const p = new URLSearchParams();
    if (view && view !== "home") p.set("view", view);
    if (view === "table" && layer && layer !== "category") p.set("layer", layer);
    if (view === "table" && tableShape !== "classic") p.set("shape", tableShape);
    if (el && ["table", "atom", "orbital"].includes(view)) p.set("el", el.symbol);
    if (view === "compound" && compoundActive) p.set("compound", compoundActive);
    if (view === "atom" && urlInit.atomMode === "orbital") p.set("mode", "orbital");
    if (view === "atom" && urlInit.cinematic) p.set("cine", "1");
    if (view === "table" && urlInit.detailTab && el) p.set("tab", urlInit.detailTab);
    if (view === "apps" && urlInit.appDomain) p.set("app", urlInit.appDomain);
    if (view === "reaction" && rxn[0] != null && rxn[1] != null) {
      const a = window.CHEM.byNumber[rxn[0]], b = window.CHEM.byNumber[rxn[1]];
      if (a && b) p.set("rxn", `${a.symbol},${b.symbol}`);
    }
    const qs = p.toString();
    try { history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "")); } catch (e) {}
    const vName = ((window.VIEWS || []).find(v => v.id === view) || {}).label || "";
    let title = "Periodic Intelligence Lab — Interactive Atlas of Matter";
    if (el && ["table", "atom", "orbital"].includes(view)) title = `${el.name} (${el.symbol}) · ${vName} — Periodic Intelligence Lab`;
    else if (view !== "home") title = `${vName} — Periodic Intelligence Lab`;
    document.title = title;
    announce(el && ["table", "atom", "orbital"].includes(view) ? `${el.name}, ${vName} view` : `${vName || "Home"} view`);
  }, [view, layer, selected, compoundActive, el]);

  // A4 · back/forward navigation syncs app state
  useEffect(() => {
    const onPop = () => {
      const s = readURLState();
      window.__pilURLState = s;
      setView(s.view || "home");
      if (s.layer) setLayer(s.layer);
      if (s.selected != null) setSelected(s.selected);
      if (s.compoundActive) setCompoundActive(s.compoundActive);
      if (s.tableShape) setTableShape(s.tableShape);
      if (s.rxn) setRxn(s.rxn);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const filterFn = useMemo(() => {
    if (!filter) return null;
    const f = FILTER_CHIPS.find(c => c.id === filter);
    return f ? f.fn : null;
  }, [filter]);

  const compareSet = useMemo(() => new Set(compare), [compare]);

  const addCompare = useCallback(z => {
    setSelected(z);
    setCompare(arr => arr.includes(z) ? arr.filter(x => x !== z) : (arr.length >= 4 ? arr : [...arr, z]));
  }, []);

  const selectEl = useCallback((z, forceCompare) => {
    setSelected(z);
    setDetailOpen(true);
    if (forceCompare || compareModeRef.current) {
      setCompare(arr => arr.includes(z) ? arr : (arr.length >= 4 ? arr : [...arr, z]));
    }
  }, []);
  const compareModeRef = useRef(compareMode);
  compareModeRef.current = compareMode;

  const toggleBookmark = useCallback(z => {
    setBookmarks(s => { const n = new Set(s); n.has(z) ? n.delete(z) : n.add(z); return n; });
  }, []);

  const onHover = useCallback((e, ev) => setHover({ el: e, pos: { x: ev.clientX, y: ev.clientY } }), []);
  const onLeave = useCallback(() => setHover(null), []);

  const applyStep = useCallback(step => { setView("table"); setLayer(step.layer); setSelected(step.sel); }, []);
  const openCompound = useCallback(key => { setCompoundActive(key); setView("compound"); }, []);
  const pickFromAnyView = useCallback(sym => { const e = window.CHEM.bySymbol[sym]; if (e) { setSelected(e.atomicNumber); setView("table"); } }, []);

  // keyboard
  useEffect(() => {
    const onKey = (e) => {
      const typing = /input|textarea/i.test((e.target.tagName || ""));
      if (e.key === "/" && !typing) { e.preventDefault(); setSearchOpen(true); return; }
      if (e.key === "?" ) { setHelpOpen(h => !h); return; }
      if (e.key === "Escape") { if (searchOpen) setSearchOpen(false); else if (helpOpen) setHelpOpen(false); else setSelected(null); return; }
      if (typing) return;
      if (e.key.toLowerCase() === "c" && selectedRef.current != null) { addCompare(selectedRef.current); }
      else if (e.key.toLowerCase() === "t") {
        setLayer(l => { const i = TREND_KEYS.indexOf(l); return TREND_KEYS[(i + 1) % TREND_KEYS.length]; });
        setView("table");
      }
      else if (e.key.startsWith("Arrow") && selectedRef.current != null) {
        // simple Z±1 stepping in single-element 3D views
        if ((viewRef.current === "atom" || viewRef.current === "orbital") && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
          e.preventDefault();
          setSelected(Util.clamp(selectedRef.current + (e.key === "ArrowRight" ? 1 : -1), 1, 118));
          return;
        }
        e.preventDefault();
        const cur = window.CHEM.byNumber[selectedRef.current];
        if (!cur) return;
        const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        let { x, y } = cur;
        for (let s = 0; s < 20; s++) {
          x += dir[0]; y += dir[1];
          if (x < 1 || x > 18 || y < 1 || y > 10) break;
          if (POS[x + "," + y]) { setSelected(POS[x + "," + y]); break; }
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen, helpOpen, addCompare]);
  const selectedRef = useRef(selected); selectedRef.current = selected;
  const viewRef = useRef(view); viewRef.current = view;

  const showDetail = ["table", "atom", "orbital"].includes(view);
  const showLeft = view === "table";

  return (
    <div className="shell">
      <ParticleField />
      {intro && (
        <div className={"intro" + (introOut ? " out" : "")}>
          <div className="intro-particles">
            {INTRO_PARTICLES.map((p, i) => (
              <i key={i} style={{ "--px": p.x + "px", "--py": p.y + "px", "--i": i, background: p.c, boxShadow: `0 0 8px ${p.c}` }} />
            ))}
          </div>
          <div className="intro-mark">
            <div className="intro-ring" /><div className="intro-ring" style={{ animationDelay: "0.6s" }} /><div className="intro-ring" style={{ animationDelay: "1.2s" }} />
            <div className="intro-core" />
          </div>
          <h1>{"Periodic Intelligence Lab".split("").map((ch, i) => <span key={i} className="il" style={{ "--i": i }}>{ch === " " ? "\u00a0" : ch}</span>)}</h1>
          <p>Interactive Atlas of Matter</p>
        </div>
      )}

      <CommandBar view={view} setView={setView} onSearch={() => setSearchOpen(true)} onHelp={() => setHelpOpen(true)} onTour={() => setTour(true)} onSaved={() => setSavedOpen(true)} savedCount={bookmarks.size} compareCount={compare.length} />

      <div className={"body" + (detailOpen ? " detail-open" : "")}>
        {showLeft && <LayerPanel layer={layer} setLayer={setLayer} />}

        <main className="col-center" id="main-content">
          <div className={"view-swap " + viewDir} key={view}>
          {view === "home" && <HomeView setView={setView} onPickEl={pickFromAnyView} openCompound={openCompound} />}
          {view === "table" && (
            <>
              <FilterBar filter={filter} setFilter={setFilter} compareMode={compareMode} setCompareMode={setCompareMode} shape={tableShape} setShape={setTableShape} />
              {tableShape === "radial"
                ? <RadialTable selected={selected} compareSet={compareSet} layer={layer} ctx={ctx}
                               filterFn={filterFn} onSelect={selectEl} onHover={onHover} onLeave={onLeave} />
                : <PeriodicTable selected={selected} compareSet={compareSet} layer={layer} ctx={ctx}
                                 filterFn={filterFn} onSelect={selectEl} onHover={onHover} onLeave={onLeave} />}
              <StatusBar layer={layer} ctx={ctx} setTemperature={setTemperature} setTimelineYear={setTimelineYear}
                         explainAdv={explainAdv} setExplainAdv={setExplainAdv} />
            </>
          )}
          {view === "atom" && <Atom3DGL el={el} setView={setView} />}
          {view === "quiz" && <QuizView />}
          {view === "orbital" && <OrbitalView el={el} setView={setView} />}
          {view === "compound" && <CompoundExplorer active={compoundActive} setActive={setCompoundActive} onPickEl={pickFromAnyView} />}
          {view === "compare" && <CompareView compare={compare} onSelect={addCompare} onRemove={z => setCompare(a => a.filter(x => x !== z))} onSearch={() => setSearchOpen(true)} />}
          {view === "apps" && <ApplicationsView onPickEl={pickFromAnyView} />}
          {view === "reaction" && <ReactionPredictor pair={rxn} setPair={setRxn} onPickEl={pickFromAnyView} />}
          {view === "timeline" && <TimelineView onPickEl={pickFromAnyView} />}
          </div>
        </main>

        {showDetail && <div className="detail-backdrop" aria-hidden="true" onClick={() => setDetailOpen(false)} />}
        {showDetail && (
          <DetailPanel el={el} onSelect={setSelected} onCompare={addCompare} compareSet={compareSet}
                       bookmarks={bookmarks} toggleBookmark={toggleBookmark} setView={setView} openCompound={openCompound} />
        )}
        {showDetail && <button className="detail-close-fab" aria-label="Close element details" onClick={() => setDetailOpen(false)}><Icon name="close" size={18} /></button>}
      </div>

      <MobileNav view={view} setView={setView} layer={layer} setLayer={setLayer}
                 compareCount={compare.length} savedCount={bookmarks.size}
                 actions={{ onSearch: () => setSearchOpen(true), onSaved: () => setSavedOpen(true), onTour: () => setTour(true), onHelp: () => setHelpOpen(true) }}
                 detailOpen={detailOpen && showDetail} closeDetail={() => setDetailOpen(false)} />

      {tour && <GuidedTour onClose={() => setTour(false)} applyStep={applyStep} />}
      {savedOpen && <SavedPanel bookmarks={bookmarks} toggleBookmark={toggleBookmark} onClose={() => setSavedOpen(false)} onPick={z => { setSelected(z); setSavedOpen(false); if (!["table", "atom", "orbital"].includes(viewRef.current)) setView("table"); }} />}
      {hover && view === "table" && <HoverCard el={hover.el} pos={hover.pos} layer={layer} />}
      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)}
        onPick={z => { setSelected(z); setSearchOpen(false); if (!["table", "atom", "orbital"].includes(view)) setView("table"); }}
        onPickCompound={key => { openCompound(key); setSearchOpen(false); }} />}
      {helpOpen && <HelpModal onClose={() => setHelpOpen(false)} />}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
