# ♟ Mafia: Pass & Play

An immersive, pass-and-play local party game built with React, Vite, and an object-oriented domain game engine. Pass a single device among friends with secret screens, custom roles, and interactive day/night cycles.

---

## 🌟 Game Highlights

- **16 Unique Roles**: Full support for Town Civilians, Law Enforcement, and the Mafia Syndicate.
- **Pass-and-Play Privacy**: Device handoff screens guarantee secrecy for night actions and voting ballots.
- **Object-Oriented Architecture**: Domain-driven engine using Façade, Registry, Strategy, Command, and Service design patterns.
- **Dynamic Daytime Voting**: Secret balloting with tie-breaker mechanics (Elder), diplomatic immunity (Politician), and judicial intervention (Judge Perjury).
- **Customizable Setup**: Flexible automatic player balancing or manual role limit configuration with category filtering.
- **Rich Vector Illustrations**: Handcrafted SVG vector symbols and personified character portraits for every role.

---

## 🎭 The 16 Roles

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

## 🏗️ Code Architecture

The application is structured into a clean decoupled architecture:

- **Domain Engine (`src/game/`)**:
  - `models/`: `Player` entity, `Role` polymorphic hierarchy, `NightAction` and `Vote` command value objects.
  - `registry/`: `RoleRegistry` singleton managing role descriptors and categorization.
  - `services/`: `NightResolutionService`, `VoteResolutionService`, `RoleDistributionService`, `VictoryService`.
  - `engine/`: `GameEngine` façade coordinating domain resolution.
- **Presentation Layer (`src/components/`)**:
  - `gameplay/`: Reusable gameplay phase widgets (`NightAction`, `Voting`, `NightSummary`, `VoteSummary`, etc.).
  - `hooks/`: `useGameController` React state orchestrator.
  - `screens/`: Top-level flow screens (`Home`, `Settings`, `Rules`, `RoleReveal`, `Game`).
- **Assets (`src/assets/`)**:
  - Personified portraits and vector symbol icons for all 16 roles.

For deep architectural specifications, sequence diagrams, and design patterns, see [ARCHITECTURE.md](file:///d:/self-programming/mafia-game/mafia-pass-play/ARCHITECTURE.md).

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm

### Installation & Execution
```bash
# Navigate to the project directory
cd mafia-pass-play

# Install dependencies
npm install

# Start local development server
npm run dev

# Build for production
npm run build
```
