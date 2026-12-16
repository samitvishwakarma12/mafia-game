const PROFILES_STORAGE_KEY = "mafia_player_profiles";

export const ROLE_PREFERENCE_LIMITS = {
  civilian: 3,
  police: 2,
  mafia: 2
};

const listeners = new Set();

function sanitizePreferences(raw = {}) {
  return {
    civilian: Array.isArray(raw.civilian)
      ? [...new Set(raw.civilian)].slice(0, ROLE_PREFERENCE_LIMITS.civilian)
      : [],
    police: Array.isArray(raw.police)
      ? [...new Set(raw.police)].slice(0, ROLE_PREFERENCE_LIMITS.police)
      : [],
    mafia: Array.isArray(raw.mafia)
      ? [...new Set(raw.mafia)].slice(0, ROLE_PREFERENCE_LIMITS.mafia)
      : []
  };
}

export function getProfiles() {
  try {
    const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((p) => p && typeof p.id === "string" && typeof p.name === "string")
      .map((p) => ({
        id: p.id,
        name: p.name.trim(),
        preferredRoles: sanitizePreferences(p.preferredRoles),
        updatedAt: p.updatedAt || Date.now()
      }));
  } catch {
    return [];
  }
}

function writeProfiles(profiles) {
  try {
    localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage access errors
  }
  listeners.forEach((listener) => listener(profiles));
}

export function saveProfile({ id, name, preferredRoles }) {
  const cleanName = (name || "").trim();
  if (!cleanName) {
    throw new Error("Profile name is required.");
  }

  const profiles = getProfiles();
  const profileId = id || `prof-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const nextProfile = {
    id: profileId,
    name: cleanName,
    preferredRoles: sanitizePreferences(preferredRoles),
    updatedAt: Date.now()
  };

  const exists = profiles.some((p) => p.id === profileId);
  const updated = exists
    ? profiles.map((p) => (p.id === profileId ? nextProfile : p))
    : [nextProfile, ...profiles];

  writeProfiles(updated);
  return nextProfile;
}

export function deleteProfile(id) {
  const updated = getProfiles().filter((p) => p.id !== id);
  writeProfiles(updated);
  return updated;
}

export function subscribeProfiles(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
