/* =====================================================================
   Periodic Intelligence Lab — core element dataset
   - 118 elements: identity, layout, category
   - Curated trend values (electronegativity, radius, ionization,
     melting/boiling point, density) for a strong subset; null elsewhere.
   - Electron configuration + shell occupancy computed via aufbau.
   Numeric trend values are standard educational reference figures.
   ===================================================================== */
(function () {
  // ---- Category metadata (neon-on-dark palette) -----------------------
  const CAT = {
    alkali:           { label: "Alkali metal",          color: "#FF7B72" },
    alkaline:         { label: "Alkaline earth metal",  color: "#FFB454" },
    transition:       { label: "Transition metal",      color: "#54AEFF" },
    "post-transition":{ label: "Post-transition metal", color: "#56D4B8" },
    metalloid:        { label: "Metalloid",             color: "#BC8CFF" },
    nonmetal:         { label: "Reactive nonmetal",     color: "#6BE08A" },
    halogen:          { label: "Halogen",               color: "#4FD6E0" },
    noble:            { label: "Noble gas",             color: "#D98CFF" },
    lanthanide:       { label: "Lanthanide",            color: "#F087C0" },
    actinide:         { label: "Actinide",              color: "#FF9E6B" },
    unknown:          { label: "Unknown / predicted",   color: "#7D8590" },
  };

  // ---- Base table: [Z, symbol, name, atomicMass, category, group, period]
  // group/period are null for f-block rows (positioned separately).
  const BASE = [
    [1,"H","Hydrogen",1.008,"nonmetal",1,1],
    [2,"He","Helium",4.0026,"noble",18,1],
    [3,"Li","Lithium",6.94,"alkali",1,2],
    [4,"Be","Beryllium",9.0122,"alkaline",2,2],
    [5,"B","Boron",10.81,"metalloid",13,2],
    [6,"C","Carbon",12.011,"nonmetal",14,2],
    [7,"N","Nitrogen",14.007,"nonmetal",15,2],
    [8,"O","Oxygen",15.999,"nonmetal",16,2],
    [9,"F","Fluorine",18.998,"halogen",17,2],
    [10,"Ne","Neon",20.180,"noble",18,2],
    [11,"Na","Sodium",22.990,"alkali",1,3],
    [12,"Mg","Magnesium",24.305,"alkaline",2,3],
    [13,"Al","Aluminium",26.982,"post-transition",13,3],
    [14,"Si","Silicon",28.085,"metalloid",14,3],
    [15,"P","Phosphorus",30.974,"nonmetal",15,3],
    [16,"S","Sulfur",32.06,"nonmetal",16,3],
    [17,"Cl","Chlorine",35.45,"halogen",17,3],
    [18,"Ar","Argon",39.948,"noble",18,3],
    [19,"K","Potassium",39.098,"alkali",1,4],
    [20,"Ca","Calcium",40.078,"alkaline",2,4],
    [21,"Sc","Scandium",44.956,"transition",3,4],
    [22,"Ti","Titanium",47.867,"transition",4,4],
    [23,"V","Vanadium",50.942,"transition",5,4],
    [24,"Cr","Chromium",51.996,"transition",6,4],
    [25,"Mn","Manganese",54.938,"transition",7,4],
    [26,"Fe","Iron",55.845,"transition",8,4],
    [27,"Co","Cobalt",58.933,"transition",9,4],
    [28,"Ni","Nickel",58.693,"transition",10,4],
    [29,"Cu","Copper",63.546,"transition",11,4],
    [30,"Zn","Zinc",65.38,"transition",12,4],
    [31,"Ga","Gallium",69.723,"post-transition",13,4],
    [32,"Ge","Germanium",72.630,"metalloid",14,4],
    [33,"As","Arsenic",74.922,"metalloid",15,4],
    [34,"Se","Selenium",78.971,"nonmetal",16,4],
    [35,"Br","Bromine",79.904,"halogen",17,4],
    [36,"Kr","Krypton",83.798,"noble",18,4],
    [37,"Rb","Rubidium",85.468,"alkali",1,5],
    [38,"Sr","Strontium",87.62,"alkaline",2,5],
    [39,"Y","Yttrium",88.906,"transition",3,5],
    [40,"Zr","Zirconium",91.224,"transition",4,5],
    [41,"Nb","Niobium",92.906,"transition",5,5],
    [42,"Mo","Molybdenum",95.95,"transition",6,5],
    [43,"Tc","Technetium",98,"transition",7,5],
    [44,"Ru","Ruthenium",101.07,"transition",8,5],
    [45,"Rh","Rhodium",102.91,"transition",9,5],
    [46,"Pd","Palladium",106.42,"transition",10,5],
    [47,"Ag","Silver",107.87,"transition",11,5],
    [48,"Cd","Cadmium",112.41,"transition",12,5],
    [49,"In","Indium",114.82,"post-transition",13,5],
    [50,"Sn","Tin",118.71,"post-transition",14,5],
    [51,"Sb","Antimony",121.76,"metalloid",15,5],
    [52,"Te","Tellurium",127.60,"metalloid",16,5],
    [53,"I","Iodine",126.90,"halogen",17,5],
    [54,"Xe","Xenon",131.29,"noble",18,5],
    [55,"Cs","Caesium",132.91,"alkali",1,6],
    [56,"Ba","Barium",137.33,"alkaline",2,6],
    [57,"La","Lanthanum",138.91,"lanthanide",null,6],
    [58,"Ce","Cerium",140.12,"lanthanide",null,6],
    [59,"Pr","Praseodymium",140.91,"lanthanide",null,6],
    [60,"Nd","Neodymium",144.24,"lanthanide",null,6],
    [61,"Pm","Promethium",145,"lanthanide",null,6],
    [62,"Sm","Samarium",150.36,"lanthanide",null,6],
    [63,"Eu","Europium",151.96,"lanthanide",null,6],
    [64,"Gd","Gadolinium",157.25,"lanthanide",null,6],
    [65,"Tb","Terbium",158.93,"lanthanide",null,6],
    [66,"Dy","Dysprosium",162.50,"lanthanide",null,6],
    [67,"Ho","Holmium",164.93,"lanthanide",null,6],
    [68,"Er","Erbium",167.26,"lanthanide",null,6],
    [69,"Tm","Thulium",168.93,"lanthanide",null,6],
    [70,"Yb","Ytterbium",173.05,"lanthanide",null,6],
    [71,"Lu","Lutetium",174.97,"lanthanide",null,6],
    [72,"Hf","Hafnium",178.49,"transition",4,6],
    [73,"Ta","Tantalum",180.95,"transition",5,6],
    [74,"W","Tungsten",183.84,"transition",6,6],
    [75,"Re","Rhenium",186.21,"transition",7,6],
    [76,"Os","Osmium",190.23,"transition",8,6],
    [77,"Ir","Iridium",192.22,"transition",9,6],
    [78,"Pt","Platinum",195.08,"transition",10,6],
    [79,"Au","Gold",196.97,"transition",11,6],
    [80,"Hg","Mercury",200.59,"transition",12,6],
    [81,"Tl","Thallium",204.38,"post-transition",13,6],
    [82,"Pb","Lead",207.2,"post-transition",14,6],
    [83,"Bi","Bismuth",208.98,"post-transition",15,6],
    [84,"Po","Polonium",209,"post-transition",16,6],
    [85,"At","Astatine",210,"halogen",17,6],
    [86,"Rn","Radon",222,"noble",18,6],
    [87,"Fr","Francium",223,"alkali",1,7],
    [88,"Ra","Radium",226,"alkaline",2,7],
    [89,"Ac","Actinium",227,"actinide",null,7],
    [90,"Th","Thorium",232.04,"actinide",null,7],
    [91,"Pa","Protactinium",231.04,"actinide",null,7],
    [92,"U","Uranium",238.03,"actinide",null,7],
    [93,"Np","Neptunium",237,"actinide",null,7],
    [94,"Pu","Plutonium",244,"actinide",null,7],
    [95,"Am","Americium",243,"actinide",null,7],
    [96,"Cm","Curium",247,"actinide",null,7],
    [97,"Bk","Berkelium",247,"actinide",null,7],
    [98,"Cf","Californium",251,"actinide",null,7],
    [99,"Es","Einsteinium",252,"actinide",null,7],
    [100,"Fm","Fermium",257,"actinide",null,7],
    [101,"Md","Mendelevium",258,"actinide",null,7],
    [102,"No","Nobelium",259,"actinide",null,7],
    [103,"Lr","Lawrencium",262,"actinide",null,7],
    [104,"Rf","Rutherfordium",267,"transition",4,7],
    [105,"Db","Dubnium",268,"transition",5,7],
    [106,"Sg","Seaborgium",269,"transition",6,7],
    [107,"Bh","Bohrium",270,"transition",7,7],
    [108,"Hs","Hassium",269,"transition",8,7],
    [109,"Mt","Meitnerium",278,"unknown",9,7],
    [110,"Ds","Darmstadtium",281,"unknown",10,7],
    [111,"Rg","Roentgenium",282,"unknown",11,7],
    [112,"Cn","Copernicium",285,"unknown",12,7],
    [113,"Nh","Nihonium",286,"unknown",13,7],
    [114,"Fl","Flerovium",289,"unknown",14,7],
    [115,"Mc","Moscovium",290,"unknown",15,7],
    [116,"Lv","Livermorium",293,"unknown",16,7],
    [117,"Ts","Tennessine",294,"unknown",17,7],
    [118,"Og","Oganesson",294,"unknown",18,7],
  ];

  // ---- Curated trend values ------------------------------------------
  // [en, atomicRadiusPm, ionizationKjMol, meltingK, boilingK, densityGcm3]
  const T = {
    H:[2.20,25,1312,13.99,20.27,0.00009],
    He:[null,31,2372,null,4.22,0.00018],
    Li:[0.98,145,520,453.65,1603,0.534],
    Be:[1.57,105,899,1560,2742,1.85],
    B:[2.04,85,801,2349,4200,2.34],
    C:[2.55,70,1086,3823,4098,2.27],
    N:[3.04,65,1402,63.15,77.36,0.001251],
    O:[3.44,60,1314,54.36,90.20,0.001429],
    F:[3.98,50,1681,53.48,85.03,0.001696],
    Ne:[null,38,2081,24.56,27.10,0.0009],
    Na:[0.93,180,496,370.95,1156,0.971],
    Mg:[1.31,150,738,923,1363,1.738],
    Al:[1.61,125,578,933.47,2792,2.70],
    Si:[1.90,110,786,1687,3538,2.3296],
    P:[2.19,100,1012,317.30,553.65,1.823],
    S:[2.58,100,1000,388.36,717.8,2.067],
    Cl:[3.16,100,1251,171.65,239.11,0.003214],
    Ar:[null,71,1521,83.80,87.30,0.001784],
    K:[0.82,220,419,336.53,1032,0.862],
    Ca:[1.00,180,590,1115,1757,1.54],
    Sc:[1.36,160,633,1814,3109,2.99],
    Ti:[1.54,140,659,1941,3560,4.506],
    V:[1.63,135,651,2183,3680,6.0],
    Cr:[1.66,140,653,2180,2944,7.15],
    Mn:[1.55,140,717,1519,2334,7.21],
    Fe:[1.83,140,762,1811,3134,7.874],
    Co:[1.88,135,760,1768,3200,8.90],
    Ni:[1.91,135,737,1728,3186,8.908],
    Cu:[1.90,135,745,1357.77,2835,8.96],
    Zn:[1.65,135,906,692.68,1180,7.14],
    Ga:[1.81,130,579,302.91,2477,5.91],
    Ge:[2.01,125,762,1211.40,3106,5.323],
    As:[2.18,115,947,1090,887,5.727],
    Se:[2.55,115,941,494,958,4.81],
    Br:[2.96,115,1140,265.80,332.0,3.122],
    Kr:[null,88,1351,115.79,119.93,0.003749],
    Rb:[0.82,235,403,312.46,961,1.532],
    Sr:[0.95,200,549,1050,1655,2.64],
    Y:[1.22,180,600,1799,3609,4.472],
    Zr:[1.33,155,640,2128,4682,6.52],
    Ag:[1.93,160,731,1234.93,2435,10.49],
    Cd:[1.69,155,868,594.22,1040,8.65],
    Sn:[1.96,145,709,505.08,2875,7.31],
    Sb:[2.05,145,834,903.78,1860,6.685],
    I:[2.66,140,1008,386.85,457.4,4.933],
    Xe:[2.60,108,1170,161.40,165.03,0.005894],
    Cs:[0.79,260,376,301.59,944,1.93],
    Ba:[0.89,215,503,1000,2170,3.51],
    W:[2.36,135,770,3695,5828,19.25],
    Pt:[2.28,135,870,2041.4,4098,21.45],
    Au:[2.54,135,890,1337.33,3243,19.32],
    Hg:[2.00,150,1007,234.32,629.88,13.534],
    Pb:[2.33,180,716,600.61,2022,11.34],
    Bi:[2.02,160,703,544.55,1837,9.78],
    U:[1.38,175,598,1405.3,4404,18.95],
  };

  // ---- Phase at STP (≈1 atm) ------------------------------------------
  const GAS = new Set(["H","He","N","O","F","Ne","Cl","Ar","Kr","Xe","Rn"]);
  const LIQ = new Set(["Br","Hg"]);
  function phaseAtSTP(sym, Z) {
    if (GAS.has(sym)) return "gas";
    if (LIQ.has(sym)) return "liquid";
    if (Z >= 100) return "unknown";
    return "solid";
  }

  // ---- Aufbau electron configuration ---------------------------------
  const ORDER = [
    ["1s",2],["2s",2],["2p",6],["3s",2],["3p",6],["4s",2],["3d",10],
    ["4p",6],["5s",2],["4d",10],["5p",6],["6s",2],["4f",14],["5d",10],
    ["6p",6],["7s",2],["5f",14],["6d",10],["7p",6],
  ];
  function aufbau(Z) {
    let left = Z;
    const cfg = [];
    const shellMap = {};
    for (const [orb, cap] of ORDER) {
      if (left <= 0) break;
      const e = Math.min(cap, left);
      cfg.push({ orb, e });
      const n = parseInt(orb[0], 10);
      shellMap[n] = (shellMap[n] || 0) + e;
      left -= e;
    }
    const config = cfg.map((c) => c.orb + c.e).join(" ");
    const shells = Object.keys(shellMap)
      .map(Number).sort((a, b) => a - b).map((n) => shellMap[n]);
    return { config, shells, orbitals: cfg };
  }

  // ---- Noble-gas shorthand configuration -----------------------------
  const NOBLE_Z = { He: 2, Ne: 10, Ar: 18, Kr: 36, Xe: 54, Rn: 86 };
  function shorthand(Z, fullOrbitals) {
    let coreSym = null, coreZ = 0;
    for (const [sym, z] of Object.entries(NOBLE_Z)) {
      if (z < Z && z > coreZ) { coreZ = z; coreSym = sym; }
    }
    if (!coreSym) return null;
    let used = 0;
    const tail = [];
    for (const o of fullOrbitals) {
      if (used + o.e <= coreZ) { used += o.e; continue; }
      tail.push(o.orb + o.e);
    }
    return `[${coreSym}] ${tail.join(" ")}`;
  }

  // ---- Build the full element objects --------------------------------
  const ELEMENTS = BASE.map((row) => {
    const [Z, symbol, name, atomicMass, category, group, period] = row;
    const { config, shells, orbitals } = aufbau(Z);
    const t = T[symbol] || [];
    // grid position
    let x, y;
    if (category === "lanthanide") { x = Z - 57 + 3; y = 9; }
    else if (category === "actinide") { x = Z - 89 + 3; y = 10; }
    else { x = group; y = period; }
    return {
      atomicNumber: Z,
      symbol, name, atomicMass, category,
      group, period,
      block: blockOf(category, group, Z),
      x, y,
      phaseAtSTP: phaseAtSTP(symbol, Z),
      electronConfiguration: config,
      electronConfigShort: shorthand(Z, orbitals),
      orbitals,
      shells,
      valenceElectrons: valenceOf(category, group, shells),
      electronegativity: t[0] ?? null,
      atomicRadiusPm: t[1] ?? null,
      ionizationEnergyKjMol: t[2] ?? null,
      meltingPointK: t[3] ?? null,
      boilingPointK: t[4] ?? null,
      density: t[5] ?? null,
      synthetic: Z >= 95 || symbol === "Tc" || symbol === "Pm",
    };
  });

  function blockOf(category, group, Z) {
    if (category === "lanthanide" || category === "actinide") return "f";
    if (group === 1 || group === 2 || Z === 2) return "s";
    if (group >= 13 && group <= 18) return "p";
    if (group >= 3 && group <= 12) return "d";
    return "s";
  }
  function valenceOf(category, group, shells) {
    if (group === 1) return 1;
    if (group === 2) return 2;
    if (group >= 13 && group <= 18) return group - 10;
    return shells[shells.length - 1] || null; // approximation for d/f
  }

  const bySymbol = {};
  const byNumber = {};
  ELEMENTS.forEach((e) => { bySymbol[e.symbol] = e; byNumber[e.atomicNumber] = e; });

  // ---- Trend layer metadata ------------------------------------------
  const LAYERS = {
    category:        { label: "Element families",      kind: "category" },
    block:           { label: "Blocks (s p d f)",      kind: "block" },
    phase:           { label: "State at temperature",  kind: "phase" },
    discovery:       { label: "Discovery timeline",    kind: "discovery" },
    electronegativity:{ label: "Electronegativity",    kind: "trend", field: "electronegativity", unit: "Pauling",
      ramp: ["#10243e","#1d6fb8","#46d4e0","#ffe066","#ff6b6b"],
      beginner: "Electronegativity measures how strongly an atom pulls shared electrons toward itself in a bond.",
      advanced: "It rises across a period as effective nuclear charge increases, and falls down a group as added shells increase shielding and bonding distance.",
      direction: "Increases → across a period · Decreases ↓ down a group",
      exceptions: "Noble gases are usually left undefined; fluorine is the maximum at 3.98." },
    atomicRadiusPm:  { label: "Atomic radius",         kind: "trend", field: "atomicRadiusPm", unit: "pm",
      ramp: ["#10243e","#1d6fb8","#46d4e0","#ffe066","#ff6b6b"], reverse: true,
      beginner: "Atomic radius is roughly how large an atom is.",
      advanced: "Radius decreases across a period as nuclear charge contracts the shells, and increases down a group as new principal shells are added.",
      direction: "Decreases → across a period · Increases ↓ down a group",
      exceptions: "Values are approximate; different measurement methods (covalent, metallic, van der Waals) give different radii." },
    ionizationEnergyKjMol:{ label: "Ionization energy", kind: "trend", field: "ionizationEnergyKjMol", unit: "kJ/mol",
      ramp: ["#10243e","#1d6fb8","#46d4e0","#ffe066","#ff6b6b"],
      beginner: "Ionization energy is the energy needed to remove the most loosely held electron.",
      advanced: "It generally rises across a period and falls down a group, with dips at filled/half-filled subshell boundaries (e.g. B<Be, O<N).",
      direction: "Increases → across a period · Decreases ↓ down a group",
      exceptions: "Notable exceptions occur at group 13 and group 16 due to subshell stability." },
    meltingPointK:   { label: "Melting point",         kind: "trend", field: "meltingPointK", unit: "K",
      ramp: ["#10243e","#1d6fb8","#46d4e0","#ffe066","#ff6b6b"],
      beginner: "The temperature at which a solid turns to liquid (near 1 atm).",
      advanced: "Melting point tracks bonding strength: peaks for strong covalent networks (C, W) and transition metals; lowest for noble gases and molecular nonmetals.",
      direction: "No simple monotonic trend — driven by bonding type",
      exceptions: "Carbon and tungsten are extreme highs; gases are extreme lows." },
    density:         { label: "Density",               kind: "trend", field: "density", unit: "g/cm³",
      ramp: ["#10243e","#1d6fb8","#46d4e0","#ffe066","#ff6b6b"],
      beginner: "Mass packed into a given volume.",
      advanced: "Density peaks among the heavy transition metals (Os, Ir, Pt) where high atomic mass meets tight metallic packing.",
      direction: "Rises toward the heavy transition metals",
      exceptions: "Gas densities are quoted at STP and are ~1000× smaller than solids." },
  };

  window.CHEM = { CAT, ELEMENTS, bySymbol, byNumber, LAYERS };
})();
