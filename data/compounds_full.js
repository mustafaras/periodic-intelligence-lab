/* =====================================================================
   compounds_full.js — adds 3D coords to key molecules and expands the
   compound library. Runs AFTER compounds.js.
   ===================================================================== */
(function () {
  const L = window.CHEM_COMPOUNDS.list, by = {};
  L.forEach(c => by[c.key] = c);

  // --- 3D coordinates for non-planar molecules (x,y,z in same scale as 2D) ---
  const D3 = {
    CH4: [["C", 0, 0, 0], ["H", 33, -33, 33], ["H", -33, 33, 33], ["H", 33, 33, -33], ["H", -33, -33, -33]],
    NH3: [["N", 0, -10, 0], ["H", 45, 20, 0], ["H", -22, 20, 39], ["H", -22, 20, -39]],
    H2O: [["O", 0, -6, 0], ["H", -50, 38, 0], ["H", 50, 38, 0]],
    SiO2: [["Si", 0, 0, 0], ["O", 33, -33, 33], ["O", -33, 33, 33], ["O", 33, 33, -33], ["O", -33, -33, -33]],
    H2SO4: [["S", 0, 0, 0], ["O", 30, -40, 30], ["O", -30, -40, -30], ["O", 40, 30, -20], ["O", -40, 30, 20], ["H", 70, 55, -35], ["H", -70, 55, 35]],
  };
  Object.entries(D3).forEach(([k, arr]) => { if (by[k]) by[k].atoms3d = arr.map(([el, x, y, z]) => ({ el, x, y, z })); });

  const EDU = "Educational profile only — not handling or laboratory instructions.";

  // --- new compounds (2D layout drives both SVG + lifted 3D) ---
  const NEW = [
    { formula:"O₃", key:"O3", name:"Ozone", composition:[["O",3]], bondType:"Covalent", geometry:"Bent", molarMass:"48.00 g/mol",
      uses:["Water and air disinfection","Stratospheric UV shield","Bleaching"], safety:"Toxic and irritating at high concentration. " + EDU,
      description:"A bent molecule of three oxygen atoms; in the upper atmosphere it absorbs harmful ultraviolet light.",
      atoms:[{el:"O",x:0,y:-8},{el:"O",x:-52,y:32},{el:"O",x:52,y:32}], bonds:[[0,1,2],[0,2,1]] },
    { formula:"H₂O₂", key:"H2O2", name:"Hydrogen peroxide", composition:[["H",2],["O",2]], bondType:"Covalent", geometry:"Open chain", molarMass:"34.01 g/mol",
      uses:["Antiseptic","Bleaching agent","Rocket propellant (high purity)"], safety:"Concentrated solutions are corrosive. " + EDU,
      description:"Contains a single oxygen–oxygen bond; readily decomposes into water and oxygen.",
      atoms:[{el:"H",x:-78,y:28},{el:"O",x:-32,y:0},{el:"O",x:32,y:0},{el:"H",x:78,y:-28}], bonds:[[0,1,1],[1,2,1],[2,3,1]] },
    { formula:"CH₃OH", key:"CH3OH", name:"Methanol", composition:[["C",1],["H",4],["O",1]], bondType:"Covalent", geometry:"Tetrahedral (C)", molarMass:"32.04 g/mol",
      uses:["Solvent","Fuel and additive","Chemical feedstock"], safety:"Toxic and flammable — ingestion causes blindness. " + EDU,
      description:"The simplest alcohol; a hydroxyl (–OH) group bonded to a methyl group.",
      atoms:[{el:"C",x:-26,y:0},{el:"H",x:-26,y:-56},{el:"H",x:-72,y:28},{el:"H",x:-26,y:56},{el:"O",x:38,y:-14},{el:"H",x:82,y:10}], bonds:[[0,1,1],[0,2,1],[0,3,1],[0,4,1],[4,5,1]] },
    { formula:"C₂H₅OH", key:"C2H5OH", name:"Ethanol", composition:[["C",2],["H",6],["O",1]], bondType:"Covalent", geometry:"Chain + –OH", molarMass:"46.07 g/mol",
      uses:["Alcoholic beverages","Disinfectant","Biofuel"], safety:"Flammable; excessive consumption is harmful. " + EDU,
      description:"A two-carbon alcohol; the alcohol in beverages and hand sanitiser.",
      atoms:[{el:"C",x:-58,y:10},{el:"C",x:0,y:-16},{el:"O",x:54,y:8},{el:"H",x:92,y:-14},{el:"H",x:-58,y:-44},{el:"H",x:-96,y:36},{el:"H",x:0,y:-62}], bonds:[[0,1,1],[1,2,1],[2,3,1],[0,4,1],[0,5,1],[1,6,1]] },
    { formula:"HNO₃", key:"HNO3", name:"Nitric acid", composition:[["H",1],["N",1],["O",3]], bondType:"Polar covalent", geometry:"Trigonal (N)", molarMass:"63.01 g/mol",
      uses:["Fertiliser production","Explosives","Metal processing"], safety:"Strong corrosive and oxidiser. " + EDU,
      description:"A strong acid; a nitrogen centre bonded to three oxygens and one hydroxyl group.",
      atoms:[{el:"N",x:0,y:0},{el:"O",x:0,y:-58},{el:"O",x:52,y:30},{el:"O",x:-52,y:30},{el:"H",x:-88,y:54}], bonds:[[0,1,2],[0,2,1],[0,3,1],[3,4,1]] },
    { formula:"NaOH", key:"NaOH", name:"Sodium hydroxide", composition:[["Na",1],["O",1],["H",1]], bondType:"Ionic + covalent", geometry:"Ionic", molarMass:"40.00 g/mol",
      uses:["Soap making","Paper and textiles","Drain cleaner"], safety:"Strong base, corrosive. " + EDU,
      description:"A strong base (caustic soda); a sodium ion paired with a hydroxide ion.",
      atoms:[{el:"Na",x:-58,y:0},{el:"O",x:24,y:0},{el:"H",x:72,y:-18}], bonds:[[0,1,0],[1,2,1]] },
    { formula:"KCl", key:"KCl", name:"Potassium chloride", composition:[["K",1],["Cl",1]], bondType:"Ionic", geometry:"Cubic lattice", molarMass:"74.55 g/mol",
      uses:["Fertiliser (potash)","Salt substitute","Medical electrolyte"], safety:"Safe in dietary amounts. " + EDU,
      description:"An ionic salt similar to table salt; widely used in plant fertiliser.",
      atoms:[{el:"K",x:-46,y:0},{el:"Cl",x:46,y:0}], bonds:[[0,1,0]] },
    { formula:"MgO", key:"MgO", name:"Magnesium oxide", composition:[["Mg",1],["O",1]], bondType:"Ionic", geometry:"Cubic lattice", molarMass:"40.30 g/mol",
      uses:["Refractory brick","Antacid","Fertiliser additive"], safety:"Low hazard. " + EDU,
      description:"An ionic oxide with a very high melting point; used in fire-resistant materials.",
      atoms:[{el:"Mg",x:-44,y:0},{el:"O",x:44,y:0}], bonds:[[0,1,0]] },
    { formula:"CaO", key:"CaO", name:"Calcium oxide (lime)", composition:[["Ca",1],["O",1]], bondType:"Ionic", geometry:"Cubic lattice", molarMass:"56.08 g/mol",
      uses:["Cement","Steelmaking","Soil treatment"], safety:"Reacts violently with water, corrosive. " + EDU,
      description:"Quicklime, made by calcining limestone; a cornerstone of construction.",
      atoms:[{el:"Ca",x:-46,y:0},{el:"O",x:46,y:0}], bonds:[[0,1,0]] },
    { formula:"NH₄Cl", key:"NH4Cl", name:"Ammonium chloride", composition:[["N",1],["H",4],["Cl",1]], bondType:"Ionic + covalent", geometry:"Ionic (NH₄⁺)", molarMass:"53.49 g/mol",
      uses:["Fertiliser","Soldering flux","Battery electrolyte"], safety:"Can be irritating. " + EDU,
      description:"A salt of an ammonium cation and a chloride anion.",
      atoms:[{el:"N",x:-40,y:0},{el:"H",x:-40,y:-46},{el:"H",x:-78,y:28},{el:"H",x:-40,y:46},{el:"H",x:-4,y:24},{el:"Cl",x:62,y:-6}], bonds:[[0,1,1],[0,2,1],[0,3,1],[0,4,1],[0,5,0]] },
    { formula:"CuSO₄", key:"CuSO4", name:"Copper(II) sulfate", composition:[["Cu",1],["S",1],["O",4]], bondType:"Ionic + covalent", geometry:"Tetrahedral SO₄", molarMass:"159.61 g/mol",
      uses:["Fungicide","Electroplating","Blue pigment"], safety:"Toxic; harmful to aquatic life. " + EDU,
      description:"A bright-blue crystalline salt; a copper ion paired with a sulfate ion.",
      atoms:[{el:"Cu",x:-72,y:0},{el:"S",x:24,y:0},{el:"O",x:24,y:-52},{el:"O",x:24,y:52},{el:"O",x:70,y:0},{el:"O",x:-22,y:0}], bonds:[[1,2,2],[1,3,2],[1,4,1],[1,5,1],[0,5,0]] },
    { formula:"C₃H₈", key:"C3H8", name:"Propane", composition:[["C",3],["H",8]], bondType:"Covalent", geometry:"Chain", molarMass:"44.10 g/mol",
      uses:["LPG fuel","Heating","Aerosol propellant"], safety:"Extremely flammable. " + EDU,
      description:"A three-carbon hydrocarbon; a component of liquefied petroleum gas (LPG).",
      atoms:[{el:"C",x:-56,y:14},{el:"C",x:0,y:-12},{el:"C",x:56,y:14},{el:"H",x:-56,y:-40},{el:"H",x:-94,y:42},{el:"H",x:0,y:-58},{el:"H",x:56,y:-40},{el:"H",x:94,y:42}], bonds:[[0,1,1],[1,2,1],[0,3,1],[0,4,1],[1,5,1],[2,6,1],[2,7,1]] },
    { formula:"CH₃COOH", key:"CH3COOH", name:"Acetic acid", composition:[["C",2],["H",4],["O",2]], bondType:"Polar covalent", geometry:"Carboxyl", molarMass:"60.05 g/mol",
      uses:["Vinegar (dilute)","Chemical synthesis","Food preservative"], safety:"Pure form is corrosive. " + EDU,
      description:"The carboxylic acid that gives vinegar its sour taste.",
      atoms:[{el:"C",x:-50,y:8},{el:"C",x:8,y:-14},{el:"O",x:14,y:-66},{el:"O",x:58,y:18},{el:"H",x:96,y:-2},{el:"H",x:-50,y:-44},{el:"H",x:-90,y:34}], bonds:[[0,1,1],[1,2,2],[1,3,1],[3,4,1],[0,5,1],[0,6,1]] },
    { formula:"FeCl₃", key:"FeCl3", name:"Iron(III) chloride", composition:[["Fe",1],["Cl",3]], bondType:"Ionic / covalent", geometry:"Trigonal", molarMass:"162.20 g/mol",
      uses:["Water treatment","PCB etching","Catalyst"], safety:"Corrosive and irritating. " + EDU,
      description:"Iron in its +3 state; used as a coagulant in water purification.",
      atoms:[{el:"Fe",x:0,y:0},{el:"Cl",x:0,y:-58},{el:"Cl",x:52,y:32},{el:"Cl",x:-52,y:32}], bonds:[[0,1,1],[0,2,1],[0,3,1]] },
    { formula:"ZnO", key:"ZnO", name:"Zinc oxide", composition:[["Zn",1],["O",1]], bondType:"Ionic / covalent", geometry:"Lattice", molarMass:"81.38 g/mol",
      uses:["Sunscreen","Pigment","Rubber additive"], safety:"Low hazard. " + EDU,
      description:"A white powder used as a UV absorber in sunscreens.",
      atoms:[{el:"Zn",x:-44,y:0},{el:"O",x:44,y:0}], bonds:[[0,1,0]] },
    { formula:"LiCl", key:"LiCl", name:"Lithium chloride", composition:[["Li",1],["Cl",1]], bondType:"Ionic", geometry:"Lattice", molarMass:"42.39 g/mol",
      uses:["Desiccant","Soldering flux","Lithium production"], safety:"Can be irritating. " + EDU,
      description:"A hygroscopic ionic salt; pulls moisture from the air.",
      atoms:[{el:"Li",x:-42,y:0},{el:"Cl",x:42,y:0}], bonds:[[0,1,0]] },
    { formula:"CaCl₂", key:"CaCl2", name:"Calcium chloride", composition:[["Ca",1],["Cl",2]], bondType:"Ionic", geometry:"Lattice", molarMass:"110.98 g/mol",
      uses:["De-icing","Desiccant","Food additive"], safety:"Irritating. " + EDU,
      description:"An ionic salt used to de-ice roads; releases heat as it dissolves.",
      atoms:[{el:"Cl",x:-58,y:0},{el:"Ca",x:0,y:0},{el:"Cl",x:58,y:0}], bonds:[[1,0,0],[1,2,0]] },
    { formula:"KMnO₄", key:"KMnO4", name:"Potassium permanganate", composition:[["K",1],["Mn",1],["O",4]], bondType:"Ionic + covalent", geometry:"Tetrahedral MnO₄", molarMass:"158.03 g/mol",
      uses:["Strong oxidiser","Water treatment","Disinfectant"], safety:"Strong oxidiser, staining. " + EDU,
      description:"A purple, powerful oxidiser containing the permanganate ion.",
      atoms:[{el:"K",x:-72,y:0},{el:"Mn",x:24,y:0},{el:"O",x:24,y:-52},{el:"O",x:24,y:52},{el:"O",x:70,y:0},{el:"O",x:-22,y:0}], bonds:[[1,2,2],[1,3,2],[1,4,1],[1,5,1],[0,5,0]] },
  ];
  NEW.forEach(c => L.push(c));
})();
