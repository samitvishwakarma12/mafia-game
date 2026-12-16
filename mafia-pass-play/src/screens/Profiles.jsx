import { useState } from "react";
import "./Profiles.css";
import { roleRegistry } from "../game/registry/RoleRegistry";
import { ROLE_ASSETS } from "../game/roleAssets";
import { ROLE_PREFERENCE_LIMITS } from "../utils/profiles";
import { useProfiles } from "../hooks/useProfiles";
import { triggerHaptic } from "../utils/haptics";

const CATEGORY_SECTIONS = [
  {
    id: "civilian",
    title: "Civilian Roles",
    subtitle: "Town protectors, healers & power roles",
    limit: ROLE_PREFERENCE_LIMITS.civilian
  },
  {
    id: "police",
    title: "Police & Law Roles",
    subtitle: "Investigators & vigilante justice",
    limit: ROLE_PREFERENCE_LIMITS.police
  },
  {
    id: "mafia",
    title: "Mafia Roles",
    subtitle: "Syndicate operatives & saboteurs",
    limit: ROLE_PREFERENCE_LIMITS.mafia
  }
];

const EMPTY_PREFS = { civilian: [], police: [], mafia: [] };

function Profiles({ onBack, onStartGame }) {
  const { profiles, upsertProfile, removeProfile } = useProfiles();
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [preferredRoles, setPreferredRoles] = useState(EMPTY_PREFS);
  const [error, setError] = useState("");
  const [savedBanner, setSavedBanner] = useState("");

  const startNew = () => {
    triggerHaptic("tap");
    setEditingId(null);
    setName("");
    setPreferredRoles(EMPTY_PREFS);
    setError("");
    setSavedBanner("");
  };

  const loadForEdit = (profile) => {
    triggerHaptic("select");
    setEditingId(profile.id);
    setName(profile.name);
    setPreferredRoles({
      civilian: [...(profile.preferredRoles?.civilian ?? [])],
      police: [...(profile.preferredRoles?.police ?? [])],
      mafia: [...(profile.preferredRoles?.mafia ?? [])]
    });
    setError("");
    setSavedBanner("");
  };

  const toggleRole = (category, roleId, limit) => {
    setError("");
    setSavedBanner("");
    setPreferredRoles((prev) => {
      const current = prev[category] ?? [];
      if (current.includes(roleId)) {
        triggerHaptic("tap");
        return {
          ...prev,
          [category]: current.filter((id) => id !== roleId)
        };
      }
      if (current.length >= limit) {
        triggerHaptic("warning");
        setError(`You can select up to ${limit} ${category} role${limit > 1 ? "s" : ""}.`);
        return prev;
      }
      triggerHaptic("select");
      return {
        ...prev,
        [category]: [...current, roleId]
      };
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) {
      triggerHaptic("error");
      setError("Please enter a player name for this profile.");
      return;
    }

    const duplicate = profiles.some(
      (p) => p.id !== editingId && p.name.toLowerCase() === clean.toLowerCase()
    );
    if (duplicate) {
      triggerHaptic("error");
      setError("A profile with that name already exists.");
      return;
    }

    try {
      const saved = upsertProfile({
        id: editingId,
        name: clean,
        preferredRoles
      });

      triggerHaptic("confirm");
      setEditingId(saved.id);
      setSavedBanner(`Saved profile "${saved.name}" to this device.`);
      setError("");
    } catch (err) {
      triggerHaptic("error");
      setError(err?.message || "Unable to save profile.");
    }
  };

  const handleDelete = (id) => {
    triggerHaptic("warning");
    removeProfile(id);
    if (editingId === id) {
      startNew();
    }
  };

  return (
    <main className="profiles-page">
      <div className="profiles-shell">
        <div className="profiles-topbar">
          <button
            type="button"
            className="profiles-back-btn"
            onClick={() => {
              triggerHaptic("tap");
              onBack();
            }}
          >
            ← Back
          </button>

          {onStartGame && (
            <button
              type="button"
              className="profiles-start-btn"
              onClick={() => {
                triggerHaptic("confirm");
                onStartGame();
              }}
            >
              Start Game Setup →
            </button>
          )}
        </div>

        <header className="profiles-heading">
          <span className="profiles-eyebrow">LOCAL PROFILE CACHE</span>
          <h1>Player Profiles</h1>
          <p>
            Save player profiles on this device with preferred roles from each team.
            Unselected profiles stay saved for future games.
          </p>
        </header>

        <div className="profiles-layout">
          {/* Saved Profiles List */}
          <aside className="profiles-sidebar">
            <div className="profiles-sidebar-head">
              <h2>Saved ({profiles.length})</h2>
              <button type="button" className="profiles-new-btn" onClick={startNew}>
                + New Profile
              </button>
            </div>

            {profiles.length === 0 ? (
              <div className="profiles-empty">
                No saved profiles yet. Create your first player profile on the right!
              </div>
            ) : (
              <ul className="profiles-list">
                {profiles.map((prof) => {
                  const civCount = prof.preferredRoles?.civilian?.length ?? 0;
                  const polCount = prof.preferredRoles?.police?.length ?? 0;
                  const mafCount = prof.preferredRoles?.mafia?.length ?? 0;
                  return (
                    <li
                      key={prof.id}
                      className={`profile-list-card ${editingId === prof.id ? "is-active" : ""}`}
                    >
                      <button
                        type="button"
                        className="profile-list-select"
                        onClick={() => loadForEdit(prof)}
                      >
                        <strong>{prof.name}</strong>
                        <span className="profile-list-counts">
                          Civ {civCount}/{ROLE_PREFERENCE_LIMITS.civilian} · Pol {polCount}/{ROLE_PREFERENCE_LIMITS.police} · Maf {mafCount}/{ROLE_PREFERENCE_LIMITS.mafia}
                        </span>
                      </button>
                      <button
                        type="button"
                        className="profile-delete-btn"
                        aria-label={`Delete ${prof.name}`}
                        onClick={() => handleDelete(prof.id)}
                      >
                        ✕
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </aside>

          {/* Profile Editor */}
          <form className="profiles-editor" onSubmit={handleSave}>
            <div className="profiles-editor-head">
              <h2>{editingId ? "Edit Profile" : "Create New Profile"}</h2>
              {editingId && (
                <button type="button" className="profiles-reset-link" onClick={startNew}>
                  Create New Instead
                </button>
              )}
            </div>

            <div className="profile-name-field">
              <label htmlFor="profile-name-input">Player Name</label>
              <input
                id="profile-name-input"
                type="text"
                maxLength={28}
                placeholder="e.g. Alex"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError("");
                  setSavedBanner("");
                }}
              />
            </div>

            {CATEGORY_SECTIONS.map((cat) => {
              const roles = roleRegistry.getByCategory(cat.id);
              const selected = preferredRoles[cat.id] ?? [];
              return (
                <section key={cat.id} className={`pref-category-block cat-${cat.id}`}>
                  <div className="pref-category-head">
                    <div>
                      <h3>{cat.title}</h3>
                      <span>{cat.subtitle}</span>
                    </div>
                    <strong className="pref-limit-pill">
                      {selected.length} / {cat.limit} selected
                    </strong>
                  </div>

                  <div className="pref-role-grid">
                    {roles.map((role) => {
                      const isPicked = selected.includes(role.id);
                      const symbol = ROLE_ASSETS[role.id]?.symbol;
                      return (
                        <button
                          key={role.id}
                          type="button"
                          aria-pressed={isPicked}
                          className={`pref-role-chip ${isPicked ? "is-picked" : ""}`}
                          onClick={() => toggleRole(cat.id, role.id, cat.limit)}
                        >
                          {symbol && <img src={symbol} alt="" className="pref-role-icon" />}
                          <span className="pref-role-name">{role.name}</span>
                          <span className="pref-role-check">{isPicked ? "✓" : "+"}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}

            {error && <div className="profiles-error">{error}</div>}
            {savedBanner && <div className="profiles-success">{savedBanner}</div>}

            <div className="profiles-editor-actions">
              <button type="submit" className="profiles-save-btn">
                {editingId ? "Update Profile" : "Save Profile"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}

export default Profiles;
