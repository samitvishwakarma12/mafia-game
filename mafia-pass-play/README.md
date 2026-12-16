# ♟ Mafia: Pass & Play

An atmospheric, single-device social deduction party game built with **React**, **Vite**, **Three.js**, and a decoupled **Object-Oriented Domain Engine**. Designed for 4 or more players passing one device in secret through nightfall, dawn reports, daytime debate, and secret town ballots.

---

## ✨ Key Features

### 🌐 Interactive 3D Noir Landing Page
- **WebGL 3D Civic Square (`Landing3DScene.jsx`)**: Built with Three.js featuring a stylized noir skyline, streetlamps, moonlight embers, a rotating obsidian-and-gold crest, and orbiting 3D role tarot cards with delta-time damped pointer, touch, scroll, and mobile gyroscope parallax.
- **Website Style Toggle**: Switch between **3D** and **Simple** (lightweight CSS backdrop) in the landing-page Preferences menu.

### 👤 Local Player Profiles & Two-Step Role Assignment
- **Semi-Permanent Local Profiles (`src/utils/profiles.js`, `src/screens/Profiles.jsx`)**: Players can create profiles saved in `localStorage` with preferred role selections per team up to preset limits:
  - **Civilian**: up to **3** preferred roles
  - **Police & Law**: up to **2** preferred roles
  - **Mafia**: up to **2** preferred roles
- **Flexible Match Roster (`src/screens/Settings.jsx`)**: Select only the profiles joining the current match (unselected profiles stay saved on the device), or add **Guest Players** without a profile.
- **Two-Step Distribution (`RoleDistributionService.js`)**:
  1. Each player is assigned a balanced role type (`civilian`, `police`, or `mafia`).
  2. Profile-backed players are assigned a role from their preferred picks in that category (falling back to available category roles if taken), while guest players receive a random role in their assigned category.

### 🖥️ Dual-Mode Game HUD (Complex & Simple)
- **Complex Tactical Noir HUD** (`GameDesktop.css` / `GameMobile.css` cleanly separated for large and small screens):
  - **Phase Timeline**: Live progress across `Nightfall` → `Dawn Report` → `Discussion` → `Secret Vote` → `Verdict`.
  - **Town Roster Panel**: Filterable (`All`, `Alive`, `Fallen`) player ledger with direct click-to-target selection during action and voting phases (without leaking hidden roles).
  - **Public Chronicle & Telemetry**: Logs public round casualties, saves, and vote outcomes alongside turn progress and discussion timer status.
  - **Streamlined Selection**: 2-column numbered target grids with `1`–`9` keyboard shortcuts (`0` to abstain) and a sticky bottom Action Dock.
- **Simple HUD**: Clean single-column card layout for minimal distraction.

### 🎵 Procedural Web Audio Music & Tactile Haptics
- **5 Procedural Music Themes (`src/utils/music.js`)**:
  - **Party**: Upbeat 116 BPM noir-lounge groove on the landing, setup, rules, and profile screens.
  - **Night**: Dark, moody D-minor soundscape during role reveals and nightfall.
  - **Day**: Chirpy, calm C-major marimba & flute theme during dawn reports, discussion, and voting.
  - **Custom Win Jingles**: One-shot `win-town` and `win-mafia` victory fanfares.
- **Multi-Modal Haptics & Vibration (`src/utils/haptics.js`)**:
  - Pairs hardware `navigator.vibrate` (mobile) with Taptic-style sub-bass Web Audio micro-impulses and subtle visual feedback (laptop-friendly).
  - Secret night actions remain **silent and haptic-free** so nearby players cannot hear or feel cues during handoffs.
- **Landing-Page-Only Settings (`PreferencesModal.jsx`)**: Centralizes **Music**, **Haptics**, **Vibration**, **Website Style (`3D` / `Simple`)**, and **Game HUD Style (`Complex` / `Simple`)** in one modal accessible exclusively from the landing page.

---

## 🎭 The 16 Roles

All 16 roles are inspectable as interactive **3D tilt-and-flip dossier cards** on the **16 Roles** page (`src/screens/Roles.jsx`), each paired with custom Noir Art-Deco SVG portraits and symbols (`src/assets/role-icons/`).

### 🏛️ Civilian Roles (Town Alliance)
| Role | Ability & Mechanics |
| :--- | :--- |
| **Villager** | No midnight duties. Discovers Mafia through daytime debate and voting. |
| **Doctor** | Selects a player each night to heal and protect from Mafia attacks. |
| **Elder** | Respected elder. If daytime voting ends in a tie, whoever the Elder voted for is lynched. |
| **Soldier** | Equipped with tactical armor. Survives a lethal Mafia attack once per game. |
| **Best Friends** | Bonded pair. When one is targeted for elimination, the other dies in their place. |
| **Judge** | Issues a perjury decree at night making their target immune from being lynched in the next vote. |
| **Nurse** | Heals target if no Doctor is alive. If Doctor is alive and targeted, attacks on the Doctor are 50% likely to fail. |
| **Psychic** | 1-shot ability: Choose a deceased player to either **revive** them or **burn their soul** to reveal their role. |
| **Politician** | Holds diplomatic immunity. Cannot be lynched by daytime town voting. |

### 🔍 Police & Law Enforcement (Town Alliance)
| Role | Ability & Mechanics |
| :--- | :--- |
| **Police** | Investigates one player each night to determine if they belong to the Mafia. |
| **Vigilante** | Armed protector. Can shoot and eliminate any player once per game at night. |
| **Detective** | Stakes out a target player to uncover everyone who visited or targeted them tonight. |

### ♠️ Mafia Syndicate
| Role | Ability & Mechanics |
| :--- | :--- |
| **Mafia** | Coordinates with syndicate members to eliminate a Town player each night. |
| **Spy** | Infiltrates a target each night to uncover their exact role. Intel is shared with Mafia teammates. |
| **Hacker** | Launches a cyber-attack to block a target player from taking their night action. |
| **Necromancer** | Communes with the dead to channel and cast a fallen player's ability each night. |

---

## 🏗️ Project Structure & Architecture

```text
mafia-pass-play/
├── public/
│   └── favicon.svg                 # Gold-and-crimson noir fedora crest
├── src/
│   ├── assets/                     # 32 Noir SVG role icons, logo, Civic Square day/night art
│   ├── components/
│   │   ├── common/                 # ErrorBoundary, ErrorMessage, GameHeader
│   │   ├── gameplay/               # NightAction, Voting, Discussion, GameHudPanels, etc.
│   │   └── home/                   # Landing3DScene (Three.js), TiltRoleCard, PreferencesModal
│   ├── game/
│   │   ├── engine/                 # GameEngine façade
│   │   ├── models/                 # Player, Role hierarchy, NightAction, Vote
│   │   ├── registry/               # RoleRegistry singleton
│   │   └── services/               # RoleDistribution, NightResolution, VoteResolution, Victory
│   ├── hooks/                      # useGameController, useHaptics, useMusic, usePreferences, useProfiles
│   ├── screens/                    # Home, Profiles, Roles, Settings, Rules, RoleReveal, Game (+ Desktop/Mobile CSS)
│   └── utils/                      # haptics.js, music.js, preferences.js, profiles.js
├── ARCHITECTURE.md                 # Deep OOP & pipeline diagrams
└── package.json
```

For deep architectural specifications, sequence diagrams, and design patterns, see [ARCHITECTURE.md](file:///d:/self-programming/mafia-game/mafia-pass-play/ARCHITECTURE.md).

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v18+
- **npm**

### Commands
```bash
# Navigate to the app directory
cd mafia-pass-play

# Install dependencies
npm install

# Start local development server
npm run dev

# Run linter (oxlint)
npm run lint

# Build for production
npm run build
```

---

## 📄 License & Changelog

- **Changelog**: See [CHANGELOG.md](../CHANGELOG.md) or open the in-app **Changelog** page from the landing screen.
- **License**: Licensed under the **MIT License** — see [LICENSE](../LICENSE) for details.
