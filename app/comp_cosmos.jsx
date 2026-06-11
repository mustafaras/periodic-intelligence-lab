/* =====================================================================
   comp_cosmos.jsx — Cosmic-origin scene (animated canvas) + triple
   abundance bars (universe / crust / human body) for the Cosmos tab.
   ===================================================================== */

/* ---------- shared helpers ---------- */
function cosmoStars(n, W, H, seed) {
  let s = seed || 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: n }, () => ({ x: rnd() * W, y: rnd() * H, r: 0.4 + rnd() * 1.1, a: 0.25 + rnd() * 0.55, tw: rnd() * 6.28 }));
}
const cosmoEase = t => 1 - Math.pow(1 - t, 3);

/* ---------- per-origin scene painters: draw(ctx, W, H, t, dt) — t loops 0→1 ---------- */
const COSMO_SCENES = {
  bigbang(ctx, W, H, t) {
    const cx = W / 2, cy = H / 2, e = cosmoEase(t);
    const R = e * Math.max(W, H) * 0.62;
    // cooling glow
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(8, R));
    const heat = 1 - t;
    g.addColorStop(0, `rgba(255,${190 + heat * 60 | 0},${120 + heat * 90 | 0},${0.85 - t * 0.55})`);
    g.addColorStop(0.6, `rgba(255,170,90,${0.32 * (1 - t)})`);
    g.addColorStop(1, "rgba(255,150,70,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // expanding shock ring
    ctx.strokeStyle = `rgba(255,209,102,${0.7 * (1 - t)})`; ctx.lineWidth = 2 - t * 1.4;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.29); ctx.stroke();
    // first nuclei flying outwards
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * 6.283 + i * 1.7, rr = R * (0.35 + (i % 5) * 0.13);
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      ctx.fillStyle = i % 3 ? `rgba(255,209,102,${0.9 - t * 0.6})` : `rgba(140,200,255,${0.9 - t * 0.6})`;
      ctx.beginPath(); ctx.arc(x, y, i % 3 ? 1.6 : 2.4, 0, 6.29); ctx.fill();
    }
  },
  cosmicray(ctx, W, H, t) {
    const hitT = 0.5, nx = W * 0.62, ny = H * 0.52;
    // target nucleus (cluster)
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9, rr = 5.5;
      ctx.fillStyle = i % 2 ? "rgba(255,123,114,0.95)" : "rgba(159,178,204,0.95)";
      ctx.beginPath(); ctx.arc(nx + Math.cos(a) * rr, ny + Math.sin(a) * rr, 3.4, 0, 6.29); ctx.fill();
    }
    if (t < hitT) {
      // incoming ray with trail
      const p = t / hitT, x = -30 + (nx + 30) * p, y = H * 0.18 + (ny - H * 0.18) * p;
      const grad = ctx.createLinearGradient(x - 60, y - 24, x, y);
      grad.addColorStop(0, "rgba(6,214,160,0)"); grad.addColorStop(1, "rgba(6,214,160,0.9)");
      ctx.strokeStyle = grad; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(x - 60, y - 24); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = "#06D6A0"; ctx.beginPath(); ctx.arc(x, y, 3, 0, 6.29); ctx.fill();
    } else {
      // spallation: fragments fly off
      const p = (t - hitT) / (1 - hitT), e = cosmoEase(p);
      ctx.fillStyle = `rgba(255,255,255,${0.85 * (1 - p * 2 < 0 ? 0 : 1 - p * 2)})`;
      ctx.beginPath(); ctx.arc(nx, ny, 16 * (1 - p), 0, 6.29); ctx.fill();
      for (let i = 0; i < 9; i++) {
        const a = i * 0.8 - 0.6, d = e * (26 + i * 9);
        ctx.fillStyle = i % 2 ? `rgba(6,214,160,${1 - p * 0.8})` : `rgba(255,209,102,${1 - p * 0.8})`;
        ctx.beginPath(); ctx.arc(nx + Math.cos(a) * d, ny + Math.sin(a) * d, i % 2 ? 2.6 : 1.8, 0, 6.29); ctx.fill();
      }
    }
  },
  lowmass(ctx, W, H, t) {
    const cx = W / 2, cy = H / 2;
    // three expanding nebula shells, staggered
    for (let k = 0; k < 3; k++) {
      const p = (t + k / 3) % 1, R = 14 + p * Math.min(W, H) * 0.46, al = 0.5 * (1 - p);
      ctx.strokeStyle = k % 2 ? `rgba(84,174,255,${al})` : `rgba(70,212,224,${al})`;
      ctx.lineWidth = 5 * (1 - p) + 0.6;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.29); ctx.stroke();
    }
    // pulsing dying star
    const pulse = 1 + Math.sin(t * 6.283 * 2) * 0.16;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 22 * pulse);
    g.addColorStop(0, "rgba(255,240,210,1)"); g.addColorStop(0.4, "rgba(255,180,110,0.85)"); g.addColorStop(1, "rgba(255,140,80,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 22 * pulse, 0, 6.29); ctx.fill();
  },
  massive(ctx, W, H, t) {
    const cx = W / 2, cy = H / 2, boom = 0.58;
    if (t < boom) {
      // onion-shell giant slowly contracting
      const p = t / boom, R = 34 - p * 16;
      for (let k = 3; k >= 0; k--) {
        const rr = R * (1 + k * 0.45);
        ctx.strokeStyle = `rgba(255,${150 - k * 25},${110 - k * 20},${0.35 - k * 0.06})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 6.29); ctx.stroke();
      }
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R);
      g.addColorStop(0, "rgba(255,235,200,1)"); g.addColorStop(1, "rgba(255,107,107,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.29); ctx.fill();
    } else {
      const p = (t - boom) / (1 - boom), e = cosmoEase(p);
      // flash
      if (p < 0.25) { ctx.fillStyle = `rgba(255,255,255,${0.9 * (1 - p / 0.25)})`; ctx.fillRect(0, 0, W, H); }
      // shockwave + ejecta
      ctx.strokeStyle = `rgba(255,107,107,${0.8 * (1 - p)})`; ctx.lineWidth = 3 - p * 2;
      ctx.beginPath(); ctx.arc(cx, cy, e * Math.max(W, H) * 0.55, 0, 6.29); ctx.stroke();
      for (let i = 0; i < 16; i++) {
        const a = i * 0.7 + 0.3, d = e * (30 + (i % 6) * 22);
        ctx.fillStyle = i % 3 ? `rgba(255,160,120,${1 - p})` : `rgba(255,209,102,${1 - p})`;
        ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 2.2, 0, 6.29); ctx.fill();
      }
      // collapsed core left behind
      ctx.fillStyle = "rgba(160,190,255,0.9)"; ctx.beginPath(); ctx.arc(cx, cy, 3.2, 0, 6.29); ctx.fill();
    }
  },
  whitedwarf(ctx, W, H, t) {
    const dx = W * 0.36, dy = H * 0.52, gx = W * 0.7, gy = H * 0.46, boom = 0.72;
    // companion giant
    const gg = ctx.createRadialGradient(gx, gy, 0, gx, gy, 30);
    gg.addColorStop(0, "rgba(255,190,130,1)"); gg.addColorStop(1, "rgba(255,150,90,0)");
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(gx, gy, 30, 0, 6.29); ctx.fill();
    if (t < boom) {
      const p = t / boom;
      // accretion stream (particles along a curve)
      for (let i = 0; i < 14; i++) {
        const q = ((p * 2 + i / 14) % 1);
        const x = gx + (dx - gx) * q, y = gy + (dy - gy) * q - Math.sin(q * Math.PI) * 16;
        ctx.fillStyle = `rgba(255,200,150,${0.7 * (1 - q * 0.4)})`;
        ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 6.29); ctx.fill();
      }
      // white dwarf brightening
      const wr = 7 + p * 5;
      const wg = ctx.createRadialGradient(dx, dy, 0, dx, dy, wr * 2.2);
      wg.addColorStop(0, "rgba(255,255,255,1)"); wg.addColorStop(0.5, `rgba(177,151,252,${0.5 + p * 0.4})`); wg.addColorStop(1, "rgba(177,151,252,0)");
      ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(dx, dy, wr * 2.2, 0, 6.29); ctx.fill();
    } else {
      const p = (t - boom) / (1 - boom), e = cosmoEase(p);
      if (p < 0.3) { ctx.fillStyle = `rgba(255,255,255,${0.95 * (1 - p / 0.3)})`; ctx.fillRect(0, 0, W, H); }
      ctx.strokeStyle = `rgba(177,151,252,${0.85 * (1 - p)})`; ctx.lineWidth = 3 - p * 2;
      ctx.beginPath(); ctx.arc(dx, dy, e * Math.max(W, H) * 0.5, 0, 6.29); ctx.stroke();
      for (let i = 0; i < 14; i++) {
        const a = i * 0.85, d = e * (24 + (i % 5) * 20);
        ctx.fillStyle = `rgba(220,205,255,${1 - p})`;
        ctx.beginPath(); ctx.arc(dx + Math.cos(a) * d, dy + Math.sin(a) * d, 2, 0, 6.29); ctx.fill();
      }
    }
  },
  neutronstar(ctx, W, H, t) {
    const cx = W / 2, cy = H / 2, merge = 0.68;
    if (t < merge) {
      const p = t / merge;
      const R = 52 * (1 - p * 0.92), a0 = p * 22;
      for (const s of [0, Math.PI]) {
        const x = cx + Math.cos(a0 + s) * R, y = cy + Math.sin(a0 + s) * R * 0.6;
        // trail
        for (let k = 1; k <= 6; k++) {
          const ta = a0 + s - k * 0.22;
          ctx.fillStyle = `rgba(240,135,192,${0.4 * (1 - k / 7)})`;
          ctx.beginPath(); ctx.arc(cx + Math.cos(ta) * R, cy + Math.sin(ta) * R * 0.6, 2.4 * (1 - k / 8), 0, 6.29); ctx.fill();
        }
        const g = ctx.createRadialGradient(x, y, 0, x, y, 8);
        g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.5, "rgba(240,135,192,0.8)"); g.addColorStop(1, "rgba(240,135,192,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 8, 0, 6.29); ctx.fill();
      }
    } else {
      const p = (t - merge) / (1 - merge), e = cosmoEase(p);
      if (p < 0.22) { ctx.fillStyle = `rgba(255,255,255,${0.95 * (1 - p / 0.22)})`; ctx.fillRect(0, 0, W, H); }
      // kilonova: golden r-process spray
      ctx.strokeStyle = `rgba(240,135,192,${0.7 * (1 - p)})`; ctx.lineWidth = 2.4 - p * 1.8;
      ctx.beginPath(); ctx.arc(cx, cy, e * Math.max(W, H) * 0.5, 0, 6.29); ctx.stroke();
      for (let i = 0; i < 22; i++) {
        const a = i * 0.57, d = e * (18 + (i % 7) * 17);
        ctx.fillStyle = i % 2 ? `rgba(255,209,102,${1 - p * 0.85})` : `rgba(255,235,180,${1 - p * 0.85})`;
        ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, i % 2 ? 2.4 : 1.5, 0, 6.29); ctx.fill();
      }
    }
  },
  human(ctx, W, H, t) {
    const cx = W / 2, cy = H / 2 + 6, R = Math.min(W, H) * 0.34, hit = 0.7;
    // accelerator ring
    ctx.strokeStyle = "rgba(125,133,144,0.55)"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.62, 0, 0, 6.29); ctx.stroke();
    ctx.strokeStyle = "rgba(84,174,255,0.25)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.62, 0, 0, 6.29); ctx.stroke();
    if (t < hit) {
      const p = t / hit, a = -Math.PI / 2 + p * 6.283 * 2;
      for (const dir of [1, -1]) {
        const aa = dir * a - (dir === -1 ? Math.PI : 0) * 0;
        const x = cx + Math.cos(aa) * R, y = cy + Math.sin(aa) * R * 0.62;
        for (let k = 0; k <= 5; k++) {
          const ta = aa - dir * k * 0.09;
          ctx.fillStyle = dir === 1 ? `rgba(84,174,255,${0.85 * (1 - k / 6)})` : `rgba(255,123,114,${0.85 * (1 - k / 6)})`;
          ctx.beginPath(); ctx.arc(cx + Math.cos(ta) * R, cy + Math.sin(ta) * R * 0.62, 2.6 * (1 - k / 8), 0, 6.29); ctx.fill();
        }
      }
    } else {
      const p = (t - hit) / (1 - hit), e = cosmoEase(p);
      const x = cx, y = cy - R * 0.62;
      if (p < 0.3) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, 26);
        g.addColorStop(0, `rgba(255,255,255,${1 - p / 0.3})`); g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 26, 0, 6.29); ctx.fill();
      }
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i - 4.5) * 0.3, d = e * (12 + (i % 4) * 14);
        ctx.fillStyle = i % 2 ? `rgba(84,174,255,${1 - p})` : `rgba(255,209,102,${1 - p})`;
        ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.9, 0, 6.29); ctx.fill();
      }
      // the one new atom, drifting up
      ctx.fillStyle = `rgba(255,255,255,${Math.min(1, p * 2)})`;
      ctx.beginPath(); ctx.arc(x, y - e * 14, 3, 0, 6.29); ctx.fill();
    }
  },
};

/* ---------- OriginScene — looping animated canvas ---------- */
function OriginScene({ originKey, height = 190 }) {
  const ref = React.useRef(null);
  const story = (window.CHEM_COSMOS && window.CHEM_COSMOS.ORIGIN_STORY[originKey]) || null;
  React.useEffect(() => {
    const cv = ref.current; if (!cv || !story) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = cv.clientWidth || 320, H = height;
    cv.width = W * dpr; cv.height = H * dpr;
    const ctx = cv.getContext("2d"); ctx.scale(dpr, dpr);
    const stars = cosmoStars(46, W, H, 13 + originKey.length);
    const painter = COSMO_SCENES[story.scene] || COSMO_SCENES.massive;
    const DUR = 7000;
    let raf, t0 = performance.now();
    const frame = (now) => {
      const t = ((now - t0) % DUR) / DUR;
      ctx.clearRect(0, 0, W, H);
      // deep space
      ctx.fillStyle = "#04060c"; ctx.fillRect(0, 0, W, H);
      stars.forEach(s => {
        ctx.fillStyle = `rgba(188,214,255,${s.a * (0.7 + 0.3 * Math.sin(now * 0.001 + s.tw))})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.29); ctx.fill();
      });
      painter(ctx, W, H, reduce ? 0.34 : t);
      if (!reduce) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [originKey, height]);
  if (!story) return null;
  return <canvas ref={ref} className="origin-scene" style={{ height }} aria-label={story.title} />;
}

/* ---------- AbundanceTriple — universe / crust / body, animated log bars ---------- */
function AbundanceTriple({ el }) {
  const rows = [
    ["Universe", el.abundanceUniverse, "#b197fc"],
    ["Earth's crust", el.abundanceCrust, "#54aeff"],
    ["Your body", el.abundanceBody, "#6be08a"],
  ];
  // shared log scale: 1e-6 … 1e9 mg/kg
  const scale = v => Math.max(0.02, Math.min(1, (Math.log10(v) + 6) / 15));
  const fmt = v => v >= 10000 ? v.toExponential(1) : (v >= 1 ? (v % 1 === 0 ? v : v.toFixed(1)) : v.toPrecision(2));
  return (
    <div className="ab3" key={el.atomicNumber}>
      {rows.map(([label, v, c], i) => (
        <div className="ab3-row" key={label} style={{ "--i": i }}>
          <span className="ab3-k">{label}</span>
          <div className="ab3-track">
            {v != null
              ? <div className="ab3-fill" style={{ "--w": (scale(v) * 100) + "%", background: `linear-gradient(90deg, ${hexA(c, 0.35)}, ${c})` }} />
              : <div className="ab3-none">none / trace</div>}
          </div>
          <span className="ab3-v">{v != null ? <>{fmt(v)} <i>mg/kg</i></> : "—"}</span>
        </div>
      ))}
      <div className="ab3-note">Shared logarithmic scale — each step spans many orders of magnitude.</div>
    </div>
  );
}

/* ---------- one-line poetry: connect the body to the cosmos ---------- */
const ORIGIN_VERB = {
  bigbang: "was forged in the Big Bang itself, 13.8 billion years ago",
  cosmicray: "was chipped off heavier atoms by cosmic rays in interstellar space",
  lowmass: "was breathed out by dying Sun-like stars",
  massive: "was hurled out of exploding massive stars",
  whitedwarf: "was minted in the thermonuclear blast of a white dwarf",
  neutronstar: "was created in the collision of two neutron stars",
  human: "exists only because humans made it",
};
function CosmosTab({ el }) {
  const story = window.CHEM_COSMOS && window.CHEM_COSMOS.ORIGIN_STORY[el.cosmicOrigin];
  const om = window.CHEM.ORIGIN_META[el.cosmicOrigin];
  const verb = ORIGIN_VERB[el.cosmicOrigin];
  const hasBody = el.abundanceBody != null && el.abundanceBody >= 0.01;
  return (
    <>
      <Section title="Cosmic origin">
        <OriginScene originKey={el.cosmicOrigin} />
        {story && (
          <div className="origin-story">
            <div className="os-title"><span className="sw" style={{ background: om ? om.color : "#7d8590" }} />{story.title}</div>
            <p>{story.text}</p>
          </div>
        )}
      </Section>
      <Section title="How much of it exists">
        <AbundanceTriple el={el} />
        {verb && (
          <div className="cosmos-line" style={{ borderColor: om ? hexA(om.color, 0.35) : undefined }}>
            {hasBody
              ? <>The {el.name.toLowerCase()} in your body — about <b>{el.abundanceBody >= 1 ? el.abundanceBody : el.abundanceBody.toPrecision(2)} mg in every kilogram of you</b> — {verb}.</>
              : <>Every atom of {el.name.toLowerCase()} that exists {verb}.</>}
          </div>
        )}
      </Section>
    </>
  );
}

/* ---------- ElementStory — 3-act micro-story card (Overview tab) ---------- */
const STORY_ACTS = [
  ["d", "I · The discovery", "clock"],
  ["t", "II · Where you meet it", "eye"],
  ["w", "III · One unforgettable fact", "spark"],
];
function ElementStory({ el }) {
  const st = window.CHEM_STORIES && window.CHEM_STORIES[el.symbol];
  if (!st) return null;
  return (
    <div className="story-card" key={el.atomicNumber}>
      <div className="story-head">
        <span className="story-k">THE STORY</span>
        {st.say && <span className="story-say">/{st.say}/</span>}
        {el.etymology && <span className="story-ety">{el.etymology}</span>}
      </div>
      {STORY_ACTS.map(([k, label, icon], i) => (
        <div className="story-act" key={k} style={{ "--i": i }}>
          <div className="sa-rail"><span className="sa-dot" />{i < 2 && <span className="sa-line" />}</div>
          <div className="sa-body">
            <div className="sa-label"><Icon name={icon} size={11} />{label}</div>
            <p className={"sa-text" + (k === "w" ? " hl" : "")}>{st[k]}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

Object.assign(window, { OriginScene, AbundanceTriple, CosmosTab, ElementStory });
