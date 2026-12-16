const PREFS_STORAGE_KEY = "mafia_user_preferences";

export const DEFAULT_PREFERENCES = {
  websiteStyle: "3d", // "3d" | "simple"
  hudStyle: "complex" // "complex" | "simple"
};

const listeners = new Set();

export function getPreferences() {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFERENCES };
    const parsed = JSON.parse(raw);
    return {
      websiteStyle: parsed.websiteStyle === "simple" ? "simple" : "3d",
      hudStyle: parsed.hudStyle === "simple" ? "simple" : "complex"
    };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function updatePreferences(patch) {
  const next = {
    ...getPreferences(),
    ...patch
  };

  try {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage access errors
  }

  listeners.forEach((listener) => listener(next));
  return next;
}

export function subscribePreferences(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
