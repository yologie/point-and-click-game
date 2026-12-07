// audio.js — WebAudio synth only. Every sound is generated in code:
// a click blip, a warm chime, the flint strike (filtered noise), and a
// short win arpeggio. No audio files, no network. The context is created
// lazily on the first user gesture, so headless screenshot runs stay silent.

let ctx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function audioCtx() {
  if (ctx !== null) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    ctx = null;
  }
  return ctx;
}

// A short sine blip with a quick decay.
function blip(freq, dur, vol, delay = 0, type = 'sine') {
  const ac = audioCtx();
  if (ac === null || muted) return;
  try {
    if (ac.state === 'suspended') void ac.resume();
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch {
    // Sound is garnish; a failure here must never break the game.
  }
}

// A burst of high-passed noise: the flint striking steel.
function strikeNoise(dur = 0.12, vol = 0.25) {
  const ac = audioCtx();
  if (ac === null || muted) return;
  try {
    if (ac.state === 'suspended') void ac.resume();
    const t0 = ac.currentTime;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 2500;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(t0);
  } catch {
    // Sound is garnish; a failure here must never break the game.
  }
}

// The named sounds the game plays. `play('win')` is the lamp-lighting
// arpeggio; everything else is one or two blips.
export function play(name) {
  if (muted) return;
  switch (name) {
    case 'click':
      blip(660, 0.07, 0.12, 0, 'triangle');
      break;
    case 'walk':
      blip(220, 0.05, 0.05, 0, 'sine');
      break;
    case 'chime':
      blip(523.25, 0.18, 0.14);
      blip(783.99, 0.28, 0.12, 0.09);
      break;
    case 'strike':
      strikeNoise();
      blip(1567.98, 0.1, 0.08, 0.02);
      break;
    case 'win':
      strikeNoise(0.15, 0.2);
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => blip(f, 0.5, 0.14, 0.12 + i * 0.13));
      break;
    default:
      blip(440, 0.07, 0.1);
      break;
  }
}
