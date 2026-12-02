// Sunpetal Acres — tiny synthesised sounds, no audio files.
// One clear job: every blip the garden makes, built with WebAudio
// oscillators at play time. Nothing is loaded, nothing is copied.

let ctx = null;

function audio() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// A short note: frequency in Hz, seconds long, triangle or sine wave.
function note(muted, freq, dur, type, when, volume) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + (when || 0);
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'triangle';
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume || 0.12, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sounds = {
  plant(muted) {
    note(muted, 330, 0.12, 'triangle', 0, 0.1);
    note(muted, 494, 0.14, 'triangle', 0.07, 0.1);
  },
  water(muted) {
    // A falling sprinkle: three quick descending notes.
    note(muted, 880, 0.09, 'sine', 0, 0.07);
    note(muted, 660, 0.09, 'sine', 0.07, 0.07);
    note(muted, 520, 0.12, 'sine', 0.14, 0.07);
  },
  harvest(muted) {
    note(muted, 523, 0.1, 'triangle', 0, 0.11);
    note(muted, 659, 0.1, 'triangle', 0.06, 0.11);
    note(muted, 784, 0.18, 'triangle', 0.12, 0.12);
  },
  coin(muted) {
    note(muted, 988, 0.1, 'sine', 0, 0.1);
    note(muted, 1319, 0.22, 'sine', 0.08, 0.1);
  },
  weed(muted) {
    note(muted, 220, 0.08, 'triangle', 0, 0.08);
    note(muted, 180, 0.12, 'triangle', 0.06, 0.08);
  },
  error(muted) {
    note(muted, 160, 0.14, 'triangle', 0, 0.09);
  },
  dawn(muted) {
    // A little sunrise arpeggio when a new day begins.
    note(muted, 392, 0.12, 'triangle', 0, 0.09);
    note(muted, 523, 0.12, 'triangle', 0.1, 0.09);
    note(muted, 659, 0.2, 'triangle', 0.2, 0.1);
  },
  win(muted) {
    [523, 659, 784, 1047].forEach((f, i) => note(muted, f, 0.22, 'triangle', i * 0.12, 0.11));
  },
};
