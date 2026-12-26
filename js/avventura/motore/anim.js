"use strict";

/* ==========================================================================
   AVVENTURA · MOTORE · ANIM
   Funzioni pure di interpolazione, easing e tween. Nessun DOM: usabili
   anche nei test Node (scripts/avventura/verify.js).
   ========================================================================== */
(function () {
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function easeIn(t) { t = clamp(t, 0, 1); return t * t * t; }
  function easeInOut(t) { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOutBack(t) {
    t = clamp(t, 0, 1);
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
  function easeOutBounce(t) {
    t = clamp(t, 0, 1);
    const n1 = 7.5625, d1 = 2.75;
    if (t < 1 / d1) return n1 * t * t;
    if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
    if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
    return n1 * (t -= 2.625 / d1) * t + 0.984375;
  }
  function osc(t, freq) { return Math.sin((t || 0) * (freq || 1) * Math.PI * 2); }
  function pingPong(t, dur) {
    if (!(dur > 0)) return 0;
    const x = (t || 0) % (dur * 2);
    return x <= dur ? x / dur : 2 - x / dur;
  }

  /** Tween semplice: da `da` a `a` in `durata` secondi. */
  function tween(da, a, durata, easing) {
    const ease = easing || easeOut;
    let t = 0;
    const d = Math.max(0.001, durata || 0.001);
    return {
      avanza(dt) { t = clamp(t + (dt || 0), 0, d); return t / d; },
      get valore() { return lerp(da, a, ease(t / d)); },
      get progresso() { return t / d; },
      get fatto() { return t >= d; },
      reset() { t = 0; },
      imposta(inizio) { t = clamp(inizio * d, 0, d); }
    };
  }

  /** Sequenza di tween in cascata: restituisce il valore del tween attivo. */
  function sequenza(passi) {
    const lista = (passi || []).slice();
    let i = 0;
    return {
      avanza(dt) {
        let resto = dt || 0;
        while (i < lista.length) {
          const p = lista[i];
          const prima = p.progresso;
          const t = p.avanza(resto);
          resto = Math.max(0, resto - (t - prima) * (p.durata || 0));
          if (!p.fatto) break;
          i++;
          if (resto <= 0) break;
        }
        return i >= lista.length;
      },
      get fatto() { return i >= lista.length; },
      get indice() { return i; },
      get valore() { return i < lista.length ? lista[i].valore : (lista.length ? lista[lista.length - 1].valore : 0); },
      reset() { i = 0; lista.forEach(p => p.reset()); }
    };
  }

  window.AvventuraAnim = {
    clamp, lerp, easeOut, easeIn, easeInOut, easeOutBack, easeOutBounce, osc, pingPong, tween, sequenza
  };
})();
