// Giltspire — synthesised sound, no audio files. A tiny WebAudio helper
// that plays short blips and chords; everything is optional and muted
// with M. Audio starts only after the first user gesture.

let ctx = null;
let muted = false;

function audioCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0) {
  if (muted) return;
  const ac = audioCtx();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  play() { tone(520, 0.08, 'triangle', 0.1); },
  hit() { tone(180, 0.12, 'square', 0.1); tone(90, 0.16, 'sawtooth', 0.08, 0.02); },
  block() { tone(320, 0.1, 'sine', 0.09); tone(420, 0.08, 'sine', 0.06, 0.05); },
  draw() { tone(700, 0.05, 'triangle', 0.05); },
  coin() { tone(880, 0.08, 'sine', 0.08); tone(1320, 0.12, 'sine', 0.07, 0.07); },
  heal() { tone(440, 0.14, 'sine', 0.08); tone(660, 0.18, 'sine', 0.07, 0.1); },
  enemyDie() { tone(140, 0.25, 'sawtooth', 0.1); tone(70, 0.3, 'square', 0.08, 0.08); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.09, i * 0.09)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'sine', 0.09, i * 0.12)); },
  click() { tone(600, 0.05, 'triangle', 0.06); },
  error() { tone(140, 0.12, 'square', 0.07); },
};

export function isMuted() { return muted; }
export function toggleMute() { muted = !muted; return muted; }
