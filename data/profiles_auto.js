/* =====================================================================
   profiles_auto.js — generates a graceful educational profile for every
   element that lacks a hand-curated one, so all 118 elements have a
   readable Overview / Uses / Safety / Isotopes story.
   Runs AFTER details.js, elements.js and elements_full.js.
   Generated text is templated from category + measured trend data; it is
   intentionally generic where specifics are not curated.
   ===================================================================== */
(function () {
  const P = window.CHEM_DATA.PROFILES;
  const E = window.CHEM.ELEMENTS;
  const APP = window.CHEM_DATA.APPLICATIONS;
  const compounds = window.CHEM_COMPOUNDS.list;

  // ---- category narrative templates ----------------------------------
  const CAT_TXT = {
    alkali: {
      kind: "soft, silvery alkali metal", react: "extremely reactive — it reacts vigorously with water and air and is stored away from moisture",
      group: "Group 1, with a single loosely held valence electron it readily loses to form a +1 ion.",
      valence: "One s-electron in its outer shell drives a clean +1 chemistry.",
      misc: "Despite being a shiny metal, it is soft enough to cut and far too reactive to exist freely in nature.",
      ox: [1], haz: ["Reacts violently with water releasing flammable hydrogen", "Corrosive to skin and eyes", "Must be stored under inert oil"],
    },
    alkaline: {
      kind: "reactive alkaline-earth metal", react: "reactive, though less so than the alkali metals; it forms a +2 ion",
      group: "Group 2, with two valence electrons lost together to give a +2 ion.",
      valence: "Two outer s-electrons give a consistent +2 oxidation state.",
      misc: "Its compounds, not the free metal, are what you usually encounter in minerals and biology.",
      ox: [2], haz: ["Reacts with water and acids", "Fine powder can be flammable", "Some compounds irritate skin/lungs"],
    },
    transition: {
      kind: "hard, lustrous transition metal", react: "typically forms several coloured ions and is a good catalyst; resists reaction better than the s-block metals",
      group: "A d-block transition metal: its partly filled d-orbitals allow several oxidation states and coloured compounds.",
      valence: "Variable valence from d-electron involvement gives multiple oxidation states.",
      misc: "Many transition metals look similar but differ sharply in hardness, melting point, and magnetism.",
      ox: [2, 3], haz: ["Dust or fumes can irritate the lungs", "Some salts are toxic if ingested", "Handle powders with ventilation"],
    },
    "post-transition": {
      kind: "soft, low-melting post-transition metal", react: "moderately reactive and often forms a protective oxide layer",
      group: "A p-block (post-transition) metal — softer and lower-melting than the transition metals to its left.",
      valence: "Its p-electrons give common +1, +2 or +3 states depending on the group.",
      misc: "These metals bridge metallic and metalloid behaviour and are often used in low-melting alloys.",
      ox: [3], haz: ["Some compounds are toxic", "Dust may irritate", "Follow professional handling guidance"],
    },
    metalloid: {
      kind: "brittle metalloid", react: "shows in-between behaviour — semiconducting, with both metal- and nonmetal-like chemistry",
      group: "A metalloid on the staircase between metals and nonmetals, with semiconducting properties.",
      valence: "Shares its valence electrons covalently, giving semiconductor behaviour.",
      misc: "Metalloids conduct electricity only partially — the basis of all semiconductor technology.",
      ox: [3, -3], haz: ["Some compounds are toxic", "Dust can irritate the lungs", "Educational profile only"],
    },
    nonmetal: {
      kind: "reactive nonmetal", react: "forms covalent bonds readily and is central to molecular and biological chemistry",
      group: "A reactive nonmetal that gains or shares electrons to complete its outer shell.",
      valence: "It typically gains or shares electrons to reach a noble-gas configuration.",
      misc: "Nonmetals dominate the chemistry of life and the atmosphere despite their small number.",
      ox: [-2, 2], haz: ["Some forms or compounds are toxic or flammable", "Handle gases with ventilation", "Educational profile only"],
    },
    halogen: {
      kind: "reactive halogen", react: "very reactive — it grabs one electron to form a −1 ion and attacks many metals",
      group: "Group 17, one electron short of a full shell, so it readily forms a −1 ion.",
      valence: "Seven valence electrons make it eager to gain one more.",
      misc: "Halogens are too reactive to exist freely in nature and are found as salts.",
      ox: [-1, 1], haz: ["Toxic and corrosive in elemental form", "Irritating or harmful vapours", "Educational profile only"],
    },
    noble: {
      kind: "inert noble gas", react: "essentially unreactive — its outer shell is already full",
      group: "Group 18, with a complete outer electron shell that makes it chemically inert.",
      valence: "A full valence shell means it rarely forms bonds.",
      misc: "Their inertness — not rarity — is what defines the noble gases.",
      ox: [0], haz: ["Simple asphyxiant — displaces breathable air", "Otherwise low chemical hazard"],
    },
    lanthanide: {
      kind: "silvery lanthanide (rare-earth) metal", react: "reactive, tarnishing in air; chemically very similar to its neighbours",
      group: "A lanthanide: its 4f electrons make all the rare earths chemically alike and hard to separate.",
      valence: "Almost always +3, because the 4f electrons are buried below the valence shell.",
      misc: "'Rare earths' are not actually rare — they are just hard to separate from one another.",
      ox: [3], haz: ["Powders can be flammable", "Some compounds irritate", "Educational profile only"],
    },
    actinide: {
      kind: "dense, radioactive actinide metal", react: "radioactive and chemically reactive, with complex multi-state chemistry",
      group: "An actinide: 5f electrons give rich, multi-oxidation-state chemistry; all actinides are radioactive.",
      valence: "Multiple oxidation states arise from its 5f and 6d electrons.",
      misc: "Every actinide is radioactive, and most beyond uranium are synthetic.",
      ox: [3, 4], haz: ["Radioactive", "Chemically toxic heavy metal", "Strictly regulated — educational profile only"],
    },
    unknown: {
      kind: "synthetic superheavy element", react: "exists only as a few atoms made in accelerators, decaying in moments",
      group: "A superheavy synthetic element whose chemistry is largely predicted, not measured.",
      valence: "Predicted valence follows its group, but few atoms have ever existed.",
      misc: "These elements vanish almost as fast as they are made — bulk properties are extrapolations.",
      ox: [], haz: ["Intensely radioactive", "Exists only fleetingly in laboratories", "No practical exposure risk — none exists in bulk"],
    },
  };

  const phaseTxt = { solid: "solid", liquid: "liquid", gas: "gas", unknown: "presumed solid" };

  function fmt(v, u) { return v == null ? null : `${v}${u || ""}`; }

  function autoSummary(el, t) {
    const en = el.electronegativity != null ? ` Its electronegativity of ${el.electronegativity} places it ${el.electronegativity > 2.2 ? "among the electron-attracting nonmetals" : el.electronegativity < 1.3 ? "among the strongly electron-donating metals" : "in the moderate middle of the scale"}.` : "";
    const mp = el.meltingPointK != null ? ` It melts at about ${Math.round(el.meltingPointK)} K (${Math.round(el.meltingPointK - 273.15)} °C).` : "";
    return `${el.name} (${el.symbol}, Z=${el.atomicNumber}) is a ${t.kind} in period ${el.period}, ${el.block}-block. As element number ${el.atomicNumber} it is ${t.react}.${en}${mp}`;
  }

  function autoUses(el, t) {
    const domains = Object.entries(APP).filter(([, syms]) => syms.includes(el.symbol)).map(([d]) => d);
    const uses = [];
    if (domains.length) uses.push(`Real-world domains: ${domains.slice(0, 3).join(", ")}`);
    if (el.category === "noble") uses.push("Inert/protective atmospheres and lighting");
    if (el.category === "transition") uses.push("Structural alloys and industrial catalysts");
    if (el.category === "lanthanide") uses.push("Magnets, phosphors and specialty glass");
    if (el.category === "actinide" || el.category === "unknown") uses.push("Nuclear research; no everyday use");
    if (el.thermalConductivity != null && el.thermalConductivity > 150) uses.push("Heat sinks and high-conductivity applications");
    if (!uses.length) uses.push("Primarily of scientific and research interest");
    uses.push("Studied to understand periodic trends and bonding");
    return uses;
  }

  function autoCompounds(el) {
    const found = compounds.filter(c => c.composition.some(([s]) => s === el.symbol)).map(c => c.key);
    return found.length ? found : null;
  }

  function autoIsotope(el) {
    const A = Math.round(el.atomicMass);
    const radioactive = el.synthetic || el.category === "actinide" || ["Tc", "Pm", "Po", "At", "Rn", "Fr", "Ra", "Ac", "Pa", "U", "Np", "Pu"].includes(el.symbol);
    return [{
      mass: A, stable: !radioactive, abundance: null,
      note: radioactive
        ? `Representative isotope (mass ≈ ${A}). This element has no stable isotopes — all are radioactive.`
        : `Most common isotope, mass number ≈ ${A}. Specific isotope breakdown is not curated here.`,
    }];
  }

  let generated = 0;
  E.forEach(el => {
    if (P[el.symbol]) return; // keep curated profiles
    const t = CAT_TXT[el.category] || CAT_TXT.unknown;
    P[el.symbol] = {
      auto: true,
      summary: autoSummary(el, t),
      appearance: `${el.category === "noble" || el.phaseAtSTP === "gas" ? "Typically a colourless gas" : el.phaseAtSTP === "liquid" ? "A liquid at room temperature" : "A " + (["transition", "post-transition", "alkali", "alkaline", "lanthanide", "actinide"].includes(el.category) ? "metallic, lustrous solid" : "solid")} under standard conditions (educational generalisation).`,
      oxidationStates: t.ox,
      uses: autoUses(el, t),
      hazards: t.haz,
      compounds: autoCompounds(el),
      isotopes: autoIsotope(el),
      edu: {
        group: t.group,
        reactivity: `${el.name} is ${t.react}.`,
        valence: t.valence,
        daily: el.abundanceCrust != null && el.abundanceCrust > 100
          ? `Reasonably common in Earth's crust (≈ ${el.abundanceCrust} mg/kg), so you meet it in rocks, soil or industry.`
          : `Uncommon in everyday life; you are most likely to meet ${el.name} in specialised technology or laboratories.`,
        misconception: t.misc,
      },
    };
    generated++;
  });

  window.CHEM_DATA.AUTO_COUNT = generated;
})();
