"use strict";

/* ------------------------------------------------------------------
   4. EFFETTI SONORI (WebAudio, nessun file esterno)
   ------------------------------------------------------------------ */
let audioCtx = null;
function ac() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}
function tone(freq, start, dur, type = "sine", gain = 0.12) {
  const ctx = ac();
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + start);
  o.stop(ctx.currentTime + start + dur + 0.02);
}
function fx(name) {
  if (!settings.soundOn) return;
  if (name === "place") { tone(660, 0, 0.11, "triangle", 0.1); tone(880, 0.06, 0.1, "triangle", 0.08); }
  if (name === "wrong") { tone(200, 0, 0.16, "sawtooth", 0.07); tone(160, 0.12, 0.18, "sawtooth", 0.06); }
  if (name === "hint") { tone(980, 0, 0.09, "sine", 0.07); }
  if (name === "win") { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.24, "triangle", 0.12)); }
  if (name === "click") { tone(440, 0, 0.05, "sine", 0.05); }
  if (name === "sparkle") { [1318, 1568, 2093].forEach((f, i) => tone(f, i * 0.07, 0.18, "sine", 0.06)); }
  if (name === "whoosh") { tone(720, 0, 0.09, "sine", 0.03); tone(540, 0.05, 0.12, "sine", 0.025); }
  if (name === "whoosh-back") { tone(420, 0, 0.1, "sine", 0.03); tone(560, 0.06, 0.1, "sine", 0.02); }
}
