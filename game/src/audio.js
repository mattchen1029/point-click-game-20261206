// Tiny synthesised sound effects, made with the Web Audio API only.
// No audio files are shipped; every sound is a few oscillators, so the game
// stays silent until the player first clicks (browsers demand a gesture).

let audioCtx = null;

/** Create the audio context on the first user gesture. Safe to call often. */
export function ensureAudio() {
  if (audioCtx !== null) return;
  try {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (Ctor) audioCtx = new Ctor();
  } catch {
    audioCtx = null;
  }
}

/** One soft note: a sine tone that fades out. */
function note(freq, atSeconds, durSeconds, gainValue, type = 'sine') {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, audioCtx.currentTime + atSeconds);
  gain.gain.linearRampToValueAtTime(gainValue, audioCtx.currentTime + atSeconds + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + atSeconds + durSeconds);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(audioCtx.currentTime + atSeconds);
  osc.stop(audioCtx.currentTime + atSeconds + durSeconds + 0.05);
}

/** Play one of the game's named sounds. Unknown names stay silent. */
export function playSound(name) {
  if (!audioCtx) return;
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  if (name === 'click') {
    note(660, 0, 0.07, 0.08, 'triangle');
  } else if (name === 'step') {
    note(180, 0, 0.05, 0.05, 'sine');
  } else if (name === 'unlock') {
    note(392, 0, 0.12, 0.1, 'triangle');
    note(523, 0.09, 0.16, 0.1, 'triangle');
  } else if (name === 'chime') {
    // The old clock wakes: a little midnight chime.
    [523, 659, 784, 1047].forEach((freq, i) => note(freq, i * 0.16, 0.9, 0.12, 'sine'));
    note(262, 0, 1.4, 0.06, 'sine');
  }
}
