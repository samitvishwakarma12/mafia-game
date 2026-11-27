import { useState } from "react";
import "./Settings.css";
import { roleRegistry } from "../game/registry/RoleRegistry";
import { ROLE_ASSETS } from "../game/roleAssets";

const ROLES = roleRegistry.toDictionary();

const ROLE_CATEGORIES = [
  {
    id: "civilian",
    label: "Civilian Roles (Town)",
    roles: [
      "villager",
      "doctor",
      "elder",
      "soldier",
      "best_friends",
      "judge",
      "nurse",
      "psychic",
      "politician"
    ]
  },
  {
    id: "police",
    label: "Police & Law (Town)",
    roles: ["police", "vigilante", "detective"]
  },
  {
    id: "mafia",
    label: "Mafia Syndicate",
    roles: ["mafia", "spy", "hacker", "necromancer"]
  }
];

const INITIAL_ROLES = {
  mafia: { min: 1, max: 2 },
  doctor: { min: 0, max: 1 },
  police: { min: 0, max: 1 },
  villager: { min: 0, max: 4 },
  elder: { min: 0, max: 1 },
  soldier: { min: 0, max: 1 },
  best_friends: { min: 0, max: 2 },
  judge: { min: 0, max: 1 },
  nurse: { min: 0, max: 1 },
  psychic: { min: 0, max: 1 },
  politician: { min: 0, max: 1 },
  vigilante: { min: 0, max: 1 },
  detective: { min: 0, max: 1 },
  spy: { min: 0, max: 1 },
  hacker: { min: 0, max: 1 },
  necromancer: { min: 0, max: 1 }
};

function Settings({ onBack, onContinue }) {
  const [playerCount, setPlayerCount] = useState(4);
  const [assignment, setAssignment] = useState("automatic");

  const [identityMode, setIdentityMode] = useState("named");
  const [namesExpanded, setNamesExpanded] = useState(false);
  const [activeCategoryTab, setActiveCategoryTab] = useState("all");

  const [playerNames, setPlayerNames] = useState(
    Array.from({ length: 4 }, (_, i) => `Player ${i + 1}`)
  );

  const [roles, setRoles] = useState(INITIAL_ROLES);
  const [error, setError] = useState("");

  const numericPlayerCount = Number(playerCount) || 0;

  const handlePlayerCountChange = (event) => {
    const rawValue = event.target.value;

    if (rawValue === "") {
      setPlayerCount("");
      setError("");
      return;
    }

    const parsed = Number(rawValue);
    if (Number.isNaN(parsed)) return;

    setPlayerCount(rawValue);

    if (parsed >= 1) {
      setPlayerNames((currentNames) =>
        Array.from(
          { length: parsed },
          (_, index) => currentNames[index] ?? `Player ${index + 1}`
        )
      );

      setRoles((currentRoles) => ({
        ...currentRoles,
        villager: {
          ...currentRoles.villager,
          max:
            currentRoles.villager.max === ""
              ? ""
              : Math.max(Number(currentRoles.villager.max) || 0, parsed)
        }
      }));
    }

    setError("");
  };

  const handleNameChange = (index, value) => {
    setPlayerNames((currentNames) =>
      currentNames.map((name, i) => (i === index ? value : name))
    );
  };

  const handleRoleLimitChange = (roleId, field, value) => {
    if (value !== "" && Number.isNaN(Number(value))) return;

    setRoles((currentRoles) => ({
      ...currentRoles,
      [roleId]: {
        ...currentRoles[roleId],
        [field]: value
      }
    }));

    setError("");
  };

  const handleContinue = () => {
    const finalPlayerCount = Number(playerCount);

    if (playerCount === "" || !Number.isInteger(finalPlayerCount) || finalPlayerCount < 4) {
      setError("At least 4 players are required.");
      return;
    }

    if (identityMode === "named") {
      const cleanedNames = playerNames
        .slice(0, finalPlayerCount)
        .map((name) => name.trim());

      if (cleanedNames.some((name) => !name)) {
        setError("Please enter a name for every player.");
        return;
      }

      if (
        new Set(cleanedNames.map((name) => name.toLowerCase())).size !==
        cleanedNames.length
      ) {
        setError("Every player must have a unique name.");
        return;
      }
    }

    const parsedRoles = {};
    for (const roleId of Object.keys(ROLES)) {
      const rawLimits = roles[roleId] ?? { min: 0, max: 0 };
      const minVal = rawLimits.min === "" ? NaN : Number(rawLimits.min);
      const maxVal = rawLimits.max === "" ? NaN : Number(rawLimits.max);

      parsedRoles[roleId] = { min: minVal, max: maxVal };

      if (assignment === "manual") {
        if (
          !Number.isInteger(minVal) ||
          !Number.isInteger(maxVal) ||
          minVal < 0 ||
          maxVal < minVal
        ) {
          setError(`Invalid limits for ${ROLES[roleId]?.name ?? roleId}.`);
          return;
        }
      }
    }

    if (assignment === "manual") {
      const totalMafiaMin = Object.keys(ROLES)
        .filter((id) => ROLES[id].team === "mafia")
        .reduce((sum, id) => sum + parsedRoles[id].min, 0);

      if (totalMafiaMin < 1 && parsedRoles.mafia.max < 1) {
        setError("At least one Mafia member is required.");
        return;
      }

      const minimumTotal = Object.keys(ROLES).reduce(
        (total, roleId) => total + parsedRoles[roleId].min,
        0
      );

      const maximumTotal = Object.keys(ROLES).reduce(
        (total, roleId) => total + parsedRoles[roleId].max,
        0
      );

      if (minimumTotal > finalPlayerCount) {
        setError("The minimum role counts exceed the player count.");
        return;
      }

      if (maximumTotal < finalPlayerCount) {
        setError("The maximum role counts cannot fill all player slots.");
        return;
      }
    }

    onContinue({
      playerCount: finalPlayerCount,
      assignment,
      roles: assignment === "manual" ? parsedRoles : roles,
      identityMode,
      playerNames: Array.from({ length: finalPlayerCount }, (_, index) =>
        (playerNames[index] || "").trim() || `Player ${index + 1}`
      )
    });
  };

  // Filter roles based on active category tab
  const getVisibleRoles = () => {
    if (activeCategoryTab === "all") {
      return Object.keys(ROLES);
    }
    const cat = ROLE_CATEGORIES.find(c => c.id === activeCategoryTab);
    return cat ? cat.roles : Object.keys(ROLES);
  };

  return (
    <main className="settings-page">
      <div className="settings-container">
        <button className="settings-back" onClick={onBack}>
          ← Back
        </button>

        <div className="settings-heading">
          <span className="settings-eyebrow">NEW GAME</span>
          <h1>Game setup</h1>
          <p>Configure your game and roles before everyone joins in.</p>
        </div>

        {/* Player count */}
        <section className="settings-section">
          <h3>Number of players</h3>
          <p>How many people are playing?</p>

          <input
            type="number"
            min="4"
            value={playerCount}
            onChange={handlePlayerCountChange}
          />
        </section>

        {/* Player identity */}
        <section className="settings-section identity-section">
          <h3>Player identity</h3>
          <p>Choose how players will be identified.</p>

          <div className="identity-options">
            <button
              type="button"
              className={
                identityMode === "named"
                  ? "identity-option active"
                  : "identity-option"
              }
              onClick={() => setIdentityMode("named")}
            >
              Use names
            </button>

            <button
              type="button"
              className={
                identityMode === "anonymous"
                  ? "identity-option active"
                  : "identity-option"
              }
              onClick={() => setIdentityMode("anonymous")}
            >
              Anonymous
            </button>
          </div>

          {identityMode === "named" && (
            <div className="player-names-section">
              <button
                type="button"
                className="names-toggle"
                onClick={() => setNamesExpanded((expanded) => !expanded)}
              >
                <span>Player names ({numericPlayerCount})</span>
                <span>{namesExpanded ? "▲ Hide" : "▼ Edit names"}</span>
              </button>

              {namesExpanded && (
                <div className="player-name-fields">
                  {playerNames.slice(0, Math.max(0, numericPlayerCount)).map((name, index) => (
                    <label className="player-name-field" key={index}>
                      <span>Player {index + 1}</span>

                      <input
                        type="text"
                        value={name}
                        maxLength={24}
                        placeholder={`Player ${index + 1}`}
                        onChange={(event) =>
                          handleNameChange(index, event.target.value)
                        }
                      />
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Role assignment */}
        <section className="settings-section">
          <h3>Role assignment</h3>
          <p>Choose how roles will be distributed.</p>

          <div className="assignment-options">
            <button
              type="button"
              className={
                assignment === "automatic"
                  ? "assignment-option active"
                  : "assignment-option"
              }
              onClick={() => setAssignment("automatic")}
            >
              <strong>Automatic</strong>
              <span>Balanced role distribution based on player count.</span>
            </button>

            <button
              type="button"
              className={
                assignment === "manual"
                  ? "assignment-option active"
                  : "assignment-option"
              }
              onClick={() => setAssignment("manual")}
            >
              <strong>Manual</strong>
              <span>Customize min/max limits for each of the 16 roles.</span>
            </button>
          </div>

          {assignment === "manual" && (
            <div className="role-limits">
              <p>Set the minimum and maximum number of each role.</p>

              {/* Category tabs */}
              <div className="role-category-tabs">
                <button
                  type="button"
                  className={activeCategoryTab === "all" ? "cat-tab active" : "cat-tab"}
                  onClick={() => setActiveCategoryTab("all")}
                >
                  All ({Object.keys(ROLES).length})
                </button>
                {ROLE_CATEGORIES.map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    className={activeCategoryTab === cat.id ? "cat-tab active" : "cat-tab"}
                    onClick={() => setActiveCategoryTab(cat.id)}
                  >
                    {cat.id === "civilian" ? "Civilian" : cat.id === "police" ? "Police" : "Mafia"} ({cat.roles.length})
                  </button>
                ))}
              </div>

              <div className="role-limits-scroll">
                {getVisibleRoles().map((roleId) => {
                  const role = ROLES[roleId];
                  const icon = ROLE_ASSETS[roleId]?.symbol;

                  return (
                    <div className="role-limit-row" key={roleId}>
                      <div className="role-limit-label">
                        {icon ? (
                          <img
                            src={icon}
                            alt={`${role.name} icon`}
                            className="role-limit-icon"
                          />
                        ) : (
                          <span className="role-limit-emoji">{role.icon}</span>
                        )}
                        <div>
                          <strong>{role.name}</strong>
                          <span className={`role-badge ${role.team}`}>
                            {role.team === "mafia" ? "Mafia" : "Town"}
                          </span>
                        </div>
                      </div>

                      <label>
                        Min
                        <input
                          type="number"
                          min="0"
                          value={roles[roleId]?.min ?? 0}
                          onChange={(event) =>
                            handleRoleLimitChange(
                              roleId,
                              "min",
                              event.target.value
                            )
                          }
                        />
                      </label>

                      <label>
                        Max
                        <input
                          type="number"
                          min="0"
                          value={roles[roleId]?.max ?? 0}
                          onChange={(event) =>
                            handleRoleLimitChange(
                              roleId,
                              "max",
                              event.target.value
                            )
                          }
                        />
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {error && <div className="settings-error">{error}</div>}

        <button className="settings-continue" onClick={handleContinue}>
          Continue →
        </button>
      </div>
    </main>
  );
}

export default Settings;
