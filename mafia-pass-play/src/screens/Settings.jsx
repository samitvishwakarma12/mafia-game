import { useState } from "react";
import "./Settings.css";
import { triggerHaptic } from "../utils/haptics";

const SAVED_NAMES_KEY = "mafia_saved_player_names";

function loadSavedPlayerNames(initialNames, minCount) {
  let stored = [];
  try {
    const raw = localStorage.getItem(SAVED_NAMES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) stored = parsed;
    }
  } catch {
    // Ignore storage access errors
  }

  const source = initialNames?.length ? initialNames : stored;
  const targetLen = Math.max(minCount, source.length);

  return Array.from({ length: targetLen }, (_, index) => {
    const candidate = typeof source[index] === "string" ? source[index] : "";
    return candidate.trim() ? candidate : `Player ${index + 1}`;
  });
}

function savePlayerNames(names) {
  try {
    localStorage.setItem(SAVED_NAMES_KEY, JSON.stringify(names));
  } catch {
    // Ignore storage access errors
  }
}

function Settings({ initialSettings, onBack, onContinue }) {
  const initialCount = initialSettings?.playerCount ?? 4;
  const [playerCount, setPlayerCount] = useState(initialCount);
  const [namesExpanded, setNamesExpanded] = useState(true);

  const [playerNames, setPlayerNames] = useState(() =>
    loadSavedPlayerNames(initialSettings?.playerNames, initialCount)
  );

  const [error, setError] = useState("");

  const numericPlayerCount = Number(playerCount) || 0;
  const mafiaPreviewCount =
    numericPlayerCount >= 4
      ? Math.min(
          Math.floor((numericPlayerCount - 1) / 2),
          Math.max(1, Math.ceil(numericPlayerCount * 0.33))
        )
      : 1;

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
      setPlayerNames((currentNames) => {
        if (parsed <= currentNames.length) return currentNames;
        return Array.from(
          { length: parsed },
          (_, index) => currentNames[index] ?? `Player ${index + 1}`
        );
      });
    }

    setError("");
  };

  const handleNameChange = (index, value) => {
    setPlayerNames((currentNames) => {
      const updated = currentNames.map((name, i) => (i === index ? value : name));
      savePlayerNames(updated);
      return updated;
    });
  };

  const handleContinue = () => {
    const finalPlayerCount = Number(playerCount);

    if (playerCount === "" || !Number.isInteger(finalPlayerCount) || finalPlayerCount < 4) {
      triggerHaptic("error");
      setError("At least 4 players are required.");
      return;
    }

    const cleanedNames = playerNames
      .slice(0, finalPlayerCount)
      .map((name) => (name || "").trim());

    if (cleanedNames.some((name) => !name)) {
      triggerHaptic("error");
      setError("Please enter a name for every player.");
      return;
    }

    if (
      new Set(cleanedNames.map((name) => name.toLowerCase())).size !==
      cleanedNames.length
    ) {
      triggerHaptic("error");
      setError("Every player must have a unique name.");
      return;
    }

    triggerHaptic("confirm");

    const mergedSavedNames = [
      ...cleanedNames,
      ...playerNames.slice(finalPlayerCount)
    ];
    savePlayerNames(mergedSavedNames);

    onContinue({
      playerCount: finalPlayerCount,
      playerNames: cleanedNames
    });
  };

  return (
    <main className="settings-page">
      <div className="settings-container">
        <button
          className="settings-back"
          onClick={() => {
            triggerHaptic("tap");
            onBack();
          }}
        >
          ← Back to Square
        </button>

        <div className="settings-heading">
          <span className="settings-eyebrow">✦ TOWN REGISTRY</span>
          <h1>Gather the town.</h1>
          <p>Set your player count and enter everyone&apos;s name before nightfall.</p>
        </div>

        {/* Player count */}
        <section className="settings-section">
          <div className="section-header-row">
            <div>
              <h3>Number of players</h3>
              <p>Minimum 4 citizens required to convene the square.</p>
            </div>
            {numericPlayerCount >= 4 && (
              <span className="balance-pill">
                ♠ {mafiaPreviewCount} Mafia · ☀ {numericPlayerCount - mafiaPreviewCount} Town
              </span>
            )}
          </div>

          <input
            type="number"
            min="4"
            value={playerCount}
            onChange={handlePlayerCountChange}
          />
        </section>

        {/* Player names */}
        <section className="settings-section identity-section">
          <h3>Player roster</h3>
          <p>Names are saved automatically and carried forward across rounds.</p>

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
        </section>

        {/* Automatic role balance info */}
        <section className="settings-section balance-note-card">
          <div className="balance-note-icon">⚖️</div>
          <div>
            <h3>Automatic Role Allotment</h3>
            <p>
              Roles are assigned automatically based on player count — up to 33%
              (rounded up) are Mafia roles, and the remaining slots are balanced
              across Civilian and Police roles.
            </p>
          </div>
        </section>

        {error && <div className="settings-error">{error}</div>}

        <button className="settings-continue" onClick={handleContinue}>
          Proceed to Town Rules →
        </button>
      </div>
    </main>
  );
}

export default Settings;
