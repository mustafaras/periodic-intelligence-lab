/* =====================================================================
   comp_learn.jsx — Quiz / Learning mode + animated Guided Tour
   ===================================================================== */

/* ---------------- helpers ---------------- */
function _shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function _pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function _sample(a, n) { return _shuffle(a).slice(0, n); }

/* common, well-known elements for fairer "guess" questions */
const FAMILIAR = "H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Ti Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Sr Ag Sn I Xe Ba W Pt Au Hg Pb U".split(" ");

const TREND_BANK = [
  { q: "Across a period (left → right), electronegativity generally…", opts: ["Increases", "Decreases", "Stays constant", "Rises then falls"], a: 0, e: "As effective nuclear charge rises, the atom pulls shared electrons more strongly — electronegativity increases." },
  { q: "Down a group (top → bottom), atomic radius generally…", opts: ["Increases", "Decreases", "Stays constant", "Is irregular"], a: 0, e: "Each new period adds an electron shell, so atoms grow larger going down a group." },
  { q: "Across a period, the general trend in ionisation energy is to…", opts: ["Increase", "Decrease", "Reset", "Stay constant"], a: 0, e: "Electrons are held more tightly, so removing one requires more energy." },
  { q: "Which family is almost completely unreactive?", opts: ["Noble gases", "Alkali metals", "Halogens", "Transition metals"], a: 0, e: "Noble gases have a full outer electron shell, making them stable and inert." },
  { q: "Which element is the most electronegative in the periodic table?", opts: ["Fluorine", "Oxygen", "Caesium", "Gold"], a: 0, e: "Fluorine is the most electronegative element at 3.98 on the Pauling scale." },
  { q: "Which block has partly-filled d-orbitals and many oxidation states?", opts: ["d-block (transition metals)", "s-block", "p-block", "f-block"], a: 0, e: "Transition metals show coloured ions and variable valence thanks to their d-orbitals." },
  { q: "What happens when alkali metals contact water?", opts: ["React violently, releasing hydrogen", "Do not react", "Freeze", "Change colour but do not react"], a: 0, e: "Group 1 metals readily give up their single valence electron, reacting explosively with water." },
  { q: "Going down a group, ionisation energy generally…", opts: ["Decreases", "Increases", "Stays constant", "Doubles"], a: 0, e: "The outer electron moves farther from the nucleus and is shielded, so it is easier to remove." },
  { q: "Across a period, atomic radius generally…", opts: ["Decreases", "Increases", "Stays constant", "Is random"], a: 0, e: "Rising effective nuclear charge pulls the same shell inward, so atoms shrink left-to-right." },
  { q: "Which property best orders the modern periodic table?", opts: ["Atomic number", "Atomic mass", "Density", "Electronegativity"], a: 0, e: "Moseley showed atomic number (proton count) Z is what truly orders the elements." },
  { q: "Elements in the same group share the same number of…", opts: ["Valence electrons", "Neutrons", "Shells", "Protons"], a: 0, e: "A shared valence-electron count gives a group its similar chemistry." },
  { q: "Metallic character generally … down a group.", opts: ["Increases", "Decreases", "Is unchanged", "Disappears"], a: 0, e: "Lower ionisation energy down a group makes it easier to lose electrons — more metallic." },
  { q: "The most reactive non-metals are found…", opts: ["Top-right (excluding noble gases)", "Bottom-left", "In the centre", "In the f-block"], a: 0, e: "Halogens like fluorine, top-right, have the strongest pull for an extra electron." },
  { q: "Effective nuclear charge (Zₑﬀ) across a period…", opts: ["Increases", "Decreases", "Stays flat", "Halves"], a: 0, e: "Added protons aren't fully shielded by same-shell electrons, so Zₑﬀ rises across a row." },
  { q: "Which family forms +1 ions most readily?", opts: ["Alkali metals", "Noble gases", "Halogens", "Metalloids"], a: 0, e: "Group 1 metals have a single, loosely held valence electron they readily lose." },
  { q: "Transition metals are coloured largely because of…", opts: ["d–d electron transitions", "Nuclear decay", "s-orbital jumps", "Hydrogen bonding"], a: 0, e: "Partly-filled d-orbitals split in energy; d–d transitions absorb visible light, giving colour." },
];

const RANK_METRICS = [
  { f: "electronegativity", label: "higher electronegativity", u: "" },
  { f: "atomicRadiusPm", label: "larger atomic radius", u: " pm" },
  { f: "ionizationEnergyKjMol", label: "higher ionisation energy", u: " kJ/mol" },
  { f: "atomicMass", label: "greater atomic mass", u: " u" },
  { f: "meltingPointK", label: "higher melting point", u: " K" },
];

function makeQuestion() {
  const els = window.CHEM.ELEMENTS;
  const kind = _pick(["sym2name", "name2sym", "category", "trend", "guess", "super", "block", "rank"]);

  if (kind === "block") {
    const target = _pick(els.filter(e => FAMILIAR.includes(e.symbol)));
    const correct = target.block;
    return {
      kind, prompt: `Which block does ${target.name} (${target.symbol}) belong to?`, sub: "Block structure",
      options: _shuffle(["s", "p", "d", "f"]).map(b => ({ label: b + "-block", correct: b === correct })),
      explain: `${target.name}'s highest-energy electron fills a ${correct}-orbital, so it sits in the ${correct}-block.`,
    };
  }
  if (kind === "rank") {
    const m = _pick(RANK_METRICS);
    const pool = els.filter(e => e[m.f] != null && FAMILIAR.includes(e.symbol));
    const two = _sample(pool, 2);
    const hi = two[0][m.f] > two[1][m.f] ? two[0] : two[1];
    return {
      kind, prompt: `Which element has the ${m.label}?`, sub: "Compare two",
      options: _shuffle(two).map(e => ({ label: `${e.symbol} · ${e.name}`, correct: e.atomicNumber === hi.atomicNumber })),
      explain: `${hi.name} (${hi.symbol}) — ${Util.fmt(hi[m.f])}${m.u} vs ${Util.fmt((hi === two[0] ? two[1] : two[0])[m.f])}${m.u}.`,
    };
  }

  if (kind === "trend") {
    const t = _pick(TREND_BANK);
    return { kind, prompt: t.q, sub: "Periodic trend", options: t.opts.map((o, i) => ({ label: o, correct: i === t.a })), explain: t.e };
  }
  if (kind === "super") {
    const metric = _pick([
      { f: "electronegativity", label: "most electronegative", u: "" },
      { f: "atomicRadiusPm", label: "largest atomic radius", u: " pm" },
      { f: "ionizationEnergyKjMol", label: "highest ionisation energy", u: " kJ/mol" },
      { f: "meltingPointK", label: "highest melting point", u: " K" },
      { f: "density", label: "most dense", u: " g/cm³" },
    ]);
    const pool = els.filter(e => e[metric.f] != null);
    const four = _sample(pool, 4);
    const best = four.reduce((m, e) => (e[metric.f] > m[metric.f] ? e : m), four[0]);
    return {
      kind, prompt: `Which of these elements has the ${metric.label}?`, sub: "Comparison",
      options: four.map(e => ({ label: `${e.symbol} · ${e.name}`, correct: e.atomicNumber === best.atomicNumber })),
      explain: `${best.name} (${best.symbol}) — ${Util.fmt(best[metric.f])}${metric.u}.`,
    };
  }
  if (kind === "guess") {
    const pool = els.filter(e => e.group != null && FAMILIAR.includes(e.symbol));
    const target = _pick(pool);
    const distract = _sample(els.filter(e => e.atomicNumber !== target.atomicNumber), 3);
    const opts = _shuffle([target, ...distract]);
    return {
      kind, prompt: `Period ${target.period}, Group ${target.group}, ${Util.catLabel(target.category)} · ${target.valenceElectrons} valence electrons. Which element is it?`,
      sub: "Identify from clues",
      options: opts.map(e => ({ label: `${e.symbol} · ${e.name}`, correct: e.atomicNumber === target.atomicNumber })),
      explain: `${target.name} (${target.symbol}, Z=${target.atomicNumber}).`,
    };
  }
  if (kind === "category") {
    const target = _pick(els.filter(e => FAMILIAR.includes(e.symbol)));
    const cats = [...new Set(Object.values(window.CHEM.CAT).map(c => c.label))];
    const correct = Util.catLabel(target.category);
    const others = _sample(cats.filter(c => c !== correct), 3);
    const opts = _shuffle([correct, ...others]);
    return {
      kind, prompt: `Which family does ${target.name} (${target.symbol}) belong to?`, sub: "Classification",
      options: opts.map(c => ({ label: c, correct: c === correct })),
      explain: `${target.name} is a ${correct.toLowerCase()}.`,
    };
  }
  if (kind === "name2sym") {
    const target = _pick(els);
    const others = _sample(els.filter(e => e.atomicNumber !== target.atomicNumber), 3);
    const opts = _shuffle([target, ...others]);
    return {
      kind, prompt: `What is the chemical symbol for “${target.name}”?`, sub: "Symbol matching",
      options: opts.map(e => ({ label: e.symbol, correct: e.atomicNumber === target.atomicNumber })),
      explain: `${target.name} → ${target.symbol} (Z=${target.atomicNumber}).`,
    };
  }
  // sym2name
  const target = _pick(els);
  const others = _sample(els.filter(e => e.atomicNumber !== target.atomicNumber), 3);
  const opts = _shuffle([target, ...others]);
  return {
    kind, prompt: `Which element has the symbol “${target.symbol}”?`, sub: "Symbol matching",
    options: opts.map(e => ({ label: e.name, correct: e.atomicNumber === target.atomicNumber })),
    explain: `${target.symbol} → ${target.name} (Z=${target.atomicNumber}).`,
  };
}

const QUIZ_KINDS = { sym2name: "Symbol → Name", name2sym: "Name → Symbol", category: "Family", trend: "Trends", guess: "Identify", super: "Comparison", block: "Blocks", rank: "Compare two" };

function ScoreRing({ pct, size = 132 }) {
  const r = (size - 16) / 2, c = 2 * Math.PI * r, off = c * (1 - pct / 100);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="score-ring">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(120,160,220,0.12)" strokeWidth="8" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#srg)" strokeWidth="8" strokeLinecap="round"
              strokeDasharray={c} strokeDashoffset={off} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: "stroke-dashoffset .5s ease" }} />
      <defs><linearGradient id="srg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#54aeff" /><stop offset="1" stopColor="#46d4e0" /></linearGradient></defs>
      <text x="50%" y="48%" textAnchor="middle" fontFamily="var(--font-display)" fontSize="30" fontWeight="700" fill="#fff">{Math.round(pct)}</text>
      <text x="50%" y="63%" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="9" letterSpacing="1" fill="var(--text-faint)">% ACCURACY</text>
    </svg>
  );
}

function QuizView() {
  const [q, setQ] = React.useState(() => makeQuestion());
  const [answered, setAnswered] = React.useState(null);
  const [score, setScore] = React.useState(0);
  const [total, setTotal] = React.useState(0);
  const [streak, setStreak] = React.useState(0);
  const [best, setBest] = React.useState(() => { try { return +localStorage.getItem("pil-quiz-best") || 0; } catch (e) { return 0; } });
  const [cat, setCat] = React.useState({});       // { kind: {c, t} }
  const [history, setHistory] = React.useState([]); // booleans
  const [burst, setBurst] = React.useState(0);
  const [milestone, setMilestone] = React.useState(null);
  React.useEffect(() => { if (milestone == null) return; const t = setTimeout(() => setMilestone(null), 1000); return () => clearTimeout(t); }, [milestone]);

  const correctIdx = q.options.findIndex(o => o.correct);
  const choose = i => {
    if (answered != null) return;
    const ok = q.options[i].correct;
    setAnswered(i);
    setTotal(t => t + 1);
    setCat(m => { const n = Object.assign({}, m); const k = n[q.kind] || { c: 0, t: 0 }; n[q.kind] = { c: k.c + (ok ? 1 : 0), t: k.t + 1 }; return n; });
    setHistory(h => [...h.slice(-13), ok]);
    if (ok) {
      setScore(s => s + 1);
      setBurst(b => b + 1);
      setStreak(st => { const n = st + 1; if (n > best) { setBest(n); try { localStorage.setItem("pil-quiz-best", n); } catch (e) {} } if (n === 5 || n === 10 || n === 15 || n === 20 || (n > 20 && n % 10 === 0)) setMilestone(n); return n; });
    } else setStreak(0);
  };
  const next = () => { setQ(makeQuestion()); setAnswered(null); };
  const reset = () => { setScore(0); setTotal(0); setStreak(0); setCat({}); setHistory([]); next(); };
  const pct = total ? (score / total) * 100 : 0;

  return (
    <div className="viz-stage">
      <div className="quiz-stage">
        <div className="quiz-main">
          <div className="quiz-card">
            {burst > 0 && <div key={burst} className="confetti go">{Array.from({ length: 8 }).map((_, i) => <i key={i} />)}</div>}
            <div className="quiz-top">
              <span className="quiz-kind">{q.sub}</span>
              <span className="quiz-counter">Question {total + 1}</span>
            </div>
            <div className="quiz-prompt">{q.prompt}</div>
            <div className="quiz-options">
              {q.options.map((o, i) => {
                let cls = "quiz-opt";
                if (answered != null) { if (i === correctIdx) cls += " correct"; else if (i === answered) cls += " wrong"; else cls += " muted"; }
                return <button key={i} className={cls} onClick={() => choose(i)} disabled={answered != null}>{o.label}</button>;
              })}
            </div>
            {answered != null && (
              <div className={"quiz-feedback " + (q.options[answered].correct ? "ok" : "no")}>
                <div className="qf-head">{q.options[answered].correct ? "Correct!" : "Not quite"}</div>
                <div className="qf-body">{q.explain}</div>
                <button className="minibtn primary" onClick={next} style={{ marginTop: 12 }}>Next question <Icon name="chevron" size={13} /></button>
              </div>
            )}
            {answered == null && <button className="quiz-skip" onClick={next}>Skip →</button>}
          </div>
        </div>

        <aside className="quiz-rail">
          <div className="qr-ring"><ScoreRing pct={pct} /></div>
          <div className="qr-stats">
            <div className="qr-stat"><span>Correct</span><b>{score}/{total}</b></div>
            <div className="qr-stat"><span>Streak</span><b style={{ color: "var(--accent-2)" }}>{streak}</b></div>
            <div className="qr-stat"><span>Best streak</span><b style={{ color: "var(--warn)" }}>{best}</b></div>
          </div>
          <div className="qr-block">
            <div className="qr-k">RECENT</div>
            <div className="qr-dots">
              {history.length === 0 ? <span className="qr-empty">Answer to begin tracking</span>
                : history.map((ok, i) => <span key={i} className={"qr-dot " + (ok ? "ok" : "no")} />)}
            </div>
          </div>
          <div className="qr-block qr-grow">
            <div className="qr-k">BY CATEGORY</div>
            {Object.keys(QUIZ_KINDS).map(k => {
              const s = cat[k]; const t = s ? s.t : 0; const cc = s ? s.c : 0;
              const p = t ? (cc / t) * 100 : 0;
              return (
                <div className="qr-cat" key={k}>
                  <div className="qc-row"><span>{QUIZ_KINDS[k]}</span><b>{t ? `${cc}/${t}` : "—"}</b></div>
                  <div className="qc-track"><div className="qc-fill" style={{ width: p + "%" }} /></div>
                </div>
              );
            })}
          </div>
          <button className="minibtn" onClick={reset} style={{ justifyContent: "center" }}><Icon name="reset" size={13} /> Reset score</button>
        </aside>
      </div>
      {milestone != null && <div className="streak-flash" key={milestone}><b>🔥 {milestone} streak!</b></div>}
    </div>
  );
}
const TOUR_STEPS = [
  { layer: "category", sel: 6, title: "Welcome to the periodic table", body: "All 118 elements are arranged here, coloured by family. The left panel recolours the table by any scientific layer. Let's walk through the core periodic trends." },
  { layer: "electronegativity", sel: 9, title: "Electronegativity", body: "How strongly an atom pulls bonding electrons. It INCREASES across a period and DECREASES down a group. Fluorine (highlighted) is the maximum at 3.98." },
  { layer: "atomicRadiusPm", sel: 55, title: "Atomic radius", body: "Atomic size trends the opposite way: it SHRINKS across a period and GROWS down a group. Lower-left elements such as caesium are the largest." },
  { layer: "ionizationEnergyKjMol", sel: 2, title: "Ionisation energy", body: "The energy needed to remove an electron. It rises across a period and falls down a group — noble gases peak, alkali metals are lowest." },
  { layer: "block", sel: 26, title: "Blocks: s p d f", body: "The table divides into blocks by the orbital holding the highest-energy electron. This structure explains why elements group the way they do." },
  { layer: "cosmicOrigin", sel: 79, title: "The cosmic origin of matter", body: "Every element was forged by a different astrophysical process — from the Big Bang to merging neutron stars. Heavy elements like gold are hammered out in stellar catastrophes." },
  { layer: "category", sel: 6, title: "Tour complete", body: "Now explore the layers yourself. Click any element, open its 3D atom, inspect compounds and spectra, or test yourself in the Quiz." },
];

function GuidedTour({ onClose, applyStep }) {
  const [i, setI] = React.useState(0);
  const [spot, setSpot] = React.useState(null);
  React.useEffect(() => { applyStep(TOUR_STEPS[i]); }, [i]);
  // track the highlighted tile and move a spotlight ring onto it
  React.useEffect(() => {
    let tries = 0, raf;
    const find = () => {
      const tile = document.querySelector(".tile.selected");
      if (tile) {
        const r = tile.getBoundingClientRect();
        if (r.width > 0) { setSpot({ x: r.left - 6, y: r.top - 6, w: r.width + 12, h: r.height + 12 }); return; }
      }
      if (tries++ < 40) raf = requestAnimationFrame(find);
    };
    raf = requestAnimationFrame(find);
    return () => cancelAnimationFrame(raf);
  }, [i]);
  const step = TOUR_STEPS[i];
  const last = i === TOUR_STEPS.length - 1;
  return (
    <div className="tour-overlay">
      {spot && <div className="tour-spotlight" style={{ left: spot.x, top: spot.y, width: spot.w, height: spot.h }} />}
      <div className="tour-card" key={i}>
        <div className="tour-step">{i + 1} / {TOUR_STEPS.length}</div>
        <h3>{step.title}</h3>
        <p>{step.body}</p>
        <div className="tour-dots">
          {TOUR_STEPS.map((_, k) => <span key={k} className={"tour-dot" + (k === i ? " on" : "")} onClick={() => setI(k)} />)}
        </div>
        <div className="tour-actions">
          <button className="minibtn ghost" onClick={onClose}>Close tour</button>
          <div style={{ display: "flex", gap: 8 }}>
            {i > 0 && <button className="minibtn" onClick={() => setI(i - 1)}>Back</button>}
            <button className="minibtn primary" onClick={() => last ? onClose() : setI(i + 1)}>{last ? "Finish" : "Next"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { QuizView, GuidedTour, TOUR_STEPS, makeQuestion });
