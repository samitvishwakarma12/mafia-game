const MUSIC_STORAGE_KEY = "mafia_music_enabled";

const listeners = new Set();

let audioCtx = null;
let masterGain = null;
let currentTheme = null;
let loopTimer = null;
let hasPlayedOneShot = false;
let stepIndex = 0;
let activeNodes = new Set();
let unlockBound = false;

const NOTE_FREQ = {
  A1: 55.0, Bb1: 58.27, C2: 65.41, D2: 73.42, Eb2: 77.78, F2: 87.31, G2: 98.0, Ab2: 103.83, A2: 110.0,
  C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, "C#4": 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, "F#4": 369.99, G4: 392.0, "G#4": 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, "C#5": 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, G5: 783.99, "G#5": 830.61, A5: 880.0
};

export function getMusicEnabled() {
  try {
    const raw = localStorage.getItem(MUSIC_STORAGE_KEY);
    if (raw === null) return true;
    return raw === "true";
  } catch {
    return true;
  }
}

export function subscribeMusic(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function ensureContext() {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;

  if (!audioCtx) {
    audioCtx = new Ctx();
    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.ratio.value = 4;
    masterGain = audioCtx.createGain();
    masterGain.gain.value = getMusicEnabled() ? 0.24 : 0;
    masterGain.connect(compressor);
    compressor.connect(audioCtx.destination);
  }

  return audioCtx;
}

function removeUnlockListeners(unlockFn) {
  if (typeof window === "undefined") return;
  window.removeEventListener("pointerdown", unlockFn);
  window.removeEventListener("pointerup", unlockFn);
  window.removeEventListener("touchend", unlockFn);
  window.removeEventListener("click", unlockFn);
  window.removeEventListener("keydown", unlockFn);
  unlockBound = false;
}

function bindAutoplayUnlock() {
  if (unlockBound || typeof window === "undefined") return;
  unlockBound = true;

  const unlock = async () => {
    const ctx = ensureContext();
    if (!ctx) return;

    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        return;
      }
    }

    if (ctx.state === "running") {
      removeUnlockListeners(unlock);
      if (getMusicEnabled() && currentTheme && !loopTimer && !hasPlayedOneShot) {
        startThemeScheduler(currentTheme);
      }
    }
  };

  window.addEventListener("pointerdown", unlock, { passive: true });
  window.addEventListener("pointerup", unlock, { passive: true });
  window.addEventListener("touchend", unlock, { passive: true });
  window.addEventListener("click", unlock, { passive: true });
  window.addEventListener("keydown", unlock, { passive: true });
}

function playTone({
  freq,
  type = "sine",
  duration = 0.4,
  volume = 0.2,
  attack = 0.02,
  filterFreq = 2200,
  delay = 0
}) {
  if (!audioCtx || !masterGain || audioCtx.state !== "running") return;

  const now = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const filter = audioCtx.createBiquadFilter();
  const gain = audioCtx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(filterFreq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);

  activeNodes.add(osc);
  osc.onended = () => activeNodes.delete(osc);

  osc.start(now);
  osc.stop(now + duration + 0.03);
}

function playKick(volume = 0.28, delay = 0) {
  if (!audioCtx || !masterGain || audioCtx.state !== "running") return;
  const now = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(118, now);
  osc.frequency.exponentialRampToValueAtTime(40, now + 0.14);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + 0.2);
}

function playHat(volume = 0.04, delay = 0) {
  if (!audioCtx || !masterGain || audioCtx.state !== "running") return;
  const now = audioCtx.currentTime + delay;
  const bufferSize = Math.floor(audioCtx.sampleRate * 0.04);
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;

  const hp = audioCtx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 6500;

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

  noise.connect(hp);
  hp.connect(gain);
  gain.connect(masterGain);
  noise.start(now);
}

function clearScheduler() {
  if (loopTimer) {
    clearInterval(loopTimer);
    loopTimer = null;
  }
  activeNodes.forEach((osc) => {
    try {
      osc.stop();
    } catch {
      // Ignore already stopped oscillators
    }
  });
  activeNodes.clear();
}

function runPartyStep(step) {
  // 116 BPM eighth-note groove (16-step loop)
  const bassLine = [
    "C2", null, "G2", null, "Eb2", null, "G2", null,
    "F2", null, "C2", null, "G2", null, "D2", "G2"
  ];
  const leadLine = [
    "G4", null, "Bb4", "C5", null, "Eb5", "D5", null,
    "C5", null, "Bb4", "G4", null, "F4", "G4", null
  ];
  const chords = {
    0: ["C4", "Eb4", "G4", "Bb4"],
    6: ["C4", "Eb4", "G4", "Bb4"],
    8: ["F3", "Ab3", "C4", "Eb4"],
    12: ["G3", "B3", "D4", "F4"]
  };

  if (step % 4 === 0) playKick(0.24);
  if (step % 2 === 1) playHat(0.035);

  const bass = bassLine[step % 16];
  if (bass) {
    playTone({
      freq: NOTE_FREQ[bass],
      type: "triangle",
      duration: 0.24,
      volume: 0.26,
      filterFreq: 520
    });
  }

  const chord = chords[step % 16];
  if (chord) {
    chord.forEach((n) => {
      playTone({
        freq: NOTE_FREQ[n],
        type: "sine",
        duration: 0.32,
        volume: 0.075,
        attack: 0.015,
        filterFreq: 1600
      });
    });
  }

  const lead = leadLine[step % 16];
  if (lead) {
    playTone({
      freq: NOTE_FREQ[lead],
      type: "triangle",
      duration: 0.2,
      volume: 0.11,
      attack: 0.01,
      filterFreq: 2100
    });
  }
}

function runNightStep(step) {
  // Dark moody D-minor noir soundscape (16-step slow pulse)
  const drone = {
    0: "D2",
    8: "Bb1",
    12: "A1"
  };
  const pads = {
    0: ["D3", "F3", "A3", "E4"],
    8: ["Bb2", "D3", "F3", "C4"]
  };
  const piano = [
    "A4", null, null, "F4", null, null, "E4", null,
    "D4", null, null, "A4", null, "C#5", null, null
  ];

  const dNote = drone[step % 16];
  if (dNote) {
    playTone({
      freq: NOTE_FREQ[dNote],
      type: "sine",
      duration: 3.4,
      volume: 0.24,
      attack: 0.4,
      filterFreq: 320
    });
  }

  const pad = pads[step % 16];
  if (pad) {
    pad.forEach((n) => {
      playTone({
        freq: NOTE_FREQ[n],
        type: "triangle",
        duration: 3.2,
        volume: 0.055,
        attack: 0.65,
        filterFreq: 750
      });
    });
  }

  const pNote = piano[step % 16];
  if (pNote) {
    playTone({
      freq: NOTE_FREQ[pNote],
      type: "sine",
      duration: 1.25,
      volume: 0.11,
      attack: 0.02,
      filterFreq: 1400
    });
  }
}

function runDayStep(step) {
  // Chirpy, calm C-major / Fmaj7 town theme (16-step gentle marimba & flute)
  const bass = {
    0: "C3",
    4: "A2",
    8: "F2",
    12: "G2"
  };
  const marimba = [
    "E4", "G4", "C5", "G4", "E4", "A4", "C5", "A4",
    "F4", "A4", "C5", "A4", "G4", "B4", "D5", "B4"
  ];
  const flute = {
    0: "E5",
    3: "G5",
    6: "E5",
    8: "F5",
    10: "E5",
    12: "D5"
  };

  const b = bass[step % 16];
  if (b) {
    playTone({
      freq: NOTE_FREQ[b],
      type: "sine",
      duration: 1.1,
      volume: 0.19,
      attack: 0.04,
      filterFreq: 500
    });
  }

  const m = marimba[step % 16];
  if (m) {
    playTone({
      freq: NOTE_FREQ[m],
      type: "sine",
      duration: 0.28,
      volume: 0.11,
      attack: 0.01,
      filterFreq: 2400
    });
  }

  const f = flute[step % 16];
  if (f) {
    playTone({
      freq: NOTE_FREQ[f],
      type: "triangle",
      duration: 0.55,
      volume: 0.075,
      attack: 0.06,
      filterFreq: 1900
    });
  }
}

function playTownWinJingle() {
  const fanfare = [
    { note: "C4", delay: 0.0, dur: 0.22 },
    { note: "E4", delay: 0.12, dur: 0.22 },
    { note: "G4", delay: 0.24, dur: 0.22 },
    { note: "C5", delay: 0.38, dur: 0.35 },
    { note: "E5", delay: 0.56, dur: 0.25 },
    { note: "G5", delay: 0.72, dur: 1.2 }
  ];
  fanfare.forEach(({ note, delay, dur }) => {
    playTone({
      freq: NOTE_FREQ[note],
      type: "triangle",
      duration: dur,
      volume: 0.16,
      attack: 0.02,
      filterFreq: 2800,
      delay
    });
  });

  ["C4", "E4", "G4", "B4", "D5"].forEach((note) => {
    playTone({
      freq: NOTE_FREQ[note],
      type: "sine",
      duration: 1.6,
      volume: 0.08,
      attack: 0.08,
      filterFreq: 2200,
      delay: 0.72
    });
  });
}

function playMafiaWinJingle() {
  playKick(0.32, 0);
  playKick(0.28, 0.52);

  const motif = [
    { note: "A3", delay: 0.0, dur: 0.26 },
    { note: "E4", delay: 0.18, dur: 0.26 },
    { note: "C4", delay: 0.36, dur: 0.24 },
    { note: "D4", delay: 0.52, dur: 0.24 },
    { note: "E4", delay: 0.68, dur: 0.28 },
    { note: "G#4", delay: 0.88, dur: 0.32 },
    { note: "A4", delay: 1.1, dur: 1.4 }
  ];
  motif.forEach(({ note, delay, dur }) => {
    playTone({
      freq: NOTE_FREQ[note],
      type: "sawtooth",
      duration: dur,
      volume: 0.1,
      attack: 0.025,
      filterFreq: 1100,
      delay
    });
  });

  ["A2", "E3", "C4", "G#4"].forEach((note) => {
    playTone({
      freq: NOTE_FREQ[note],
      type: "triangle",
      duration: 1.8,
      volume: 0.08,
      attack: 0.08,
      filterFreq: 950,
      delay: 1.1
    });
  });
}

function startThemeScheduler(theme) {
  clearScheduler();
  if (!getMusicEnabled()) return;

  const ctx = ensureContext();
  if (!ctx || ctx.state !== "running") return;

  stepIndex = 0;

  if (theme === "win-town") {
    hasPlayedOneShot = true;
    playTownWinJingle();
    return;
  }
  if (theme === "win-mafia") {
    hasPlayedOneShot = true;
    playMafiaWinJingle();
    return;
  }

  const stepHandlers = {
    party: { fn: runPartyStep, intervalMs: 258 }, // 116 BPM 8ths
    night: { fn: runNightStep, intervalMs: 440 }, // 68 BPM 8ths
    day: { fn: runDayStep, intervalMs: 312 }      // 96 BPM 8ths
  };

  const config = stepHandlers[theme];
  if (!config) return;

  config.fn(stepIndex++);
  loopTimer = setInterval(() => {
    config.fn(stepIndex++);
  }, config.intervalMs);
}

export function playMusicTheme(theme) {
  if (currentTheme === theme && (loopTimer || hasPlayedOneShot)) return;
  if (currentTheme !== theme) {
    hasPlayedOneShot = false;
    clearScheduler();
  }
  currentTheme = theme;

  if (!getMusicEnabled()) {
    bindAutoplayUnlock();
    return;
  }

  const ctx = ensureContext();
  if (!ctx) return;

  if (ctx.state === "running") {
    startThemeScheduler(theme);
    return;
  }

  bindAutoplayUnlock();
  ctx.resume().then(() => {
    if (ctx.state === "running" && currentTheme === theme && getMusicEnabled() && !loopTimer && !hasPlayedOneShot) {
      startThemeScheduler(theme);
    }
  }).catch(() => {});
}

export function stopMusic() {
  currentTheme = null;
  hasPlayedOneShot = false;
  clearScheduler();
}

export function setMusicEnabled(enabled) {
  const next = Boolean(enabled);
  try {
    localStorage.setItem(MUSIC_STORAGE_KEY, String(next));
  } catch {
    // Ignore storage access errors
  }

  listeners.forEach((listener) => listener(next));

  const ctx = ensureContext();
  if (ctx && masterGain) {
    masterGain.gain.setTargetAtTime(next ? 0.24 : 0, ctx.currentTime, 0.08);
  }

  if (next && currentTheme) {
    if (ctx?.state === "suspended") {
      ctx.resume().then(() => startThemeScheduler(currentTheme)).catch(() => {});
    } else {
      startThemeScheduler(currentTheme);
    }
  } else if (!next) {
    clearScheduler();
  }

  return next;
}
