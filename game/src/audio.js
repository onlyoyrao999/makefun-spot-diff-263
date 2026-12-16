// audio.js — tiny synthesized chimes (Web Audio, no files, no network).
let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playFound(streak = 1) {
  const base = 660 + Math.min(streak, 6) * 55;
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.14);
}

export function playWrong() {
  tone(196, 0, 0.2, 'triangle', 0.14);
  tone(147, 0.09, 0.26, 'triangle', 0.12);
}

export function playHint() {
  tone(880, 0, 0.16, 'sine', 0.1);
  tone(1174, 0.1, 0.22, 'sine', 0.1);
}

export function playWin() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.42, 'sine', 0.16));
  tone(1318, 0.46, 0.6, 'sine', 0.12);
}

export function playTick() {
  tone(1046, 0, 0.07, 'square', 0.045);
}
