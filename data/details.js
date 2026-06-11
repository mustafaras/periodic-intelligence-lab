/* =====================================================================
   Periodic Intelligence Lab — narrative & educational data
   - DISCOVERY: [year, discoverer] (negative years = antiquity, approx)
   - PROFILES: richly-populated educational profiles (curated subset)
   - APPLICATIONS: element groupings by real-world domain
   Narrative content is educational; figures are approximate where noted.
   ===================================================================== */
(function () {
  // year only (number) or [year, discoverer]; ancient ≈ negative year
  const DISCOVERY = {
    H:[1766,"Henry Cavendish"], He:[1868,"Janssen & Lockyer"], Li:[1817,"Johan A. Arfwedson"],
    Be:[1798,"Louis-Nicolas Vauquelin"], B:[1808,"Davy, Gay-Lussac & Thénard"],
    C:[-3750,"Known since antiquity"], N:[1772,"Daniel Rutherford"],
    O:[1774,"Scheele / Priestley"], F:[1886,"Henri Moissan"], Ne:[1898,"Ramsay & Travers"],
    Na:[1807,"Humphry Davy"], Mg:[1755,"Joseph Black"], Al:[1825,"Hans Christian Ørsted"],
    Si:[1824,"Jöns Jacob Berzelius"], P:[1669,"Hennig Brand"], S:[-2000,"Known since antiquity"],
    Cl:[1774,"Carl Wilhelm Scheele"], Ar:[1894,"Rayleigh & Ramsay"], K:[1807,"Humphry Davy"],
    Ca:[1808,"Humphry Davy"], Sc:[1879,"Lars Fredrik Nilson"], Ti:[1791,"William Gregor"],
    V:[1801,"Andrés Manuel del Río"], Cr:[1797,"Louis-Nicolas Vauquelin"], Mn:[1774,"Johan Gottlieb Gahn"],
    Fe:[-3500,"Known since antiquity"], Co:[1735,"Georg Brandt"], Ni:[1751,"Axel Fredrik Cronstedt"],
    Cu:[-9000,"Known since antiquity"], Zn:[1746,"Andreas Marggraf"], Ga:[1875,"Lecoq de Boisbaudran"],
    Ge:[1886,"Clemens Winkler"], As:[1250,"Albertus Magnus"], Se:[1817,"Berzelius & Gahn"],
    Br:[1826,"Antoine Jérôme Balard"], Kr:[1898,"Ramsay & Travers"], Rb:[1861,"Bunsen & Kirchhoff"],
    Sr:[1790,"Adair Crawford"], Y:[1794,"Johan Gadolin"], Zr:[1789,"Martin Heinrich Klaproth"],
    Nb:[1801,"Charles Hatchett"], Mo:[1781,"Peter Jacob Hjelm"], Tc:[1937,"Perrier & Segrè"],
    Ru:[1844,"Karl Ernst Claus"], Rh:[1803,"William Hyde Wollaston"], Pd:[1803,"William Hyde Wollaston"],
    Ag:[-3000,"Known since antiquity"], Cd:[1817,"Stromeyer & Hermann"], In:[1863,"Reich & Richter"],
    Sn:[-3500,"Known since antiquity"], Sb:[-800,"Known since antiquity"], Te:[1782,"Franz-Joseph Müller"],
    I:[1811,"Bernard Courtois"], Xe:[1898,"Ramsay & Travers"], Cs:[1860,"Bunsen & Kirchhoff"],
    Ba:[1808,"Humphry Davy"], La:[1839,"Carl Gustaf Mosander"], Ce:[1803,"Berzelius & Hisinger"],
    Pr:[1885,"Carl Auer von Welsbach"], Nd:[1885,"Carl Auer von Welsbach"], Pm:[1945,"Marinsky, Glendenin & Coryell"],
    Sm:[1879,"Lecoq de Boisbaudran"], Eu:[1901,"Eugène-Anatole Demarçay"], Gd:[1880,"Jean Charles de Marignac"],
    Tb:[1843,"Carl Gustaf Mosander"], Dy:[1886,"Lecoq de Boisbaudran"], Ho:[1878,"Cleve, Soret & Delafontaine"],
    Er:[1843,"Carl Gustaf Mosander"], Tm:[1879,"Per Teodor Cleve"], Yb:[1878,"Jean Charles de Marignac"],
    Lu:[1907,"Georges Urbain"], Hf:[1923,"Coster & de Hevesy"], Ta:[1802,"Anders Gustaf Ekeberg"],
    W:[1783,"Juan José & Fausto Elhuyar"], Re:[1925,"Noddack, Tacke & Berg"], Os:[1803,"Smithson Tennant"],
    Ir:[1803,"Smithson Tennant"], Pt:[1735,"Antonio de Ulloa"], Au:[-6000,"Known since antiquity"],
    Hg:[-1500,"Known since antiquity"], Tl:[1861,"William Crookes"], Pb:[-7000,"Known since antiquity"],
    Bi:[1753,"Claude François Geoffroy"], Po:[1898,"Marie & Pierre Curie"], At:[1940,"Corson, MacKenzie & Segrè"],
    Rn:[1900,"Friedrich Ernst Dorn"], Fr:[1939,"Marguerite Perey"], Ra:[1898,"Marie & Pierre Curie"],
    Ac:[1899,"André-Louis Debierne"], Th:[1829,"Jöns Jacob Berzelius"], Pa:[1913,"Fajans & Göhring"],
    U:[1789,"Martin Heinrich Klaproth"], Np:[1940,"McMillan & Abelson"], Pu:[1940,"Glenn Seaborg et al."],
    Am:[1944,"Glenn Seaborg et al."], Cm:[1944,"Glenn Seaborg et al."], Bk:[1949,"Berkeley team"],
    Cf:[1950,"Berkeley team"], Es:[1952,"Berkeley team"], Fm:[1953,"Berkeley team"],
    Md:[1955,"Berkeley team"], No:[1958,"Berkeley/Dubna"], Lr:[1961,"Berkeley team"],
    Rf:[1969,"Dubna / Berkeley"], Db:[1970,"Dubna / Berkeley"], Sg:[1974,"Berkeley team"],
    Bh:[1981,"GSI Darmstadt"], Hs:[1984,"GSI Darmstadt"], Mt:[1982,"GSI Darmstadt"],
    Ds:[1994,"GSI Darmstadt"], Rg:[1994,"GSI Darmstadt"], Cn:[1996,"GSI Darmstadt"],
    Nh:[2004,"RIKEN"], Fl:[1999,"Dubna / Livermore"], Mc:[2003,"Dubna / Livermore"],
    Lv:[2000,"Dubna / Livermore"], Ts:[2010,"Dubna / Oak Ridge"], Og:[2002,"Dubna / Livermore"],
  };

  // Rich educational profiles
  const P = {};
  const add = (sym, o) => { P[sym] = o; };

  add("H", {
    summary: "Hydrogen is the lightest and most abundant element in the universe, a colourless diatomic gas that powers stars and anchors organic chemistry.",
    appearance: "Colourless, odourless gas at room temperature.",
    oxidationStates: [-1, 1],
    uses: ["Ammonia synthesis (Haber process)", "Petroleum refining", "Fuel cells & clean energy", "Rocket propellant"],
    hazards: ["Extremely flammable", "Forms explosive mixtures with air", "Asphyxiant in high concentration"],
    compounds: ["H2O", "NH3", "CH4", "HCl"],
    isotopes: [
      { mass: 1, stable: true, abundance: 99.98, note: "Protium — the dominant isotope" },
      { mass: 2, stable: true, abundance: 0.02, note: "Deuterium — used in heavy water" },
      { mass: 3, stable: false, half: "12.3 years", note: "Tritium — radioactive, used in research" },
    ],
    edu: {
      group: "It sits atop group 1 because it has one valence electron, but it is a nonmetal — placement is conventional, not a perfect family fit.",
      reactivity: "Reacts vigorously with oxygen and halogens; the H–H bond is strong, so reactions often need a spark or catalyst.",
      valence: "A single 1s electron means hydrogen can lose, share, or gain one electron.",
      daily: "Bound up in every water molecule and nearly all the food you eat.",
      misconception: "Hydrogen is not 'a metal' despite its group-1 position; it behaves as a nonmetal under normal conditions.",
    },
  });
  add("He", {
    summary: "Helium is an inert noble gas, the second most abundant element in the cosmos, prized for being lighter than air and chemically unreactive.",
    appearance: "Colourless, odourless, inert gas.",
    oxidationStates: [0],
    uses: ["MRI magnet cooling (liquid helium)", "Lifting gas for balloons & airships", "Leak detection", "Protective atmosphere for welding"],
    hazards: ["Simple asphyxiant — displaces oxygen", "Cryogenic burns from liquid helium"],
    compounds: ["Forms essentially no stable compounds"],
    isotopes: [
      { mass: 4, stable: true, abundance: 99.999, note: "Dominant isotope; product of alpha decay" },
      { mass: 3, stable: true, abundance: 0.0001, note: "Rare; used in ultra-low-temperature cooling" },
    ],
    edu: {
      group: "A noble gas with a filled 1s² shell, giving it near-total chemical inertness.",
      reactivity: "Effectively unreactive — its electron shell is complete.",
      valence: "Zero effective valence; the 1s shell is full at two electrons.",
      daily: "Cools the superconducting magnets inside hospital MRI scanners.",
      misconception: "Helium is grouped with the noble gases (group 18), not with hydrogen, despite having two electrons.",
    },
  });
  add("Li", {
    summary: "Lithium is the lightest metal — soft, silvery, and highly reactive — and the backbone of modern rechargeable batteries.",
    appearance: "Soft, silvery-white metal that tarnishes quickly in air.",
    oxidationStates: [1],
    uses: ["Lithium-ion batteries", "Mood-stabilising medication", "Aluminium-lithium aerospace alloys", "High-temperature greases"],
    hazards: ["Reacts with water releasing flammable hydrogen", "Corrosive to skin", "Flammable as a fine powder"],
    compounds: ["Li2CO3", "LiOH", "LiCl"],
    isotopes: [
      { mass: 7, stable: true, abundance: 92.4, note: "Dominant isotope" },
      { mass: 6, stable: true, abundance: 7.6, note: "Used in nuclear applications" },
    ],
    edu: {
      group: "An alkali metal with one easily-lost valence electron, hence its +1 charge.",
      reactivity: "Reactive but the least so of the alkali metals; still reacts steadily with water.",
      valence: "One 2s valence electron drives nearly all of its chemistry.",
      daily: "Stores the charge in your phone and laptop battery.",
      misconception: "Lithium floats on water and reacts — it is not inert like a 'normal' shiny metal.",
    },
  });
  add("C", {
    summary: "Carbon is the structural element of all known life, forming more compounds than any other element thanks to its four bonding sites.",
    appearance: "Black (graphite) to transparent (diamond), depending on the form.",
    oxidationStates: [-4, -3, -2, -1, 0, 1, 2, 3, 4],
    uses: ["Steel production", "Diamond tools & abrasives", "Carbon-fibre composites", "Activated carbon filtration"],
    hazards: ["Carbon dust is combustible", "Carbon monoxide (CO) is highly toxic", "Soot is a respiratory irritant"],
    compounds: ["CO2", "CH4", "C6H12O6", "CaCO3"],
    isotopes: [
      { mass: 12, stable: true, abundance: 98.9, note: "Defines the atomic mass unit" },
      { mass: 13, stable: true, abundance: 1.1, note: "Used in NMR spectroscopy" },
      { mass: 14, stable: false, half: "5,730 years", note: "Radiocarbon dating of organic material" },
    ],
    edu: {
      group: "Group 14, with four valence electrons that let it form four covalent bonds.",
      reactivity: "Relatively unreactive in bulk, but central to nearly all organic reactions.",
      valence: "Four valence electrons enable chains, rings, and 3D networks.",
      daily: "Every food, fuel, plastic, and living cell is built on carbon.",
      misconception: "Diamond and graphite are the same element — only the bonding arrangement differs.",
    },
  });
  add("N", {
    summary: "Nitrogen makes up most of the air we breathe as an inert diatomic gas, yet is essential to proteins and DNA.",
    appearance: "Colourless, odourless gas.",
    oxidationStates: [-3, -2, -1, 1, 2, 3, 4, 5],
    uses: ["Fertiliser production (ammonia)", "Inert atmosphere for packaging", "Liquid nitrogen cooling", "Explosives & propellants"],
    hazards: ["Asphyxiant as a gas", "Cryogenic burns from liquid nitrogen", "Some compounds are explosive"],
    compounds: ["NH3", "HNO3", "N2", "NO2"],
    isotopes: [
      { mass: 14, stable: true, abundance: 99.6, note: "Dominant isotope" },
      { mass: 15, stable: true, abundance: 0.4, note: "Tracer in biology and agriculture" },
    ],
    edu: {
      group: "Group 15, with five valence electrons and a strong triple bond in N₂.",
      reactivity: "The N≡N triple bond makes atmospheric nitrogen remarkably unreactive.",
      valence: "Five valence electrons allow oxidation states from −3 to +5.",
      daily: "About 78% of every breath you take is nitrogen gas.",
      misconception: "Air is mostly nitrogen, not oxygen — oxygen is only about 21%.",
    },
  });
  add("O", {
    summary: "Oxygen is a reactive nonmetal essential for respiration and combustion, and the most abundant element in Earth's crust.",
    appearance: "Colourless gas (pale blue as a liquid).",
    oxidationStates: [-2, -1, 1, 2],
    uses: ["Respiration & medical oxygen", "Steelmaking", "Rocket oxidiser", "Water treatment"],
    hazards: ["Vigorously supports combustion", "High-concentration oxygen sharply raises fire risk"],
    compounds: ["H2O", "CO2", "SiO2", "Fe2O3"],
    isotopes: [
      { mass: 16, stable: true, abundance: 99.76, note: "Dominant isotope" },
      { mass: 18, stable: true, abundance: 0.20, note: "Used in paleoclimate studies" },
    ],
    edu: {
      group: "Group 16, with six valence electrons; it readily gains two to complete its shell.",
      reactivity: "Highly reactive — oxidises most elements, often releasing energy.",
      valence: "Six valence electrons give a strong tendency toward the −2 state.",
      daily: "Drives respiration in your cells and every fire that burns.",
      misconception: "Oxygen itself does not burn — it supports the combustion of other fuels.",
    },
  });
  add("F", {
    summary: "Fluorine is the most electronegative and one of the most reactive elements — a pale-yellow gas that attacks almost everything.",
    appearance: "Pale yellow, highly corrosive gas.",
    oxidationStates: [-1],
    uses: ["Toothpaste & water fluoridation (as fluoride)", "Teflon & fluoropolymers", "Uranium enrichment (UF₆)", "Refrigerants"],
    hazards: ["Extremely toxic and corrosive", "Reacts violently with most materials", "Hydrofluoric acid causes deep burns"],
    compounds: ["HF", "NaF", "CaF2"],
    isotopes: [
      { mass: 19, stable: true, abundance: 100, note: "Only stable isotope" },
    ],
    edu: {
      group: "A halogen (group 17) needing just one electron to fill its shell.",
      reactivity: "The most reactive nonmetal — it oxidises even noble gases and water.",
      valence: "Seven valence electrons make it a powerful electron acceptor.",
      daily: "Fluoride in toothpaste strengthens tooth enamel.",
      misconception: "Fluoride ion in toothpaste is safe at trace levels; fluorine gas is a different, dangerous substance.",
    },
  });
  add("Ne", {
    summary: "Neon is an inert noble gas famous for the red-orange glow it emits in discharge tubes.",
    appearance: "Colourless gas; glows red-orange when electrified.",
    oxidationStates: [0],
    uses: ["Neon signs & lighting", "High-voltage indicators", "Cryogenic refrigerant", "Lasers"],
    hazards: ["Simple asphyxiant in large amounts"],
    compounds: ["Forms no stable compounds"],
    isotopes: [
      { mass: 20, stable: true, abundance: 90.5, note: "Dominant isotope" },
      { mass: 22, stable: true, abundance: 9.3, note: "Secondary stable isotope" },
    ],
    edu: {
      group: "A noble gas with a full octet, making it chemically inert.",
      reactivity: "Essentially unreactive under all ordinary conditions.",
      valence: "Zero effective valence — its 2p shell is full.",
      daily: "The glow of classic 'neon' signage.",
      misconception: "Most coloured signs use other gases too; pure neon glows specifically red-orange.",
    },
  });
  add("Na", {
    summary: "Sodium is a soft, silvery alkali metal so reactive it must be stored under oil; vital to nerves and abundant as table salt.",
    appearance: "Soft, silvery metal that dulls instantly in air.",
    oxidationStates: [1],
    uses: ["Table salt (NaCl)", "Streetlights (sodium vapour)", "Chemical reducing agent", "Coolant in some reactors"],
    hazards: ["Reacts explosively with water", "Corrosive", "Ignites in moist air"],
    compounds: ["NaCl", "NaOH", "Na2CO3"],
    isotopes: [
      { mass: 23, stable: true, abundance: 100, note: "Only stable isotope" },
    ],
    edu: {
      group: "Alkali metal with one valence electron, easily lost to form Na⁺.",
      reactivity: "Very reactive — reacts vigorously, even violently, with water.",
      valence: "One 3s electron defines its +1 chemistry.",
      daily: "Half of every grain of table salt; essential for nerve signals.",
      misconception: "Sodium metal is dangerous, but the sodium ion in salt is essential and safe.",
    },
  });
  add("Mg", {
    summary: "Magnesium is a light, strong metal central to chlorophyll and to lightweight structural alloys.",
    appearance: "Silvery-white, lightweight metal.",
    oxidationStates: [2],
    uses: ["Lightweight alloys (aerospace, automotive)", "Flares & fireworks", "Dietary supplement", "Reducing agent"],
    hazards: ["Burns with an intense white flame", "Powder is explosive", "Bright flame can damage eyes"],
    compounds: ["MgO", "MgCl2", "Mg(OH)2"],
    isotopes: [
      { mass: 24, stable: true, abundance: 79, note: "Dominant isotope" },
      { mass: 26, stable: true, abundance: 11, note: "Used in geochronology" },
    ],
    edu: {
      group: "Alkaline-earth metal (group 2) with two valence electrons.",
      reactivity: "Moderately reactive; burns readily once ignited.",
      valence: "Two 3s electrons give the stable +2 ion.",
      daily: "Sits at the centre of every chlorophyll molecule in green plants.",
      misconception: "Magnesium is much lighter than aluminium, not heavier.",
    },
  });
  add("Al", {
    summary: "Aluminium is the most abundant metal in Earth's crust — light, corrosion-resistant, and endlessly recyclable.",
    appearance: "Silvery, lightweight metal with a dull oxide coat.",
    oxidationStates: [3],
    uses: ["Aircraft & vehicle frames", "Beverage cans & foil", "Power transmission lines", "Construction"],
    hazards: ["Fine powder is flammable", "Generally low toxicity in bulk"],
    compounds: ["Al2O3", "AlCl3", "Al(OH)3"],
    isotopes: [
      { mass: 27, stable: true, abundance: 100, note: "Only stable isotope" },
    ],
    edu: {
      group: "Post-transition metal in group 13 with three valence electrons.",
      reactivity: "Reactive, but a tough oxide layer makes it appear inert.",
      valence: "Three valence electrons give the +3 ion.",
      daily: "Your soda can, foil, and aircraft fuselages.",
      misconception: "Aluminium doesn't rust away because its oxide layer self-protects.",
    },
  });
  add("Si", {
    summary: "Silicon is the metalloid backbone of rock, glass, and the entire semiconductor industry.",
    appearance: "Hard, brittle, blue-grey crystalline solid.",
    oxidationStates: [-4, 4],
    uses: ["Computer chips & solar cells", "Glass & ceramics", "Silicone polymers", "Steel alloying"],
    hazards: ["Crystalline silica dust harms lungs", "Bulk silicon is low hazard"],
    compounds: ["SiO2", "SiC", "SiH4"],
    isotopes: [
      { mass: 28, stable: true, abundance: 92.2, note: "Dominant isotope" },
      { mass: 29, stable: true, abundance: 4.7, note: "Used in NMR" },
    ],
    edu: {
      group: "Group 14 metalloid with four valence electrons, like carbon.",
      reactivity: "Fairly unreactive at room temperature; forms a protective oxide.",
      valence: "Four valence electrons enable semiconducting behaviour.",
      daily: "Powers every microchip and most solar panels.",
      misconception: "'Silicon' (the element) is different from 'silicone' (the polymer).",
    },
  });
  add("P", {
    summary: "Phosphorus is a reactive nonmetal essential to DNA and energy transfer, existing in dramatically different allotropes.",
    appearance: "White (waxy, glows), red (powder), or black forms.",
    oxidationStates: [-3, 3, 5],
    uses: ["Fertilisers", "Matches & flares", "Detergents", "Food additives"],
    hazards: ["White phosphorus is toxic and ignites in air", "Causes severe burns"],
    compounds: ["H3PO4", "P4O10", "Ca3(PO4)2"],
    isotopes: [
      { mass: 31, stable: true, abundance: 100, note: "Only stable isotope" },
      { mass: 32, stable: false, half: "14.3 days", note: "Used as a biological tracer" },
    ],
    edu: {
      group: "Group 15 with five valence electrons.",
      reactivity: "White phosphorus is extremely reactive; red phosphorus is far more stable.",
      valence: "Five valence electrons give common +3 and +5 states.",
      daily: "Forms the backbone of DNA and the energy molecule ATP.",
      misconception: "Phosphorus allotropes differ enormously — white is dangerous, red is used in matchbox strikers.",
    },
  });
  add("S", {
    summary: "Sulfur is a bright-yellow nonmetal known since antiquity, central to sulfuric acid and many proteins.",
    appearance: "Bright yellow, brittle crystalline solid.",
    oxidationStates: [-2, 2, 4, 6],
    uses: ["Sulfuric acid production", "Vulcanising rubber", "Fertilisers", "Gunpowder"],
    hazards: ["Burns to toxic sulfur dioxide", "Dust can be irritating"],
    compounds: ["H2SO4", "SO2", "H2S"],
    isotopes: [
      { mass: 32, stable: true, abundance: 95, note: "Dominant isotope" },
      { mass: 34, stable: true, abundance: 4.3, note: "Secondary stable isotope" },
    ],
    edu: {
      group: "Group 16, six valence electrons, below oxygen.",
      reactivity: "Moderately reactive; combines directly with many metals.",
      valence: "Six valence electrons enable states from −2 to +6.",
      daily: "Sulfur bridges give hair and rubber their structure.",
      misconception: "The 'rotten egg' smell is hydrogen sulfide, not sulfur itself.",
    },
  });
  add("Cl", {
    summary: "Chlorine is a reactive, greenish halogen gas widely used to disinfect water and make plastics.",
    appearance: "Yellow-green, pungent gas.",
    oxidationStates: [-1, 1, 3, 5, 7],
    uses: ["Water disinfection", "PVC plastic production", "Bleaches & solvents", "Pharmaceuticals"],
    hazards: ["Toxic gas — attacks the respiratory system", "Corrosive", "Forms harmful compounds"],
    compounds: ["NaCl", "HCl", "HOCl"],
    isotopes: [
      { mass: 35, stable: true, abundance: 76, note: "Dominant isotope" },
      { mass: 37, stable: true, abundance: 24, note: "Secondary stable isotope" },
    ],
    edu: {
      group: "Halogen (group 17) needing one electron to complete its shell.",
      reactivity: "Very reactive; a strong oxidiser and disinfectant.",
      valence: "Seven valence electrons; commonly forms the −1 chloride ion.",
      daily: "Keeps swimming pools and tap water safe to use.",
      misconception: "Chloride in salt is harmless; chlorine gas is toxic — same element, very different forms.",
    },
  });
  add("K", {
    summary: "Potassium is a soft, violently reactive alkali metal and a critical nutrient for nerves and plants.",
    appearance: "Soft, silvery metal; oxidises rapidly in air.",
    oxidationStates: [1],
    uses: ["Fertilisers (potash)", "Soaps & glass", "Dietary electrolyte", "Heat-transfer alloys"],
    hazards: ["Reacts explosively with water", "Corrosive", "Ignites readily"],
    compounds: ["KCl", "KOH", "KNO3"],
    isotopes: [
      { mass: 39, stable: true, abundance: 93.3, note: "Dominant isotope" },
      { mass: 40, stable: false, half: "1.25 billion years", note: "Used in potassium-argon dating" },
    ],
    edu: {
      group: "Alkali metal with one easily-lost valence electron.",
      reactivity: "More reactive than sodium; reacts violently with water.",
      valence: "One 4s electron drives its +1 chemistry.",
      daily: "An essential electrolyte — bananas are a common source.",
      misconception: "Potassium is more reactive than sodium, not less.",
    },
  });
  add("Ca", {
    summary: "Calcium is a reactive alkaline-earth metal and the mineral foundation of bones, teeth, and limestone.",
    appearance: "Silvery-grey, fairly soft metal.",
    oxidationStates: [2],
    uses: ["Cement & concrete (as compounds)", "Steelmaking", "Dietary supplement", "Reducing agent"],
    hazards: ["Reacts with water releasing hydrogen", "Skin and eye irritant"],
    compounds: ["CaCO3", "CaO", "Ca(OH)2"],
    isotopes: [
      { mass: 40, stable: true, abundance: 96.9, note: "Dominant isotope" },
      { mass: 44, stable: true, abundance: 2.1, note: "Used in metabolic studies" },
    ],
    edu: {
      group: "Alkaline-earth metal (group 2) with two valence electrons.",
      reactivity: "Reactive — combines with water and oxygen, though slower than group 1.",
      valence: "Two 4s electrons give the +2 ion.",
      daily: "The structural mineral in your bones and teeth.",
      misconception: "The calcium in bones is a compound, not the reactive silvery metal.",
    },
  });
  add("Fe", {
    summary: "Iron is the most-used metal on Earth — strong, magnetic, and central to steel, blood, and planetary cores.",
    appearance: "Lustrous, silvery-grey metal; rusts in moist air.",
    oxidationStates: [-2, 2, 3, 6],
    uses: ["Steel for construction & tools", "Magnets & electronics", "Oxygen transport in blood (haemoglobin)", "Catalysts"],
    hazards: ["Fine powder is flammable", "Excess iron is toxic to the body"],
    compounds: ["Fe2O3", "FeCl3", "FeSO4"],
    isotopes: [
      { mass: 56, stable: true, abundance: 91.8, note: "Most abundant isotope" },
      { mass: 54, stable: true, abundance: 5.8, note: "Secondary stable isotope" },
    ],
    edu: {
      group: "A group 8 transition metal with variable oxidation states.",
      reactivity: "Moderately reactive; readily oxidises (rusts) in moist air.",
      valence: "Commonly +2 and +3 due to accessible 3d and 4s electrons.",
      daily: "Carries oxygen in your blood and frames most buildings.",
      misconception: "Rust is iron oxide forming, not the metal 'wearing away' chemically unchanged.",
    },
  });
  add("Cu", {
    summary: "Copper is a reddish, highly conductive metal used since antiquity for wiring, plumbing, and alloys.",
    appearance: "Reddish-orange, lustrous metal.",
    oxidationStates: [1, 2],
    uses: ["Electrical wiring", "Plumbing", "Alloys (bronze, brass)", "Antimicrobial surfaces"],
    hazards: ["Dust irritates airways", "Excess copper is toxic; salts harm aquatic life"],
    compounds: ["CuSO4", "CuO", "Cu2O"],
    isotopes: [
      { mass: 63, stable: true, abundance: 69, note: "Dominant isotope" },
      { mass: 65, stable: true, abundance: 31, note: "Secondary stable isotope" },
    ],
    edu: {
      group: "Group 11 transition metal with excellent conductivity.",
      reactivity: "Fairly unreactive; slowly forms a green patina outdoors.",
      valence: "Commonly +1 and +2 oxidation states.",
      daily: "Most of the wiring in your home and devices.",
      misconception: "The Statue of Liberty's green is copper patina, not dirt or paint.",
    },
  });
  add("Ag", {
    summary: "Silver is a lustrous precious metal with the highest electrical and thermal conductivity of any element.",
    appearance: "Brilliant, white, lustrous metal.",
    oxidationStates: [1],
    uses: ["Jewellery & tableware", "Electronics & contacts", "Photography (historically)", "Antimicrobial coatings"],
    hazards: ["Prolonged exposure can cause argyria (skin discolouration)", "Silver salts harm aquatic life"],
    compounds: ["AgNO3", "AgCl", "Ag2O"],
    isotopes: [
      { mass: 107, stable: true, abundance: 51.8, note: "Slightly more abundant isotope" },
      { mass: 109, stable: true, abundance: 48.2, note: "Secondary stable isotope" },
    ],
    edu: {
      group: "Group 11 transition metal, below copper.",
      reactivity: "Quite unreactive; tarnishes only with sulfur compounds.",
      valence: "Predominantly the +1 state.",
      daily: "Found in fine electronics, mirrors, and antimicrobial fabrics.",
      misconception: "Silver tarnish is a sulfide coating, not rust.",
    },
  });
  add("Au", {
    summary: "Gold is a dense, unreactive precious metal valued for millennia for its colour, lustre, and permanence.",
    appearance: "Soft, dense, bright-yellow metal.",
    oxidationStates: [1, 3],
    uses: ["Jewellery & currency", "Electronics (corrosion-free contacts)", "Dentistry", "Aerospace coatings"],
    hazards: ["Essentially non-toxic in metallic form", "Some soluble salts are toxic"],
    compounds: ["AuCl3", "Au2O3"],
    isotopes: [
      { mass: 197, stable: true, abundance: 100, note: "Only stable isotope" },
    ],
    edu: {
      group: "Group 11 transition metal, below silver.",
      reactivity: "Extremely unreactive — resists air, water, and most acids.",
      valence: "Most commonly +1 and +3.",
      daily: "In premium electronics connectors and, of course, jewellery.",
      misconception: "Gold's value comes partly from how chemically inert and rare it is.",
    },
  });
  add("Hg", {
    summary: "Mercury is the only metal liquid at room temperature — dense, silvery, and toxic.",
    appearance: "Silvery, liquid metal at room temperature.",
    oxidationStates: [1, 2],
    uses: ["Historic thermometers & barometers", "Fluorescent lamps", "Some industrial catalysts", "Dental amalgam (declining)"],
    hazards: ["Toxic — vapour and compounds damage the nervous system", "Bioaccumulates in food chains"],
    compounds: ["HgCl2", "HgS", "HgO"],
    isotopes: [
      { mass: 202, stable: true, abundance: 29.9, note: "Most abundant isotope" },
      { mass: 200, stable: true, abundance: 23.1, note: "Secondary stable isotope" },
    ],
    edu: {
      group: "Group 12 transition metal, unusual for being liquid.",
      reactivity: "Fairly unreactive but forms toxic compounds.",
      valence: "Commonly +1 (as Hg₂²⁺) and +2.",
      daily: "Once common in thermometers; now largely phased out for safety.",
      misconception: "Mercury is liquid because of relativistic effects on its electrons, not because it is 'melted'.",
    },
  });
  add("Pb", {
    summary: "Lead is a dense, soft, low-melting metal historically widespread, now restricted due to toxicity.",
    appearance: "Dull grey, dense, soft metal.",
    oxidationStates: [2, 4],
    uses: ["Lead-acid batteries", "Radiation shielding", "Some solders & alloys", "Historic pipes & paint (now restricted)"],
    hazards: ["Cumulative neurotoxin", "Harmful to children even at low doses", "Environmental contaminant"],
    compounds: ["PbO", "PbSO4", "PbS"],
    isotopes: [
      { mass: 208, stable: true, abundance: 52.4, note: "Most abundant isotope; end of a decay chain" },
      { mass: 206, stable: true, abundance: 24.1, note: "Decay product of uranium-238" },
    ],
    edu: {
      group: "Post-transition metal in group 14 with +2 and +4 states.",
      reactivity: "Fairly unreactive; forms a protective oxide layer.",
      valence: "The +2 state is more stable for lead than +4.",
      daily: "Shields against X-rays and powers car starter batteries.",
      misconception: "Lead poisoning is cumulative — there is no fully 'safe' exposure level for children.",
    },
  });
  add("U", {
    summary: "Uranium is a dense, radioactive actinide and the primary fuel for nuclear fission power and weapons.",
    appearance: "Silvery-grey, dense, radioactive metal.",
    oxidationStates: [3, 4, 5, 6],
    uses: ["Nuclear reactor fuel", "Radiometric dating", "Naval propulsion", "Historic glass/ceramic colourant"],
    hazards: ["Radioactive", "Chemically toxic (heavy metal)", "Enrichment is tightly regulated"],
    compounds: ["UO2", "UF6", "U3O8"],
    isotopes: [
      { mass: 238, stable: false, half: "4.47 billion years", abundance: 99.27, note: "Most abundant; fertile, not directly fissile" },
      { mass: 235, stable: false, half: "704 million years", abundance: 0.72, note: "Fissile isotope used as reactor fuel" },
    ],
    edu: {
      group: "An actinide; its 5f electrons give complex chemistry and multiple oxidation states.",
      reactivity: "Reactive metal; oxidises in air and reacts with water.",
      valence: "Commonly +4 and +6 in its compounds.",
      daily: "Generates a large share of the world's low-carbon electricity.",
      misconception: "Natural uranium is mostly non-fissile U-238; only ~0.7% is the fissile U-235.",
    },
  });

  // Real-world application domains (element symbol lists)
  const APPLICATIONS = {
    "Batteries & energy storage": ["Li","Co","Ni","Mn","Pb","Zn","Cd","Na","V"],
    "Semiconductors": ["Si","Ge","Ga","As","In","Se","Te","B","P"],
    "Medicine & imaging": ["O","I","Tc","Ba","Gd","F","Li","Pt","Co"],
    "Agriculture & fertiliser": ["N","P","K","Ca","S","Mg","B","Mo"],
    "Aerospace & alloys": ["Al","Ti","Ni","W","C","Mg","Cr","V"],
    "Nuclear technology": ["U","Pu","Th","Pa","Np","H","B","Li"],
    "Rare-earth magnets": ["Nd","Sm","Fe","Co","B","Dy","Pr"],
    "Pigments & colour": ["Ti","Cr","Cd","Co","Fe","Pb","Cu"],
    "Catalysts": ["Pt","Pd","Rh","Ni","V","Fe","Mo","Mn"],
    "Biological essentials": ["C","H","O","N","Ca","P","K","S","Na","Cl","Mg","Fe","Zn","I"],
    "Electronics & contacts": ["Cu","Au","Ag","Si","Ta","In","Ga","W"],
    "Construction": ["Fe","Ca","Si","Al","C","O","Cu"],
    "Optics & lasers": ["Nd","Er","Cr","He","Ne","Ar","Y","Yb","Ti"],
    "Superconductors": ["Nb","Pb","Hg","Y","Ba","Cu","La","Ti","Sn"],
    "Environmental & remediation": ["Pb","Hg","Cd","As","Cr","Fe","Mn","Al","S"],
    "Jewellery & precious metals": ["Au","Ag","Pt","Pd","Rh","Ir","Ru","Os"],
  };

  add("Be", {
    summary: "Beryllium is a light, stiff, steel-grey metal — remarkably transparent to X-rays and prized in aerospace, but highly toxic as dust.",
    appearance: "Hard, light, steel-grey metal.",
    oxidationStates: [2],
    uses: ["X-ray windows", "Aerospace & satellite structures", "Copper-beryllium spring alloys", "Neutron reflectors in reactors"],
    hazards: ["Inhaling dust causes chronic berylliosis", "Classified as a carcinogen", "Handle only with strict controls"],
    compounds: ["BeO", "BeCl2", "Be(OH)2"],
    isotopes: [
      { mass: 9, stable: true, abundance: 100, note: "Only stable isotope" },
      { mass: 10, stable: false, abundance: 0, note: "Cosmogenic; dates ice cores" },
    ],
    edu: {
      group: "Alkaline-earth metal (group 2) with two valence electrons.",
      reactivity: "Surprisingly unreactive — a tough oxide layer protects it.",
      valence: "Two 2s electrons give a small, highly polarising +2 ion.",
      daily: "Camera-shutter springs and the windows of X-ray tubes.",
      misconception: "Despite being light it is stiffer than steel, not weak.",
    },
  });
  add("B", {
    summary: "Boron is a hard, dark metalloid essential to strong glass, plant growth, and neutron-absorbing reactor controls.",
    appearance: "Hard, brittle, dark lustrous metalloid.",
    oxidationStates: [3],
    uses: ["Borosilicate (Pyrex) glass", "Detergents & bleaches (borax)", "Neutron shielding & control rods", "Fibreglass & ceramics"],
    hazards: ["Borates are mildly toxic in quantity", "Boron hydrides are flammable and toxic"],
    compounds: ["B2O3", "H3BO3", "BF3", "Na2B4O7"],
    isotopes: [
      { mass: 11, stable: true, abundance: 80, note: "Dominant isotope" },
      { mass: 10, stable: true, abundance: 20, note: "Strong neutron absorber" },
    ],
    edu: {
      group: "Metalloid heading group 13, with three valence electrons.",
      reactivity: "Chemically unreactive as the element; forms covalent networks.",
      valence: "Three valence electrons but it is electron-deficient, forming unusual bonds.",
      daily: "The borosilicate glass in your oven-proof cookware.",
      misconception: "Boron is a metalloid, not a true metal — it barely conducts.",
    },
  });
  add("Ar", {
    summary: "Argon is the most abundant noble gas in Earth's atmosphere, used wherever an inert blanket is needed.",
    appearance: "Colourless, odourless, inert gas.",
    oxidationStates: [0],
    uses: ["Inert shielding for welding", "Filling incandescent & fluorescent lamps", "Protective atmosphere for reactive metals", "Insulating gas in double glazing"],
    hazards: ["Non-toxic but an asphyxiant in confined spaces"],
    compounds: ["Essentially none under normal conditions"],
    isotopes: [
      { mass: 40, stable: true, abundance: 99.6, note: "From potassium-40 decay" },
      { mass: 36, stable: true, abundance: 0.3, note: "Primordial" },
    ],
    edu: {
      group: "Noble gas (group 18) with a full octet of valence electrons.",
      reactivity: "Effectively inert — a complete outer shell.",
      valence: "Eight valence electrons; no tendency to bond.",
      daily: "The gas inside many light bulbs and double-glazed windows.",
      misconception: "Argon, not neon, is the noble gas most common in air.",
    },
  });
  add("Ti", {
    summary: "Titanium is a strong, light, corrosion-proof transition metal ideal for aircraft, implants, and white pigment.",
    appearance: "Lustrous, silvery, light-but-strong metal.",
    oxidationStates: [2, 3, 4],
    uses: ["Aircraft & spacecraft structures", "Medical & dental implants", "TiO₂ white pigment", "Marine & chemical hardware"],
    hazards: ["Bulk metal is biocompatible and safe", "Fine powder is flammable"],
    compounds: ["TiO2", "TiCl4", "TiN"],
    isotopes: [
      { mass: 48, stable: true, abundance: 74, note: "Dominant isotope" },
      { mass: 46, stable: true, abundance: 8, note: "Minor stable isotope" },
    ],
    edu: {
      group: "Transition metal in group 4; commonly +4.",
      reactivity: "Forms an instant, self-healing oxide that resists corrosion.",
      valence: "Loses up to four electrons; +4 is most stable.",
      daily: "Hip replacements, eyeglass frames, and brilliant white paint.",
      misconception: "It is biocompatible — the body tolerates titanium implants.",
    },
  });
  add("Cr", {
    summary: "Chromium is a hard, shiny transition metal that resists corrosion and gives stainless steel and gemstones their colour.",
    appearance: "Lustrous, hard, silvery metal with a blue tinge.",
    oxidationStates: [2, 3, 6],
    uses: ["Stainless-steel alloying", "Decorative & hard chrome plating", "Green & yellow pigments", "Leather tanning"],
    hazards: ["Cr(VI) compounds are toxic and carcinogenic", "Cr(III) is an essential trace nutrient"],
    compounds: ["Cr2O3", "K2Cr2O7", "CrCl3"],
    isotopes: [
      { mass: 52, stable: true, abundance: 84, note: "Dominant isotope" },
      { mass: 53, stable: true, abundance: 9.5, note: "Minor stable isotope" },
    ],
    edu: {
      group: "Transition metal in group 6 with several oxidation states.",
      reactivity: "Forms a passivating oxide that prevents rust.",
      valence: "+3 and +6 are common; +6 is a strong oxidiser.",
      daily: "The mirror finish on taps and the red of a ruby.",
      misconception: "Not all chromium is toxic — only the Cr(VI) form is dangerous.",
    },
  });
  add("Mn", {
    summary: "Manganese is a brittle transition metal essential to steelmaking and to oxygen production in photosynthesis.",
    appearance: "Hard, brittle, silvery-grey metal.",
    oxidationStates: [2, 4, 7],
    uses: ["Hardening & deoxidising steel", "Dry-cell batteries (MnO₂)", "Purple glass colourant", "Strong oxidiser (KMnO₄)"],
    hazards: ["Chronic over-exposure causes manganism (neurological)", "Dust is a respiratory hazard"],
    compounds: ["MnO2", "KMnO4", "MnSO4"],
    isotopes: [
      { mass: 55, stable: true, abundance: 100, note: "Only stable isotope" },
    ],
    edu: {
      group: "Transition metal in group 7 with many oxidation states.",
      reactivity: "Reactive metal; +7 permanganate is a vivid oxidiser.",
      valence: "Ranges from +2 to +7; +2 is most stable.",
      daily: "Inside ordinary alkaline batteries and toughened steel.",
      misconception: "Manganese (a metal) is different from magnesium — easily confused.",
    },
  });
  add("Co", {
    summary: "Cobalt is a magnetic transition metal behind blue pigments, superalloys, and lithium-ion battery cathodes.",
    appearance: "Lustrous, hard, silvery-blue metal.",
    oxidationStates: [2, 3],
    uses: ["Li-ion battery cathodes", "High-temperature superalloys", "Cobalt-blue pigments", "Strong permanent magnets"],
    hazards: ["Dust can cause lung and skin sensitisation", "⁶⁰Co is a strong gamma source"],
    compounds: ["CoO", "CoCl2", "Co3O4"],
    isotopes: [
      { mass: 59, stable: true, abundance: 100, note: "Only stable isotope" },
      { mass: 60, stable: false, abundance: 0, note: "⁶⁰Co — medical & industrial gamma source" },
    ],
    edu: {
      group: "Transition metal in group 9; magnetic like iron and nickel.",
      reactivity: "Fairly unreactive; stable in air.",
      valence: "+2 and +3 oxidation states are common.",
      daily: "The blue of cobalt glass and the battery in your phone.",
      misconception: "The name comes from 'kobold' (goblin), not from the colour blue.",
    },
  });
  add("Ni", {
    summary: "Nickel is a tough, corrosion-resistant magnetic metal used in coins, stainless steel, and rechargeable batteries.",
    appearance: "Lustrous, silvery-white metal with a gold tinge.",
    oxidationStates: [2, 3],
    uses: ["Stainless steel & superalloys", "Rechargeable batteries (NiMH)", "Electroplating", "Coinage"],
    hazards: ["A common skin-contact allergen", "Some compounds are carcinogenic"],
    compounds: ["NiO", "NiCl2", "NiSO4"],
    isotopes: [
      { mass: 58, stable: true, abundance: 68, note: "Dominant isotope" },
      { mass: 60, stable: true, abundance: 26, note: "Minor stable isotope" },
    ],
    edu: {
      group: "Transition metal in group 10; ferromagnetic.",
      reactivity: "Slow to corrode; protects underlying metals when plated.",
      valence: "+2 is by far the most common state.",
      daily: "Stainless cutlery, coins, and electric-car batteries.",
      misconception: "Modern coins are mostly other metals plated with nickel, not solid nickel.",
    },
  });
  add("Zn", {
    summary: "Zinc is a bluish metal that galvanises steel against rust and is an essential nutrient for hundreds of enzymes.",
    appearance: "Bluish-white, moderately hard metal.",
    oxidationStates: [2],
    uses: ["Galvanising steel against rust", "Brass alloy (with copper)", "Dietary supplement", "Batteries & sunscreens (ZnO)"],
    hazards: ["Excess intake causes copper deficiency", "Zinc fumes cause 'metal fume fever'"],
    compounds: ["ZnO", "ZnS", "ZnCl2"],
    isotopes: [
      { mass: 64, stable: true, abundance: 49, note: "Dominant isotope" },
      { mass: 66, stable: true, abundance: 28, note: "Minor stable isotope" },
    ],
    edu: {
      group: "Group 12 metal with a filled d-shell; behaves like a main-group metal.",
      reactivity: "Reactive enough to protect steel by sacrificing itself.",
      valence: "Almost always +2.",
      daily: "The coating on galvanised nails and the oxide in sunscreen.",
      misconception: "Galvanised steel resists rust because zinc corrodes first, not because it seals.",
    },
  });
  add("Br", {
    summary: "Bromine is the only nonmetal liquid at room temperature — a dense, red-brown, fuming halogen.",
    appearance: "Dense, red-brown, volatile liquid.",
    oxidationStates: [-1, 1, 5],
    uses: ["Flame retardants", "Historically in leaded-petrol additives", "Photographic silver bromide", "Water treatment"],
    hazards: ["Corrosive liquid and toxic vapour", "Severe burns on skin contact"],
    compounds: ["NaBr", "AgBr", "HBr"],
    isotopes: [
      { mass: 79, stable: true, abundance: 51, note: "Slightly more abundant" },
      { mass: 81, stable: true, abundance: 49, note: "Other stable isotope" },
    ],
    edu: {
      group: "Halogen (group 17), one electron short of a full shell.",
      reactivity: "Very reactive; less so than chlorine, more than iodine.",
      valence: "Gains one electron to form Br⁻; also positive states with oxygen.",
      daily: "Flame retardants in electronics and furnishings.",
      misconception: "Bromine, not mercury, is the only nonmetal liquid at room temperature.",
    },
  });
  add("Kr", {
    summary: "Krypton is a rare, inert noble gas used in high-performance lighting and once defined the metre.",
    appearance: "Colourless, odourless, inert gas.",
    oxidationStates: [0, 2],
    uses: ["High-efficiency window insulation", "Photographic & strobe flash lamps", "Energy-saving fluorescent lighting", "Some lasers"],
    hazards: ["Non-toxic but an asphyxiant in confined spaces"],
    compounds: ["KrF2 (only under extreme conditions)"],
    isotopes: [
      { mass: 84, stable: true, abundance: 57, note: "Dominant isotope" },
      { mass: 86, stable: true, abundance: 17, note: "Once defined the metre" },
    ],
    edu: {
      group: "Noble gas (group 18) with a complete valence shell.",
      reactivity: "Almost entirely inert; reacts only with fluorine under force.",
      valence: "Normally zero; a rare +2 with fluorine.",
      daily: "The insulating gas in premium double-glazed windows.",
      misconception: "It has nothing to do with Superman's fictional 'kryptonite'.",
    },
  });
  add("I", {
    summary: "Iodine is a lustrous purple-black halogen essential to the thyroid and widely used as an antiseptic.",
    appearance: "Shiny, purple-black solid that sublimes to violet vapour.",
    oxidationStates: [-1, 1, 5, 7],
    uses: ["Dietary supplement (iodised salt)", "Antiseptics & disinfectants", "X-ray & CT contrast media", "Thyroid medicine (¹³¹I)"],
    hazards: ["Solid and vapour irritate skin and lungs", "Radioactive ¹³¹I concentrates in the thyroid"],
    compounds: ["KI", "AgI", "HI"],
    isotopes: [
      { mass: 127, stable: true, abundance: 100, note: "Only stable isotope" },
      { mass: 131, stable: false, abundance: 0, note: "Medical & fallout isotope" },
    ],
    edu: {
      group: "Halogen (group 17); the heaviest common, stable one.",
      reactivity: "Least reactive common halogen, but still a strong oxidiser.",
      valence: "Gains one electron for I⁻; higher states with oxygen.",
      daily: "Added to table salt to prevent thyroid disease.",
      misconception: "Iodine sublimes — it goes straight from solid to vapour.",
    },
  });
  add("Xe", {
    summary: "Xenon is a heavy, rare noble gas that — unusually for its group — forms real compounds and works as an anaesthetic.",
    appearance: "Colourless, odourless, dense inert gas.",
    oxidationStates: [0, 2, 4, 6, 8],
    uses: ["High-intensity & cinema projector lamps", "Ion-thruster propellant for spacecraft", "General anaesthetic", "Medical imaging"],
    hazards: ["Non-toxic but an asphyxiant at high concentration"],
    compounds: ["XeF2", "XeF4", "XeO3"],
    isotopes: [
      { mass: 132, stable: true, abundance: 27, note: "Dominant isotope" },
      { mass: 129, stable: true, abundance: 26, note: "Used in MRI research" },
    ],
    edu: {
      group: "Noble gas (group 18) — yet heavy enough to bond with fluorine.",
      reactivity: "The first noble gas shown to form stable compounds (1962).",
      valence: "Can reach +8 with oxygen and fluorine.",
      daily: "The brilliant white arc in car HID headlamps.",
      misconception: "Noble gases aren't totally inert — xenon really does form compounds.",
    },
  });
  add("Sn", {
    summary: "Tin is a soft, silvery post-transition metal used since the Bronze Age for solder, coatings, and alloys.",
    appearance: "Soft, silvery-white, malleable metal.",
    oxidationStates: [2, 4],
    uses: ["Solder for electronics", "Tin-plating steel cans", "Bronze & pewter alloys", "Float-glass manufacture"],
    hazards: ["Metallic tin is low-toxicity", "Organotin compounds are toxic"],
    compounds: ["SnO2", "SnCl2", "SnCl4"],
    isotopes: [
      { mass: 120, stable: true, abundance: 33, note: "Most abundant of tin's many isotopes" },
      { mass: 118, stable: true, abundance: 24, note: "Minor stable isotope" },
    ],
    edu: {
      group: "Post-transition metal in group 14; +2 and +4 states.",
      reactivity: "Resists corrosion, protecting the steel beneath tin cans.",
      valence: "Four valence electrons; +2 and +4 both common.",
      daily: "The solder joining components on every circuit board.",
      misconception: "'Tin' cans are mostly steel with only a thin tin coating.",
    },
  });
  add("W", {
    summary: "Tungsten has the highest melting point of any metal, making it the material of choice for filaments and hard tooling.",
    appearance: "Hard, dense, steel-grey to white metal.",
    oxidationStates: [4, 6],
    uses: ["Light-bulb & furnace filaments", "Tungsten-carbide cutting tools", "Radiation shielding", "Heavy alloy counterweights"],
    hazards: ["Generally low toxicity", "Fine powder is a respiratory irritant"],
    compounds: ["WO3", "WC", "WF6"],
    isotopes: [
      { mass: 184, stable: true, abundance: 31, note: "Dominant isotope" },
      { mass: 186, stable: true, abundance: 28, note: "Minor stable isotope" },
    ],
    edu: {
      group: "Transition metal in group 6; commonly +6.",
      reactivity: "Very unreactive and extraordinarily heat-resistant.",
      valence: "Up to +6; forms hard carbides and oxides.",
      daily: "The glowing filament in older bulbs and carbide drill bits.",
      misconception: "Its symbol W comes from 'wolfram', its older name.",
    },
  });
  add("Pt", {
    summary: "Platinum is a dense, unreactive precious metal vital to catalytic converters, jewellery, and chemotherapy.",
    appearance: "Dense, lustrous, silvery-white precious metal.",
    oxidationStates: [2, 4],
    uses: ["Catalytic converters", "Fine jewellery", "Cancer drugs (cisplatin)", "Lab crucibles & electrodes"],
    hazards: ["Bulk metal is inert and safe", "Some platinum salts cause allergic reactions"],
    compounds: ["PtO2", "PtCl2", "cisplatin"],
    isotopes: [
      { mass: 195, stable: true, abundance: 34, note: "Dominant isotope" },
      { mass: 194, stable: true, abundance: 33, note: "Minor stable isotope" },
    ],
    edu: {
      group: "Transition metal in group 10; a noble, catalytic metal.",
      reactivity: "Highly unreactive — resists acids except aqua regia.",
      valence: "+2 and +4 states underpin its catalytic chemistry.",
      daily: "Scrubbing exhaust gases in your car's catalytic converter.",
      misconception: "Platinum is rarer and usually pricier than gold.",
    },
  });

  window.CHEM_DATA = { DISCOVERY, PROFILES: P, APPLICATIONS };
})();
