# Architecture & Object-Oriented Design

## Overview
The Mafia game engine has been modularized following **SOLID principles**, **Domain-Driven Design (DDD)**, and classical **Object-Oriented Design Patterns**. The engine logic is completely decoupled from the React presentation layer, making the gameplay deterministic, testable, and easily extensible.

---

## Architecture Diagram

```mermaid
classDiagram
    class GameEngine {
        +RoleRegistry registry
        +NightResolutionService nightResolver
        +VoteResolutionService voteResolver
        +RoleDistributionService distribution
        +VictoryService victory
        +createPlayers(names, mode, limits)
        +resolveNight(players, actions)
        +resolveVoting(players, votes)
        +getWinner(players)
        +getEligibleTargets(actor, players)
    }

    class Player {
        +string id
        +string name
        +string roleId
        +boolean alive
        +boolean shieldUsed
        +string partnerId
        +boolean psychicPowerUsed
        +boolean vigilanteShotUsed
        +boolean hacked
        +boolean perjuryProtected
        +eliminate()
        +revive()
        +breakShield()
        +setHacked(val)
        +setPerjuryProtected(val)
    }

    class Role {
        <<abstract>>
        +string id
        +string name
        +string icon
        +string team
        +string category
        +Object action
        +string targetRule
        +boolean allowSelf
        +isMafia()
        +isTown()
        +canTarget(actor, target)
    }

    class RoleRegistry {
        -Map roles
        +register(role)
        +get(id)
        +getAll()
        +getByCategory(category)
        +getByTeam(team)
    }

    class NightResolutionService {
        +resolve(players, actions)
    }

    class VoteResolutionService {
        +resolve(players, votes)
    }

    class RoleDistributionService {
        +distributeAutomatic(playerCount)
        +distributeManual(playerCount, limits)
        +createPlayers(names, mode, limits)
    }

    class VictoryService {
        +evaluate(players)
    }

    GameEngine --> RoleRegistry
    GameEngine --> NightResolutionService
    GameEngine --> VoteResolutionService
    GameEngine --> RoleDistributionService
    GameEngine --> VictoryService

    RoleRegistry "1" *-- "many" Role
    NightResolutionService ..> Player
    NightResolutionService ..> RoleRegistry
    VoteResolutionService ..> Player
    RoleDistributionService ..> Player
    VictoryService ..> RoleRegistry
```

---

## Core Design Patterns

### 1. Façade Pattern (`GameEngine`)
`GameEngine` acts as a unified, cohesive entry point for controllers (such as `useGameController` in React) to interact with role distribution, night resolution, daytime voting, target evaluation, and win condition checks without directly needing to wire up low-level services.

### 2. Registry Pattern (`RoleRegistry`)
Instead of hardcoding role dictionaries, roles are registered as polymorphic instances in a central `RoleRegistry`. Roles can be looked up by ID, filtered by category (`civilian`, `police`, `mafia`), or by team (`town`, `mafia`).

### 3. Polymorphic Strategy (`Role` Hierarchy)
All roles inherit from the `Role` base class. Each specialized role (`DoctorRole`, `SoldierRole`, `PsychicRole`, `ElderRole`, `PoliticianRole`, `JudgeRole`, `NurseRole`, `VigilanteRole`, `DetectiveRole`, `SpyRole`, `HackerRole`, `NecromancerRole`, etc.) specifies its targeting rules, action metadata, and behaviors.

### 4. Command / Value Objects (`NightAction` & `Vote`)
Player decisions submitted during secret turns are encapsulated into immutable Command objects:
- `NightAction`: carries `playerId`, `type`, `targetId`, `subType`, `subTargetId`, and `blocked`.
- `Vote`: carries `playerId` and `targetId`.

### 5. Domain Service Pipeline (`NightResolutionService` & `VoteResolutionService`)
Complex business logic involving multi-step resolution is organized into clean sequential execution pipelines.

---

## Night Resolution Pipeline

```mermaid
flowchart TD
    A["1. Action Validation & Sanitization"] --> B["2. Hacker Cyber-Attacks (Block target actions)"]
    B --> C["3. Judge Perjury (Decree immunity for next day)"]
    C --> D["4. Doctor & Nurse Protections"]
    D --> E["5. Psychic Powers (Revive or Soul Burn)"]
    E --> F["6. Police & Spy Investigations"]
    F --> G["7. Detective Stakeout Tracking"]
    G --> H["8. Necromancer Channeling"]
    H --> I["9. Lethal Attack Execution (Mafia, Vigilante)"]
    I --> J["10. Sacrifice Redirection (Best Friends)"]
    J --> K["11. Defense Absorption (Doctor, Nurse 50%, Soldier Armor)"]
    K --> L["12. Casualties Applied & Reports Dispatched"]
```

---

## Daytime Voting Pipeline

```mermaid
flowchart TD
    V1["1. Ballot Validation (Alive, no self-voting)"] --> V2["2. Vote Tallying & Plurality Computation"]
    V2 --> V3{"Is there a Tie?"}
    V3 -- Yes --> V4["3. Check Elder Vote (Breaks tie if voted for tied candidate)"]
    V3 -- No --> V5["4. Leading Candidate Identified"]
    V4 --> V5
    V5 --> V6{"Check Immunity"}
    V6 -- Politician --> V7["Diplomatic Immunity: Cannot be lynched"]
    V6 -- Judge Perjury --> V8["Perjury Decree: Safe from lynch today"]
    V6 -- Normal --> V9["Player Lynched & Eliminated"]
```

---

## Directory Structure

```
src/
├── assets/                  # SVG role icons & background illustrations
├── game/                    # Domain Layer (Pure OOP & Engine)
│   ├── engine/
│   │   └── GameEngine.js    # Façade engine coordinator
│   ├── models/
│   │   ├── Player.js        # Player domain entity
│   │   ├── Role.js          # Role base class & polymorphic role subclasses
│   │   ├── NightAction.js   # Command value object for night actions
│   │   └── Vote.js          # Value object for day ballots
│   ├── registry/
│   │   └── RoleRegistry.js  # Singleton role catalog
│   ├── services/
│   │   ├── NightResolutionService.js   # Pipeline resolving night events
│   │   ├── VoteResolutionService.js    # Pipeline resolving day voting
│   │   ├── RoleDistributionService.js  # Auto & manual role allocation
│   │   └── VictoryService.js           # Win condition evaluator
│   ├── gameLogic.js         # Backward-compatible adapter
│   ├── roleAssignment.js    # Backward-compatible adapter
│   ├── roleAssets.js        # Role icon mapping
│   └── roles.js             # Backward-compatible adapter
└── components/              # Presentation Layer (React)
    ├── gameplay/            # In-game sub-phase components
    │   ├── ActionHandoff.jsx
    │   ├── Discussion.jsx
    │   ├── ErrorMessage.jsx
    │   ├── GameHeader.jsx
    │   ├── GameOver.jsx
    │   ├── NightAction.jsx
    │   ├── NightSummary.jsx
    │   ├── PrivateResult.jsx
    │   ├── VoteHandoff.jsx
    │   ├── VoteSummary.jsx
    │   └── Voting.jsx
    ├── hooks/
    │   └── useGameController.js # React controller hook managing game state
    ├── screens/             # Top-level screen components
    │   ├── Game.jsx
    │   ├── Home.jsx
    │   ├── RoleReveal.jsx
    │   ├── Rules.jsx
    │   └── Settings.jsx
    └── components/          # Re-export adapters for legacy component paths
```

---

## How to Add a New Role

Thanks to the polymorphic Open/Closed architecture, adding a new role is simple:

1. **Subclass `Role`** in `src/game/models/Role.js`:
   ```javascript
   export class BodyguardRole extends Role {
     constructor() {
       super({
         id: "bodyguard",
         name: "Bodyguard",
         icon: "🛡️",
         team: "town",
         category: "civilian",
         description: "Guard a player tonight; if they are attacked, you die in their place.",
         action: {
           type: "guard",
           label: "Choose someone to guard",
           description: "Guard a target tonight."
         },
         targetRule: "alive",
         allowSelf: false
       });
     }
   }
   ```
2. **Register it** in `src/game/registry/RoleRegistry.js`:
   ```javascript
   this.register(new BodyguardRole());
   ```
3. **Handle its specific action in `NightResolutionService`** or `VoteResolutionService`.
4. **Assign an SVG asset** in `src/game/roleAssets.js`.
