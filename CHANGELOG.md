# Changelog

All notable changes to **Mafia: Pass & Play** are documented in this file, reconstructed chronologically from the repository's git history.

---

## [1.9.1] — 2026-12-16

### Changed
- **4K Upscaled Background, Startup Preload & Un-Zoomed Fit (`Alley_3D_Noir_4K.jpg`, `App.jsx`, `Home3D.jsx`, `Landing3DScene.jsx`)**: Generated a 4K (`3840×2160`) WebGL texture from the upscaled `Alley_3D_Noir` master, preloaded it eagerly at app startup alongside `Home3D`, and removed camera/cover zoom-in so the full alley artwork fits cleanly edge-to-edge.

---

## [1.9.0] — 2026-12-16 (`7e6949a`)

### Changed
- **High-Resolution Graphical 3D Alley (`Alley_3D_Noir.jpg`, `Landing3DScene.jsx`)**: Replaced low-poly procedural alley geometry with a bespoke 16:9 high-resolution painted noir illustration rendered on a 3D depth-curved tunnel mesh with custom GLSL shaders for wet cobblestone puddle shimmer, flickering red lantern aura, and multi-plane 3D rain & mist parallax.

---

## [1.8.0] — 2026-12-16 (`3b6c811`)

### Changed
- **Dim Red-Lit Alley & Looming Ground Shadow 3D Scene (`Landing3DScene.jsx`)**: Replaced the zoomed-in card fan with a wide-angle, un-zoomed 3D noir town alleyway dimly lit in red, opening at the far end onto a warm amber-lit town skyline and moon. Added an unseen fedora-and-trenchcoat figure (`colorWrite: false`) casting a long, breathing shadow across the wet cobblestones.

---

## [1.7.0] — 2026-12-16 (`1a5f364`)

### Changed
- **Studio-Lit 3D Card Fan & GLSL Shader Backdrop (`Landing3DScene.jsx`)**: Replaced the cluttered low-poly city primitives with a custom GLSL atmospheric noir shader backdrop, studio three-point lighting, soft bokeh dust motes, and a sculpted 3D floating card fan (`MeshPhysicalMaterial` with clearcoat).
- **Unified 3D Landing Layout (`Home3D.jsx`, `Home3D.css`)**: Replaced the fragmented 4-act scroll layout with a cohesive hero split, a unified glassmorphic overview & alliance surface, and a grounded launch strip.

---

## [1.6.0] — 2026-12-16 (`cfc814d`)

### Changed
- **Redesigned 3D Noir Landing Experience (`Home3D.jsx`, `Landing3DScene.jsx`)**: Replaced the source landing layout in 3D mode with a 4-Act asymmetric flythrough experience featuring a `CatmullRomCurve3` spline camera path, 3 gyroscopic gimbal rings, sweeping volumetric searchlights, dual rain & golden ember particle systems, flickering Art-Deco towers, click shockwaves, and a right-side Act navigation rail. Simple mode continues to render the classic lightweight landing page.

---

## [1.5.0] — 2026-12-16 (`dff8c0a`)

### Added
- **In-App & File Changelog**: Added `CHANGELOG.md` and an interactive **Changelog** screen (`src/screens/Changelog.jsx`) accessible from the landing page, with milestone filtering (`All`, `Features`, `Architecture`, `Fixes`, `Docs`).

---

## [1.4.0] — 2026-12-16 (`d438c15`)

### Added
- **MIT License**: Added `LICENSE` at the repository root.
- **Comprehensive Documentation**: Rewrote `mafia-pass-play/README.md` with full documentation of 3D mode, local profiles, two-step role assignment, Complex/Simple HUDs, procedural music, haptics, and all 16 roles.
- **Production Error Handling**: Added React `ErrorBoundary` (`src/components/common/ErrorBoundary.jsx`) wrapping `<App />` in `src/main.jsx`, plus defensive guards in `App.jsx`, `Game.jsx`, `Profiles.jsx`, and `Landing3DScene.jsx` (WebGL context loss).

### Fixed
- **Music Autoplay & Endgame Jingle**: Fixed `win-town` / `win-mafia` jingles re-firing on every click by tracking `hasPlayedOneShot` and detaching global autoplay-unlock listeners once `AudioContext` is running (`src/utils/music.js`). Improved first-gesture unlocking across pointer, touch, click, and keyboard events.
- **Night Action Secrecy**: Removed all haptic/vibration triggers during secret night actions and private result screens (`NightAction.jsx`, `PrivateResult.jsx`, `useGameController.js`, `GameHudPanels.jsx`).

---

## [1.3.0] — 2026-12-16 (`733f4f1`)

### Added
- **Local Player Profiles**: Added semi-permanent `localStorage` profile storage (`src/utils/profiles.js`, `src/hooks/useProfiles.js`) and a dedicated **Player Profiles** manager (`src/screens/Profiles.jsx`) with preset category limits (Civilian: 3, Police: 2, Mafia: 2).
- **Profile & Guest Match Setup**: Updated `Settings.jsx` so players can select active profiles for a match (leaving others unselected in local cache) or add Guest players without a profile.
- **Two-Step Role Distribution**: Updated `RoleDistributionService.js` to first assign each player a balanced category (`civilian`, `police`, `mafia`), then pick from profile preferences or randomly for guests.

---

## [1.2.0] — 2026-12-16 (`b6aeb57`, `f35fb19`)

### Added
- **Landing-Page-Only Settings Menu**: Added `PreferencesModal.jsx` on the landing page for **Music**, **Haptics**, **Vibration**, **Website Style (`3D` / `Simple`)**, and **Game HUD Style (`Complex` / `Simple`)**.
- **Modified Tactical Noir HUD**: Added `PhaseTimeline`, `RosterPanel` (filterable with direct click-to-target), and `ChroniclePanel` (`GameHudPanels.jsx`), plus 2-column numbered target grids (`1`–`9` shortcuts) and sticky Action Docks in `NightAction.jsx` and `Voting.jsx`.
- **Cleanly Separated Screen CSS**: Split large-screen (`GameDesktop.css`, `@media (min-width: 781px)`) and small-screen (`GameMobile.css`, `@media (max-width: 780px)`) HUD styles.
- **Laptop-Compatible Haptics**: Upgraded `src/utils/haptics.js` with Taptic-style sub-bass Web Audio micro-impulses and visual micro-impulse feedback alongside `navigator.vibrate`, with separate **Haptics** and **Vibration** toggles.

---

## [1.1.0] — 2026-12-16 (`6fe5eab`, `b4e042a`)

### Added
- **3D Noir Landing Page**: Built `Landing3DScene.jsx` with Three.js (Civic Square skyline, streetlamps, moon, floating embers, rotating obsidian-and-gold crest, orbiting 3D tarot cards) with delta-time exponential damping for smooth pointer, touch, scroll, and gyroscope parallax.
- **3D Dossier Cards on 16 Roles Page**: Moved interactive 3D tilt-and-flip `TiltRoleCard.jsx` dossiers to `Roles.jsx`.
- **Procedural Web Audio Music Engine**: Added `src/utils/music.js` with 5 themes: `party` (landing/setup), `night` (dark D-minor), `day` (chirpy C-major), `win-town`, and `win-mafia`.
- **Upgraded Game Assets**: Regenerated all 32 Noir Art-Deco role SVGs (`src/assets/role-icons/`), upgraded `mafia-logo.svg`, and added `public/favicon.svg`.

---

## [1.0.0] — 2026-11-27 (`5e1d365`, `1ccbf35`)

### Added
- **Expanded 16-Role Roster**: Added Elder, Soldier, Best Friends, Judge, Nurse, Psychic, Politician, Vigilante, Detective, Spy, Hacker, and Necromancer alongside Villager, Doctor, Police, and Mafia.
- **OOP Domain Engine Refactor**: Restructured the codebase into a decoupled SOLID/DDD architecture (`GameEngine`, `RoleRegistry`, polymorphic `Role` models, `NightResolutionService`, `VoteResolutionService`, `VictoryService`, `RoleDistributionService`) with `ARCHITECTURE.md` documentation.

---

## [0.2.0] — 2026-11-11 to 2026-11-12 (`95b243e`, `664db53`, `efeb350`, `8addf9c`)

### Added
- **Visual Assets & Civic Square**: Added day and night Civic Square background illustrations, Mafia logo SVG, and role portrait/symbol SVGs integrated into Settings, Role Reveal, and Night Actions.

---

## [0.1.0] — 2026-11-09 to 2026-11-10 (`2aa52fb`, `7aed3bf`, `f38d2a3`, `9428319`, `d32b94a`, `d841c3a`)

### Added
- **Initial Pass & Play Mafia Game**: Created the React + Vite application with Home, Settings, Rules, Role Reveal, and Night/Day/Voting gameplay loop.
- **Modularization & Polish**: Extracted `useGameController` and `components/gameplay/*` widgets, added screen transitions and typography improvements, renamed Detective to Police, and fixed early layout and game logic bugs.
