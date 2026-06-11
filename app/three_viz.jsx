/* =====================================================================
   three_viz.jsx — real WebGL 3D (Three.js): atom, orbital clouds,
   molecules, particle field. Falls back gracefully if THREE is absent.
   ===================================================================== */
const HAS_THREE = typeof window.THREE !== "undefined";
const HAS_BLOOM = HAS_THREE && typeof window.THREE.EffectComposer !== "undefined" && typeof window.THREE.UnrealBloomPass !== "undefined";

/* ---- bloom post-processing composer (premium glow) ---- */
function makeComposer(renderer, scene, camera, W, H, opts) {
  if (!HAS_BLOOM) return null;
  opts = opts || {};
  const T = window.THREE;
  try {
    const composer = new T.EffectComposer(renderer);
    composer.addPass(new T.RenderPass(scene, camera));
    const bloom = new T.UnrealBloomPass(new T.Vector2(W, H),
      opts.strength != null ? opts.strength : 0.8,
      opts.radius != null ? opts.radius : 0.5,
      opts.threshold != null ? opts.threshold : 0.1);
    composer.addPass(bloom);
    composer.setSize(W, H);
    return composer;
  } catch (e) { return null; }
}

/* ---- soft round sprite texture (for glow + cloud points) ---- */
function softTexture(color = "#ffffff", inner = 0.0) {
  const s = 64, cv = document.createElement("canvas"); cv.width = cv.height = s;
  const ctx = cv.getContext("2d");
  const g = ctx.createRadialGradient(s / 2, s / 2, inner, s / 2, s / 2, s / 2);
  g.addColorStop(0, color); g.addColorStop(0.25, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
  const t = new window.THREE.Texture(cv); t.needsUpdate = true; return t;
}

/* ---- canvas-texture text label sprite (always faces camera) ---- */
function makeLabel(text, opts = {}) {
  const T = window.THREE;
  const size = opts.size || 38, padX = 14, padY = 9, dpr = 2, rad = 9;
  const cv = document.createElement("canvas");
  const ctx = cv.getContext("2d");
  const fontStr = `600 ${size}px "IBM Plex Mono", ui-monospace, monospace`;
  ctx.font = fontStr;
  const tw = Math.ceil(ctx.measureText(text).width);
  cv.width = (tw + padX * 2) * dpr; cv.height = (size + padY * 2) * dpr;
  ctx.scale(dpr, dpr);
  ctx.font = fontStr; ctx.textBaseline = "middle"; ctx.textAlign = "center";
  const W = cv.width / dpr, Hh = cv.height / dpr;
  if (opts.bg !== false) {
    ctx.beginPath();
    ctx.moveTo(rad, 0); ctx.arcTo(W, 0, W, Hh, rad); ctx.arcTo(W, Hh, 0, Hh, rad);
    ctx.arcTo(0, Hh, 0, 0, rad); ctx.arcTo(0, 0, W, 0, rad); ctx.closePath();
    ctx.fillStyle = opts.bg || "rgba(8,12,24,0.82)"; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = opts.border || "rgba(120,160,220,0.35)"; ctx.stroke();
  }
  ctx.fillStyle = opts.color || "#dbe7ff";
  ctx.shadowColor = opts.glow || "rgba(84,174,255,0.55)"; ctx.shadowBlur = 3;
  ctx.fillText(text, W / 2, Hh / 2 + 1);
  const tex = new T.Texture(cv); tex.needsUpdate = true; tex.minFilter = T.LinearFilter;
  const spr = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
  const sc = opts.scale || 0.013;
  spr.scale.set(W * sc, Hh * sc, 1);
  spr.renderOrder = 999;
  return spr;
}

/* ---- manual orbit controls (no addon needed) ---- */
function attachOrbit(dom, state, opts = {}) {
  const min = opts.min || 4, max = opts.max || 40;
  let down = false, px = 0, py = 0;
  const onDown = e => { down = true; px = e.clientX; py = e.clientY; state.auto = false; };
  const onMove = e => {
    if (!down) return;
    state.ry += (e.clientX - px) * 0.008; state.rx += (e.clientY - py) * 0.008;
    state.rx = Math.max(-1.3, Math.min(1.3, state.rx));
    px = e.clientX; py = e.clientY;
  };
  const onUp = () => { down = false; };
  const onWheel = e => { e.preventDefault(); state.dist = Math.max(min, Math.min(max, state.dist + e.deltaY * 0.01)); };
  dom.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  dom.addEventListener("wheel", onWheel, { passive: false });
  return () => {
    dom.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    dom.removeEventListener("wheel", onWheel);
  };
}

/* ---- fibonacci sphere helper ---- */
function fib(n, i) {
  const phi = Math.PI * (3 - Math.sqrt(5));
  const y = 1 - (i / Math.max(1, n - 1)) * 2;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  return [Math.cos(phi * i) * r, y, Math.sin(phi * i) * r];
}

/* =====================================================================
   PHYSICALLY-ACCURATE hydrogen-like orbitals
   ψ_nlm(r,θ,φ) = R_nl(r) · Y_lm(θ,φ).  We sample |ψ|² so the point cloud
   shows true radial nodes (R changes sign) AND true angular lobes, and we
   colour each point by the SIGN of ψ (phase) — the standard textbook
   blue/coral lobes.  a₀ = 1, Z = 1 (topology is Z-independent).
   ===================================================================== */
const SUB_L = { s: 0, p: 1, d: 2, f: 3 };

// associated Laguerre polynomial L_p^α(x) via stable recurrence
function assocLaguerre(p, alpha, x) {
  if (p <= 0) return 1;
  let l0 = 1, l1 = 1 + alpha - x;
  for (let k = 2; k <= p; k++) {
    const lk = ((2 * (k - 1) + 1 + alpha - x) * l1 - ((k - 1) + alpha) * l0) / k;
    l0 = l1; l1 = lk;
  }
  return l1;
}
// signed radial wavefunction (relative magnitude is all we need)
function radialPart(n, l, r) {
  const rho = 2 * r / n;
  return Math.pow(rho, l) * Math.exp(-rho / 2) * assocLaguerre(n - l - 1, 2 * l + 1, rho);
}
// real solid-harmonic angular shapes (signed) — principal axis = z.
// {f: shape(unit x,y,z), key: textbook label}
const ANG = {
  s: [{ f: () => 1, key: "s" }],
  p: [{ f: (x, y, z) => z, key: "p_z" }, { f: (x, y, z) => x, key: "p_x" }, { f: (x, y, z) => y, key: "p_y" }],
  d: [
    { f: (x, y, z) => (3 * z * z - 1), key: "d_z²" },
    { f: (x, y, z) => 2 * x * z, key: "d_xz" },
    { f: (x, y, z) => 2 * y * z, key: "d_yz" },
    { f: (x, y, z) => 2 * x * y, key: "d_xy" },
    { f: (x, y, z) => (x * x - y * y), key: "d_x²−y²" },
  ],
  f: [
    { f: (x, y, z) => z * (5 * z * z - 3), key: "f_z³" },
    { f: (x, y, z) => x * (5 * z * z - 1), key: "f_xz²" },
    { f: (x, y, z) => y * (5 * z * z - 1), key: "f_yz²" },
    { f: (x, y, z) => z * (x * x - y * y), key: "f_z(x²−y²)" },
    { f: (x, y, z) => 2 * x * y * z, key: "f_xyz" },
    { f: (x, y, z) => x * (x * x - 3 * y * y), key: "f_x(x²−3y²)" },
    { f: (x, y, z) => y * (3 * x * x - y * y), key: "f_y(3x²−y²)" },
  ],
};
function randDir() {
  const u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
  return [s * Math.cos(t), u, s * Math.sin(t)];
}
// Rejection-sample |ψ|². orient = subshell index (single orbital) or "all" (whole subshell).
function sampleAccurateOrbital(n, sub, orient, countTotal) {
  const l = SUB_L[sub], angs = ANG[sub];
  const mList = (orient === "all" || orient == null) ? angs.map((_, i) => i) : [Math.min(orient, angs.length - 1)];
  const rMax = n * n * 1.95 + 8;
  // radial CDF — weight ∝ R² r² (radial distribution function) → reproduces radial nodes
  const BINS = 700, cdf = new Float64Array(BINS + 1);
  let acc = 0;
  for (let i = 0; i < BINS; i++) {
    const r = (i + 0.5) / BINS * rMax, R = radialPart(n, l, r);
    acc += R * R * r * r; cdf[i + 1] = acc;
  }
  for (let i = 0; i <= BINS; i++) cdf[i] /= (acc || 1);
  const sampleR = () => {
    const u = Math.random(); let lo = 0, hi = BINS;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (cdf[mid] < u) lo = mid + 1; else hi = mid; }
    const i = Math.max(1, lo), f = (u - cdf[i - 1]) / Math.max(1e-9, cdf[i] - cdf[i - 1]);
    return ((i - 1) + f) / BINS * rMax;
  };
  // per-orbital angular maxima (for rejection on |Y|²)
  const angMax = mList.map(mi => { let mx = 0; for (let t = 0; t < 4000; t++) { const v = randDir(); const a = angs[mi].f(v[0], v[1], v[2]); if (a * a > mx) mx = a * a; } return mx * 1.03 || 1; });
  const pos = new Float32Array(countTotal * 3), phase = new Float32Array(countTotal);
  let got = 0, guard = 0, lim = countTotal * 300;
  while (got < countTotal && guard < lim) {
    guard++;
    const k = (Math.random() * mList.length) | 0, mi = mList[k];
    const v = randDir(), a = angs[mi].f(v[0], v[1], v[2]);
    if (Math.random() * angMax[k] > a * a) continue;
    const r = sampleR(), Rsign = radialPart(n, l, r) >= 0 ? 1 : -1;
    pos[got * 3] = v[0] * r; pos[got * 3 + 1] = v[1] * r; pos[got * 3 + 2] = v[2] * r;
    phase[got] = (a >= 0 ? 1 : -1) * Rsign;
    got++;
  }
  return { pos, phase, got, rMax, nodesRadial: n - l - 1, nodesAngular: l };
}
// Build a coloured THREE.Points cloud for one orbital, scaled to fit the stage.
function buildOrbitalCloud(n, sub, orient, targetR) {
  const T = window.THREE;
  const { pos, phase, got } = sampleAccurateOrbital(n, sub, orient, 5400);
  const rs = new Float64Array(got);
  for (let i = 0; i < got; i++) rs[i] = Math.hypot(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
  const sorted = Array.from(rs).sort((a, b) => a - b);
  const p94 = sorted[Math.floor(got * 0.94)] || 1;
  const scale = (targetR || 4.4) / p94;
  const arr = new Float32Array(got * 3), col = new Float32Array(got * 3);
  const cPos = new T.Color(0x5fb4ff), cNeg = new T.Color(0xff8172);
  for (let i = 0; i < got; i++) {
    arr[i * 3] = pos[i * 3] * scale; arr[i * 3 + 1] = pos[i * 3 + 1] * scale; arr[i * 3 + 2] = pos[i * 3 + 2] * scale;
    const c = phase[i] >= 0 ? cPos : cNeg;
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(arr, 3));
  geo.setAttribute("color", new T.BufferAttribute(col, 3));
  const mat = new T.PointsMaterial({ size: 0.17, map: softTexture("#ffffff"), vertexColors: true, transparent: true, opacity: 0.92, blending: T.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
  const pts = new T.Points(geo, mat);
  pts.rotation.x = -Math.PI / 2; // principal (math z) axis → world up
  return { pts, geo, mat };
}

/* ===================================================================
   Atom3DGL — glowing nucleus + electron shells OR orbital cloud
   =================================================================== */
function Atom3DGL({ el, setView }) {
  const mountRef = React.useRef(null);
  if (window.__pilURLState && window.__pilURLState.cinematic) window.__pilCinematic = true;
  const [mode, setMode] = React.useState(() => {
    const urlMode = window.__pilURLState && window.__pilURLState.atomMode;
    return urlMode === "orbital" ? "orbital" : "shells";
  }); // shells | orbital
  const [labels, setLabels] = React.useState(false);
  const [cine, setCine] = React.useState(!!window.__pilCinematic);
  const modeRef = React.useRef(mode); modeRef.current = mode;
  const labelRef = React.useRef(labels); labelRef.current = labels;

  React.useEffect(() => {
    if (!HAS_THREE || !el || mode !== "shells" || !mountRef.current) return;
    const T = window.THREE, mount = mountRef.current;
    const W = mount.clientWidth || 1, H = mount.clientHeight || 1;
    const scene = new T.Scene();
    scene.background = new T.Color(0x04060c);
    scene.fog = new T.FogExp2(0x04060c, 0.018);
    const camera = new T.PerspectiveCamera(50, W / H, 0.1, 100);
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.setSize(W, H); mount.appendChild(renderer.domElement);
    scene.add(new T.AmbientLight(0x8093b8, 0.5));
    const keyL = new T.DirectionalLight(0xffffff, 1.2); keyL.position.set(3, 5, 6); scene.add(keyL);
    const rimL = new T.DirectionalLight(0x6ab0ff, 0.6); rimL.position.set(-5, -2, -6); scene.add(rimL);
    const coreL = new T.PointLight(0xffc59a, 0.9, 16); coreL.position.set(0, 0, 0); scene.add(coreL);
    const pivot = new T.Group(); scene.add(pivot);

    const accent = new T.Color(0x54aeff), accent2 = new T.Color(0x46d4e0);
    const catColor = new T.Color(Util.catColor(el.category));

    // ---- nucleus: distinct, densely-packed nucleons (protons + neutrons) ----
    const nucG = new T.Group(); pivot.add(nucG);
    const protonCount = Math.min(el.atomicNumber, 32);
    const massNum = Math.round(el.atomicMass);
    const neutronCount = Math.min(Math.max(massNum - el.atomicNumber, 0), 32);
    const total = protonCount + neutronCount;
    const nucR = Math.min(1.75, 0.5 + Math.cbrt(total) * 0.18);
    const nucleonR = Math.max(0.17, nucR * 0.78 / Math.cbrt(Math.max(1, total)));
    const pGeo = new T.SphereGeometry(nucleonR, 20, 20);
    const protonMat = new T.MeshStandardMaterial({ color: 0xff5a4f, emissive: 0x5e120e, emissiveIntensity: 0.3, roughness: 0.38, metalness: 0.18 });
    const neutronMat = new T.MeshStandardMaterial({ color: 0x9fb2cc, emissive: 0x18223a, emissiveIntensity: 0.16, roughness: 0.5, metalness: 0.18 });
    // interleave proton/neutron flags so colours mix realistically
    const flags = [];
    for (let i = 0; i < protonCount; i++) flags.push(true);
    for (let i = 0; i < neutronCount; i++) flags.push(false);
    let seed = (el.atomicNumber * 2654435761) % 2147483647 || 12345;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = flags.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [flags[i], flags[j]] = [flags[j], flags[i]]; }
    for (let i = 0; i < total; i++) {
      const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, s = Math.sqrt(Math.max(0, 1 - u * u));
      const rr = nucR * Math.cbrt(rnd()) * 0.94;
      const m = new T.Mesh(pGeo, flags[i] ? protonMat : neutronMat);
      m.position.set(s * Math.cos(th) * rr, u * rr, s * Math.sin(th) * rr);
      nucG.add(m);
    }
    // faint warm core glow (small — no longer a washed-out blob)
    const halo = new T.Sprite(new T.SpriteMaterial({ map: softTexture("#ffd9b8"), color: 0xff9866, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.4 }));
    halo.scale.setScalar(nucR * 2.4); nucG.add(halo);
    const realN = massNum - el.atomicNumber;

    // ---- on-canvas text labels (toggleable) ----
    const labelObjs = [];   // {spr, shell:bool}
    const nucLabel = makeLabel(`${el.symbol}  A=${massNum}`, { color: "#ffd9b8", glow: "rgba(255,140,80,0.9)", border: "rgba(255,150,90,0.4)", bg: "rgba(26,12,8,0.85)", scale: 0.011 });
    nucLabel.position.set(0, nucR + 0.7, 0); pivot.add(nucLabel); labelObjs.push({ spr: nucLabel, shell: false });
    const zLabel = makeLabel(`${el.atomicNumber} p⁺ · ${realN} n⁰`, { color: "#cfe0ff", scale: 0.0092, size: 32 });
    zLabel.position.set(0, -(nucR + 0.7), 0); pivot.add(zLabel); labelObjs.push({ spr: zLabel, shell: false });

    // ---- shells + electrons ----
    const shellGroups = [];
    const eGeo = new T.SphereGeometry(0.14, 12, 12);
    const eMat = new T.MeshStandardMaterial({ color: 0xeaf4ff, emissive: 0x3a86ff, emissiveIntensity: 1.6, roughness: 0.25 });
    const eHaloMat = new T.SpriteMaterial({ map: softTexture("#9fd3ff"), color: 0x54aeff, blending: T.AdditiveBlending, depthWrite: false, transparent: true });
    const eTrailMat = new T.SpriteMaterial({ map: softTexture("#7fc0ff"), color: 0x4f9dff, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.4 });
    el.shells.forEach((count, si) => {
      const r = nucR + 1.1 + si * 1.05;
      const ringGroup = new T.Group();
      const tilt = 1.1 - si * (1.6 / Math.max(1, el.shells.length));
      ringGroup.rotation.x = tilt; ringGroup.rotation.z = si * 0.5;
      // orbit ring
      const ring = new T.Mesh(new T.TorusGeometry(r, 0.012, 8, 96), new T.MeshBasicMaterial({ color: 0x3a6ea5, transparent: true, opacity: 0.45 }));
      ringGroup.add(ring);
      const electrons = [];
      for (let k = 0; k < count; k++) {
        const eg = new T.Group();
        const ang = (k / count) * Math.PI * 2;
        const e = new T.Mesh(eGeo, eMat); e.position.set(Math.cos(ang) * r, 0, Math.sin(ang) * r);
        const eh = new T.Sprite(eHaloMat); eh.scale.setScalar(0.7); e.add(eh);
        eg.add(e);
        // comet trail — fading sprites lagging behind the electron along its orbit
        const TRAIL = 7;
        for (let tI = 1; tI <= TRAIL; tI++) {
          const ta = ang - tI * 0.12, f = 1 - tI / (TRAIL + 1);
          const ts = new T.Sprite(eTrailMat); ts.scale.setScalar(0.46 * f);
          ts.position.set(Math.cos(ta) * r, 0, Math.sin(ta) * r);
          eg.add(ts);
        }
        ringGroup.add(eg);
        electrons.push({ eg, base: ang });
      }
      pivot.add(ringGroup);
      shellGroups.push({ ringGroup, electrons, r, speed: 0.85 / (si + 1) });
      // per-shell label at the ring edge — n, electron count
      const SHELL_NAMES = ["K", "L", "M", "N", "O", "P", "Q"];
      const sLabel = makeLabel(`n=${si + 1} ${SHELL_NAMES[si] || ""} · ${count} e⁻`, { color: "#bfe0ff", glow: "rgba(84,174,255,0.85)", scale: 0.0085, size: 30 });
      sLabel.position.set(r, 0, 0); ringGroup.add(sLabel);
      labelObjs.push({ spr: sLabel, shell: true });
    });

    // faint in-scene depth stars (give the stage real depth; they bloom subtly)
    const starGeo = new T.BufferGeometry(), sp = new Float32Array(320 * 3);
    for (let i = 0; i < 320; i++) { sp[i * 3] = (Math.random() - 0.5) * 70; sp[i * 3 + 1] = (Math.random() - 0.5) * 55; sp[i * 3 + 2] = -12 - Math.random() * 34; }
    starGeo.setAttribute("position", new T.BufferAttribute(sp, 3));
    const stars = new T.Points(starGeo, new T.PointsMaterial({ size: 0.16, map: softTexture("#bcd6ff"), color: 0x7d9bd0, transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false }));
    scene.add(stars);

    camera.position.set(0, 0, 12);
    const st = { rx: -0.25, ry: 0, dist: nucR + 4 + el.shells.length * 1.7, auto: true };
    const detach = attachOrbit(renderer.domElement, st, { min: 4, max: 36 });
    const composer = makeComposer(renderer, scene, camera, W, H, { strength: 0.7, radius: 0.55, threshold: 0.34 });
    // Cinematic mode: boosted bloom + slower, statelier orbit (Faz Final · 02)
    const applyCine = on => {
      if (composer && composer.passes && composer.passes[1]) {
        composer.passes[1].strength = on ? 1.35 : 0.7;
        composer.passes[1].threshold = on ? 0.22 : 0.34;
      }
      st.cineOn = !!on;
    };
    const onCine = e => applyCine(e.detail && e.detail.on);
    window.addEventListener("pil-cinematic", onCine);
    applyCine(window.__pilCinematic);

    let raf, tprev = performance.now();
    const loop = (tnow) => {
      const dt = Math.min(0.05, (tnow - tprev) / 1000); tprev = tnow;
      window.__atomFrames = (window.__atomFrames || 0) + 1;
      if (st.auto) st.ry += dt * (st.cineOn ? 0.09 : 0.25);
      pivot.rotation.y = st.ry; pivot.rotation.x = st.rx;
      camera.position.set(0, 0, st.dist); camera.lookAt(0, 0, 0);
      shellGroups.forEach((sg) => { sg.electrons.forEach(({ eg }) => { eg.rotation.y += dt * sg.speed; }); });
      nucG.scale.setScalar(1 + Math.sin(tnow * 0.0016) * 0.03);
      labelObjs.forEach(l => { l.spr.visible = labelRef.current; });
      halo.material.opacity = 0.34 + Math.sin(tnow * 0.002) * 0.08;
      if (composer) composer.render(); else renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    loop(performance.now());

    const onResize = () => { const w = mount.clientWidth, h = mount.clientHeight; if (!w || !h) return; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h); if (composer) composer.setSize(w, h); };
    window.addEventListener("resize", onResize);
    const ro = new ResizeObserver(onResize); ro.observe(mount);

    return () => {
      cancelAnimationFrame(raf); detach(); window.removeEventListener("resize", onResize); ro.disconnect();
      window.removeEventListener("pil-cinematic", onCine);
      renderer.dispose(); pGeo.dispose(); eGeo.dispose(); starGeo.dispose();
      if (composer && composer.dispose) composer.dispose();
      if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
    };
  }, [el && el.atomicNumber, mode]);

  if (!HAS_THREE) return <AtomViewer el={el} setView={setView} />;
  if (!el) return (
    <div className="viz-stage"><div className="compare-empty">
      <Icon name="atom" size={40} style={{ color: "var(--text-faint)" }} />
      <div style={{ fontSize: 15, color: "var(--text-dim)" }}>Select an element to view its atom</div>
    </div></div>
  );

  return (
    <div className="viz-stage">
      {mode === "shells"
        ? <div className="atom-canvas" ref={mountRef} style={{ cursor: "grab" }} />
        : <OrbitalCloud3D el={el} key={el.atomicNumber} />}

      <div className="atom-hud">
        <div className="ahd-head">
          <span className="ahd-sym" style={{ color: Util.catColor(el.category) }}>{el.symbol}</span>
          <div className="ahd-id">
            <div className="ahd-name">{el.name}</div>
            <div className="ahd-cat"><span className="ahd-dot" style={{ background: Util.catColor(el.category) }} />{Util.catLabel(el.category)}</div>
          </div>
          <div className="ahd-z"><span>Z</span><b>{el.atomicNumber}</b></div>
        </div>
        <div className="ahd-grid">
          <div className="ahd-cell"><span>Protons</span><b>{el.atomicNumber}</b></div>
          <div className="ahd-cell"><span>Neutrons</span><b>{Math.round(el.atomicMass) - el.atomicNumber}</b></div>
          <div className="ahd-cell"><span>Valence e⁻</span><b>{el.valenceElectrons}</b></div>
          <div className="ahd-cell"><span>Shells</span><b>{el.shells.length}</b></div>
        </div>
        <div className="ahd-shells">
          <span className="ahd-k">Occupancy</span>
          <span className="ahd-occ">{el.shells.map((c, i) => <em key={i}>{c}</em>)}</span>
        </div>
      </div>

      <div className="atom-hint">
        <span className="ah-dot" />
        {mode === "shells"
          ? "Bohr shell model · protons (red) and neutrons (grey) packed in the nucleus. Drag to rotate, scroll to zoom."
          : "Quantum probability cloud · density ∝ |ψ|². Blue = positive phase, coral = negative. Gaps are nodes."}
        <span className="ah-keyhint"><span className="kbd">←</span><span className="kbd">→</span> change element</span>
      </div>

      <div className="viz-controls">
        <div className="seg">
          <button className={"seg-btn" + (mode === "shells" ? " on" : "")} onClick={() => setMode("shells")}>Shells</button>
          <button className={"seg-btn" + (mode === "orbital" ? " on" : "")} onClick={() => setMode("orbital")}>Quantum cloud</button>
        </div>
        {mode === "shells" && <button className={"iconbtn" + (labels ? " on" : "")} title="Toggle labels" style={{ marginLeft: 8 }} onClick={() => setLabels(l => !l)}><Icon name="label" /></button>}
        <button className={"seg-btn cine-btn" + (cine ? " on" : "")} style={{ marginLeft: 8 }}
                title="Cinematic render — boosted bloom, slow stately orbit"
                onClick={() => { const v = !cine; setCine(v); window.__pilCinematic = v; window.dispatchEvent(new CustomEvent("pil-cinematic", { detail: { on: v } })); }}>
          ✦ Cinematic
        </button>
      </div>
    </div>
  );
}

/* ===================================================================
   OrbitalCloud3D — accurate, selectable hydrogen-like probability cloud.
   Pick any occupied orbital (energy level) and orientation; the cloud is
   sampled from |ψ|² with true radial + angular nodes and phase colouring.
   Used inside Atom 3D (Quantum cloud mode) and the Orbitals view.
   =================================================================== */
function OrbitalCloud3D({ el }) {
  const mountRef = React.useRef(null);
  const occ = el.orbitals;
  const [orbIdx, setOrbIdx] = React.useState(occ.length - 1);
  const [orient, setOrient] = React.useState(0);
  const cur = occ[Math.min(orbIdx, occ.length - 1)];
  const n = parseInt(cur.orb[0], 10), sub = cur.orb[1], l = SUB_L[sub];
  const angs = ANG[sub];

  // ---- single self-contained scene: rebuilds when orbital/orientation changes ----
  React.useEffect(() => {
    if (!HAS_THREE || !mountRef.current) return;
    const T = window.THREE, mount = mountRef.current;
    const W = mount.clientWidth || 1, H = mount.clientHeight || 1;
    const scene = new T.Scene();
    scene.background = new T.Color(0x04060c);
    scene.fog = new T.FogExp2(0x04060c, 0.01);
    const camera = new T.PerspectiveCamera(50, W / H, 0.1, 100);
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.setSize(W, H); mount.appendChild(renderer.domElement);
    scene.add(new T.AmbientLight(0x8093b8, 0.6));
    const pivot = new T.Group(); scene.add(pivot);

    // accurate probability cloud for the selected orbital
    const safeOrient = (orient === "all") ? "all" : Math.min(orient, ANG[sub].length - 1);
    const { pts } = buildOrbitalCloud(n, sub, safeOrient, 4.6);
    pivot.add(pts);

    // glowing nucleus core for spatial reference
    const core = new T.Mesh(new T.SphereGeometry(0.16, 20, 20), new T.MeshBasicMaterial({ color: 0xffd2a8 }));
    pivot.add(core);
    const coreHalo = new T.Sprite(new T.SpriteMaterial({ map: softTexture("#ffcaa0"), color: 0xff9e66, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.7 }));
    coreHalo.scale.setScalar(0.9); pivot.add(coreHalo);

    // faint axis hairlines (orientation aid)
    const axMat = new T.LineBasicMaterial({ color: 0x35507a, transparent: true, opacity: 0.4 });
    [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach(d => {
      const g = new T.BufferGeometry().setFromPoints([new T.Vector3(-d[0] * 5, -d[1] * 5, -d[2] * 5), new T.Vector3(d[0] * 5, d[1] * 5, d[2] * 5)]);
      pivot.add(new T.LineSegments(g, axMat));
    });

    // depth stars
    const starGeo = new T.BufferGeometry(), sp = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) { sp[i * 3] = (Math.random() - 0.5) * 70; sp[i * 3 + 1] = (Math.random() - 0.5) * 55; sp[i * 3 + 2] = -12 - Math.random() * 34; }
    starGeo.setAttribute("position", new T.BufferAttribute(sp, 3));
    scene.add(new T.Points(starGeo, new T.PointsMaterial({ size: 0.16, map: softTexture("#bcd6ff"), color: 0x7d9bd0, transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false })));

    const st = { rx: -0.45, ry: 0.4, dist: 9, auto: true };
    const detach = attachOrbit(renderer.domElement, st, { min: 4, max: 30 });
    const composer = makeComposer(renderer, scene, camera, W, H, { strength: 0.8, radius: 0.6, threshold: 0.18 });

    let raf, tprev = performance.now();
    const loop = (tnow) => {
      const dt = Math.min(0.05, (tnow - tprev) / 1000); tprev = tnow;
      if (st.auto) st.ry += dt * 0.22;
      pivot.rotation.y = st.ry; pivot.rotation.x = st.rx;
      camera.position.set(0, 0, st.dist); camera.lookAt(0, 0, 0);
      coreHalo.material.opacity = 0.5 + Math.sin(tnow * 0.003) * 0.12;
      core.scale.setScalar(1 + Math.sin(tnow * 0.003) * 0.06);
      pts.material.opacity = 0.84 + Math.sin(tnow * 0.0019) * 0.1;
      if (composer) composer.render(); else renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    loop(performance.now());
    const onResize = () => { const w = mount.clientWidth, h = mount.clientHeight; if (!w || !h) return; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h); if (composer) composer.setSize(w, h); };
    window.addEventListener("resize", onResize);
    const ro = new ResizeObserver(onResize); ro.observe(mount);

    return () => {
      cancelAnimationFrame(raf); detach(); window.removeEventListener("resize", onResize); ro.disconnect();
      renderer.dispose(); starGeo.dispose(); if (composer && composer.dispose) composer.dispose();
      pivot.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
    };
  }, [el.atomicNumber, orbIdx, orient]);

  if (!HAS_THREE) return <div className="orbital3d"><div className="compare-empty"><Icon name="orbital" size={36} /><div>WebGL unavailable</div></div></div>;

  const radialNodes = n - l - 1, angularNodes = l, totalNodes = n - 1;
  const orientLabel = orient === "all" ? `${sub}-subshell · all ${angs.length}` : angs[Math.min(orient, angs.length - 1)].key.replace("_", " ");

  return (
    <div className="orbital3d">
      <div className="orbital3d-canvas" ref={mountRef} style={{ cursor: "grab" }} />

      <div className="orb3-dock">
        <div className="o3d-eyebrow"><Icon name="orbital" size={12} />ELECTRON ORBITALS</div>
        <div className="o3d-list">
          {occ.map((o, i) => {
            const on = i === orbIdx;
            const oSub = o.orb[1], oN = parseInt(o.orb[0], 10);
            const cap = { s: 2, p: 6, d: 10, f: 14 }[oSub];
            const name = { s: "sharp", p: "principal", d: "diffuse", f: "fundamental" }[oSub];
            return (
              <button key={i} className={"o3d-orb" + (on ? " on" : "")} onClick={() => { setOrbIdx(i); setOrient(0); }}>
                <span className="o3d-orb-tag">{oN}{oSub}</span>
                <span className="o3d-orb-info"><b>{name}</b><span>n={oN} · ℓ={SUB_L[oSub]}</span></span>
                <span className="o3d-orb-fill"><b>{o.e}</b><i>/{cap}</i></span>
              </button>
            );
          })}
        </div>

        {l > 0 && (
          <div className="o3d-orient">
            <span className="o3d-mini-lbl">Orientation · mₗ</span>
            <div className="o3d-orient-chips">
              <button className={"o3-chip ghost" + (orient === "all" ? " on" : "")} onClick={() => setOrient("all")}>All</button>
              {angs.map((a, i) => (
                <button key={i} className={"o3-chip ghost" + (orient === i ? " on" : "")} onClick={() => setOrient(i)}>{a.key.split("_")[1]}</button>
              ))}
            </div>
          </div>
        )}

        <div className="o3d-readout">
          <div className="o3d-cur">{cur.orb}<span>{orientLabel}</span></div>
          <div className="o3d-nodes">
            <div><span>Level n</span><b>{n}</b></div>
            <div><span>Radial</span><b>{radialNodes}</b></div>
            <div><span>Angular</span><b>{angularNodes}</b></div>
            <div><span>Total</span><b>{totalNodes}</b></div>
          </div>
          <div className="o3d-legend">
            <span><i className="dot pos" />ψ &gt; 0</span>
            <span><i className="dot neg" />ψ &lt; 0</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===================================================================
   Molecule3DGL — 3D ball-and-stick
   =================================================================== */
function Molecule3DGL({ compound, onPickEl, height = 380, mode = "stick", labels = false }) {
  const mountRef = React.useRef(null);
  React.useEffect(() => {
    if (!HAS_THREE || !mountRef.current) return;
    const T = window.THREE, mount = mountRef.current;
    const { CPK, RAD } = window.CHEM_COMPOUNDS;
    const W = mount.clientWidth || 1, H = mount.clientHeight || 1;
    const scene = new T.Scene();
    scene.background = new T.Color(0x070b14);
    const camera = new T.PerspectiveCamera(50, W / H, 0.1, 100);
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.setSize(W, H); mount.appendChild(renderer.domElement);
    scene.add(new T.AmbientLight(0x8899bb, 0.8));
    const d1 = new T.DirectionalLight(0xffffff, 1.1); d1.position.set(4, 6, 8); scene.add(d1);
    const d2 = new T.DirectionalLight(0x88aaff, 0.5); d2.position.set(-6, -3, -4); scene.add(d2);
    const pivot = new T.Group(); scene.add(pivot);

    const atoms3d = compound.atoms3d || compound.atoms.map(a => ({ el: a.el, x: a.x, y: a.y, z: 0 }));
    const sc = 0.022;
    const cpk = mode === "cpk";
    const rScale = cpk ? 2.0 : 1.0;
    let fitR = 0.6;
    atoms3d.forEach(a => { fitR = Math.max(fitR, Math.hypot(a.x, a.y, a.z) * sc + (RAD[a.el] || RAD.Default) * sc * rScale); });
    const fitDist = Math.max(3, Math.min(14, fitR / Math.tan((50 * Math.PI / 180) / 2) * 1.5 + 0.8));
    atoms3d.forEach(a => {
      const r = (RAD[a.el] || RAD.Default) * sc * rScale;
      const mat = new T.MeshStandardMaterial({ color: new T.Color(CPK[a.el] || CPK.Default), roughness: 0.32, metalness: 0.12, emissive: new T.Color(CPK[a.el] || CPK.Default).multiplyScalar(cpk ? 0.06 : 0.12) });
      const m = new T.Mesh(new T.SphereGeometry(r, 28, 28), mat);
      m.position.set(a.x * sc, -a.y * sc, a.z * sc); pivot.add(m);
      if (labels) {
        const lab = makeLabel(a.el, { bg: "rgba(6,10,18,0.85)", border: "rgba(140,180,240,0.4)", color: "#eaf2ff", glow: "rgba(84,174,255,0.5)", scale: 0.0085, size: 32 });
        lab.position.set(a.x * sc, -a.y * sc + r + 0.16, a.z * sc);
        pivot.add(lab);
      }
    });
    if (!cpk) compound.bonds.forEach(([i, j, order]) => {
      const a = atoms3d[i], b = atoms3d[j];
      const va = new T.Vector3(a.x * sc, -a.y * sc, a.z * sc), vb = new T.Vector3(b.x * sc, -b.y * sc, b.z * sc);
      const mid = va.clone().add(vb).multiplyScalar(0.5), len = va.distanceTo(vb);
      const dir = vb.clone().sub(va).normalize();
      const quat = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir);
      const mat = new T.MeshStandardMaterial({ color: 0xc8d4ec, roughness: 0.5, opacity: order === 0 ? 0.4 : 1, transparent: order === 0 });
      const n = order < 1 ? 1 : order, off = 0.05;
      for (let s = 0; s < n; s++) {
        const cyl = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, len, 10), mat);
        cyl.position.copy(mid); cyl.quaternion.copy(quat);
        if (n > 1) { const perp = new T.Vector3(1, 0, 0).applyQuaternion(quat); cyl.position.add(perp.multiplyScalar((s - (n - 1) / 2) * off)); }
        pivot.add(cyl);
      }
    });

    const st = { rx: -0.15, ry: 0, dist: fitDist, auto: true };
    const detach = attachOrbit(renderer.domElement, st, { min: 2.5, max: 18 });
    const composer = makeComposer(renderer, scene, camera, W, H, { strength: 0.6, radius: 0.5, threshold: 0.2 });
    let raf, tprev = performance.now();
    const loop = (tnow) => {
      const dt = Math.min(0.05, (tnow - tprev) / 1000); tprev = tnow;
      if (st.auto) st.ry += dt * 0.4;
      pivot.rotation.y = st.ry; pivot.rotation.x = st.rx;
      camera.position.set(0, 0, st.dist); camera.lookAt(0, 0, 0);
      if (composer) composer.render(); else renderer.render(scene, camera); raf = requestAnimationFrame(loop);
    };
    loop(performance.now());
    const onResize = () => { const w = mount.clientWidth, h = mount.clientHeight; if (!w || !h) return; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h); if (composer) composer.setSize(w, h); };
    window.addEventListener("resize", onResize);
    const ro = new ResizeObserver(onResize); ro.observe(mount);
    return () => { cancelAnimationFrame(raf); detach(); window.removeEventListener("resize", onResize); ro.disconnect(); renderer.dispose(); if (composer && composer.dispose) composer.dispose(); if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement); };
  }, [compound && compound.key, mode, labels]);

  if (!HAS_THREE) return <div className="mol-stage"><MoleculeSVG compound={compound} onPickEl={onPickEl} size={280} /></div>;
  return <div ref={mountRef} style={{ width: "100%", height, cursor: "grab" }} />;
}

/* ===================================================================
   ParticleField — drifting starfield behind the app
   =================================================================== */
function ParticleField() {
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (!HAS_THREE || !ref.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const T = window.THREE, mount = ref.current;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio));
    renderer.setSize(window.innerWidth, window.innerHeight); mount.appendChild(renderer.domElement);
    const N = 900, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    const cset = [new T.Color(0x54aeff), new T.Color(0x46d4e0), new T.Color(0xb197fc), new T.Color(0xffffff)];
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 120; pos[i * 3 + 1] = (Math.random() - 0.5) * 80; pos[i * 3 + 2] = (Math.random() - 0.5) * 80 - 20;
      const c = cset[Math.floor(Math.random() * cset.length)]; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(pos, 3));
    geo.setAttribute("color", new T.BufferAttribute(col, 3));
    const mat = new T.PointsMaterial({ size: 0.5, map: softTexture("#ffffff"), vertexColors: true, transparent: true, opacity: 0.7, blending: T.AdditiveBlending, depthWrite: false });
    const pts = new T.Points(geo, mat); scene.add(pts);
    camera.position.z = 30;
    let raf, mx = 0, my = 0;
    const onMouse = e => { mx = (e.clientX / window.innerWidth - 0.5); my = (e.clientY / window.innerHeight - 0.5); };
    window.addEventListener("mousemove", onMouse);
    const loop = () => {
      pts.rotation.y += reduce ? 0 : 0.0004;
      camera.position.x += (mx * 6 - camera.position.x) * 0.03;
      camera.position.y += (-my * 4 - camera.position.y) * 0.03;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera); raf = requestAnimationFrame(loop);
    };
    loop();
    const onResize = () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); };
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("mousemove", onMouse); window.removeEventListener("resize", onResize); renderer.dispose(); geo.dispose(); if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement); };
  }, []);
  if (!HAS_THREE) return null;
  return <div ref={ref} style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", opacity: 0.6 }} />;
}

Object.assign(window, { Atom3DGL, Molecule3DGL, ParticleField, OrbitalCloud3D, HAS_THREE });
