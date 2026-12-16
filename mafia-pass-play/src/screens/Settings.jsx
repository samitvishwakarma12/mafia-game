import { useState } from "react";
import "./Settings.css";
import { useProfiles } from "../hooks/useProfiles";
import { triggerHaptic } from "../utils/haptics";

function Settings({ initialSettings, onBack, onOpenProfiles, onContinue }) {
  const { profiles } = useProfiles();

  const [selectedProfileIds, setSelectedProfileIds] = useState(
    () => initialSettings?.selectedProfileIds ?? []
  );
  const [guestNames, setGuestNames] = useState(
    () => initialSettings?.guestNames ?? []
  );
  const [guestInput, setGuestInput] = useState("");
  const [error, setError] = useState("");

  const activeProfiles = profiles.filter((p) => selectedProfileIds.includes(p.id));
  const participants = [
    ...activeProfiles.map((p) => ({
      key: p.id,
      name: p.name,
      profileId: p.id,
      preferredRoles: p.preferredRoles
    })),
    ...guestNames.map((gName, idx) => ({
      key: `guest-${idx}-${gName}`,
      name: gName,
      profileId: null,
      preferredRoles: null,
      guestIndex: idx
    }))
  ];

  const totalCount = participants.length;
  const mafiaPreviewCount =
    totalCount >= 4
      ? Math.min(
          Math.floor((totalCount - 1) / 2),
          Math.max(1, Math.ceil(totalCount * 0.33))
        )
      : 1;

  const toggleProfile = (profileId) => {
    setError("");
    setSelectedProfileIds((prev) => {
      if (prev.includes(profileId)) {
        triggerHaptic("tap");
        return prev.filter((id) => id !== profileId);
      }
      triggerHaptic("select");
      return [...prev, profileId];
    });
  };

  const handleAddGuest = (e) => {
    e.preventDefault();
    const clean = guestInput.trim();
    if (!clean) {
      triggerHaptic("error");
      setError("Enter a name to add a guest player.");
      return;
    }

    const duplicate = participants.some(
      (p) => p.name.toLowerCase() === clean.toLowerCase()
    );
    if (duplicate) {
      triggerHaptic("error");
      setError(`"${clean}" is already in the match roster.`);
      return;
    }

    triggerHaptic("select");
    setGuestNames((prev) => [...prev, clean]);
    setGuestInput("");
    setError("");
  };

  const removeGuest = (guestIndex) => {
    triggerHaptic("tap");
    setGuestNames((prev) => prev.filter((_, i) => i !== guestIndex));
    setError("");
  };

  const handleContinue = () => {
    if (participants.length < 4) {
      triggerHaptic("error");
      setError("At least 4 players are required to start a game.");
      return;
    }

    const lowerNames = participants.map((p) => p.name.toLowerCase());
    if (new Set(lowerNames).size !== lowerNames.length) {
      triggerHaptic("error");
      setError("Every player in the match must have a unique name.");
      return;
    }

    triggerHaptic("confirm");
    onContinue({
      playerCount: participants.length,
      playerNames: participants.map((p) => p.name),
      participants: participants.map(({ name, profileId, preferredRoles }) => ({
        name,
        profileId,
        preferredRoles
      })),
      selectedProfileIds,
      guestNames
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
          <p>
            Select saved player profiles for this match or add guest players without a
            profile (guests receive random roles).
          </p>
        </div>

        {/* Saved Profiles Selection */}
        <section className="settings-card">
          <div className="settings-card-header">
            <div>
              <h2>Saved Profiles ({profiles.length})</h2>
              <p>
                Tap to include players in this game. Unselected profiles stay saved on
                your device.
              </p>
            </div>
            {onOpenProfiles && (
              <button
                type="button"
                className="manage-profiles-btn"
                onClick={() => {
                  triggerHaptic("tap");
                  onOpenProfiles();
                }}
              >
                Manage Profiles
              </button>
            )}
          </div>

          {profiles.length === 0 ? (
            <div className="settings-empty-profiles">
              No saved profiles yet. Create profiles to save preferred roles, or add
              guest players below.
            </div>
          ) : (
            <div className="profile-select-grid">
              {profiles.map((prof) => {
                const isSelected = selectedProfileIds.includes(prof.id);
                const totalPrefs =
                  (prof.preferredRoles?.civilian?.length ?? 0) +
                  (prof.preferredRoles?.police?.length ?? 0) +
                  (prof.preferredRoles?.mafia?.length ?? 0);
                return (
                  <button
                    key={prof.id}
                    type="button"
                    aria-pressed={isSelected}
                    className={`profile-select-chip ${isSelected ? "is-selected" : ""}`}
                    onClick={() => toggleProfile(prof.id)}
                  >
                    <div className="profile-chip-main">
                      <strong>{prof.name}</strong>
                      <span>{totalPrefs} preferred roles</span>
                    </div>
                    <span className="profile-chip-badge">
                      {isSelected ? "✓ Playing" : "+ Add"}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Add Guest Player (No Profile) */}
        <section className="settings-card">
          <div className="settings-card-header">
            <div>
              <h2>Add Guest Player</h2>
              <p>Players without a profile get a random role in their assigned team.</p>
            </div>
          </div>

          <form className="guest-add-form" onSubmit={handleAddGuest}>
            <input
              type="text"
              maxLength={28}
              placeholder="Enter guest player name..."
              value={guestInput}
              onChange={(e) => {
                setGuestInput(e.target.value);
                setError("");
              }}
            />
            <button type="submit" className="guest-add-btn">
              + Add Guest
            </button>
          </form>
        </section>

        {/* Active Match Roster */}
        <section className="settings-card">
          <div className="settings-card-header">
            <div>
              <h2>Match Roster ({totalCount} / 4+ min)</h2>
              <p>
                {totalCount >= 4
                  ? `${totalCount - mafiaPreviewCount} Town vs ${mafiaPreviewCount} Mafia`
                  : `Add ${4 - totalCount} more player${4 - totalCount === 1 ? "" : "s"} to begin.`}
              </p>
            </div>
            <span className="roster-count-pill">{totalCount} Players</span>
          </div>

          {participants.length === 0 ? (
            <div className="settings-empty-profiles">
              Select at least 4 profiles or guests above to form a match.
            </div>
          ) : (
            <ul className="active-roster-list">
              {participants.map((p) => (
                <li key={p.key} className="active-roster-item">
                  <div className="active-roster-info">
                    <strong>{p.name}</strong>
                    <span className={p.profileId ? "badge-profile" : "badge-guest"}>
                      {p.profileId ? "Profile · Preferred Roles" : "Guest · Random Role"}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="active-roster-remove"
                    aria-label={`Remove ${p.name}`}
                    onClick={() =>
                      p.profileId
                        ? toggleProfile(p.profileId)
                        : removeGuest(p.guestIndex)
                    }
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {error && <div className="settings-error">{error}</div>}

        <button type="button" className="settings-continue" onClick={handleContinue}>
          Continue to Rules &amp; Role Assignment →
        </button>
      </div>
    </main>
  );
}

export default Settings;
