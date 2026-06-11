/* =====================================================================
   comp_home.jsx — premium landing / home view (world-class pass)
   Hero · element of the day · signature trend ribbon · navigation ·
   the periodic law (academic).
   ===================================================================== */

const HOME_MODES = [
  { id: "table", icon: "table", name: "Periodic Table", desc: "All 118 elements, recoloured live by electronegativity, radius, abundance, discovery year and more." },
  { id: "atom", icon: "atom", name: "3D Atom", desc: "A real-time WebGL nucleus and electron-shell model you can orbit, zoom and probe." },
  { id: "orbital", icon: "orbital", name: "Orbitals", desc: "True |ψ|² probability clouds with radial and angular nodes, selectable orbital by orbital." },
  { id: "compound", icon: "compound", name: "Compounds", desc: "Ball-and-stick molecules with VSEPR geometry, hybridisation and bond-polarity mathematics." },
  { id: "reaction", icon: "flask", name: "Reaction Lab", desc: "Combine any two elements and predict the bond type, likely product and percent ionic character from electronegativity." },
  { id: "compare", icon: "compare", name: "Compare", desc: "Line up 2–4 elements with side-by-side data and quantitative periodic-trend analysis." },
  { id: "apps", icon: "apps", name: "Real-world", desc: "Elements organised by the science of where they matter — energy, chips, biology, aerospace." },
  { id: "timeline", icon: "clock", name: "Timeline", desc: "Watch all 118 elements appear in the order they were discovered, from antiquity to the synthetic age." },
  { id: "quiz", icon: "quiz", name: "Quiz", desc: "Adaptive questions on symbols, families, trends and quantitative chemistry." },
];

const SHOWCASE = ["H", "C", "O", "Fe", "Au", "Si", "He", "Na", "U", "Ne", "Cu", "Ca", "N", "Cl", "Mg", "Al", "Ti", "Ag", "Pt", "W"];

/* ---- signature visual: electronegativity across the whole table ---- */
function TrendRibbon({ field, label, unit, onPickEl }) {
  const els = window.CHEM.ELEMENTS.filter(e => e[field] != null).sort((a, b) => a.atomicNumber - b.atomicNumber);
  const W = 1100, H = 220, padL = 8, padR = 8, padT = 18, padB = 26;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const maxZ = 118, maxV = Math.max(...els.map(e => e[field]));
  const x = z => padL + ((z - 1) / (maxZ - 1)) * plotW;
  const y = v => padT + plotH - (v / maxV) * plotH;
  const pts = els.map(e => [x(e.atomicNumber), y(e[field]), e]);
  const line = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const area = line + ` L ${x(els[els.length - 1].atomicNumber).toFixed(1)} ${padT + plotH} L ${x(els[0].atomicNumber).toFixed(1)} ${padT + plotH} Z`;
  const peaks = ["F", "Cl", "O", "Br"].map(s => window.CHEM.bySymbol[s]).filter(e => e && e[field] != null);
  const periodStarts = [1, 3, 11, 19, 37, 55, 87];
  const [hover, setHover] = React.useState(null);

  return (
    <div className="ribbon">
      <svg viewBox={`0 0 ${W} ${H}`} className="ribbon-svg" preserveAspectRatio="none"
           onMouseLeave={() => setHover(null)}
           onMouseMove={e => {
             const r = e.currentTarget.getBoundingClientRect();
             const px = ((e.clientX - r.left) / r.width) * W;
             let best = null, bd = 1e9;
             for (const p of pts) { const d = Math.abs(p[0] - px); if (d < bd) { bd = d; best = p; } }
             setHover(best);
           }}>
        <defs>
          <linearGradient id="ribFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(84,174,255,0.42)" />
            <stop offset="55%" stopColor="rgba(70,212,224,0.14)" />
            <stop offset="100%" stopColor="rgba(70,212,224,0.0)" />
          </linearGradient>
          <linearGradient id="ribLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#54aeff" /><stop offset="50%" stopColor="#46d4e0" /><stop offset="100%" stopColor="#b197fc" />
          </linearGradient>
        </defs>
        {periodStarts.map((z, i) => (
          <g key={i}>
            <line x1={x(z)} y1={padT} x2={x(z)} y2={padT + plotH} stroke="rgba(120,160,220,0.10)" />
            <text x={x(z) + 3} y={padT + plotH + 16} className="rib-axis">{z}</text>
          </g>
        ))}
        <path className="rib-area-anim" d={area} fill="url(#ribFill)" />
        <path className="rib-line-anim" d={line} fill="none" stroke="url(#ribLine)" strokeWidth="2.2" strokeLinejoin="round" />
        {peaks.map((e, i) => (
          <g key={i} className="rib-peak-anim" style={{ animationDelay: (0.25 + (e.atomicNumber / 118) * 1.45) + "s" }}>
            <circle cx={x(e.atomicNumber)} cy={y(e[field])} r="3.2" fill="#fff" stroke="#54aeff" strokeWidth="1.5" />
            <text x={x(e.atomicNumber)} y={y(e[field]) - 8} textAnchor="middle" className="rib-peak">{e.symbol}</text>
          </g>
        ))}
        {hover && (
          <g>
            <line x1={hover[0]} y1={padT} x2={hover[0]} y2={padT + plotH} stroke="rgba(255,255,255,0.25)" />
            <circle cx={hover[0]} cy={hover[1]} r="4.5" fill={Util.catColor(hover[2].category)} stroke="#fff" strokeWidth="1.5" />
          </g>
        )}
      </svg>
      <div className="ribbon-foot">
        <span className="rib-lbl">{label}<em>{unit}</em></span>
        {hover ? (
          <span className="rib-read" onClick={() => onPickEl(hover[2].symbol)} style={{ cursor: "pointer" }}>
            <b style={{ color: Util.catColor(hover[2].category) }}>{hover[2].symbol}</b> {hover[2].name} · Z{hover[2].atomicNumber} · {Util.fmt(hover[2][field])}{unit}
          </span>
        ) : <span className="rib-hint">Hover across the periods · click to open an element</span>}
      </div>
    </div>
  );
}

function HomeView({ setView, onPickEl, openCompound }) {
  const els = window.CHEM.ELEMENTS;
  const compounds = window.CHEM_COMPOUNDS.list;

  const featured = React.useMemo(() => {
    const day = Math.floor(Date.now() / 86400000);
    const sym = SHOWCASE[day % SHOWCASE.length];
    return window.CHEM.bySymbol[sym] || window.CHEM.bySymbol.H;
  }, []);
  const fc = Util.catColor(featured.category);
  const fprof = Util.profile(featured.symbol);

  const stats = [
    { b: "118", s: "Elements" },
    { b: String(compounds.length), s: "Molecules" },
    { b: "8", s: "Profile sections" },
    { b: "|ψ|²", s: "True orbitals" },
    { b: "CODATA", s: "2018 constants" },
  ];

  return (
    <div className="home home2">
      <section className="hero2">
        <div className="hero2-aura" style={{ "--fc": fc }} />
        <div className="hero2-inner">
          <div className="h2-left">
            <div className="hh-badge"><span className="hh-bdot" />INTERACTIVE ATLAS OF MATTER · 118 ELEMENTS</div>
            <h1 className="h2-title">Periodic<br /><span className="h2-grad">Intelligence</span> Lab</h1>
            <p className="h2-lede">
              A scientific instrument for the elements — real 3-D atoms and quantum orbitals,
              computed periodic trends, molecular models and the mathematics behind the
              periodic law, in one continuous interface.
            </p>
            <div className="hh-cta">
              <button className="hbtn primary" onClick={() => setView("table")}><Icon name="table" size={16} />Explore the table</button>
              <button className="hbtn" onClick={() => setView("orbital")}><Icon name="orbital" size={16} />See an orbital</button>
            </div>
            <div className="h2-stats">
              {stats.map((s, i) => <div key={s.s} className="h2-stat" style={{ "--i": i }}><b>{s.b}</b><span>{s.s}</span></div>)}
            </div>
          </div>

          <aside className="h2-feat" style={{ "--fc": fc }}>
            <div className="hf-ring"><span /><span /><span /></div>
            <div className="hf-tag">ELEMENT OF THE DAY</div>
            <div className="hf-tile" onClick={() => onPickEl(featured.symbol)}>
              <span className="hf-num">{featured.atomicNumber}</span>
              <span className="hf-sym">{featured.symbol}</span>
              <span className="hf-mass">{Util.fmt(featured.atomicMass)}</span>
            </div>
            <div className="hf-name">{featured.name}</div>
            <div className="hf-cat"><span className="hf-dot" />{Util.catLabel(featured.category)} · {featured.block}-block</div>
            {(() => {
              const st = window.CHEM_STORIES && window.CHEM_STORIES[featured.symbol];
              if (st) return <p className="hf-sum hf-story"><span className="hf-story-k">DID YOU KNOW · </span>{st.w}</p>;
              return fprof ? <p className="hf-sum">{fprof.summary}</p> : null;
            })()}
            <div className="hf-spec">
              <div className="hf-spec-k">EMISSION FINGERPRINT</div>
              <SpectrumStrip el={featured} height={34} showScale={false} compact />
            </div>
            <div className="hf-grid">
              <div><span>Config</span><b>{featured.electronConfigShort || featured.electronConfiguration}</b></div>
              <div><span>Electroneg.</span><b>{featured.electronegativity ?? "—"}</b></div>
              <div><span>Phase</span><b>{featured.phaseAtSTP}</b></div>
              <div><span>Period · Group</span><b>{featured.period} · {featured.group ?? "—"}</b></div>
            </div>
            <button className="hbtn ghost full" onClick={() => onPickEl(featured.symbol)}>Open full profile<Icon name="chevron" size={14} /></button>
          </aside>
        </div>
      </section>

      <section className="home-section">
        <div className="hs-head"><span className="hs-k">SIGNAL</span><h2>One law, written across the table</h2><span className="hs-line" /></div>
        <div className="ribbon-card">
          <TrendRibbon field="electronegativity" label="Electronegativity" unit="" onPickEl={onPickEl} />
          <p className="ribbon-note">Electronegativity for all measured elements, ordered by atomic number. Notice the <b>saw-tooth</b>: it climbs to a halogen peak across every period, then collapses at the next alkali metal — the periodic law made visible. Fluorine tops the scale at 3.98.</p>
        </div>
      </section>

      <section className="home-section">
        <div className="hs-head"><span className="hs-k">EXPLORE</span><h2>Nine ways into the matter</h2><span className="hs-line" /></div>
        <div className="home-modes">
          {HOME_MODES.map((m, i) => (
            <button key={m.id} className="mode-card" style={{ "--i": i }} onClick={() => setView(m.id)}>
              <div className="mc-top"><div className="mc-ico"><Icon name={m.icon} size={20} /></div><span className="mc-idx">{String(i + 1).padStart(2, "0")}</span></div>
              <div className="mc-name">{m.name}<Icon name="chevron" size={14} /></div>
              <div className="mc-desc">{m.desc}</div>
            </button>
          ))}
        </div>
      </section>

      <section className="home-section">
        <div className="hs-head"><span className="hs-k">THEORY</span><h2>The periodic law</h2><span className="hs-line" /></div>
        <div className="home-law">
          <div className="law-card">
            <h3>Moseley's law</h3>
            <Formula block><span style={{ fontSize: "1.15em" }}>√<span style={{ borderTop: "1px solid currentColor", paddingTop: 1 }}><i>ν</i></span></span> = <i>a</i> (<i>Z</i> − <i>b</i>)</Formula>
            <p>The frequency of an element's characteristic X-rays scales with its <b>atomic number Z</b>, not its mass. Moseley's 1913 result proved that <b>Z</b> — the proton count — is what truly orders the table, fixing the anomalies in Mendeleev's mass-based arrangement.</p>
          </div>
          <div className="law-card">
            <h3>Periodicity</h3>
            <Formula block><i>E</i><Sub>n</Sub> = −<i>Z</i><Sub>eff</Sub><Sup>2</Sup> · <Frac n="13.6" d={<><i>n</i><Sup>2</Sup></>} /> eV</Formula>
            <p>Properties recur in periods because electrons fill shells in repeating patterns. As <b>Z<sub>eff</sub></b> rises across a row, orbitals contract — so electronegativity and ionisation energy climb while atomic radius shrinks. Open any element's <b>Physics</b> tab to see this computed live.</p>
          </div>
          <div className="law-card">
            <h3>Quantum structure</h3>
            <Formula block><i>n</i>, <i>ℓ</i>, <i>m</i><Sub>ℓ</Sub>, <i>m</i><Sub>s</Sub></Formula>
            <p>Four quantum numbers label every electron; the Pauli principle forbids any two from sharing all four. That single rule generates the <b>s · p · d · f</b> blocks and the whole shape of the periodic table.</p>
          </div>
        </div>
      </section>

      <footer className="home-foot">
        <span>Periodic Intelligence Lab</span>
        <span>Data: IUPAC 2021 · CODATA 2018 · NIST ASD · Kaye &amp; Laby</span>
      </footer>
    </div>
  );
}

Object.assign(window, { HomeView, TrendRibbon });
