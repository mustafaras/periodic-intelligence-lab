/* =====================================================================
   Periodic Intelligence Lab — compound explorer dataset
   Each compound carries a simplified ball-and-stick layout for an
   educational 2.5D rendering. Geometry/positions are schematic.
   ===================================================================== */
(function () {
  // CPK-style atom colours for molecule rendering
  const CPK = {
    H:"#E8EDF2", C:"#3B4252", N:"#5B8DEF", O:"#FF6B6B", S:"#FFD43B",
    P:"#FF924D", Cl:"#69DB7C", Na:"#B197FC", Ca:"#7FD8C0", Fe:"#FF924D",
    Si:"#D9B38C", Default:"#9AA5B1",
  };
  const RAD = { H:13, C:20, N:19, O:18, S:24, P:23, Cl:24, Na:26, Ca:28, Fe:26, Si:24, Default:20 };

  const C = [
    {
      formula:"H₂O", key:"H2O", name:"Water",
      composition:[["H",2],["O",1]], bondType:"Polar covalent",
      geometry:"Bent (≈104.5°)", molarMass:"18.02 g/mol",
      uses:["Universal solvent","Essential to all known life","Industrial cooling & cleaning"],
      safety:"Safe and essential. Profile is educational, not a laboratory procedure.",
      description:"Two hydrogen atoms bonded to one oxygen at a bent angle, making water polar — the property behind its solvent power and surface tension.",
      atoms:[{el:"O",x:0,y:-6},{el:"H",x:-50,y:38},{el:"H",x:50,y:38}],
      bonds:[[0,1,1],[0,2,1]],
    },
    {
      formula:"CO₂", key:"CO2", name:"Carbon dioxide",
      composition:[["C",1],["O",2]], bondType:"Polar covalent (nonpolar molecule)",
      geometry:"Linear (180°)", molarMass:"44.01 g/mol",
      uses:["Carbonation of drinks","Fire suppression","Photosynthesis feedstock"],
      safety:"Asphyxiant at high concentration; a greenhouse gas. Educational profile only.",
      description:"A linear molecule with two double bonds. Symmetry cancels the bond dipoles, so the molecule overall is nonpolar.",
      atoms:[{el:"O",x:-70,y:0},{el:"C",x:0,y:0},{el:"O",x:70,y:0}],
      bonds:[[1,0,2],[1,2,2]],
    },
    {
      formula:"O₂", key:"O2", name:"Dioxygen",
      composition:[["O",2]], bondType:"Covalent (double bond)",
      geometry:"Linear diatomic", molarMass:"32.00 g/mol",
      uses:["Respiration","Combustion","Medical & industrial oxygen"],
      safety:"Strongly supports combustion. Educational profile only.",
      description:"The breathable form of oxygen — two atoms joined by a double bond.",
      atoms:[{el:"O",x:-38,y:0},{el:"O",x:38,y:0}],
      bonds:[[0,1,2]],
    },
    {
      formula:"N₂", key:"N2", name:"Dinitrogen",
      composition:[["N",2]], bondType:"Covalent (triple bond)",
      geometry:"Linear diatomic", molarMass:"28.01 g/mol",
      uses:["Inert atmospheres","Liquid-nitrogen cooling","Food packaging"],
      safety:"Asphyxiant in enclosed spaces. Educational profile only.",
      description:"The main component of air. Its strong triple bond makes nitrogen gas remarkably unreactive.",
      atoms:[{el:"N",x:-38,y:0},{el:"N",x:38,y:0}],
      bonds:[[0,1,3]],
    },
    {
      formula:"CH₄", key:"CH4", name:"Methane",
      composition:[["C",1],["H",4]], bondType:"Covalent",
      geometry:"Tetrahedral (≈109.5°)", molarMass:"16.04 g/mol",
      uses:["Natural-gas fuel","Hydrogen production","Chemical feedstock"],
      safety:"Highly flammable; potent greenhouse gas. Educational profile only.",
      description:"One carbon bonded to four hydrogens in a tetrahedral arrangement — the simplest hydrocarbon.",
      atoms:[{el:"C",x:0,y:0},{el:"H",x:0,y:-58},{el:"H",x:-54,y:30},{el:"H",x:54,y:30},{el:"H",x:0,y:60}],
      bonds:[[0,1,1],[0,2,1],[0,3,1],[0,4,1]],
    },
    {
      formula:"NH₃", key:"NH3", name:"Ammonia",
      composition:[["N",1],["H",3]], bondType:"Polar covalent",
      geometry:"Trigonal pyramidal", molarMass:"17.03 g/mol",
      uses:["Fertiliser production","Cleaning products","Refrigerant"],
      safety:"Toxic and corrosive gas. Educational profile only.",
      description:"Nitrogen with three hydrogens and a lone pair, giving a pyramidal shape and a strong polarity.",
      atoms:[{el:"N",x:0,y:-12},{el:"H",x:-52,y:34},{el:"H",x:52,y:34},{el:"H",x:0,y:58}],
      bonds:[[0,1,1],[0,2,1],[0,3,1]],
    },
    {
      formula:"NaCl", key:"NaCl", name:"Sodium chloride",
      composition:[["Na",1],["Cl",1]], bondType:"Ionic",
      geometry:"Cubic lattice (bulk)", molarMass:"58.44 g/mol",
      uses:["Table & road salt","Chemical feedstock (chlor-alkali)","Food preservation"],
      safety:"Safe in dietary amounts. Educational profile only.",
      description:"An ionic compound: sodium donates an electron to chlorine, and the resulting ions pack into a cubic lattice.",
      atoms:[{el:"Na",x:-46,y:0},{el:"Cl",x:46,y:0}],
      bonds:[[0,1,0]],
    },
    {
      formula:"HCl", key:"HCl", name:"Hydrogen chloride",
      composition:[["H",1],["Cl",1]], bondType:"Polar covalent",
      geometry:"Linear diatomic", molarMass:"36.46 g/mol",
      uses:["Hydrochloric acid (in water)","Metal cleaning","pH control"],
      safety:"Corrosive; forms strong acid in water. Educational profile only.",
      description:"A polar molecule that ionises strongly in water to form hydrochloric acid.",
      atoms:[{el:"H",x:-40,y:0},{el:"Cl",x:40,y:0}],
      bonds:[[0,1,1]],
    },
    {
      formula:"H₂SO₄", key:"H2SO4", name:"Sulfuric acid",
      composition:[["H",2],["S",1],["O",4]], bondType:"Polar covalent",
      geometry:"Tetrahedral around sulfur", molarMass:"98.08 g/mol",
      uses:["Fertiliser manufacture","Battery acid","Industrial processing"],
      safety:"Highly corrosive and dehydrating. Educational profile only — never handle without training.",
      description:"A strong diprotic acid with sulfur at the centre of a tetrahedron of oxygens, two of which carry hydrogens.",
      atoms:[{el:"S",x:0,y:0},{el:"O",x:0,y:-62},{el:"O",x:0,y:62},{el:"O",x:-58,y:0},{el:"O",x:58,y:0},{el:"H",x:-92,y:34},{el:"H",x:92,y:34}],
      bonds:[[0,1,2],[0,2,2],[0,3,1],[0,4,1],[3,5,1],[4,6,1]],
    },
    {
      formula:"C₆H₁₂O₆", key:"C6H12O6", name:"Glucose",
      composition:[["C",6],["H",12],["O",6]], bondType:"Covalent",
      geometry:"Six-membered ring (pyranose)", molarMass:"180.16 g/mol",
      uses:["Primary cellular energy source","Food & fermentation","Sweetener"],
      safety:"Safe dietary sugar. Simplified ring shown for clarity.",
      description:"A simple sugar drawn here as a simplified carbon ring. The real molecule forms a six-membered ring with hydroxyl groups.",
      atoms:[{el:"C",x:0,y:-58},{el:"C",x:50,y:-29},{el:"C",x:50,y:29},{el:"O",x:0,y:58},{el:"C",x:-50,y:29},{el:"C",x:-50,y:-29}],
      bonds:[[0,1,1],[1,2,1],[2,3,1],[3,4,1],[4,5,1],[5,0,1]],
    },
    {
      formula:"CaCO₃", key:"CaCO3", name:"Calcium carbonate",
      composition:[["Ca",1],["C",1],["O",3]], bondType:"Ionic + covalent (carbonate)",
      geometry:"Trigonal planar carbonate ion", molarMass:"100.09 g/mol",
      uses:["Limestone & marble","Antacids","Cement & construction"],
      safety:"Low hazard. Educational profile only.",
      description:"A calcium ion paired with a trigonal-planar carbonate ion — the mineral of chalk, limestone, and seashells.",
      atoms:[{el:"Ca",x:-72,y:0},{el:"C",x:35,y:0},{el:"O",x:35,y:-52},{el:"O",x:80,y:30},{el:"O",x:-10,y:30}],
      bonds:[[1,2,2],[1,3,1],[1,4,1],[0,4,0]],
    },
    {
      formula:"Fe₂O₃", key:"Fe2O3", name:"Iron(III) oxide",
      composition:[["Fe",2],["O",3]], bondType:"Ionic",
      geometry:"Crystalline lattice (bulk)", molarMass:"159.69 g/mol",
      uses:["Rust & corrosion product","Pigments (red ochre)","Polishing compound"],
      safety:"Low hazard. Educational profile only.",
      description:"The familiar reddish compound of rust — iron in the +3 state bound to oxygen in an extended lattice.",
      atoms:[{el:"Fe",x:-55,y:-24},{el:"Fe",x:55,y:-24},{el:"O",x:0,y:-44},{el:"O",x:-40,y:38},{el:"O",x:40,y:38}],
      bonds:[[0,2,0],[1,2,0],[0,3,0],[1,4,0]],
    },
    {
      formula:"SiO₂", key:"SiO2", name:"Silicon dioxide",
      composition:[["Si",1],["O",2]], bondType:"Covalent network",
      geometry:"Tetrahedral network (bulk)", molarMass:"60.08 g/mol",
      uses:["Glass & ceramics","Sand & quartz","Silicon-chip substrate"],
      safety:"Crystalline silica dust harms lungs. Educational profile only.",
      description:"Drawn here as a single tetrahedral unit; in bulk, silicon and oxygen form an extended covalent network — the basis of quartz and glass.",
      atoms:[{el:"Si",x:0,y:0},{el:"O",x:0,y:-58},{el:"O",x:54,y:30},{el:"O",x:-54,y:30},{el:"O",x:0,y:58}],
      bonds:[[0,1,1],[0,2,1],[0,3,1],[0,4,1]],
    },
  ];

  window.CHEM_COMPOUNDS = { list: C, CPK, RAD };
})();
