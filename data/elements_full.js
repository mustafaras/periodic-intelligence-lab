/* =====================================================================
   elements_full.js — augments CHEM.ELEMENTS with extended data and
   registers new data layers. Runs AFTER elements.js.
   Values are standard educational reference figures; unknown = null.
   ===================================================================== */
(function () {
  const E = window.CHEM.ELEMENTS, bySym = window.CHEM.bySymbol;

  // --- complete the 6 core trend fields for remaining stable elements ---
  // [en, atomicRadiusPm, ionizationKjMol, meltingK, boilingK, densityGcm3]
  const TX = {
    Nb:[1.6,145,652,2750,5017,8.57], Mo:[2.16,145,684,2896,4912,10.28],
    Tc:[1.9,135,702,2430,4538,11.5], Ru:[2.2,130,710,2607,4423,12.37],
    Rh:[2.28,135,720,2237,3968,12.41], Pd:[2.20,140,804,1828,3236,12.02],
    In:[1.78,155,558,429.75,2345,7.31], Te:[2.1,140,869,722.66,1261,6.24],
    Hf:[1.3,155,659,2506,4876,13.31], Ta:[1.5,145,761,3290,5731,16.69],
    Re:[1.9,135,760,3459,5869,21.02], Os:[2.2,130,840,3306,5285,22.59],
    Ir:[2.20,135,880,2719,4701,22.56], Tl:[1.62,190,589,577,1746,11.85],
    Po:[2.0,190,812,527,1235,9.20], At:[2.2,150,899,575,610,7.0],
    Rn:[2.2,145,1037,202,211.5,0.00973], Fr:[0.7,260,393,300,950,1.87],
    Ra:[0.9,215,509,973,2010,5.5], Ac:[1.1,195,499,1323,3471,10.07],
    Th:[1.3,180,587,2023,5061,11.72], Pa:[1.5,180,568,1841,4300,15.37],
    Np:[1.36,175,605,917,4273,20.45], Pu:[1.28,175,585,913,3501,19.84],
    La:[1.10,195,538,1193,3737,6.15], Ce:[1.12,185,534,1068,3716,6.77],
    Pr:[1.13,185,527,1208,3793,6.77], Nd:[1.14,185,533,1297,3347,7.01],
    Pm:[1.13,185,540,1315,3273,7.26], Sm:[1.17,185,545,1345,2067,7.52],
    Eu:[1.2,185,547,1099,1802,5.24], Gd:[1.20,180,593,1585,3546,7.90],
    Tb:[1.1,175,566,1629,3503,8.23], Dy:[1.22,175,573,1680,2840,8.55],
    Ho:[1.23,175,581,1734,2993,8.80], Er:[1.24,175,589,1802,3141,9.07],
    Tm:[1.25,175,597,1818,2223,9.32], Yb:[1.1,175,603,1097,1469,6.90],
    Lu:[1.27,175,524,1925,3675,9.84],
  };
  Object.entries(TX).forEach(([s, v]) => {
    const el = bySym[s]; if (!el) return;
    if (el.electronegativity == null) el.electronegativity = v[0];
    if (el.atomicRadiusPm == null) el.atomicRadiusPm = v[1];
    if (el.ionizationEnergyKjMol == null) el.ionizationEnergyKjMol = v[2];
    if (el.meltingPointK == null) el.meltingPointK = v[3];
    if (el.boilingPointK == null) el.boilingPointK = v[4];
    if (el.density == null) el.density = v[5];
  });

  // --- electron affinity (kJ/mol) — subset (positive = energy released) ---
  const EA = { H:73, Li:60, B:27, C:122, O:141, F:328, Na:53, Al:42, Si:134, P:72,
    S:200, Cl:349, K:48, Ca:2, Ti:8, V:51, Cr:65, Fe:15, Co:64, Ni:112, Cu:118,
    Ga:41, Ge:119, As:78, Se:195, Br:324, Rb:47, Sr:5, Mo:72, Pd:54, Ag:126,
    Sn:107, Sb:101, Te:190, I:295, Cs:46, W:79, Pt:205, Au:223, Hg:0, Pb:35, Bi:91 };

  // --- thermal conductivity (W/m·K) — subset ---
  const TC = { H:0.18, He:0.15, Li:85, Be:190, B:27, C:140, N:0.026, O:0.027, Ne:0.049,
    Na:140, Mg:160, Al:237, Si:150, P:0.24, S:0.21, Cl:0.0089, K:100, Ca:200, Ti:22,
    V:31, Cr:94, Mn:7.8, Fe:80, Co:100, Ni:91, Cu:401, Zn:120, Ga:29, Ge:60, As:50,
    Se:0.52, Br:0.12, Kr:0.0094, Rb:58, Sr:35, Zr:23, Nb:54, Mo:139, Ag:429, Cd:97,
    Sn:67, Sb:24, I:0.45, W:173, Pt:72, Au:318, Hg:8.3, Pb:35, Bi:8, U:27 };

  // --- crystal structure (categorical) ---
  const CR = { Li:"Body-centred cubic (BCC)", Be:"Hexagonal close-packed (HCP)", B:"Rhombohedral",
    C:"Hexagonal (graphite)", Na:"BCC", Mg:"HCP", Al:"Face-centred cubic (FCC)",
    Si:"Diamond cubic", S:"Orthorhombic", Ar:"FCC", K:"BCC", Ca:"FCC", Sc:"HCP", Ti:"HCP",
    V:"BCC", Cr:"BCC", Mn:"Cubic", Fe:"BCC", Co:"HCP", Ni:"FCC", Cu:"FCC", Zn:"HCP",
    Ga:"Orthorhombic", Ge:"Diamond cubic", As:"Rhombohedral", Se:"Hexagonal", Kr:"FCC",
    Rb:"BCC", Sr:"FCC", Y:"HCP", Zr:"HCP", Nb:"BCC", Mo:"BCC", Tc:"HCP", Ru:"HCP",
    Rh:"FCC", Pd:"FCC", Ag:"FCC", Cd:"HCP", In:"Tetragonal", Sn:"Tetragonal",
    Sb:"Rhombohedral", Te:"Hexagonal", I:"Orthorhombic", Xe:"FCC", Cs:"BCC", Ba:"BCC",
    La:"Hexagonal", Ce:"FCC", W:"BCC", Re:"HCP", Os:"HCP", Ir:"FCC", Pt:"FCC",
    Au:"FCC", Hg:"Rhombohedral", Tl:"HCP", Pb:"FCC", Bi:"Rhombohedral", Th:"FCC",
    U:"Orthorhombic", Gd:"HCP", Nd:"Hexagonal", Sm:"Rhombohedral" };

  // --- abundance: crust (mg/kg), universe (mg/kg) — subset ---
  const AB = {
    H:[1400,750000000], He:[0.008,230000000], Li:[20,6], Be:[2.8,1], B:[10,1],
    C:[200,5000000], N:[19,1000000], O:[461000,10000000], F:[585,0.4], Ne:[0.005,1300000],
    Na:[23600,20000], Mg:[23300,600000], Al:[82300,50000], Si:[282000,700000],
    P:[1050,7000], S:[350,500000], Cl:[145,1000], Ar:[3.5,70000], K:[20900,3000],
    Ca:[41500,70000], Ti:[5650,3000], Cr:[102,15000], Mn:[950,8000], Fe:[56300,1100000],
    Co:[25,3000], Ni:[84,60000], Cu:[60,60], Zn:[70,30], Ga:[19,0.1], Ge:[1.5,0.2],
    As:[1.8,0.008], Se:[0.05,0.03], Br:[2.4,0.7], Rb:[90,0.1], Sr:[370,0.05],
    Ag:[0.075,0.006], Sn:[2.3,0.004], I:[0.45,0.001], Ba:[425,0.01], W:[1.25,0.0005],
    Au:[0.004,0.0006], Hg:[0.085,0.001], Pb:[14,0.01], U:[2.7,0.002], Nd:[41,0.03],
  };

  // --- cosmic origin (primary nucleosynthesis source, categorical) ---
  const ORIGIN_META = {
    bigbang:     { label: "Big Bang", color: "#FFD166" },
    cosmicray:   { label: "Cosmic-ray spallation", color: "#06D6A0" },
    lowmass:     { label: "Dying low-mass stars", color: "#54AEFF" },
    massive:     { label: "Exploding massive stars", color: "#FF6B6B" },
    whitedwarf:  { label: "Exploding white dwarfs", color: "#B197FC" },
    neutronstar: { label: "Merging neutron stars", color: "#F087C0" },
    human:       { label: "Human-made (synthetic)", color: "#7D8590" },
  };
  const O = {}; const setO = (list, key) => list.forEach(z => O[z] = key);
  setO([1,2], "bigbang"); O[3] = "bigbang";
  setO([4,5], "cosmicray"); // Be, B; Li also cosmic ray but kept bigbang primary
  setO([6,7], "lowmass");
  setO([8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,27,30,33,34,35], "massive");
  setO([26,28,29], "whitedwarf");
  setO([31,32,36,37,38,39,40,41,42,46,48,50,54,55,56,57,58,60,70,72,74,80,81,82], "lowmass");
  setO([43,44,45,47,49,51,52,53,59,62,63,64,65,66,67,68,69,71,73,75,76,77,78,79,83], "neutronstar");
  setO([61], "human"); setO([84,85,86,87,88,89,90,91,92], "neutronstar");
  for (let z = 93; z <= 118; z++) O[z] = "human";

  // --- Turkish element names (by Z) ---
  const TRN = ["","Hidrojen","Helyum","Lityum","Berilyum","Bor","Karbon","Azot","Oksijen","Flor","Neon","Sodyum","Magnezyum","Alüminyum","Silisyum","Fosfor","Kükürt","Klor","Argon","Potasyum","Kalsiyum","Skandiyum","Titanyum","Vanadyum","Krom","Manganez","Demir","Kobalt","Nikel","Bakır","Çinko","Galyum","Germanyum","Arsenik","Selenyum","Brom","Kripton","Rubidyum","Stronsiyum","İtriyum","Zirkonyum","Niyobyum","Molibden","Teknesyum","Rutenyum","Rodyum","Paladyum","Gümüş","Kadmiyum","İndiyum","Kalay","Antimon","Tellür","İyot","Ksenon","Sezyum","Baryum","Lantan","Seryum","Praseodim","Neodim","Prometyum","Samaryum","Evropiyum","Gadolinyum","Terbiyum","Disprosyum","Holmiyum","Erbiyum","Tulyum","İterbiyum","Lutesyum","Hafniyum","Tantal","Tungsten","Renyum","Osmiyum","İridyum","Platin","Altın","Cıva","Talyum","Kurşun","Bizmut","Polonyum","Astatin","Radon","Fransiyum","Radyum","Aktinyum","Toryum","Protaktinyum","Uranyum","Neptünyum","Plütonyum","Amerikyum","Küriyum","Berkelyum","Kaliforniyum","Aynştaynyum","Fermiyum","Mendelevyum","Nobelyum","Lavrensiyum","Rutherfordiyum","Dubniyum","Seaborgiyum","Bohriyum","Hassiyum","Meitneriyum","Darmstadtiyum","Röntgenyum","Kopernikyum","Nihonyum","Flerovyum","Moskovyum","Livermoryum","Tennessin","Oganesson"];

  // --- etymology / name origin (subset) ---
  const ETY = {
    H:"Greek 'hydro' (water) + 'genes' (forming) — water-forming.",
    He:"Greek 'helios' (Sun) — first detected in the solar spectrum.",
    Li:"Greek 'lithos' (stone) — from its mineral sources.",
    C:"Latin 'carbo' (charcoal).",
    N:"Greek 'nitron' + 'genes' — saltpetre-forming.",
    O:"Greek 'oxys' (acid) + 'genes' — acid-forming (a historical misnomer).",
    F:"Latin 'fluere' (to flow) — from the flux mineral fluorite.",
    Na:"Latin 'natrium'; source of its symbol Na.",
    Mg:"From the Magnesia district of Greece.",
    Al:"Latin 'alumen' (alum).",
    Si:"Latin 'silex' (flint).",
    Fe:"Latin 'ferrum'; source of its symbol Fe.",
    Cu:"Latin 'cuprum' — from the island of Cyprus.",
    Ag:"Latin 'argentum'; source of its symbol Ag.",
    Au:"Latin 'aurum' (glowing dawn).",
    Hg:"Latin 'hydrargyrum' (liquid silver); symbol from the planet Mercury.",
    Pb:"Latin 'plumbum'; source of its symbol Pb.",
    U:"Named after the planet Uranus.",
    K:"Latin 'kalium' (potash/lye); source of its symbol K.",
    Ca:"Latin 'calx' (lime).",
    Cl:"Greek 'chloros' (yellow-green).",
    Ne:"Greek 'neos' (new).",
    He2:"",
  };

  // --- merge into elements ---
  E.forEach(el => {
    const s = el.symbol;
    el.nameTr = TRN[el.atomicNumber] || el.name;
    el.electronAffinityKjMol = EA[s] ?? null;
    el.thermalConductivity = TC[s] ?? null;
    el.crystalStructure = CR[s] ?? null;
    el.abundanceCrust = AB[s] ? AB[s][0] : null;
    el.abundanceUniverse = AB[s] ? AB[s][1] : null;
    el.cosmicOrigin = O[el.atomicNumber] || "massive";
    el.etymology = ETY[s] ?? null;
  });

  // --- register new layers ---
  Object.assign(window.CHEM.LAYERS, {
    cosmicOrigin: { label: "Cosmic origin", kind: "cosmic" },
    electronAffinityKjMol: { label: "Electron affinity", kind: "trend", field: "electronAffinityKjMol", unit: "kJ/mol",
      ramp: ["#10243e","#1d6fb8","#46d4e0","#ffe066","#ff6b6b"],
      beginner: "Electron affinity is the energy released when a neutral atom gains an electron.",
      advanced: "It generally rises across a period and falls down a group; halogens are highest, while noble gases and alkaline-earth metals are low.",
      direction: "Across → generally increases · Down ↓ generally decreases",
      exceptions: "Half-filled / filled subshells (N, noble gases) give low values." },
    thermalConductivity: { label: "Thermal conductivity", kind: "trend", field: "thermalConductivity", unit: "W/m·K",
      ramp: ["#10243e","#1d6fb8","#46d4e0","#ffe066","#ff6b6b"],
      beginner: "How well a material conducts heat.",
      advanced: "Metals with free electrons (Ag, Cu, Au) conduct best; nonmetals and gases conduct poorly. Diamond is exceptionally high via phonon conduction.",
      direction: "High in metals, low in nonmetals",
      exceptions: "Diamond (carbon) has very high conductivity despite being a nonmetal." },
    abundanceCrust: { label: "Crustal abundance", kind: "trend", field: "abundanceCrust", unit: "mg/kg", log: true,
      ramp: ["#10243e","#1d6fb8","#46d4e0","#ffe066","#ff6b6b"],
      beginner: "The element's abundance by mass in Earth's crust.",
      advanced: "Oxygen, silicon, aluminium and iron make up most of the crust; a logarithmic scale is used because values span many orders of magnitude.",
      direction: "O > Si > Al > Fe … down to trace elements",
      exceptions: "Noble metals and many post-transition elements are extremely rare." },
  });

  window.CHEM.ORIGIN_META = ORIGIN_META;
})();
