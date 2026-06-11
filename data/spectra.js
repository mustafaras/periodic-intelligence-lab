/* =====================================================================
   spectra.js — characteristic emission spectra.
   REAL: curated prominent visible emission lines (nm) for well-known
   elements. Other elements get a deterministic, clearly-labelled
   *illustrative* fingerprint so the visual is always populated.
   Also exports wavelengthToRGB() for rendering spectral lines.
   ===================================================================== */
(function () {
  // Approximate visible-light colour for a wavelength in nm (380–780).
  function wavelengthToRGB(wl) {
    let r = 0, g = 0, b = 0;
    if (wl >= 380 && wl < 440) { r = -(wl - 440) / (440 - 380); b = 1; }
    else if (wl < 490) { g = (wl - 440) / (490 - 440); b = 1; }
    else if (wl < 510) { g = 1; b = -(wl - 510) / (510 - 490); }
    else if (wl < 580) { r = (wl - 510) / (580 - 510); g = 1; }
    else if (wl < 645) { r = 1; g = -(wl - 645) / (645 - 580); }
    else if (wl <= 780) { r = 1; }
    let f = 1;
    if (wl < 420) f = 0.3 + 0.7 * (wl - 380) / 40;
    else if (wl > 700) f = 0.3 + 0.7 * (780 - wl) / 80;
    const adj = c => Math.round(255 * Math.pow(Math.max(0, c) * f, 0.8));
    return `rgb(${adj(r)},${adj(g)},${adj(b)})`;
  }

  // [wavelength nm, relative intensity 0..1]
  const REAL = {
    H:  [[410.2,0.4],[434.0,0.5],[486.1,0.8],[656.3,1.0]],
    He: [[447.1,0.6],[471.3,0.3],[492.2,0.4],[501.6,0.5],[587.6,1.0],[667.8,0.7]],
    Li: [[460.3,0.4],[610.4,0.5],[670.8,1.0]],
    C:  [[505.2,0.5],[538.0,0.6],[589.2,0.7],[658.8,0.5]],
    N:  [[410.0,0.4],[575.5,0.6],[648.2,0.7],[661.0,0.8]],
    O:  [[436.8,0.5],[615.8,0.7],[645.6,0.8],[700.2,0.6]],
    Ne: [[540.0,0.4],[585.2,1.0],[588.2,0.7],[594.5,0.8],[603.0,0.7],[607.4,0.6],[614.3,0.8],[626.6,0.6],[640.2,0.9],[650.7,0.7]],
    Na: [[498.3,0.3],[568.8,0.4],[589.0,1.0],[589.6,0.9]],
    Mg: [[470.3,0.5],[516.7,0.8],[518.4,0.9],[552.8,0.5]],
    Ca: [[422.7,0.9],[443.5,0.5],[527.0,0.5],[612.2,0.7],[616.2,0.8],[643.9,0.6]],
    K:  [[404.4,0.6],[404.7,0.5],[693.9,0.7],[766.5,1.0],[769.9,0.9]],
    Fe: [[438.4,0.7],[489.1,0.6],[495.8,0.7],[516.7,0.8],[527.0,0.7],[532.8,0.6]],
    Cu: [[465.1,0.5],[510.5,0.8],[515.3,0.7],[521.8,0.9],[578.2,0.6]],
    Sr: [[460.7,1.0],[640.8,0.7],[660.0,0.6],[687.8,0.8],[707.0,0.7]],
    Ba: [[455.4,0.8],[493.4,0.6],[553.5,1.0],[577.8,0.5],[614.2,0.6],[649.7,0.5]],
    Ar: [[675.3,0.5],[696.5,0.8],[706.7,0.7],[727.3,0.7],[738.4,0.8],[750.4,1.0],[763.5,0.9],[772.4,0.8]],
    Kr: [[427.4,0.6],[446.4,0.7],[557.0,0.8],[587.1,1.0],[642.1,0.6],[758.7,0.7]],
    Xe: [[462.4,0.7],[467.1,0.6],[473.4,0.7],[480.7,0.8],[492.3,1.0],[529.2,0.6],[541.9,0.7]],
    Hg: [[404.7,0.7],[435.8,1.0],[491.6,0.4],[546.1,0.9],[577.0,0.6],[579.1,0.6]],
    Au: [[479.3,0.6],[583.7,0.8],[627.8,0.7]],
    Zn: [[468.0,0.6],[472.2,0.7],[481.0,0.8],[636.2,0.7]],
    Cd: [[467.8,0.7],[479.9,0.8],[508.6,1.0],[643.8,0.9]],
  };

  // Deterministic pseudo-random for illustrative fingerprints.
  function rng(seed) { let s = seed * 2654435761 % 2147483647; return () => (s = s * 48271 % 2147483647) / 2147483647; }

  function illustrative(Z) {
    const rand = rng(Z + 7);
    const n = 4 + Math.floor(rand() * 4);
    const lines = [];
    for (let i = 0; i < n; i++) {
      const wl = 400 + rand() * 340;
      lines.push([Math.round(wl * 10) / 10, 0.4 + rand() * 0.6]);
    }
    return lines.sort((a, b) => a[0] - b[0]);
  }

  const cache = {};
  function getSpectrum(el) {
    if (cache[el.symbol]) return cache[el.symbol];
    const real = REAL[el.symbol];
    const out = real
      ? { lines: real, real: true }
      : { lines: illustrative(el.atomicNumber), real: false };
    return (cache[el.symbol] = out);
  }

  window.CHEM_SPECTRA = { wavelengthToRGB, getSpectrum, REAL };
})();
