// Tiny synthesized sounds — no audio files, no network. A soft pluck on
// pick-up, a low click on the lock, a warm arpeggio when the light is lit.
// Everything is guarded: silence is always acceptable.
let ctx = null;

function audio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch (e) {
    return null;
  }
}

function tone(freq, at, dur, gain) {
  const ac = audio();
  if (!ac) return;
  try {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ac.currentTime + at);
    g.gain.exponentialRampToValueAtTime(gain, ac.currentTime + at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
    o.connect(g).connect(ac.destination);
    o.start(ac.currentTime + at);
    o.stop(ac.currentTime + at + dur + 0.05);
  } catch (e) {
    /* silent */
  }
}

export function playPickup() {
  tone(660, 0, 0.25, 0.08);
  tone(990, 0.07, 0.3, 0.06);
}

export function playUnlock() {
  tone(220, 0, 0.12, 0.1);
  tone(330, 0.09, 0.18, 0.1);
}

export function playWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => tone(n, i * 0.12, 0.6, 0.07));
}
