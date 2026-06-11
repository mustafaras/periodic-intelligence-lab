# Periodic Intelligence Lab

<p align="center">
  <img src="og-image.png" alt="Periodic Intelligence Lab hero banner" width="100%" />
</p>

<p align="center">
  <strong>An interactive atlas of matter that brings together all 118 elements, 3D atomic scenes, |ψ|² orbital clouds, periodic trend layers, spectral lines, compound logic, cosmic origin, and discovery history in a single scientific interface.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/elements-118-28c7fa" alt="118 elements" />
  <img src="https://img.shields.io/badge/views-10-55d6be" alt="10 views" />
  <img src="https://img.shields.io/badge/detail_tabs-13-f6c453" alt="13 detail tabs" />
  <img src="https://img.shields.io/badge/compounds-31-f28b82" alt="31 compounds" />
  <img src="https://img.shields.io/badge/application_domains-16-b388ff" alt="16 application domains" />
  <img src="https://img.shields.io/badge/PWA-offline%20ready-8ee59b" alt="PWA ready" />
  <img src="https://img.shields.io/badge/rendering-React%20%2B%20Three.js-7ab8ff" alt="React and Three.js" />
</p>

<p align="center">
  <a href="https://github.com/mustafaras/periodic-intelligence-lab">Repository</a>
  ·
  <a href="https://mustafaras.github.io/periodic-intelligence-lab/">Live Demo</a>
  ·
  <a href="#1-design-thesis">Design Thesis</a>
  ·
  <a href="#architecture-preview">Architecture Preview</a>
  ·
  <a href="#2-screen-atlas">Screen Atlas</a>
  ·
  <a href="#4-all-views">All Views</a>
  ·
  <a href="#5-all-detail-tabs">Detail Tabs</a>
  ·
  <a href="#6-scientific-formulations">Scientific Formulations</a>
  ·
  <a href="#7-mermaid-architecture-and-information-flow">Extended Mermaid Set</a>
  ·
  <a href="#8-data-inventory">Data Inventory</a>
  ·
  <a href="#9-deep-link-url-grammar">Deep Links</a>
  ·
  <a href="#15-sources-and-scientific-references">Sources</a>
</p>

> Matter is not made of boxes alone.
> An element is the intersection of nuclear charge,
> probability density,
> bonding behavior,
> spectra,
> geological context,
> industrial use,
> and discovery history.
> This project exists to make that layered structure visible.

## Live Access

`Repository:` `https://github.com/mustafaras/periodic-intelligence-lab`

`GitHub Pages:` `https://mustafaras.github.io/periodic-intelligence-lab/`

## 1. Design Thesis

`Periodic Intelligence Lab` was not designed as a standard periodic table clone.

The goal is not to present the periodic law as rows and columns only,
but to show the quantitative physics,
chemical intuition,
visual geometry,
and historical narrative behind each cell in the same interactive surface.

The interface answers three core questions:

1. What does an element's position in the table actually mean?
2. Which physical quantities explain that element's atomic behavior?
3. How does that behavior appear in real materials, technology, biology, or cosmology?

Because of that,
the application is not just a `grid`.

It simultaneously operates as:

- a data catalog,
- a visual explanation system,
- a lightweight scientific interpretation layer,
- an interactive learning lab,
- and a shareable presentation instrument through deterministic URL states.

### 1.1. Core Principles

`Scientific discipline`

Even when the application uses pedagogical visualizations,
the wording and formulations are designed to stay aligned with primary references such as
IUPAC,
NIST,
and CODATA.

`Visual density`

Dark atmospheric space,
luminous accent colors,
radial gradients,
orbital clouds,
animated detail surfaces,
and historical cartography are used so the interface feels like an instrument rather than a poster.

`Layered pedagogy`

A beginner can start from category colors.

A more advanced reader can move into
effective nuclear charge,
ionization energy,
spectra,
isotopes,
cosmic origin,
and application tabs.

`Deterministic shareability`

A specific screen state can be reconstructed directly through
`view`,
`el`,
`layer`,
`shape`,
`compound`,
`tab`,
`mode`,
`app`,
`rxn`,
and `cine` parameters.

### 1.2. What This Repository Covers

| Layer | Content | Role inside the application |
| --- | --- | --- |
| Data | 118 elements, trend layers, 31 compounds, discovery stories, cosmic origin, abundance layers | scientific backbone |
| Physics | Aufbau logic, Slater-style effective charge intuition, Bohr/Rydberg scales, orbital probability intuition | quantitative explanation |
| Interface | Home, Table, Atom, Orbitals, Compounds, Reaction Lab, Compare, Real-world, Timeline, Quiz | user experience surface |
| Platform | static HTML, React-based components, Three.js, PWA, service worker, URL state | delivery and access |

### 1.3. What It Does Not Claim To Be

This application is not:

- a high-precision many-electron Schrodinger solver,
- a DFT or Hartree-Fock engine,
- a full laboratory reaction simulator that replaces experimental databases,
- or an official data authority that supersedes IUPAC or NIST.

What it is,
instead,
is a reference-aware,
visually strong,
scientifically honest,
and pedagogically dense scientific interface.

## Architecture Preview

GitHub renders Mermaid diagrams directly in Markdown fenced with the `mermaid` language identifier, so the README front-loads the system logic before the screenshot atlas.

The three diagrams below are the highest-signal architectural views.

The larger diagram set remains in [Section 7](#7-mermaid-architecture-and-information-flow).

### System Flow from Sources to Experience

```mermaid
flowchart LR
  classDef data fill:#0f2435,stroke:#61dafb,color:#eaf7ff,stroke-width:1px;
  classDef physics fill:#1d2d1f,stroke:#8be28b,color:#f3fff3,stroke-width:1px;
  classDef ui fill:#352615,stroke:#f6c453,color:#fff8ea,stroke-width:1px;
  classDef app fill:#2b1838,stroke:#d5a6ff,color:#faf1ff,stroke-width:1px;

  subgraph Sources["Primary Data Sources"]
    IUPAC["IUPAC atomic weights"]:::data
    NIST["NIST spectra / constants"]:::data
    STORIES["historical & narrative datasets"]:::data
    COSMOS["cosmic origin dataset"]:::data
  end

  subgraph LocalData["Local Data Layer"]
    EL["elements.js / elements_full.js"]:::data
    DT["details.js / stories.js"]:::data
    SP["spectra.js"]:::data
    CP["compounds.js / compounds_full.js"]:::data
  end

  subgraph Physics["Interpretation Layer"]
    ZEFF["Z_eff intuition"]:::physics
    ORB["orbital / shell logic"]:::physics
    SPEC["spectral explanation"]:::physics
    BOND["bond & reaction heuristics"]:::physics
  end

  subgraph UI["Experience Surfaces"]
    TABLE["Table"]:::ui
    ATOM["Atom / Orbitals"]:::ui
    DETAIL["Detail Tabs"]:::ui
    REACT["Reaction Lab"]:::ui
    WORLD["Real-world"]:::ui
    TIME["Timeline / Quiz"]:::ui
  end

  APP["Periodic Intelligence Lab"]:::app

  IUPAC --> EL
  NIST --> SP
  STORIES --> DT
  COSMOS --> DT
  EL --> ZEFF
  EL --> ORB
  SP --> SPEC
  CP --> BOND
  DT --> DETAIL
  ZEFF --> TABLE
  ORB --> ATOM
  SPEC --> DETAIL
  BOND --> REACT
  DT --> WORLD
  DT --> TIME
  TABLE --> APP
  ATOM --> APP
  DETAIL --> APP
  REACT --> APP
  WORLD --> APP
  TIME --> APP
```

### Deterministic URL-State Reproduction

```mermaid
sequenceDiagram
  actor U as User / Shared Link
  participant URL as Query Params
  participant APP as React Shell
  participant DATA as CHEM Data
  participant VIEW as Surface Components
  participant DETAIL as Detail Panel

  U->>URL: open ?view=atom&el=O&mode=orbital&tab=Quantum&cine=1
  URL->>APP: readURLState()
  APP->>DATA: resolve selected element and datasets
  DATA-->>APP: oxygen profile, spectra, stories, trends
  APP->>VIEW: mount Atom3DGL in orbital mode
  APP->>DETAIL: select Quantum tab
  VIEW-->>U: orbital cloud + cinematic render
  DETAIL-->>U: quantum descriptors and context
  U->>APP: change tab / state
  APP->>URL: history.replaceState(updated query)
```

### View Transition State Machine

```mermaid
stateDiagram-v2
  [*] --> Home
  Home --> Table: choose atlas entry
  Home --> Timeline: discovery route
  Home --> RealWorld: application route
  Table --> Detail: select element
  Detail --> Table: close / reselect
  Table --> Atom: switch to atomic view
  Atom --> Orbitals: enable orbital mode
  Orbitals --> Atom: return shells
  Table --> Compound: open compound route
  Table --> ReactionLab: build interaction pair
  Table --> Compare: compare route
  Table --> Quiz: learning route
  ReactionLab --> Table: new element pick
  RealWorld --> Table: inspect relevant element
  Timeline --> Table: jump to discovered element
```

## 2. Screen Atlas

All screenshots in this README were regenerated on `June 11, 2026`.

The previous broken,
cropped,
or visually weak images were removed.

The new set follows a strict rule set:

- every frame comes from a real application state,
- every frame can be reproduced through URL parameters,
- atomic and orbital scenes show actual 3D or WebGL-driven surfaces,
- tabs were chosen to highlight scientific value rather than random variety,
- desktop and mobile states are both documented.

### 2.1. Entry Scene

![Periodic Intelligence Lab home hero](docs/screenshots/01-home-hero.png)

`State:` `view=home`

`Focus:` opening title, atmospheric background, discovery cards, and product tone.

`Why it matters:` the README's visual thesis starts here; the application reads as a laboratory rather than a plain table from the first frame.

`Related surfaces:` `app/comp_home.jsx`, main navigation structure, card composition.

### 2.2. Electronegativity Layered Table

![Electronegativity view focused on fluorine](docs/screenshots/02-table-electronegativity-fluorine.png)

`State:` `view=table&layer=electronegativity&el=F`

`Focus:` periodic trend reading as a genuine data layer rather than simple color decoration.

`Why it matters:` fluorine's extreme electronegativity makes it an ideal anchor for explaining why trend-driven table reading is more informative than basic category coloring.

`Related surfaces:` `app/comp_table.jsx`, detail panel, category and trend infrastructure.

### 2.3. Radial Table and Ionization Energy

![Radial periodic table with ionization energy](docs/screenshots/03-table-radial-ionization-helium.png)

`State:` `view=table&layer=ionizationEnergyKjMol&shape=radial&el=He`

`Focus:` an alternative geometric reading of periodic structure beyond the classical grid.

`Why it matters:` the radial arrangement makes the reader reconsider period and group relationships through a different spatial logic; helium emphasizes closed-shell stability.

`Related surfaces:` table shape switching, layer coloring, selected-element focus logic.

### 2.4. Shell View for Iron

![Iron atom shell view](docs/screenshots/04-atom-shells-iron.png)

`State:` `view=atom&el=Fe&mode=shells`

`Focus:` nucleus, orbit-like shells, electron population, and depth.

`Why it matters:` iron is a powerful anchor both chemically and astrophysically; the scene turns a table cell into a volumetric object.

`Related surfaces:` `app/three_viz.jsx`, nucleus-electron choreography, bloom, camera behavior.

### 2.5. Orbital Cloud for Oxygen

![Oxygen orbital cloud view](docs/screenshots/05-orbitals-cloud-oxygen.png)

`State:` `view=atom&el=O&mode=orbital&cine=1`

`Focus:` shifting the user from thinking about electrons as particles to thinking about them as probability density.

`Why it matters:` this is one of the application's most distinctive scientific surfaces; it moves the reader from a shell intuition toward a quantum-mechanical one.

`Related surfaces:` orbital mode, cinematic render toggle, 3D atmospheric scene.

### 2.6. Water Compound Panel

![Water compound panel](docs/screenshots/06-compounds-water.png)

`State:` `view=compound&compound=H2O`

`Focus:` moving from an element-centered view to a matter-centered view.

`Why it matters:` `H₂O` is familiar enough to orient any reader,
yet rich enough to open discussions about geometry,
polarity,
and hydrogen bonding.

`Related surfaces:` `app/comp_lattice.jsx`, compound data cards, molecule-centered exploration.

### 2.7. Reaction Lab: Sodium + Chlorine

![Reaction Lab with sodium and chlorine](docs/screenshots/07-reaction-sodium-chlorine.png)

`State:` `view=reaction&rxn=Na,Cl`

`Focus:` reading how two elements tend to interact through a compact pedagogical reaction surface.

`Why it matters:` `Na + Cl` remains one of the clearest ways to explain ionic bonding behavior.

`Related surfaces:` `app/comp_extra_views.jsx`, URL-prefilled pair state, result card logic.

### 2.8. Quantum Tab

![Quantum tab for oxygen](docs/screenshots/08-quantum-tab-oxygen.png)

`State:` `view=table&el=O&tab=Quantum`

`Focus:` the right-side panel as a second scientific interface rather than a passive description area.

`Why it matters:` the quantum tab lets users read quantum numbers,
orbital character,
and electron organization side by side with the table.

`Related surfaces:` `app/comp_detail.jsx`, tab system, element knowledge architecture.

### 2.9. Spectrum Tab

![Spectrum tab for neon](docs/screenshots/09-spectrum-tab-neon.png)

`State:` `view=table&el=Ne&tab=Spectrum`

`Focus:` spectral lines as observational signatures of atomic energy structure.

`Why it matters:` neon is ideal for showing how visible color and discrete energy transitions connect.

`Related surfaces:` NIST-aligned spectrum framing, wavelength-based explanations.

### 2.10. Cosmic Origin Tab

![Cosmos tab for gold](docs/screenshots/10-cosmos-tab-gold.png)

`State:` `view=table&el=Au&tab=Cosmos`

`Focus:` reading an element not only in laboratory or industrial terms,
but in stellar and cosmological terms.

`Why it matters:` gold carries a strong story about heavy-element nucleosynthesis and neutron-capture pathways.

`Related surfaces:` `app/comp_cosmos.jsx`, origin narratives, cosmic classification.

### 2.11. Real-world: Energy Storage

![Applications view for batteries and energy storage](docs/screenshots/11-applications-batteries-energy-storage.png)

`State:` `view=apps&app=Batteries%20%26%20energy%20storage`

`Focus:` moving the periodic table from abstraction into systems,
devices,
and industry.

`Why it matters:` lithium,
nickel,
cobalt,
manganese,
and graphite form a concrete bridge from chemistry to the technology economy.

`Related surfaces:` `app/comp_viz.jsx`, domain selector, deep field narratives.

### 2.12. Discovery Timeline Map

![Timeline and discovery map](docs/screenshots/12-timeline-discovery-map.png)

`State:` `view=timeline`

`Focus:` chemistry as a historical structure,
not only a spatial one.

`Why it matters:` the discovery sequence makes visible how analytical techniques,
industrial shifts,
and the nuclear era changed what the periodic table could contain.

`Related surfaces:` `app/comp_learn.jsx`, time narrative, discovery grouping.

### 2.13. Mobile Table Example

![Mobile periodic table view](docs/screenshots/13-mobile-table-atomic-radius.png)

`State:` mobile viewport, `view=table&layer=atomicRadiusPm`

`Focus:` preserving hierarchy and data richness on small screens.

`Why it matters:` the application's visual ambition is not limited to desktop; the mobile surface is intentionally documented too.

`Related surfaces:` `mobile.css`, `app/comp_mobile.jsx`, responsive layout behavior.

## 3. Experience Matrix

This table summarizes which scientific question each view asks,
which interaction it expects from the user,
and which data or interpretation layer it activates.

| View | Core question | Main interaction | Scientific layer | Example screen |
| --- | --- | --- | --- | --- |
| Home | How should this atlas be explored? | card selection, route entry | product structure | `01-home-hero.png` |
| Table | Where is this element and which trends does it follow? | layer switch, filter, element selection | periodic law, trend data | `02`, `03`, `13` |
| Atom | How should an atom be imagined in space? | camera, mode switch, cinematic mode | shell model, nuclear charge intuition | `04`, `05` |
| Orbitals | How do we see electrons as probability? | orbital mode, visual inspection | `|ψ|²`, node structure | `05` |
| Compound | How do elements become matter? | compound selection | bond type, structure, application | `06` |
| Reaction | What happens when two elements meet? | pair selection, result generation | bond character, valence intuition | `07` |
| Compare | How do elements differ side by side? | comparative selection | trend differences | in-app comparison surface |
| Real-world | How does the periodic table connect to technology? | domain selection | materials science, industry | `11` |
| Timeline | How was this knowledge assembled over time? | historical exploration | discovery history, scientific eras | `12` |
| Quiz | Did the learning actually stick? | question mode selection, answer flow | recall and pattern learning | in-app learning surface |

## 4. All Views

This section walks through every major view in the application
and explains why each one is not just a page,
but a specialized scientific reading mode.

### 4.1. Home

`Purpose:` move the user into a repertoire of discovery modes rather than a single flat table.

`Interaction:` the main cards route the user into atomic,
historical,
applied,
and learning pathways.

`Visual logic:` typography,
glow accents,
and a dark spatial background establish the interface as a laboratory-grade surface rather than a classroom poster.

`Why it is critical:` the whole scientific tone of the product begins here.

### 4.2. Table

`Purpose:` reinterpret periodic order through multiple data layers.

`Interaction:` the user can switch among category,
block,
phase,
discovery,
electronegativity,
atomic radius,
ionization energy,
density,
cosmic origin,
electron affinity,
thermal conductivity,
and crustal abundance.

`Visual logic:` the table is not only a grid; it becomes a changing analytical map through color,
selection emphasis,
and a radial layout mode.

`Why it is critical:` this is the application's backbone; most other surfaces are fed by a table selection.

### 4.3. Atom

`Purpose:` transform the atom from a flat symbol into a volumetric object.

`Interaction:` the user can switch between shell view and orbital view,
orbit the camera,
and enable cinematic rendering.

`Scientific logic:` proton-electron intuition,
effective nuclear charge,
and shell organization are presented as connected ideas.

`Why it is critical:` the concept of "atom" is often abstract in a table-only interface; this view closes that gap.

### 4.4. Orbitals

`Purpose:` let the user think of electrons as probability density rather than as tiny balls.

`Interaction:` the user studies the same element through a probability cloud representation; cinematic rendering improves shape legibility.

`Scientific logic:` the visualization is centered on `|ψ|²`,
the measurable probability-density interpretation.

`Why it is critical:` this is one of the major features that separates the project from generic educational table apps.

### 4.5. Compound

`Purpose:` move from an element-centered reading to a molecule- or matter-centered reading.

`Interaction:` the user selects compounds and reads formula,
naming,
and contextual use together.

`Scientific logic:` each compound opens discussion about bond type,
geometry intuition,
and functional use.

`Why it is critical:` many chemistry tools explain atoms and the table without successfully reconnecting them to actual substances; this view reduces that split.

### 4.6. Reaction Lab

`Purpose:` turn two-element interaction into an accessible pedagogical simulation surface.

`Interaction:` the user chooses a pair through slots or opens a prefilled pair through the URL.

`Scientific logic:` instead of pretending to be a full equilibrium engine,
the view interprets valence,
bond character,
and typical outcome logic.

`Why it is critical:` it turns periodic knowledge into action.

### 4.7. Compare

`Purpose:` help users think relationally rather than in isolated cards.

`Interaction:` users compare radius,
energy,
electronegativity,
and qualitative behavior side by side.

`Scientific logic:` periodic law is often felt most clearly through contrast rather than through a single absolute value.

`Why it is critical:` it supports relational learning instead of static memorization.

### 4.8. Real-world

`Purpose:` connect the table to batteries,
semiconductors,
medicine,
agriculture,
construction,
and other real systems.

`Interaction:` the user picks an application domain and sees associated materials and elements.

`Scientific logic:` the interface explains how micro-level material properties scale into macro-level function.

`Why it is critical:` the periodic table becomes a world-explaining interface rather than a wall chart.

### 4.9. Timeline

`Purpose:` show how periodic knowledge was historically assembled.

`Interaction:` the user explores discovery eras and key scientific turning points.

`Scientific logic:` new instruments make new elements visible; spectroscopy,
electrochemistry,
and nuclear physics reshape the discovery map.

`Why it is critical:` it reminds users that scientific structure is built historically,
not magically given all at once.

### 4.10. Quiz

`Purpose:` shift from passive reading into active recall.

`Interaction:` the user answers symbol-name,
family,
trend,
clue-based,
block,
comparison,
and ranking prompts.

`Scientific logic:` retrieval-based learning is more durable than simple reading.

`Why it is critical:` the application becomes not only encyclopedic,
but educational.

## 5. All Detail Tabs

The right-side panel is not a secondary surface.

It is where the application's scientific depth actually opens.

### 5.1. Overview

`Role:` presents the element's identity in a short but high-signal form.

`Content:` name,
symbol,
classification,
and a first framing statement.

`Why it matters:` it establishes orientation without burying the user in detail too early.

### 5.2. Atomic

`Role:` organizes atomic number,
electron configuration,
valence,
and core atomic descriptors.

`Content:` the panel explains why periodic position and internal structure belong together.

`Why it matters:` it builds the bridge between location and architecture.

### 5.3. Physics

`Role:` gathers energies,
radii,
binding intuition,
and physically meaningful descriptors.

`Content:` it turns chemical behavior into something that can be read quantitatively.

`Why it matters:` it grounds intuition in measurable structure.

### 5.4. Quantum

`Role:` carries quantum numbers,
orbital ordering,
and probability logic.

`Content:` `n`,
`l`,
`m`,
spin,
and shell filling are framed in a way that supports the 3D views.

`Why it matters:` it is the strongest theoretical partner to the orbital scene.

### 5.5. Properties

`Role:` collects density,
melting point,
electron affinity,
conductivity,
and related descriptors.

`Content:` it compresses trend reading into an element-specific property profile.

`Why it matters:` it supports evidence-based comparison.

### 5.6. Spectrum

`Role:` turns atomic transitions into visible observational signatures.

`Content:` emission lines,
wavelength context,
and visible-color interpretation.

`Why it matters:` it ties internal energy structure to something experimentally visible.

### 5.7. Isotopes

`Role:` explains mass variants of the same element.

`Content:` stability,
neutron count,
and nuclear differentiation.

`Why it matters:` it sharpens the principle that elemental identity is defined by proton number.

### 5.8. Compounds

`Role:` opens the typical compound world of the selected element.

`Content:` recurring substances,
bonding tendencies,
and familiar chemical families.

`Why it matters:` it reconnects the atom to real matter.

### 5.9. Cosmos

`Role:` tells the stellar and cosmological origin story of the element.

`Content:` Big Bang nucleosynthesis,
stellar fusion,
supernova pathways,
and neutron-capture processes.

`Why it matters:` it places the periodic table inside cosmic history.

### 5.10. Uses

`Role:` presents industrial,
biological,
and technological use cases.

`Content:` batteries,
alloys,
semiconductors,
fertilizers,
medicine,
and structural materials.

`Why it matters:` it shows why the chemistry matters socially and economically.

### 5.11. Safety

`Role:` surfaces risk,
toxicity,
reactivity,
and caution context.

`Content:` it reminds the user that not all elements can be handled or interpreted at the same safety level.

`Why it matters:` it makes the application more responsible,
not just more attractive.

### 5.12. References

`Role:` reveals the data and conceptual backbone of the presentation.

`Content:` outward references to IUPAC,
NIST,
and related scientific sources.

`Why it matters:` visible sourcing is central to trust.

### 5.13. History

`Role:` carries the discovery journey and naming background of elements.

`Content:` naming roots,
period-specific discovery conditions,
and scientific-history context.

`Why it matters:` it turns the table from a static dataset into part of human scientific activity.

## 6. Scientific Formulations

The application does not claim to perform advanced many-body quantum calculations,
but its explanations are still grounded in real scientific formulations.

GitHub supports LaTeX-formatted math in Markdown through its MathJax renderer,
so the equations below are written as display math rather than monospace code blocks.

### 6.1. General Orbital Separation

$$
\psi_{nlm}(r,\theta,\phi)=R_{nl}(r)Y_l^m(\theta,\phi)
$$

**Meaning.** The atomic wavefunction separates into a radial part and an angular part.

**Why it appears here.** The orbital cloud view does not solve the full system numerically, but it does borrow its geometric intuition from this decomposition.

**Pedagogical note.** Real many-electron atoms are more complex. The application uses hydrogen-like and explanatory approximations for learning purposes.

**Reference direction.** Standard atomic-physics treatments of orbital structure and spherical harmonics.

### 6.2. Probability Density

$$
P(r,\theta,\phi)=\left|\psi_{nlm}(r,\theta,\phi)\right|^2
$$

**Meaning.** The probability of finding an electron in a region is related to the squared magnitude of the wavefunction.

**Why it appears here.** The `Orbitals` experience is built directly around this concept: brighter regions indicate larger probability density.

**Pedagogical note.** The rendered view is an explanatory abstraction using density clouds and shape cues rather than a full ab initio solver.

**Reference direction.** Standard quantum-mechanical interpretation of atomic orbitals.

### 6.3. Effective Nuclear Charge

$$
Z_{\mathrm{eff}} \approx Z - S
$$

**Meaning.** The net attraction felt by an electron can be interpreted approximately as total nuclear charge minus shielding.

**Why it appears here.** This is central to explaining atomic radius, ionization energy, and electronegativity trends.

**Pedagogical note.** The app uses Slater-style shielding intuition as an explanatory frame rather than a full many-body result.

**Primary reference.** [Slater, 1930, Physical Review](https://link.aps.org/doi/10.1103/PhysRev.36.57)

### 6.4. Bohr-Style Radius Scale

$$
r_n \approx \left(\frac{n^2}{Z_{\mathrm{eff}}}\right)a_0
$$

**Meaning.** Larger principal quantum number expands spatial scale, while larger effective nuclear charge contracts the orbital.

**Why it appears here.** It helps connect the atomic radius layer to the atom and orbital views.

**Pedagogical note.** For many-electron atoms this is not a strict predictive formula in the application; it is used as a direction-and-scale intuition.

**Primary reference.** [NIST CODATA 2018](https://www.nist.gov/publications/codata-recommended-values-fundamental-physical-constants-2018)

### 6.5. Hydrogen-Like Energy Level

$$
E_n \approx -13.606\,\mathrm{eV}\left(\frac{Z_{\mathrm{eff}}^2}{n^2}\right)
$$

**Meaning.** Bound-state energies rise with larger $n$, while stronger effective nuclear charge deepens binding.

**Why it appears here.** It supports conceptual framing for spectra, orbital stability, and ionization energy.

**Pedagogical note.** Many-electron atoms are more complicated than this relation, but it remains a powerful structural guide.

**Primary reference.** [CODATA 2018 review](https://link.aps.org/doi/10.1103/RevModPhys.93.025010)

### 6.6. Rydberg Relation

$$
\frac{1}{\lambda}=R_\infty\left(\frac{1}{n_1^2}-\frac{1}{n_2^2}\right)
$$

**Meaning.** Spectral lines arise from transitions between discrete levels and form regular wavelength series.

**Why it appears here.** The `Spectrum` tab is the observational face of this logic.

**Pedagogical note.** The application uses spectral data as an explanatory layer; the equation clarifies why transitions become lines.

**Primary reference.** [NIST Atomic Spectra Database](https://www.nist.gov/pml/atomic-spectra-database)

### 6.7. Photon Energy

$$
E=h\nu=\frac{hc}{\lambda}
$$

**Meaning.** Shorter wavelengths correspond to higher photon energies.

**Why it appears here.** It explains why visible spectral lines represent different energetic gaps.

**Pedagogical note.** Visible color is not just a visual flourish in the interface; it is tied to energy scale.

**Primary reference.** [NIST ASD Lines Form](https://physics.nist.gov/PhysRefData/ASD/lines_form.html)

### 6.8. Node Counts

$$
\begin{aligned}
\text{radial nodes} &= n-l-1 \\
\text{angular nodes} &= l \\
\text{total nodes} &= n-1
\end{aligned}
$$

**Meaning.** The shape and empty regions of an orbital are determined by quantum numbers.

**Why it appears here.** Lobes, rings, and voids in the orbital interpretation become easier to explain through node structure.

**Pedagogical note.** This is the shortest route to answering the question, "Why does this orbital look like this?"

**Primary reference.** Standard atomic-physics treatment of hydrogenic orbitals.

### 6.9. Isotope Notation

$$
\begin{aligned}
{}^{A}_{Z}X \\
N &= A-Z
\end{aligned}
$$

**Meaning.** Proton number defines elemental identity, while isotopes differ by mass number and neutron count.

**Why it appears here.** It provides the nuclear logic behind the `Isotopes` tab.

**Pedagogical note.** It clearly separates chemical identity from nuclear variation.

**Primary reference.** Standard IUPAC and nuclear notation conventions.

### 6.10. Pauling-Style Ionic Character Approximation

$$
\%\,\mathrm{ionic} \approx 100\left(1-\exp\left(-0.25(\Delta\chi)^2\right)\right)
$$

**Meaning.** Larger electronegativity difference tends to increase ionic character.

**Why it appears here.** It supports `Reaction Lab` and compound explanations when distinguishing ionic and covalent tendencies.

**Pedagogical note.** This is best read as a directional heuristic rather than an absolute truth about every bond.

**Reference direction.** Pauling-scale bonding interpretation literature.

### 6.11. Moseley's Law

$$
\sqrt{\nu}=a(Z-b)
$$

**Meaning.** Characteristic X-ray frequencies scale systematically with atomic number; this strongly supports the nuclear basis of periodic order.

**Why it appears here.** It is one of the clearest historical-physical arguments for organizing the table by atomic number rather than atomic mass.

**Pedagogical note.** This equation is central to the `Timeline` and history framing.

**Primary reference.** [Moseley, 1913, Philosophical Magazine](https://www.tandfonline.com/doi/abs/10.1080/14786441308635052)

### 6.12. Radial Probability Distribution

$$
P(r)=4\pi r^2\left|R_{nl}(r)\right|^2
$$

**Meaning.** The likelihood of finding an electron at radius $r$ depends not only on the wavefunction value, but also on the geometry of spherical volume.

**Why it appears here.** It helps explain why orbital density is not simply maximized at the nucleus and why preferred radii appear.

**Pedagogical note.** This is especially useful for interpreting atomic size and shell-like radial behavior.

**Reference direction.** Hydrogenic orbital physics.

### 6.13. Cosmic Origin Logic

$$
\text{Big Bang} \rightarrow \text{stellar fusion} \rightarrow \text{supernova / s-process / r-process}
$$

**Meaning.** Elements are not made in a single event; light and heavy elements emerge through different astrophysical pathways.

**Why it appears here.** The `Cosmos` tab makes the periodic table readable as cosmic history.

**Pedagogical note.** Gold, uranium, and other heavy elements become especially compelling in this frame.

**Primary references.** [B²FH, 1957](https://link.aps.org/doi/10.1103/RevModPhys.29.547), [GW170817 neutron-star-merger interpretation, 2017](https://www.nature.com/articles/nature24298)

### 6.14. Density Relation

$$
\rho=\frac{m}{V}
$$

**Meaning.** Mass per unit volume is one of the simplest macro-level signatures of material character.

**Why it appears here.** The `density` layer gives a fast first read on structural packing and material identity.

**Pedagogical note.** Density alone never explains everything; it must be read together with crystal structure, bonding, and atomic mass.

**Reference direction.** Standard physical definition and materials-data usage.

### 6.15. Ionization Energy Framing

$$
\begin{aligned}
X(g) &\rightarrow X^+(g)+e^- \\
\Delta E &= I_1
\end{aligned}
$$

**Meaning.** The first ionization energy measures how strongly an atom holds onto an electron.

**Why it appears here.** It is one of the strongest quantitative surfaces in periodic trend reading.

**Pedagogical note.** Closed-shell stability, half-filled subshell effects, and shielding should all be considered together.

**Reference direction.** IUPAC/NIST-style atomic-data framing.

## 7. Mermaid Architecture and Information Flow

The three diagrams in the architecture preview above front-load the core system logic.

This section extends that preview with the full diagram set for state flow, computation, caching, learning, and reaction interpretation.

### 7.1. Flow from Sources to Experience

```mermaid
flowchart LR
  classDef data fill:#0f2435,stroke:#61dafb,color:#eaf7ff,stroke-width:1px;
  classDef physics fill:#1d2d1f,stroke:#8be28b,color:#f3fff3,stroke-width:1px;
  classDef ui fill:#352615,stroke:#f6c453,color:#fff8ea,stroke-width:1px;
  classDef app fill:#2b1838,stroke:#d5a6ff,color:#faf1ff,stroke-width:1px;

  subgraph Sources["Primary Data Sources"]
    IUPAC["IUPAC atomic weights"]:::data
    NIST["NIST spectra / constants"]:::data
    STORIES["historical & narrative datasets"]:::data
    COSMOS["cosmic origin dataset"]:::data
  end

  subgraph LocalData["Local Data Layer"]
    EL["elements.js / elements_full.js"]:::data
    DT["details.js / stories.js"]:::data
    SP["spectra.js"]:::data
    CP["compounds.js / compounds_full.js"]:::data
  end

  subgraph Physics["Interpretation Layer"]
    ZEFF["Z_eff intuition"]:::physics
    ORB["orbital / shell logic"]:::physics
    SPEC["spectral explanation"]:::physics
    BOND["bond & reaction heuristics"]:::physics
  end

  subgraph UI["Experience Surfaces"]
    TABLE["Table"]:::ui
    ATOM["Atom / Orbitals"]:::ui
    DETAIL["Detail Tabs"]:::ui
    REACT["Reaction Lab"]:::ui
    WORLD["Real-world"]:::ui
    TIME["Timeline / Quiz"]:::ui
  end

  APP["Periodic Intelligence Lab"]:::app

  IUPAC --> EL
  NIST --> SP
  STORIES --> DT
  COSMOS --> DT
  EL --> ZEFF
  EL --> ORB
  SP --> SPEC
  CP --> BOND
  DT --> DETAIL
  ZEFF --> TABLE
  ORB --> ATOM
  SPEC --> DETAIL
  BOND --> REACT
  DT --> WORLD
  DT --> TIME
  TABLE --> APP
  ATOM --> APP
  DETAIL --> APP
  REACT --> APP
  WORLD --> APP
  TIME --> APP
```

### 7.2. Deterministic View Reproduction Through URL State

```mermaid
sequenceDiagram
  actor U as User / Shared Link
  participant URL as Query Params
  participant APP as React Shell
  participant DATA as CHEM Data
  participant VIEW as Surface Components
  participant DETAIL as Detail Panel

  U->>URL: open ?view=atom&el=O&mode=orbital&tab=Quantum&cine=1
  URL->>APP: readURLState()
  APP->>DATA: resolve selected element and datasets
  DATA-->>APP: oxygen profile, spectra, stories, trends
  APP->>VIEW: mount Atom3DGL in orbital mode
  APP->>DETAIL: select Quantum tab
  VIEW-->>U: orbital cloud + cinematic render
  DETAIL-->>U: quantum descriptors and context
  U->>APP: change tab / state
  APP->>URL: history.replaceState(updated query)
```

### 7.3. View Transition State Machine

```mermaid
stateDiagram-v2
  [*] --> Home
  Home --> Table: choose atlas entry
  Home --> Timeline: discovery route
  Home --> RealWorld: application route
  Table --> Detail: select element
  Detail --> Table: close / reselect
  Table --> Atom: switch to atomic view
  Atom --> Orbitals: enable orbital mode
  Orbitals --> Atom: return shells
  Table --> Compound: open compound route
  Table --> ReactionLab: build interaction pair
  Table --> Compare: compare route
  Table --> Quiz: learning route
  ReactionLab --> Table: new element pick
  RealWorld --> Table: inspect relevant element
  Timeline --> Table: jump to discovered element
```

### 7.4. Scientific Computation and Interpretation Layers

```mermaid
flowchart TD
  E["Element selected"] --> T1["Periodic metadata"]
  E --> T2["Atomic descriptors"]
  E --> T3["Narrative datasets"]
  T1 --> P1["trend overlays"]
  T2 --> P2["shell / orbital interpretation"]
  T2 --> P3["spectrum narrative"]
  T2 --> P4["isotope framing"]
  T3 --> P5["history / cosmos / uses"]
  P1 --> U1["Table coloring"]
  P2 --> U2["3D scene"]
  P3 --> U3["Spectrum tab"]
  P4 --> U4["Isotopes tab"]
  P5 --> U5["Cosmos / Uses / History tabs"]
```

### 7.5. PWA and Cache Flow

```mermaid
flowchart LR
  classDef core fill:#0f2435,stroke:#61dafb,color:#eaf7ff;
  classDef net fill:#1d2d1f,stroke:#8be28b,color:#f3fff3;
  classDef cache fill:#352615,stroke:#f6c453,color:#fff8ea;

  USER["Browser request"]:::core --> SW["service worker"]:::core
  SW --> CHECK{"same origin?"}:::core
  CHECK -->|yes| NET["network-first"]:::net
  CHECK -->|no / CDN| CACHEFIRST["cache-first runtime fill"]:::cache
  NET --> LIVE["fresh app files"]:::net
  NET --> FALLBACK["offline fallback from cache"]:::cache
  CACHEFIRST --> HIT["cached CDN asset"]:::cache
  CACHEFIRST --> MISS["fetch and cache"]:::net
```

### 7.6. Learning Journey

```mermaid
journey
  title Learning Path Through the Periodic Table
  section Orientation
    Enter the home scene: 5: Learner
    Scan the main view cards: 4: Learner
  section Structural Intuition
    Open a trend layer: 5: Learner
    Select an element: 5: Learner
    Read the detail panel: 4: Learner
  section Atomic Depth
    Switch to atom view: 5: Learner
    Inspect the orbital cloud: 5: Learner
  section Chemical Context
    Select a compound: 4: Learner
    Run Reaction Lab: 4: Learner
  section World and History
    Explore application domains: 5: Learner
    Open the timeline view: 4: Learner
  section Reinforcement
    Solve quiz rounds: 5: Learner
```

### 7.7. Reaction Interpretation Diagram

```mermaid
flowchart TD
  A["Element A"] --> VAL["valence / category / electronegativity"]
  B["Element B"] --> VAL
  VAL --> HEUR["heuristic reaction interpreter"]
  HEUR --> OUT1["likely bond character"]
  HEUR --> OUT2["example product framing"]
  HEUR --> OUT3["pedagogical explanation"]
  OUT1 --> CARD["Reaction result card"]
  OUT2 --> CARD
  OUT3 --> CARD
```

## 8. Data Inventory

This section makes the content scope visible in quantitative terms.

### 8.1. Summary Counts

| Category | Count |
| --- | ---: |
| Elements | 118 |
| Major views | 10 |
| Detail tabs | 13 |
| Compounds | 31 |
| Application domains | 16 |
| Main trend/layer keys | 13 |
| Quiz modes | 7 |
| Regenerated screenshots | 13 |

### 8.2. Trend and Layer Keys

| Layer key | What it shows | Why it matters |
| --- | --- | --- |
| `category` | alkali metal, noble gas, transition metal, and related classes | entry-level classification |
| `block` | `s`, `p`, `d`, `f` blocks | orbital filling and table structure |
| `phase` | solid, liquid, gas | macroscopic state intuition |
| `discovery` | time or era of discovery | historical reading |
| `electronegativity` | bond-pulling tendency | bond type and polarity |
| `atomicRadiusPm` | atomic radius | size and shielding intuition |
| `ionizationEnergyKjMol` | first ionization energy | how strongly electrons are held |
| `meltingPointK` | melting point | bonding and structural character |
| `density` | density | material character |
| `cosmicOrigin` | origin narrative | astrophysical context |
| `electronAffinityKjMol` | electron-accepting tendency | anion and reactivity intuition |
| `thermalConductivity` | heat-conduction tendency | engineering and materials use |
| `abundanceCrust` | crustal abundance | geochemical availability |

### 8.3. Compound Catalog

| Formula | Name | Short chemical context |
| --- | --- | --- |
| `H₂O` | Water | polar solvent and medium of life |
| `CO₂` | Carbon dioxide | linear molecule, climate and atmosphere context |
| `O₂` | Dioxygen | biological oxidation and respiration |
| `N₂` | Dinitrogen | strong triple bond, atmospheric dominance |
| `CH₄` | Methane | simple hydrocarbon, energy and climate context |
| `NH₃` | Ammonia | basic character, fertilizer industry |
| `NaCl` | Sodium chloride | classic ionic solid |
| `HCl` | Hydrogen chloride | strong acid precursor |
| `H₂SO₄` | Sulfuric acid | foundational industrial acid |
| `C₆H₁₂O₆` | Glucose | biochemistry and metabolism |
| `CaCO₃` | Calcium carbonate | mineral, shells, and building material |
| `Fe₂O₃` | Iron(III) oxide | rust and iron-oxide chemistry |
| `SiO₂` | Silicon dioxide | network solid, glass and quartz |
| `O₃` | Ozone | allotropy and atmospheric chemistry |
| `H₂O₂` | Hydrogen peroxide | oxidizer and disinfectant |
| `CH₃OH` | Methanol | small alcohol, fuel and solvent context |
| `C₂H₅OH` | Ethanol | alcohol chemistry and solvent behavior |
| `HNO₃` | Nitric acid | oxidizing acid |
| `NaOH` | Sodium hydroxide | strong base, process chemistry |
| `KCl` | Potassium chloride | ionic salt, biology and fertilizer |
| `MgO` | Magnesium oxide | refractory oxide |
| `CaO` | Calcium oxide (lime) | construction and metallurgy context |
| `NH₄Cl` | Ammonium chloride | ionic salt, acid-base behavior |
| `CuSO₄` | Copper(II) sulfate | transition-metal salt, hydrate chemistry |
| `C₃H₈` | Propane | hydrocarbon fuel |
| `CH₃COOH` | Acetic acid | weak acid, organic chemistry foundation |
| `FeCl₃` | Iron(III) chloride | Lewis-acidic salt |
| `ZnO` | Zinc oxide | semiconductor and protective oxide |
| `LiCl` | Lithium chloride | hygroscopic lithium salt |
| `CaCl₂` | Calcium chloride | drying agent and de-icing compound |
| `KMnO₄` | Potassium permanganate | strong oxidizer |

### 8.4. Real-world Application Domains

| Domain | Example elements | Why it is strategically useful |
| --- | --- | --- |
| Batteries & energy storage | Li, Ni, Co, Mn | electrochemical energy density and cycle life |
| Semiconductors | Si, Ge, Ga, As | band structure and electronic control |
| Medicine & imaging | I, Gd, Tc | contrast, tracing, therapy |
| Agriculture & fertiliser | N, P, K | growth, nutrient cycles, food systems |
| Aerospace & alloys | Ti, Al, Ni | low mass, heat tolerance, strength |
| Nuclear technology | U, Pu, B | fission, neutron economy, control |
| Rare-earth magnets | Nd, Dy, Sm | high magnetic energy product |
| Pigments & colour | Cr, Co, Ti | optical appearance and coatings |
| Catalysts | Pt, Pd, V | lowering activation barriers |
| Biological essentials | C, H, O, Fe, Zn | structure and function of life |
| Electronics & contacts | Cu, Au, Ag | conductivity and contact stability |
| Construction | Fe, Ca, Si | infrastructure and structural materials |
| Optics & lasers | Ne, He, Nd | light production and optical systems |
| Superconductors | Y, Ba, Cu | quantum materials with low resistance |
| Environmental & remediation | C, Fe, Cl | adsorption, treatment, transformation |
| Jewellery & precious metals | Au, Ag, Pt | value, chemical stability, cultural use |

### 8.5. Quiz Modes

| Mode | What it asks | Learning output |
| --- | --- | --- |
| `symbol/name` | which symbol matches which name? | foundational identity recall |
| `family` | which family does it belong to? | classification intuition |
| `trends` | which one is larger or higher? | periodic-law reading |
| `identify-from-clues` | which element fits these clues? | conceptual synthesis |
| `comparison` | how do these elements differ? | relational reasoning |
| `blocks` | which block is it in? | quantum-structure reading |
| `ranking` | place these in order | numerical trend memory |

## 9. Deep-Link URL Grammar

One of the strongest features of the application is that a view is not just "there";
it can be addressed as a precise state.

This matters for documentation,
screen capture,
teaching material,
and reproducibility.

### 9.1. Supported Parameters

| Parameter | Example | Function |
| --- | --- | --- |
| `view` | `home`, `table`, `atom`, `orbital`, `compound`, `reaction`, `compare`, `apps`, `timeline`, `quiz` | selects the active view |
| `el` | `Fe`, `O`, `Au` | selects the active element |
| `layer` | `electronegativity` | selects the table overlay |
| `shape` | `classic`, `radial` | changes table geometry |
| `compound` | `H2O` | targets the compound view |
| `tab` | `Quantum`, `Spectrum`, `Cosmos` | selects the right-panel tab |
| `mode` | `shells`, `orbital` | chooses the atom-scene mode |
| `app` | `Batteries & energy storage` | selects the real-world domain |
| `rxn` | `Na,Cl` | prefills the Reaction Lab pair |
| `cine` | `1` | enables cinematic rendering |

### 9.2. Local Run Note

`index.html` is a redirect page.

For reliable local testing,
especially when query parameters matter,
it is better to target `Periodic Intelligence Lab.html` directly.

Example base URL:

```text
http://127.0.0.1:4173/Periodic%20Intelligence%20Lab.html
```

### 9.3. Quick Usage Recipes

A table view focused on a trend:

```text
http://127.0.0.1:4173/Periodic%20Intelligence%20Lab.html?view=table&layer=electronegativity&el=F
```

A radial table state:

```text
http://127.0.0.1:4173/Periodic%20Intelligence%20Lab.html?view=table&layer=ionizationEnergyKjMol&shape=radial&el=He
```

A shell-based atom scene:

```text
http://127.0.0.1:4173/Periodic%20Intelligence%20Lab.html?view=atom&el=Fe&mode=shells
```

An orbital cloud with cinematic rendering:

```text
http://127.0.0.1:4173/Periodic%20Intelligence%20Lab.html?view=atom&el=O&mode=orbital&cine=1
```

Note:

the `orbital` experience can be addressed in two ways.

The first is the dedicated route:

```text
http://127.0.0.1:4173/Periodic%20Intelligence%20Lab.html?view=orbital&el=O
```

The second is the screenshot-oriented comparison form used in this README:

```text
http://127.0.0.1:4173/Periodic%20Intelligence%20Lab.html?view=atom&el=O&mode=orbital
```

The second form is especially useful when you want to compare shells and orbitals without changing the broader scene context.

A specific compound:

```text
http://127.0.0.1:4173/Periodic%20Intelligence%20Lab.html?view=compound&compound=H2O
```

A preconfigured reaction:

```text
http://127.0.0.1:4173/Periodic%20Intelligence%20Lab.html?view=reaction&rxn=Na,Cl
```

A specific detail tab:

```text
http://127.0.0.1:4173/Periodic%20Intelligence%20Lab.html?view=table&el=Ne&tab=Spectrum
```

A real-world application screen:

```text
http://127.0.0.1:4173/Periodic%20Intelligence%20Lab.html?view=apps&app=Batteries%20%26%20energy%20storage
```

### 9.4. Why Deep Links Matter

- they let you build preconfigured teaching routes,
- they make screenshots reproducible,
- they make specific tab and mode combinations shareable,
- they allow a README to be grounded in verifiable states rather than loose marketing copy.

## 10. Screenshot Reproduction Guide

This screenshot set was not assembled casually.

Every image is backed by a deliberate URL state,
a specific viewport,
and,
when needed,
a specific rendering strategy.

### 10.1. Quality Criteria

- no broken crops,
- no visible scrollbars,
- no low-contrast atom or orbital scenes,
- readable tab headers,
- clear hierarchy between the main scene and the detail panel,
- a genuine mobile-density example rather than a fake narrow desktop crop.

### 10.2. Capture Strategy

Most screens were generated through
WebGL-capable `headless=new`,
hidden scrollbars,
and a controlled virtual time budget.

Some scenes,
such as the iron shell view,
rendered more reliably with classic headless mode.

### 10.3. Basic Local Server Command

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

### 10.4. Desktop Capture Command

```powershell
msedge --headless=new --enable-webgl --ignore-gpu-blocklist --use-angle=swiftshader --use-gl=angle --hide-scrollbars --run-all-compositor-stages-before-draw --virtual-time-budget=12000 --window-size=1600,1000 --screenshot=docs/screenshots/05-orbitals-cloud-oxygen.png "http://127.0.0.1:4173/Periodic%20Intelligence%20Lab.html?view=atom&el=O&mode=orbital&cine=1"
```

### 10.5. Alternative Capture Command

```powershell
msedge --headless --disable-gpu --hide-scrollbars --run-all-compositor-stages-before-draw --virtual-time-budget=10000 --window-size=1600,1000 --screenshot=docs/screenshots/04-atom-shells-iron.png "http://127.0.0.1:4173/Periodic%20Intelligence%20Lab.html?view=atom&el=Fe&mode=shells"
```

### 10.6. Screenshot Manifest

| File | URL state | Visual purpose |
| --- | --- | --- |
| `01-home-hero.png` | `view=home` | opening identity |
| `02-table-electronegativity-fluorine.png` | `view=table&layer=electronegativity&el=F` | trend overlays |
| `03-table-radial-ionization-helium.png` | `view=table&layer=ionizationEnergyKjMol&shape=radial&el=He` | alternative geometry |
| `04-atom-shells-iron.png` | `view=atom&el=Fe&mode=shells` | shell model |
| `05-orbitals-cloud-oxygen.png` | `view=atom&el=O&mode=orbital&cine=1` | electron cloud |
| `06-compounds-water.png` | `view=compound&compound=H2O` | compound interface |
| `07-reaction-sodium-chlorine.png` | `view=reaction&rxn=Na,Cl` | reaction intuition |
| `08-quantum-tab-oxygen.png` | `view=table&el=O&tab=Quantum` | detail-tab depth |
| `09-spectrum-tab-neon.png` | `view=table&el=Ne&tab=Spectrum` | spectral explanation |
| `10-cosmos-tab-gold.png` | `view=table&el=Au&tab=Cosmos` | cosmic-origin story |
| `11-applications-batteries-energy-storage.png` | `view=apps&app=Batteries%20%26%20energy%20storage` | industrial context |
| `12-timeline-discovery-map.png` | `view=timeline` | historical narrative |
| `13-mobile-table-atomic-radius.png` | mobile, `view=table&layer=atomicRadiusPm` | responsive coverage |

## 11. Technical Architecture

The application is content-heavy,
but architecturally lightweight.

It is designed as a static-first system that can still deliver a rich scientific experience.

### 11.1. Base Structure

- main entry file: `Periodic Intelligence Lab.html`
- redirect page: `index.html`
- dataset layer: `data/*.js`
- React component layer: `app/*.jsx`
- style layers: `styles.css`, `enhancements.css`, `mobile.css`, `upgrades.css`
- platform layer: `manifest.json`, `sw.js`

### 11.2. File Tree

```text
periodic_table/
├─ app/
│  ├─ main.jsx
│  ├─ comp_home.jsx
│  ├─ comp_table.jsx
│  ├─ comp_detail.jsx
│  ├─ three_viz.jsx
│  ├─ comp_lattice.jsx
│  ├─ comp_extra_views.jsx
│  ├─ comp_viz.jsx
│  ├─ comp_learn.jsx
│  ├─ comp_cosmos.jsx
│  ├─ comp_quantum.jsx
│  ├─ comp_physics.jsx
│  ├─ comp_shell.jsx
│  ├─ comp_cinema.jsx
│  ├─ comp_mobile.jsx
│  └─ fx.js
├─ data/
│  ├─ elements.js
│  ├─ elements_full.js
│  ├─ details.js
│  ├─ compounds.js
│  ├─ compounds_full.js
│  ├─ spectra.js
│  ├─ profiles_auto.js
│  ├─ stories.js
│  └─ cosmos.js
├─ docs/
│  └─ screenshots/
├─ Periodic Intelligence Lab.html
├─ index.html
├─ styles.css
├─ enhancements.css
├─ mobile.css
├─ upgrades.css
├─ manifest.json
└─ sw.js
```

### 11.3. Component Responsibilities

| File | Responsibility |
| --- | --- |
| `app/main.jsx` | app shell, URL state, top-level view routing |
| `app/comp_home.jsx` | opening scene and discovery cards |
| `app/comp_table.jsx` | periodic table, layers, filters |
| `app/comp_detail.jsx` | right-panel tabs and element depth |
| `app/three_viz.jsx` | 3D atom / orbital scene |
| `app/comp_lattice.jsx` | compound and matter-oriented surface |
| `app/comp_extra_views.jsx` | Reaction Lab and supplemental views |
| `app/comp_viz.jsx` | real-world application domains |
| `app/comp_learn.jsx` | timeline and learning surfaces |
| `sw.js` | offline fallback and asset caching |

### 11.4. Platform Behavior

`No-build / static-first`

The repository can be served directly through a simple static server.

`CDN-backed rendering`

Three.js and some auxiliary assets are loaded from CDNs.

That is practical for fast prototyping,
but it is still a deployment risk that should be reduced by self-hosting in a production-grade release.

`PWA readiness`

The manifest,
icons,
and service worker make the experience installable and offline-friendly.

`Network-first app shell`

`sw.js` uses `network-first` for same-origin application files,
while external CDN assets and fonts are treated in a `cache-first` style.

## 12. Accessibility, Mobile, and Performance

The interface is visually dense,
but it was not designed as a fragile visual toy.

### 12.1. Accessibility

- the page includes a `Skip to main content` link,
- an `aria-live` region exists for status announcements,
- the detail panel and tabs provide explicit information hierarchy,
- color carries meaning but is not the only context channel,
- mobile layout reduces friction rather than simply shrinking everything.

### 12.2. Mobile Design

- `mobile.css` handles small-screen density,
- `app/comp_mobile.jsx` carries mobile-oriented interaction behavior,
- `13-mobile-table-atomic-radius.png` documents that this layer is real,
- the design strategy is data compression without information collapse.

### 12.3. Performance

- the 3D engine is loaded with `defer`,
- deterministic URL state improves screenshot and render consistency,
- the service worker caches core assets,
- heavy 3D surfaces are not allowed to completely block the rest of the app.

### 12.4. PWA Note

The app behaves like an installable web experience through
its manifest,
icons,
and service worker.

This is especially useful for
classroom demonstrations,
science fairs,
or offline presentations.

## 13. Scientific Honesty and Limits

This is one of the most important sections in the README.

A strong scientific interface must say clearly what it represents faithfully
and what it represents approximately.

### 13.1. Explicit Limits

- orbital clouds are pedagogical visualizations, not full many-electron solutions,
- effective nuclear charge is presented through a Slater-style explanatory frame,
- Reaction Lab is not a full thermodynamic or kinetic solver,
- some macro-level properties are summarized descriptors rather than complete condition-dependent models,
- the spectrum tab is explanatory, not a high-resolution experimental analysis tool,
- the isotope layer is educational, not a substitute for a nuclear-data platform.

### 13.2. Why It Is Still Strong

- it connects visualization to real physical ideas,
- it does not hide its sources,
- it avoids inflated scientific claims,
- it balances aesthetics with technical honesty.

## 14. Future Directions

The current version is already powerful,
but the core is extensible.

### 14.1. Scientific Extensions

- radial profile plots for orbital density,
- richer isotope half-life narratives,
- explicit crystal-structure prototypes,
- allotrope and phase-transition modules,
- stronger band-structure explanations for semiconductors.

### 14.2. Product Extensions

- automated screenshot generation scripts,
- a teaching mode for classroom use,
- shareable comparison cards,
- PDF and PNG export layers,
- learning analytics for study sessions.

### 14.3. Engineering Extensions

- self-host CDN dependencies,
- automate cache-version management,
- add end-to-end screenshot regression tests,
- centralize deep-link schema validation.

## 15. Sources and Scientific References

This section is not decorative.

It is the credibility surface of the project.

### 15.1. Primary Standards and Reference Data

1. [IUPAC Periodic Table of the Elements](https://iupac.org/what-we-do/periodic-table-of-elements/)
   `Note:` the IUPAC periodic table page includes a `May 4, 2022` release tied to the 2021 standard atomic-weight update.

2. [IUPAC Standard Atomic Weights 2021](https://iupac.qmul.ac.uk/AtWt/AtWt21.html)
   `Note:` this is one of the primary references for atomic-weight framing and consistency.

3. [Prohaska et al., Standard Atomic Weights of the Elements 2021](https://doi.org/10.1515/pac-2019-0603)
   `Note:` this provides the formal scientific basis behind the updated weight standard.

4. [NIST CODATA Recommended Values of the Fundamental Physical Constants: 2018](https://www.nist.gov/publications/codata-recommended-values-fundamental-physical-constants-2018)
   `Note:` core reference for constants such as the Bohr radius and Planck constant.

5. [CODATA 2018 full review, Reviews of Modern Physics](https://link.aps.org/doi/10.1103/RevModPhys.93.025010)
   `Note:` a deeper technical source for the evaluated constants framework.

### 15.2. Spectra and Atomic Transitions

6. [NIST Atomic Spectra Database](https://www.nist.gov/pml/atomic-spectra-database)
   `Note:` primary platform for spectral-line and atomic-transition context.

7. [NIST ASD Lines Form](https://physics.nist.gov/PhysRefData/ASD/lines_form.html)
   `Note:` practical reference surface for line and wavelength lookup.

### 15.3. Atomic Structure and Shielding

8. [J. C. Slater, Atomic Shielding Constants, 1930](https://link.aps.org/doi/10.1103/PhysRev.36.57)
   `Note:` classical foundation for shielding-based effective-charge interpretation.

### 15.4. Periodic Law and History

9. [H. G. J. Moseley, The High-Frequency Spectra of the Elements, 1913](https://www.tandfonline.com/doi/abs/10.1080/14786441308635052)
   `Note:` one of the decisive historical arguments for atomic number as the organizing principle.

### 15.5. Cosmic Origin and Nucleosynthesis

10. [Burbidge, Burbidge, Fowler, Hoyle (B²FH), 1957](https://link.aps.org/doi/10.1103/RevModPhys.29.547)
    `Note:` classic synthesis paper for stellar nucleosynthesis framing.

11. [Multi-messenger observations of a binary neutron star merger, Nature 2017](https://www.nature.com/articles/nature24298)
    `Note:` major modern reference for heavy-element production through neutron-star mergers.

### 15.6. Source Philosophy

This application uses sources at two levels:

- as direct reference data,
- and as pedagogical interpretation scaffolding.

That means IUPAC or NIST material is not used merely as ornament.

It is translated into experience,
but not stripped of traceability.

## 16. Installation and Local Run

The repository works as a static project.

### 16.1. Simplest Path

```powershell
cd C:\Users\m_ras\Desktop\periodic_table
python -m http.server 4173 --bind 127.0.0.1
```

Then open:

```text
http://127.0.0.1:4173/Periodic%20Intelligence%20Lab.html
```

### 16.2. Why Use a Local Server Instead of Opening the File Directly?

- to test service worker behavior,
- to preserve query-parameter behavior reliably,
- to avoid unnecessary browser security friction.

## 17. How To Read This README

This document is intentionally long because it must satisfy three needs at once:

1. visual product presentation,
2. scientific explanation,
3. technical reproduction guidance.

You can read it in three different ways:

`For a quick product review`

Start with `Screen Atlas`,
then `Experience Matrix`,
then `Installation`.

`For a scientific review`

Start with `Scientific Formulations`,
then `Detail Tabs`,
then `Sources`.

`For a developer review`

Start with `Deep-Link URL Grammar`,
then `Screenshot Reproduction Guide`,
then `Technical Architecture`.

## 18. Why This Application Looks Different

Most periodic-table applications stop at
colored boxes,
tooltips,
and shallow fact cards.

This project feels different because it combines three design decisions consistently.

### 18.1. The Table Is a Starting Point, Not the End

The table is not the destination.

It is the launch surface for
atoms,
orbitals,
spectra,
reactions,
applications,
and history.

### 18.2. Scientific Content Is Carried with High Visual Intensity

Orbital clouds,
cosmic backgrounds,
glowing nuclei,
radial layouts,
and timeline cartography are not decorative extras.

They increase explanatory force.

### 18.3. URL State Turns the Experience into Documentation

Many interactive demos cannot become reliable documentation.

This one can,
because every major state can be addressed,
captured,
and shared.

## 19. Mini Glossary

`Electronegativity`

The tendency of an atom to attract bonding electrons toward itself.

`Ionization energy`

The energy required to remove an electron from a neutral atom in the gas phase.

`Electron affinity`

The energetic tendency associated with an atom accepting an electron.

`Effective nuclear charge`

The net nuclear attraction experienced by an electron after shielding is considered.

`Orbital`

A quantum-mechanical state that describes electron probability distribution.

`Shell`

A principal energy-level family associated with the principal quantum number.

`Isotope`

One of multiple nuclear variants of the same element with different neutron counts.

`Spectral line`

An emission or absorption signature associated with a specific energy transition.

`Cosmic origin`

The astrophysical pathway through which an element was produced.

`Periodic trend`

A systematic directional change in an elemental property across the table.

## 20. Closing

`Periodic Intelligence Lab` was designed not only to teach the periodic table,
but to make it felt again.

This README follows the same logic:

- it should be visually strong,
- it should be scientifically coherent,
- it should be technically reproducible,
- it should represent the full surface area of the application.

That is why this document combines
a screen atlas,
scientific formulations,
Mermaid architecture,
data inventory,
deep-link grammar,
and a source layer in one long narrative.

In short:

this repository is not just a periodic table page.

It is an interactive scientific instrument for reading matter.
