const HAPTICS_STORAGE_KEY = "mafia_haptics_enabled";
const VIBRATION_STORAGE_KEY = "mafia_vibration_enabled";

export const HAPTIC_PATTERNS = {
  tap: 10,
  select: 16,
  confirm: [20, 18, 28],
  reveal: [16, 26, 42],
  warning: [32, 28, 32, 28, 48],
  error: [32, 28, 32, 28, 48],
  elimination: [55, 35, 85],
  victory: [28, 36, 28, 36, 65, 45, 105],
  tick: 6
};

const listeners = new Set();
let hapticAudioCtx = null;
let pulseTimer = null;

export function isHapticsSupported() {
  const hasVibrate =
    typeof navigator !== "undefined" &&
    typeof navigator.vibrate === "function";
  const hasAudio =
    typeof window !== "undefined" &&
    Boolean(window.AudioContext || window.webkitAudioContext);
  return hasVibrate || hasAudio;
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
    triggerHaptic("confirm");
  } else if (
    typeof navigator !== "undefined" &&
    typeof navigator.vibrate === "function"
  ) {
    try {
      navigator.vibrate(0);
    } catch {
      // Ignore vibration errors
    }
  }

  return next;
}

export function getVibrationEnabled() {
  try {
    const raw = localStorage.getItem(VIBRATION_STORAGE_KEY);
    if (raw === null) return true;
    return raw === "true";
  } catch {
    return true;
  }
}

export function setVibrationEnabled(enabled) {
  const next = Boolean(enabled);
  try {
    localStorage.setItem(VIBRATION_STORAGE_KEY, String(next));
  } catch {
    // Ignore storage access errors
  }

  listeners.forEach((listener) => listener(getHapticsEnabled()));

  if (next && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(20);
    } catch {
      // Ignore vibration errors
    }
  } else if (!next && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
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

function getHapticAudioContext() {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!hapticAudioCtx) {
    hapticAudioCtx = new Ctx();
  }
  if (hapticAudioCtx.state === "suspended") {
    hapticAudioCtx.resume().catch(() => {});
  }
  return hapticAudioCtx;
}

function playTactileThump({
  startFreq = 130,
  endFreq = 65,
  duration = 0.024,
  volume = 0.16,
  delay = 0,
  type = "sine"
}) {
  const ctx = getHapticAudioContext();
  if (!ctx || ctx.state !== "running") return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), now + duration);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.01);
}

function triggerTactileAudio(type) {
  switch (type) {
    case "tick":
      playTactileThump({ startFreq: 240, endFreq: 160, duration: 0.012, volume: 0.08 });
      break;
    case "tap":
      playTactileThump({ startFreq: 150, endFreq: 85, duration: 0.018, volume: 0.14 });
      break;
    case "select":
      playTactileThump({ startFreq: 185, endFreq: 95, duration: 0.022, volume: 0.18 });
      break;
    case "confirm":
      playTactileThump({ startFreq: 140, endFreq: 70, duration: 0.024, volume: 0.2, delay: 0 });
      playTactileThump({ startFreq: 180, endFreq: 95, duration: 0.028, volume: 0.22, delay: 0.048 });
      break;
    case "reveal":
      playTactileThump({ startFreq: 110, endFreq: 75, duration: 0.025, volume: 0.18, delay: 0 });
      playTactileThump({ startFreq: 190, endFreq: 135, duration: 0.036, volume: 0.22, delay: 0.055 });
      break;
    case "warning":
    case "error":
      playTactileThump({ startFreq: 105, endFreq: 55, duration: 0.035, volume: 0.24, delay: 0, type: "triangle" });
      playTactileThump({ startFreq: 95, endFreq: 50, duration: 0.04, volume: 0.24, delay: 0.065, type: "triangle" });
      break;
    case "elimination":
      playTactileThump({ startFreq: 90, endFreq: 38, duration: 0.065, volume: 0.3, delay: 0 });
      playTactileThump({ startFreq: 68, endFreq: 32, duration: 0.08, volume: 0.26, delay: 0.08 });
      break;
    case "victory":
      playTactileThump({ startFreq: 130, endFreq: 95, duration: 0.03, volume: 0.2, delay: 0 });
      playTactileThump({ startFreq: 170, endFreq: 120, duration: 0.03, volume: 0.22, delay: 0.07 });
      playTactileThump({ startFreq: 220, endFreq: 150, duration: 0.05, volume: 0.26, delay: 0.14 });
      break;
    default:
      playTactileThump({});
  }
}

function triggerVisualImpulse(type) {
  if (typeof document === "undefined") return;
  const heavyTypes = new Set(["elimination", "warning", "error", "victory"]);
  const kind = heavyTypes.has(type) ? "heavy" : "soft";
  document.body.dataset.haptic = kind;
  if (pulseTimer) clearTimeout(pulseTimer);
  pulseTimer = setTimeout(() => {
    if (document.body.dataset.haptic === kind) {
      delete document.body.dataset.haptic;
    }
  }, kind === "heavy" ? 160 : 90);
}

export function triggerHaptic(type = "tap") {
  const hapticsOn = getHapticsEnabled();
  const vibrationOn = getVibrationEnabled();
  if (!hapticsOn && !vibrationOn) {
    return false;
  }

  const pattern = HAPTIC_PATTERNS[type] ?? HAPTIC_PATTERNS.tap;
  let vibrated = false;

  if (
    vibrationOn &&
    typeof navigator !== "undefined" &&
    typeof navigator.vibrate === "function"
  ) {
    try {
      vibrated = navigator.vibrate(pattern);
    } catch {
      vibrated = false;
    }
  }

  // Tactile audio impulse + visual feedback when haptics are enabled
  if (hapticsOn) {
    triggerTactileAudio(type);
    triggerVisualImpulse(type);
  }

  return vibrated || hapticsOn;
}
