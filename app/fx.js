/* =====================================================================
   fx.js — Matter Stage effects (Faz Final · 01)
   • PIL_FX.tileMorph — FLIP-style ghost: clicked table tile flies into
     the detail-panel hero symbol, giving views physical continuity.
   ===================================================================== */
(function () {
  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function tileMorph(srcEl, color, symbol) {
    if (reduce() || !srcEl) return;
    try {
      const r0 = srcEl.getBoundingClientRect();
      if (!r0.width) return;
      const ghost = document.createElement("div");
      ghost.className = "fx-ghost";
      ghost.textContent = symbol;
      ghost.style.left = r0.left + "px";
      ghost.style.top = r0.top + "px";
      ghost.style.width = r0.width + "px";
      ghost.style.height = r0.height + "px";
      ghost.style.color = color;
      ghost.style.borderColor = color;
      ghost.style.fontSize = Math.max(13, r0.width * 0.34) + "px";
      document.body.appendChild(ghost);
      // wait two frames so React has rendered the destination hero symbol
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const dst = document.querySelector(".detail-hero .hero-sym");
        if (!dst) { ghost.remove(); return; }
        const r1 = dst.getBoundingClientRect();
        if (!r1.width) { ghost.remove(); return; }
        const s = r1.height / r0.height;
        ghost.style.transform = `translate(${r1.left - r0.left}px, ${r1.top - r0.top}px) scale(${s})`;
        ghost.style.opacity = "0";
        setTimeout(() => ghost.remove(), 640);
      }));
      // safety net
      setTimeout(() => { if (ghost.parentNode) ghost.remove(); }, 1200);
    } catch (e) { /* cosmetic only — never break selection */ }
  }

  window.PIL_FX = { tileMorph };
})();
