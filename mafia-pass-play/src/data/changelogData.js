export const CHANGELOG_ENTRIES = [
  {
    version: "1.9.1",
    date: "2026-12-16",
    title: "4K Upscaled Background, Eager Preload & Clean Fit",
    category: "fixes",
    commits: ["HEAD"],
    summary:
      "Switched the 3D background to a 4K texture derived from the upscaled master, preloaded it at app startup, and removed camera zoom-in.",
    changes: [
      "Derived 4K (3840×2160) Alley_3D_Noir_4K.jpg from the 21K upscaled master for full WebGL GPU compatibility and fast loading.",
      "Preloaded the 4K background in App.jsx and eagerly loaded Landing3DScene in Home3D.jsx so it appears immediately with the site.",
      "Set exact cover framing (1.015x) and fixed camera Z (10.0) so the artwork fits cleanly without zooming in."
    ]
  },
  {
    version: "1.9.0",
    date: "2026-12-16",
    title: "High-Resolution Graphical 3D Noir Alley",
    category: "features",
    commits: ["7e6949a"],
    summary:
      "Upgraded the 3D background to a high-resolution graphical noir alley illustration paired with a 3D depth-curved tunnel shader, wet cobblestone shimmer, and foreground 3D rain & mist.",
    changes: [
      "Generated high-resolution 16:9 Alley_3D_Noir.jpg featuring weathered brick walls, fire escapes, red lantern reflections, distant warm-lit town, and a looming diagonal ground shadow.",
      "Built a custom GLSL 3D tunnel-depth vertex & fragment shader with wet puddle ripples, flickering red glow, and pointer/scroll parallax.",
      "Layered real-time 3D mist motes and falling rain streaks in foreground WebGL space."
    ]
  },
  {
    version: "1.8.0",
    date: "2026-12-16",
    title: "Dim Red-Lit Alley & Looming Shadow 3D Scene",
    category: "features",
    commits: ["3b6c811"],
    summary:
      "Rebuilt the 3D background as a wide-angle, dimly red-lit town alley with a distant warm-lit town at the end and a looming figure seen only by its ground shadow.",
    changes: [
      "Removed all background cards and pulled back the camera for a wide, un-zoomed alley perspective.",
      "Built flanking brick alley walls, wet cobblestone floor, and a warm amber-lit town skyline at the alley exit.",
      "Added an invisible fedora-and-trenchcoat figure casting a long, breathing ground shadow under a dim red spotlight."
    ]
  },
  {
    version: "1.7.0",
    date: "2026-12-16",
    title: "Studio-Lit 3D Card Fan & Unified Landing Layout",
    category: "features",
    commits: ["1a5f364"],
    summary:
      "Refined the 3D landing experience with a custom GLSL atmospheric shader, clearcoat 3D card fan, and a cohesive unified page layout.",
    changes: [
      "Replaced cluttered city primitives with a custom GLSL atmospheric noir shader backdrop and soft bokeh dust motes.",
      "Built a sculpted 3D floating card fan with MeshPhysicalMaterial clearcoat and studio three-point lighting.",
      "Unified the fragmented scroll acts into a cohesive hero split, shared overview/alliance surface, and grounded launch bar."
    ]
  },
  {
    version: "1.6.0",
    date: "2026-12-16",
    title: "Redesigned 4-Act 3D Noir Landing Experience",
    category: "features",
    commits: ["cfc814d"],
    summary:
      "Overhauled the 3D landing page into a multi-act cinematic flythrough separated from the Simple landing layout.",
    changes: [
      "Added CatmullRomCurve3 spline camera choreography across 4 scroll acts with a clickable right-side Act rail.",
      "Added 3 gyroscopic gimbal rings, sweeping volumetric searchlight cones, dual rain & ember particles, flickering Art-Deco windows, and click shockwave rings.",
      "Built asymmetric 4-Act editorial layout (Home3D.jsx) with scroll-triggered reveals while preserving Simple mode."
    ]
  },
  {
    version: "1.5.0",
    date: "2026-12-16",
    title: "Project & In-App Changelog",
    category: "docs",
    commits: ["dff8c0a"],
    summary:
      "Added a maintained CHANGELOG.md generated from git history and an interactive in-app Changelog viewer accessible from the landing page.",
    changes: [
      "Created CHANGELOG.md covering every milestone from initial commit (2026-11-09) to present.",
      "Built the Changelog screen with category filters (All, Features, Architecture, Fixes, Docs)."
    ]
  },
  {
    version: "1.4.0",
    date: "2026-12-16",
    title: "MIT License, README, Error Handling & Audio/Haptic Fixes",
    category: "fixes",
    commits: ["d438c15"],
    summary:
      "Hardened production error handling, documented the project, added an MIT license, and resolved music and night-haptic bugs.",
    changes: [
      "Added MIT LICENSE at repository root and rewrote README.md with complete feature and architecture docs.",
      "Added React ErrorBoundary and defensive edge-case guards across App, Game, Profiles, and Landing3DScene.",
      "Removed all haptic cues during secret night actions and private intel screens.",
      "Fixed music first-gesture unlocking and prevented endgame win jingles from re-firing on subsequent clicks."
    ]
  },
  {
    version: "1.3.0",
    date: "2026-12-16",
    title: "Local Player Profiles & Two-Step Role Assignment",
    category: "features",
    commits: ["733f4f1"],
    summary:
      "Redesigned player setup around semi-permanent local profiles with preset role preferences and guest player support.",
    changes: [
      "Added localStorage-backed Player Profiles manager with preset limits (Civilian: 3, Police: 2, Mafia: 2).",
      "Updated Game Setup to select active profiles for a match while keeping others saved, plus add Guest players.",
      "Implemented two-step role distribution: balanced category assignment followed by preferred or random role selection."
    ]
  },
  {
    version: "1.2.0",
    date: "2026-12-16",
    title: "Tactical Noir HUD, Landing-Only Settings & Laptop Haptics",
    category: "features",
    commits: ["b6aeb57", "f35fb19"],
    summary:
      "Introduced the multi-panel Tactical Noir HUD, centralized Preferences modal on the landing page, and laptop-ready haptics.",
    changes: [
      "Built 3-panel Tactical HUD (Phase Timeline, filterable Roster with click-to-target, Public Chronicle) + Simple HUD mode.",
      "Added 2-column numbered target grids (1–9 hotkeys) and sticky Action Docks in NightAction and Voting.",
      "Cleanly separated large-screen (GameDesktop.css) and small-screen (GameMobile.css) HUD layouts.",
      "Added landing-page-only Settings modal for Music, Haptics, Vibration, Website Style (3D/Simple), and HUD Style (Complex/Simple).",
      "Upgraded haptics with Taptic-style Web Audio micro-impulses and visual micro-shake for laptops without vibration motors."
    ]
  },
  {
    version: "1.1.0",
    date: "2026-12-16",
    title: "3D Noir Landing Page, Procedural Music & Upgraded SVG Assets",
    category: "features",
    commits: ["6fe5eab", "b4e042a"],
    summary:
      "Transformed the landing page into an interactive Three.js 3D experience, upgraded all 32 role SVGs, and built the Web Audio music engine.",
    changes: [
      "Built Three.js Civic Square 3D scene with delta-time damped pointer, touch, scroll, and gyroscope parallax.",
      "Moved interactive 3D tilt-and-flip dossier cards to the 16 Roles page.",
      "Created procedural Web Audio music system with Party, Night, Day, Town Win, and Mafia Win themes.",
      "Regenerated all 32 Noir Art-Deco role SVG icons, upgraded the logo, and added favicon.svg."
    ]
  },
  {
    version: "1.0.0",
    date: "2026-11-27",
    title: "16-Role Expansion & OOP Domain Engine",
    category: "architecture",
    commits: ["5e1d365", "1ccbf35"],
    summary:
      "Expanded the roster to 16 roles and refactored the game engine into a clean SOLID/DDD object-oriented architecture.",
    changes: [
      "Added 12 new roles: Elder, Soldier, Best Friends, Judge, Nurse, Psychic, Politician, Vigilante, Detective, Spy, Hacker, Necromancer.",
      "Refactored into GameEngine façade, RoleRegistry, polymorphic Role models, and dedicated resolution services."
    ]
  },
  {
    version: "0.2.0",
    date: "2026-11-11",
    title: "Civic Square Art & Role Icon Integration",
    category: "features",
    commits: ["8addf9c", "efeb350", "664db53", "95b243e"],
    summary:
      "Added Day and Night Civic Square backgrounds, Mafia logo, and SVG role icons across Settings, Role Reveal, and Night Actions.",
    changes: [
      "Added Civic Square Day and Night background artwork.",
      "Integrated role symbol and personified icons into setup, reveal, and night action screens."
    ]
  },
  {
    version: "0.1.0",
    date: "2026-11-09",
    title: "Initial Pass & Play Mafia Release",
    category: "architecture",
    commits: ["d841c3a", "d32b94a", "9428319", "f38d2a3", "7aed3bf", "2aa52fb"],
    summary:
      "Bootstrapped the React + Vite pass-and-play Mafia game, modularized gameplay components, and refined early UI transitions.",
    changes: [
      "Created core screens: Home, Settings, Rules, RoleReveal, and Game loop.",
      "Modularized gameplay into useGameController hook and reusable phase components.",
      "Added smooth screen transitions, typography polish, and early bug fixes."
    ]
  }
];
