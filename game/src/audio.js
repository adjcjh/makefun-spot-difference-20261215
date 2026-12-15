// Tiny WebAudio chimes, made on the fly: no audio files to load.
let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.12) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}

export function chimeFound(combo) {
  const base = 660 + Math.min(combo, 6) * 60;
  tone(base, 0, 0.16);
  tone(base * 1.5, 0.07, 0.22);
}

export function thudWrong() {
  tone(150, 0, 0.2, "triangle", 0.16);
  tone(110, 0.05, 0.24, "triangle", 0.12);
}

export function fanfare() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.34, "sine", 0.13));
}

export function tickUrgent() {
  tone(980, 0, 0.06, "square", 0.04);
}
