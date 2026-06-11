/* =====================================================================
   comp_mobile.jsx — first-class phone & small-tablet experience
   • MobileNav — bottom tab bar (4 primary views + "More")
   • MoreSheet — bottom sheet with the remaining views + app actions
   • LayerSheet — bottom sheet for switching data layers in Table view
   • Swipe-down-to-close gesture for the element detail sheet
   All of it renders permanently; CSS (mobile.css) shows it only ≤760px.
   ===================================================================== */

const MOBILE_PRIMARY = [
  { id: "home",     label: "Home",   icon: "home" },
  { id: "table",    label: "Table",  icon: "table" },
  { id: "atom",     label: "Atom",   icon: "atom" },
  { id: "compound", label: "Mols",   icon: "compound" },
];
const MOBILE_MORE_VIEWS = [
  { id: "orbital",  label: "Orbitals",   icon: "orbital",  hint: "ψ² electron clouds" },
  { id: "reaction", label: "React",      icon: "flask",    hint: "Combine two elements" },
  { id: "compare",  label: "Compare",    icon: "compare",  hint: "2–4 side by side" },
  { id: "apps",     label: "Real-world", icon: "apps",     hint: "Where elements matter" },
  { id: "timeline", label: "Timeline",   icon: "clock",    hint: "Discovery history" },
  { id: "quiz",     label: "Quiz",       icon: "quiz",     hint: "Test your knowledge" },
];
const MOBILE_LAYER_GROUPS = [
  { label: "Classification",     keys: ["category", "block", "phase"] },
  { label: "Periodic trends",    keys: ["electronegativity", "atomicRadiusPm", "ionizationEnergyKjMol", "electronAffinityKjMol", "meltingPointK", "density", "thermalConductivity"] },
  { label: "Origin & abundance", keys: ["cosmicOrigin", "abundanceCrust"] },
  { label: "Time",               keys: ["discovery"] },
];

/* shared bottom-sheet scaffold */
function MSheet({ title, onClose, children, tall }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const onKey = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="msheet-root">
      <div className="msheet-backdrop" onClick={onClose} />
      <div className={"msheet" + (tall ? " tall" : "")} ref={ref} role="dialog" aria-modal="true" aria-label={title}
           onKeyDown={e => trapFocus(ref.current, e)}>
        <button className="msheet-handle" aria-label="Close sheet" onClick={onClose}><i /></button>
        <div className="msheet-head">
          <h3>{title}</h3>
          <button className="iconbtn sm" onClick={onClose} aria-label="Close"><Icon name="close" size={14} /></button>
        </div>
        <div className="msheet-body">{children}</div>
      </div>
    </div>
  );
}

function MoreSheet({ view, setView, onClose, actions, savedCount, compareCount }) {
  const [unitsOpen, setUnitsOpen] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const pick = id => { setView(id); onClose(); };
  const doShare = () => {
    const ok = () => { setCopied(true); setTimeout(() => setCopied(false), 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(location.href).then(ok).catch(() => {});
  };
  return (
    <MSheet title="All views & tools" onClose={onClose} tall>
      <div className="msheet-grid">
        {MOBILE_MORE_VIEWS.map((v, i) => (
          <button key={v.id} className={"ms-view" + (view === v.id ? " active" : "")} style={{ "--i": i }} onClick={() => pick(v.id)}>
            <Icon name={v.icon} size={20} />
            <b>{v.label}{v.id === "compare" && compareCount > 0 ? ` · ${compareCount}` : ""}</b>
            <span>{v.hint}</span>
          </button>
        ))}
      </div>
      <div className="ms-actions">
        <button className="ms-act" onClick={() => { actions.onSaved(); onClose(); }}>
          <Icon name="star" size={16} /><span>Saved elements</span>
          {savedCount > 0 && <em>{savedCount}</em>}
        </button>
        <button className="ms-act" onClick={() => { actions.onTour(); onClose(); }}>
          <Icon name="route" size={16} /><span>Guided tour</span>
        </button>
        <button className="ms-act" onClick={doShare}>
          <Icon name={copied ? "check" : "link"} size={16} /><span>{copied ? "Link copied" : "Copy shareable link"}</span>
        </button>
        <button className="ms-act" onClick={() => setUnitsOpen(o => !o)}>
          <Icon name="units" size={16} /><span>Units & colour scale</span>
          <Icon name="chevron" size={14} style={{ marginLeft: "auto", transform: unitsOpen ? "rotate(90deg)" : "none", transition: "transform .18s" }} />
        </button>
        {unitsOpen && <div className="ms-units"><UnitsPopover onClose={() => setUnitsOpen(false)} /></div>}
        <button className="ms-act" onClick={() => { actions.onHelp(); onClose(); }}>
          <Icon name="help" size={16} /><span>Guide & shortcuts</span>
        </button>
      </div>
    </MSheet>
  );
}

function LayerSheet({ layer, setLayer, onClose }) {
  const L = window.CHEM.LAYERS;
  return (
    <MSheet title="Data layers" onClose={onClose} tall>
      {MOBILE_LAYER_GROUPS.map(g => (
        <div key={g.label} className="ms-layer-group">
          <div className="ms-layer-label">{g.label}</div>
          {g.keys.map(k => {
            const meta = L[k]; if (!meta) return null;
            const active = layer === k;
            const sw = meta.kind === "trend" ? meta.ramp[meta.ramp.length - 2]
              : meta.kind === "discovery" ? "#46d4e0" : meta.kind === "cosmic" ? "#FFD166"
              : meta.kind === "phase" ? "#54aeff" : meta.kind === "block" ? "#F087C0" : "#6BE08A";
            return (
              <button key={k} className={"ms-layer" + (active ? " active" : "")}
                      onClick={() => { setLayer(k); onClose(); }}>
                <span className="swatch" style={{ background: sw, color: sw }} />
                <span className="lbl">{meta.label}</span>
                {meta.unit && <span className="unit">{meta.unit}</span>}
                {active && <Icon name="check" size={15} style={{ color: "var(--accent)" }} />}
              </button>
            );
          })}
        </div>
      ))}
    </MSheet>
  );
}

/* bottom tab bar + sheet state + detail swipe-down gesture */
function MobileNav({ view, setView, layer, setLayer, compareCount, savedCount, actions, detailOpen, closeDetail }) {
  const [moreOpen, setMoreOpen] = React.useState(false);
  const [layersOpen, setLayersOpen] = React.useState(false);
  const moreActive = MOBILE_MORE_VIEWS.some(v => v.id === view);

  // close sheets whenever the view changes from elsewhere (e.g. search)
  React.useEffect(() => { setMoreOpen(false); setLayersOpen(false); }, [view]);

  // swipe-down on the detail-sheet hero closes it (phone gesture)
  React.useEffect(() => {
    if (!detailOpen) return;
    let startY = null, startX = null, active = false;
    const inHero = t => !!(t && t.closest && t.closest(".col-right .detail-hero"));
    const onStart = e => {
      if (!window.matchMedia("(max-width: 760px)").matches) return;
      if (!inHero(e.target)) return;
      startY = e.touches[0].clientY; startX = e.touches[0].clientX; active = true;
    };
    const onMove = e => {
      if (!active || startY == null) return;
      const dy = e.touches[0].clientY - startY, dx = Math.abs(e.touches[0].clientX - startX);
      if (dy > 58 && dy > dx * 1.4) { active = false; startY = null; closeDetail(); }
    };
    const onEnd = () => { active = false; startY = null; };
    document.addEventListener("touchstart", onStart, { passive: true });
    document.addEventListener("touchmove", onMove, { passive: true });
    document.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      document.removeEventListener("touchstart", onStart);
      document.removeEventListener("touchmove", onMove);
      document.removeEventListener("touchend", onEnd);
    };
  }, [detailOpen, closeDetail]);

  return (
    <>
      <nav className="mobile-tabbar" aria-label="Primary views">
        {MOBILE_PRIMARY.map(v => (
          <button key={v.id} className={"mtab" + (view === v.id ? " active" : "")}
                  aria-current={view === v.id ? "page" : undefined}
                  onClick={() => { setView(v.id); }}>
            <Icon name={v.icon} size={19} />
            <span>{v.label}</span>
          </button>
        ))}
        <button className={"mtab" + (moreActive ? " active" : "") + (moreOpen ? " open" : "")}
                aria-haspopup="dialog" aria-expanded={moreOpen}
                onClick={() => setMoreOpen(o => !o)}>
          <Icon name="grid" size={19} />
          <span>More</span>
          {compareCount > 0 && <em className="mtab-badge">{compareCount}</em>}
        </button>
      </nav>

      {view === "table" && (
        <button className="mlayer-fab" onClick={() => setLayersOpen(true)} aria-haspopup="dialog">
          <Icon name="eye" size={15} />
          <span>{(window.CHEM.LAYERS[layer] || {}).label || "Layer"}</span>
          <Icon name="chevron" size={13} style={{ transform: "rotate(-90deg)", opacity: 0.6 }} />
        </button>
      )}

      {moreOpen && <MoreSheet view={view} setView={setView} onClose={() => setMoreOpen(false)}
                              actions={actions} savedCount={savedCount} compareCount={compareCount} />}
      {layersOpen && <LayerSheet layer={layer} setLayer={setLayer} onClose={() => setLayersOpen(false)} />}
    </>
  );
}

Object.assign(window, { MobileNav });
