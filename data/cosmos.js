/* =====================================================================
   cosmos.js — Cosmic-origin upgrade data
   • BODY: abundance in the human body (mg per kg of body mass)
   • ORIGIN_STORY: narrative + animated-scene descriptor per origin key
   ===================================================================== */
(function () {
  // approximate mass abundance in the human body, mg/kg (standard reference man)
  const BODY = {
    O: 610000, C: 230000, H: 100000, N: 26000, Ca: 14000, P: 11000,
    S: 2000, K: 2000, Na: 1400, Cl: 1200, Mg: 270, Si: 260, Fe: 60,
    F: 37, Zn: 33, Rb: 4.6, Sr: 4.6, Br: 2.9, Pb: 1.7, Cu: 1.0,
    Al: 0.9, Cd: 0.7, B: 0.7, Ba: 0.3, Sn: 0.2, Mn: 0.2, I: 0.2,
    Ni: 0.1, Au: 0.1, Mo: 0.1, Se: 0.05, As: 0.05, Cr: 0.03,
    Li: 0.03, V: 0.03, Cs: 0.02, Co: 0.02, U: 0.001,
  };

  // narrative + scene key per nucleosynthesis origin
  const ORIGIN_STORY = {
    bigbang: {
      scene: "bigbang",
      title: "Forged in the first three minutes",
      text: "When the universe was younger than a song, it was a fusion reactor everywhere at once. As it expanded and cooled, protons and neutrons locked into the lightest nuclei — and then the furnace switched off, freezing the recipe of the early cosmos.",
    },
    cosmicray: {
      scene: "cosmicray",
      title: "Shattered in flight",
      text: "This element is not built up — it is broken off. Cosmic rays travelling near light-speed slam into heavier nuclei drifting between the stars and chip them apart. Most of the universe's supply was made by collisions in empty space.",
    },
    lowmass: {
      scene: "lowmass",
      title: "Breathed out by dying suns",
      text: "Stars like our Sun end gently. In their final act they swell, pulse, and exhale their outer layers as glowing shells — seeding space with elements cooked slowly, neutron by neutron, over millennia in their cores.",
    },
    massive: {
      scene: "massive",
      title: "Cooked in giants, hurled by supernovae",
      text: "Massive stars fuse furiously, building heavier elements shell by shell like an onion. When the core finally collapses, the star detonates as a supernova — scattering its alchemy across the galaxy in a single violent second.",
    },
    whitedwarf: {
      scene: "whitedwarf",
      title: "Detonating white dwarfs",
      text: "A dead star steals matter from a living companion until it crosses a critical mass — then the whole white dwarf ignites as a thermonuclear bomb the size of Earth. These Type Ia supernovae are the galaxy's iron foundries.",
    },
    neutronstar: {
      scene: "neutronstar",
      title: "Minted in neutron-star collisions",
      text: "When two city-sized neutron stars spiral together and merge, spacetime rings and a flood of neutrons builds the heaviest natural elements in seconds — the r-process. Gold, platinum and uranium are shrapnel from these cataclysms.",
    },
    human: {
      scene: "human",
      title: "Made by human hands",
      text: "Nature never kept this element in stock. It exists only because physicists fused lighter nuclei in reactors and accelerators — atoms summoned one at a time, often living mere seconds before decaying away.",
    },
  };

  // attach to elements + export
  window.CHEM.ELEMENTS.forEach(el => {
    el.abundanceBody = BODY[el.symbol] != null ? BODY[el.symbol] : null;
  });
  window.CHEM_COSMOS = { BODY, ORIGIN_STORY };
})();
