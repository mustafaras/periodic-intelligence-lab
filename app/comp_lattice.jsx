/* =====================================================================
   comp_lattice.jsx — 3D crystal unit-cell viewer (FCC / BCC / HCP / SC /
   diamond). Embedded in the element Properties tab.
   ===================================================================== */
function latticeType(cs) {
  cs = (cs || "").toLowerCase();
  if (/face|fcc|cubic close/.test(cs)) return "FCC";
  if (/body|bcc/.test(cs)) return "BCC";
  if (/hex|hcp/.test(cs)) return "HCP";
  if (/diamond/.test(cs)) return "DIA";
  if (/rhombohedral|trigonal/.test(cs)) return "SC";
  if (/cubic|simple/.test(cs)) return "SC";
  return null;
}
const LATTICE_INFO = {
  FCC: { name: "Face-centred cubic", coord: 12, pack: "74% (close-packed)", note: "Atoms at every cube corner and the centre of each face — the densest cubic packing, giving ductile, malleable metals." },
  BCC: { name: "Body-centred cubic", coord: 8, pack: "68%", note: "Corner atoms plus one at the cube centre. Slightly less dense than FCC, typical of strong, harder metals." },
  HCP: { name: "Hexagonal close-packed", coord: 12, pack: "74% (close-packed)", note: "Close-packed layers stacked ABAB. Same density as FCC but lower symmetry — often more brittle." },
  DIA: { name: "Diamond cubic", coord: 4, pack: "34%", note: "An FCC lattice with four extra interior atoms; each atom is tetrahedrally bonded — the rigid network behind diamond and silicon." },
  SC: { name: "Simple / primitive", coord: 6, pack: "52%", note: "Atoms only at the cube corners — the least dense arrangement, rare among the elements." },
};

function latticePositions(type) {
  const c = [];
  for (const x of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) c.push([x, y, z]);
  if (type === "SC") return { atoms: c, kind: "cube" };
  if (type === "BCC") return { atoms: c.concat([[0, 0, 0]]), kind: "cube" };
  if (type === "FCC") {
    const f = [[0, 0, 0.5], [0, 0, -0.5], [0, 0.5, 0], [0, -0.5, 0], [0.5, 0, 0], [-0.5, 0, 0]];
    return { atoms: c.concat(f), kind: "cube" };
  }
  if (type === "DIA") {
    const f = [[0, 0, 0.5], [0, 0, -0.5], [0, 0.5, 0], [0, -0.5, 0], [0.5, 0, 0], [-0.5, 0, 0]];
    const inner = [[0.25, 0.25, 0.25], [-0.25, -0.25, 0.25], [-0.25, 0.25, -0.25], [0.25, -0.25, -0.25]];
    return { atoms: c.concat(f).concat(inner), kind: "cube" };
  }
  // HCP — hexagonal prism with a mid B-layer
  const hex = [], R = 0.5;
  for (const y of [-0.5, 0.5]) { for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; hex.push([Math.cos(a) * R, y, Math.sin(a) * R]); } hex.push([0, y, 0]); }
  for (let k = 0; k < 3; k++) { const a = (k * 2 + 1) * Math.PI / 3; hex.push([Math.cos(a) * R * 0.58, 0, Math.sin(a) * R * 0.58]); }
  return { atoms: hex, kind: "hex" };
}

function CrystalLattice3D({ el }) {
  const mountRef = React.useRef(null);
  const type = latticeType(el.crystalStructure);
  React.useEffect(() => {
    if (!HAS_THREE || !type || !mountRef.current) return;
    const T = window.THREE, mount = mountRef.current;
    const W = mount.clientWidth || 1, H = mount.clientHeight || 1;
    const scene = new T.Scene(); scene.background = new T.Color(0x070b14);
    const camera = new T.PerspectiveCamera(48, W / H, 0.1, 100);
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    renderer.setSize(W, H); mount.appendChild(renderer.domElement);
    scene.add(new T.AmbientLight(0x8899bb, 0.75));
    const d1 = new T.DirectionalLight(0xffffff, 1.1); d1.position.set(4, 6, 8); scene.add(d1);
    const d2 = new T.DirectionalLight(0x88aaff, 0.45); d2.position.set(-6, -3, -4); scene.add(d2);
    const pivot = new T.Group(); scene.add(pivot);

    const { atoms, kind } = latticePositions(type);
    const col = new T.Color(Util.catColor(el.category));
    const S = 2.0; // cell size in scene units
    const r = (kind === "hex" ? 0.34 : (type === "DIA" ? 0.3 : 0.42)) * S * 0.5;
    const geo = new T.SphereGeometry(r, 26, 26);
    const mat = new T.MeshStandardMaterial({ color: col, roughness: 0.3, metalness: 0.25, emissive: col.clone().multiplyScalar(0.14) });
    atoms.forEach(p => { const m = new T.Mesh(geo, mat); m.position.set(p[0] * S, p[1] * S, p[2] * S); pivot.add(m); });

    // cell wireframe
    const lineMat = new T.LineBasicMaterial({ color: 0x5e7fb0, transparent: true, opacity: 0.5 });
    if (kind === "cube") {
      const box = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(S, S, S)), lineMat); pivot.add(box);
    } else {
      const pts = [];
      const ring = y => { const a = []; for (let k = 0; k < 6; k++) { const an = k * Math.PI / 3; a.push(new T.Vector3(Math.cos(an) * 0.5 * S, y * S, Math.sin(an) * 0.5 * S)); } return a; };
      const top = ring(0.5), bot = ring(-0.5);
      for (let k = 0; k < 6; k++) { pts.push(top[k], top[(k + 1) % 6], bot[k], bot[(k + 1) % 6], top[k], bot[k]); }
      const g = new T.BufferGeometry().setFromPoints(pts);
      pivot.add(new T.LineSegments(g, lineMat));
    }

    const st = { rx: -0.5, ry: 0.6, dist: 6.4, auto: true };
    const detach = attachOrbit(renderer.domElement, st, { min: 3.5, max: 14 });
    const composer = makeComposer(renderer, scene, camera, W, H, { strength: 0.5, radius: 0.5, threshold: 0.25 });
    let raf, tprev = performance.now();
    const loop = (tnow) => {
      const dt = Math.min(0.05, (tnow - tprev) / 1000); tprev = tnow;
      if (st.auto) st.ry += dt * 0.35;
      pivot.rotation.y = st.ry; pivot.rotation.x = st.rx;
      camera.position.set(0, 0, st.dist); camera.lookAt(0, 0, 0);
      if (composer) composer.render(); else renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    loop(performance.now());
    const onResize = () => { const w = mount.clientWidth, h = mount.clientHeight; if (!w || !h) return; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h); if (composer) composer.setSize(w, h); };
    window.addEventListener("resize", onResize);
    const ro = new ResizeObserver(onResize); ro.observe(mount);
    return () => { cancelAnimationFrame(raf); detach(); window.removeEventListener("resize", onResize); ro.disconnect(); renderer.dispose(); geo.dispose(); if (composer && composer.dispose) composer.dispose(); if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement); };
  }, [el.atomicNumber, type]);

  if (!type) return (
    <div className="notice info"><Icon name="book" size={14} /><span>No crystalline unit cell — {el.name} is a {el.phaseAtSTP === "gas" ? "gas" : "non-crystalline solid"} at standard conditions, or its structure is not curated.</span></div>
  );
  const info = LATTICE_INFO[type];
  return (
    <div className="lattice-block">
      <div className="lattice-stage"><div className="lattice-canvas" ref={mountRef} /></div>
      <div className="lattice-meta">
        <div className="lm-head"><b>{info.name}</b><span className="lm-tag">{type}</span></div>
        <div className="lm-grid">
          <div><span>Coordination</span><b>{info.coord}</b></div>
          <div><span>Packing factor</span><b>{info.pack}</b></div>
        </div>
        <p>{info.note}</p>
      </div>
    </div>
  );
}

Object.assign(window, { CrystalLattice3D, latticeType });
