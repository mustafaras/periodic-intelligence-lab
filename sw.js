/* =====================================================================
   sw.js — Periodic Intelligence Lab service worker
   Strategy:
   • Same-origin app files (HTML, .css, .js/.jsx, data) → NETWORK-FIRST,
     so shipped updates are always picked up; cache is the offline fallback.
   • Cross-origin CDN libraries & fonts → cache-first with runtime fill
     (immutable, versioned URLs).
   Bump CACHE on release to drop all stale entries.
   ===================================================================== */
const CACHE = "pil-v4";

const CORE = [
  "./",
  "Periodic Intelligence Lab.html",
  "styles.css?v=3",
  "enhancements.css?v=11",
  "mobile.css?v=2",
  "upgrades.css?v=3",
  "manifest.json",
  "icon-192.png",
  "icon-512.png",
  "data/elements.js",
  "data/elements_full.js",
  "data/details.js",
  "data/compounds.js",
  "data/compounds_full.js",
  "data/spectra.js",
  "data/profiles_auto.js",
  "data/stories.js",
  "data/cosmos.js",
  "app/fx.js",
  "app/comp_shell.jsx?v=2",
  "app/extras.jsx?v=2",
  "app/comp_physics.jsx?v=2",
  "app/comp_quantum.jsx?v=2",
  "app/comp_home.jsx?v=2",
  "app/comp_table.jsx?v=4",
  "app/comp_cosmos.jsx?v=1",
  "app/comp_detail.jsx?v=3",
  "app/comp_viz.jsx?v=2",
  "app/three_viz.jsx?v=3",
  "app/comp_lattice.jsx?v=2",
  "app/comp_learn.jsx?v=2",
  "app/comp_extra_views.jsx?v=3",
  "app/comp_cinema.jsx?v=1",
  "app/comp_mobile.jsx?v=1",
  "app/main.jsx?v=3"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const sameOrigin = new URL(req.url).origin === self.location.origin;

  if (sameOrigin) {
    // NETWORK-FIRST: always prefer fresh app code; cache is offline fallback.
    e.respondWith(
      fetch(req).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() =>
        caches.match(req).then((hit) => hit || caches.match("Periodic Intelligence Lab.html"))
      )
    );
    return;
  }

  // Cross-origin (CDN, fonts): cache-first with runtime fill.
  e.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && (res.type === "basic" || res.type === "cors")) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      });
    })
  );
});
