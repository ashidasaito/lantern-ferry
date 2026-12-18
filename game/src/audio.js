// Tiny WebAudio plucks, made in code. No audio files, no network.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, at, length, type, gain) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain || 0.08, ctx.currentTime + at);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + at + length);
    osc.connect(amp).connect(ctx.destination);
    osc.start(ctx.currentTime + at);
    osc.stop(ctx.currentTime + at + length);
  } catch (err) { /* sound is decoration, never a blocker */ }
}

export function playSound(name) {
  if (name === "deal") { tone(520, 0, 0.12, "triangle"); tone(780, 0.07, 0.12, "triangle"); }
  if (name === "play") tone(660, 0, 0.16, "triangle", 0.1);
  if (name === "capture") { tone(880, 0, 0.14, "sine", 0.1); tone(1174, 0.09, 0.2, "sine", 0.1); }
  if (name === "hurt") tone(180, 0, 0.25, "sawtooth", 0.05);
  if (name === "surge") { tone(740, 0, 0.12, "square", 0.04); tone(1108, 0.08, 0.22, "square", 0.04); }
  if (name === "win") [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.14, 0.4, "triangle", 0.1));
  if (name === "loss") [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.4, "triangle", 0.09));
}
