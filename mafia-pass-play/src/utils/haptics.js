const HAPTICS_STORAGE_KEY = "mafia_haptics_enabled";

export const HAPTIC_PATTERNS = {
  tap: 10,
  select: 16,
  confirm: [20, 18, 28],
  reveal: [16, 26, 42],
  warning: [32, 28, 32, 28, 48],
  elimination: [55, 35, 85],
  victory: [28, 36, 28, 36, 65, 45, 105],
  tick: 6
};

const listeners = new Set();

export function isHapticsSupported() {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.vibrate === "function"
  );
}

export function getHapticsEnabled() {
  try {
    const raw = localStorage.getItem(HAPTICS_STORAGE_KEY);
    if (raw === null) return true;
    return raw === "true";
  } catch {
    return true;
  }
}

export function setHapticsEnabled(enabled) {
  const next = Boolean(enabled);
  try {
    localStorage.setItem(HAPTICS_STORAGE_KEY, String(next));
  } catch {
    // Ignore storage access errors
  }

  listeners.forEach((listener) => listener(next));

  if (next) {
    triggerHaptic("select");
  } else if (isHapticsSupported()) {
    try {
      navigator.vibrate(0);
    } catch {
      // Ignore vibration errors
    }
  }

  return next;
}

export function subscribeHaptics(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function triggerHaptic(type = "tap") {
  if (!getHapticsEnabled() || !isHapticsSupported()) {
    return false;
  }

  const pattern = HAPTIC_PATTERNS[type] ?? HAPTIC_PATTERNS.tap;

  try {
    return navigator.vibrate(pattern);
  } catch {
    return false;
  }
}
