// Sound: tiny synthesized blips from the Web Audio API — no audio files, no
// network, nothing to load. Everything is optional: if audio is unavailable the
// game simply plays silent. Sounds are short and answer a click at once.

let audioContext = null;

/** Lazily create the shared AudioContext on the first user gesture. */
function context() {
  if (audioContext) return audioContext;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  } catch {
    return null;
  }
  return audioContext;
}

/** One short sine blip: frequency slides from `from` to `to` over `seconds`. */
function blip(from, to, seconds, volume) {
  const ctx = context();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(from, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(to, 1), ctx.currentTime + seconds);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + seconds);
  } catch {
    // A blocked or missing audio device must never break the game.
  }
}

/** A soft click for examining something. */
export function playClick() {
  blip(520, 380, 0.07, 0.12);
}

/** A bright two-note chime for picking something up. */
export function playPickup() {
  blip(660, 660, 0.09, 0.14);
  setTimeout(() => blip(880, 880, 0.12, 0.14), 70);
}

/** A low, warm chord for solving a puzzle step. */
export function playSolve() {
  blip(392, 392, 0.16, 0.16);
  setTimeout(() => blip(523, 523, 0.2, 0.16), 90);
  setTimeout(() => blip(659, 659, 0.28, 0.16), 180);
}

/** A rising shimmer for lighting the lamp — the win sound. */
export function playWin() {
  [523, 659, 784, 1047].forEach((freq, i) => {
    setTimeout(() => blip(freq, freq, 0.3, 0.15), i * 110);
  });
}

/** A dull thud for a wrong use. */
export function playWrong() {
  blip(180, 120, 0.12, 0.1);
}
