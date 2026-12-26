"use strict";

/* ==========================================================================
   AVVENTURA · SUONI — estende fx() con i nomi av-* (Web Audio, nessun file)
   ========================================================================== */
(function () {
  const baseFx = (typeof window.fx === "function") ? window.fx : function () {};
  let musicNodes = [];
  let musicOn = false;

  function toneAt(freq, when, dur, type, gain, slideTo) {
    const ctx = (typeof ac === "function") ? ac() : null;
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(0.05, dur));
    o.connect(g).connect(ctx.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.04);
  }

  function play(name) {
    if (typeof settings === "undefined" || !settings.soundOn) return;
    if (name === "av-pick") { toneAt(880, 0, 0.11, "sine", 0.07, 1320); return; }
    if (name === "av-bloom") { [523, 659, 784].forEach((f, i) => toneAt(f, i * 0.07, 0.16, "triangle", 0.07)); return; }
    if (name === "av-gear") { toneAt(180, 0, 0.14, "square", 0.035, 140); return; }
    if (name === "av-bell") { toneAt(1568, 0, 0.18, "sine", 0.06); toneAt(2093, 0.05, 0.18, "sine", 0.04); return; }
    if (name === "av-pop") { toneAt(440, 0, 0.12, "sine", 0.06, 880); return; }
    if (name === "av-softno") { toneAt(300, 0, 0.14, "triangle", 0.05, 260); return; }
    if (name === "av-splash") { toneAt(500, 0, 0.16, "sine", 0.045, 300); return; }
    if (name === "av-door") { toneAt(240, 0, 0.13, "triangle", 0.05, 180); return; }
    if (name === "av-thrust") { toneAt(120, 0, 0.3, "sine", 0.045, 260); return; }
    if (name === "av-camera") { toneAt(1200, 0, 0.07, "square", 0.04); toneAt(800, 0.03, 0.06, "sine", 0.04); return; }
    if (name === "av-capsula") { toneAt(392, 0, 0.2, "triangle", 0.06, 523); return; }
    if (name === "av-festa") { [523, 659, 784, 1046, 1318].forEach((f, i) => toneAt(f, i * 0.09, 0.22, "triangle", 0.07)); return; }
    /* Motore di scena: eventi di gioco (fasce piccolo / medio / grande). */
    if (name === "av-step") { toneAt(150 + Math.random() * 30, 0, 0.05, "triangle", 0.035, 110); return; }
    if (name === "av-jump") { toneAt(440, 0, 0.13, "sine", 0.06, 760); return; }
    if (name === "av-collect") { [659, 784, 988, 1318].forEach((f, i) => toneAt(f, i * 0.055, 0.15, "triangle", 0.06)); return; }
    if (name === "av-stumble") { toneAt(330, 0, 0.16, "triangle", 0.05, 210); toneAt(240, 0.05, 0.14, "sine", 0.04, 180); return; }
    if (name === "av-arrive") { [392, 523, 659, 784, 1046, 1318].forEach((f, i) => toneAt(f, i * 0.09, 0.28, "triangle", 0.065)); return; }
    if (name === "av-projector") { toneAt(120, 0, 0.22, "sawtooth", 0.03, 180); toneAt(240, 0.05, 0.2, "sine", 0.035, 300); return; }
    if (name === "av-page") { toneAt(520, 0, 0.09, "triangle", 0.04, 340); return; }
    if (name === "av-lantern") { [523, 659, 880].forEach((f, i) => toneAt(f, i * 0.05, 0.18, "sine", 0.055)); return; }
    if (name === "av-chime") { [659, 880, 1046].forEach((f, i) => toneAt(f, i * 0.07, 0.22, "triangle", 0.055)); return; }
    baseFx(name);
  }

  /* Estende fx() globale: i nomi av-* passano di qui, gli altri restano quelli di sempre. */
  window.fx = function (name) {
    if (typeof name === "string" && name.indexOf("av-") === 0) return play(name);
    return baseFx(name);
  };

  function stopMusic() {
    musicOn = false;
    musicNodes.forEach(n => { try { n.stop ? n.stop() : n.disconnect(); } catch (e) { /* già fermo */ } });
    musicNodes = [];
  }

  /* Musica generativa leggerissima: 4 note in loop, spenta di default. */
  function startMusic(theme) {
    stopMusic();
    const ctx = (typeof ac === "function") ? ac() : null;
    if (!ctx) return;
    const scale = { A: [392, 440, 523, 587], B: [349, 392, 440, 523], C: [330, 392, 440, 494], D: [294, 349, 392, 440], E: [392, 440, 494, 587], F: [440, 494, 587, 659] }[theme] || [392, 440, 523, 587];
    let i = 0;
    musicOn = true;
    const tick = () => {
      if (!musicOn) return;
      if (typeof settings !== "undefined" && settings.soundOn) {
        toneAt(scale[i % scale.length], 0, 0.55, "sine", 0.018);
        toneAt(scale[i % scale.length] / 2, 0, 0.9, "sine", 0.012);
      }
      i++;
    };
    tick();
    const timer = setInterval(tick, 900);
    musicNodes.push({ stop: () => clearInterval(timer) });
  }

  window.AvventuraAudio = { play, startMusic, stopMusic, isMusicOn: () => musicOn };
})();
