"use strict";

/* ==========================================================================
   AVVENTURA · MOTORE · SCENA
   Loop di gioco unico (requestAnimationFrame, con riserva setTimeout per i
   contesti senza frame), preferenze di accessibilità e dimensionamento canvas.
   ========================================================================== */
(function () {
  function haRaf() { return typeof window !== "undefined" && typeof window.requestAnimationFrame === "function"; }

  /**
   * creaLoop({ aggiorna(dt), disegna(ts), autoAvvia })
   * - dt in secondi, limitato a 50 ms per evitare salti dopo una pausa;
   * - `pausa()` ferma il tempo e il disegno; `riprendi()` riparte;
   * - `stop()` rilascia tutto.
   */
  function creaLoop(opzioni) {
    const o = opzioni || {};
    let attivo = false;
    let inPausa = false;
    let rafId = null;
    let timerId = null;
    let ultimo = 0;
    let frame = 0;

    function passo(ts) {
      if (!attivo || inPausa) return;
      const adesso = typeof ts === "number" ? ts : Date.now();
      const dt = ultimo ? Math.min(0.05, Math.max(0, (adesso - ultimo) / 1000)) : 0.016;
      ultimo = adesso;
      frame++;
      try { if (o.aggiorna) o.aggiorna(dt, frame); } catch (e) { /* un errore di scena non ferma l'app */ }
      try { if (o.disegna) o.disegna(adesso, dt); } catch (e) { /* idem */ }
      if (!attivo || inPausa) return;
      if (haRaf()) rafId = window.requestAnimationFrame(passo);
      else timerId = setTimeout(() => passo(Date.now()), 16);
    }

    function avvia() {
      if (attivo) return;
      attivo = true;
      inPausa = false;
      ultimo = 0;
      if (haRaf()) rafId = window.requestAnimationFrame(passo);
      else timerId = setTimeout(() => passo(Date.now()), 0);
    }
    function pausa() { inPausa = true; }
    function riprendi() {
      if (!attivo || !inPausa) return;
      inPausa = false;
      ultimo = 0;
      if (haRaf()) rafId = window.requestAnimationFrame(passo);
      else timerId = setTimeout(() => passo(Date.now()), 0);
    }
    function stop() {
      attivo = false;
      inPausa = false;
      if (rafId != null && typeof window !== "undefined" && window.cancelAnimationFrame) window.cancelAnimationFrame(rafId);
      if (timerId != null) clearTimeout(timerId);
      rafId = null; timerId = null;
    }
    if (o.autoAvvia !== false) avvia();
    return {
      avvia, pausa, riprendi, stop,
      get attivo() { return attivo; },
      get inPausa() { return inPausa; },
      get frame() { return frame; }
    };
  }

  /** Preferenze unificate: impostazioni app + avventura. */
  function preferenze() {
    let s = {};
    try { if (typeof settings !== "undefined" && settings) s = settings; } catch (e) { s = {}; }
    let arcade = {};
    try {
      if (window.AvventuraStore && AvventuraStore.profilo) {
        const p = AvventuraStore.profilo();
        arcade = (p && p.impostazioniArcade) || {};
      }
    } catch (e) { arcade = {}; }
    let bodyReduce = false;
    try { bodyReduce = !!(document.body && document.body.classList.contains("reduce-motion")); } catch (e) { bodyReduce = false; }
    const ridotto = !!(bodyReduce || s.reduceMotion || s.focusMode || arcade.particelle === false);
    return {
      ridotto,
      particelle: !ridotto,
      suono: s.soundOn !== false && arcade.suoni !== false,
      musica: !!arcade.musica,
      maiuscolo: !!s.tuttoMaiuscolo
    };
  }

  /** Prepara un canvas per il CSS e il devicePixelRatio (max 2). */
  function dimensiona(canvas, larghezzaCss, altezzaCss) {
    if (!canvas || !canvas.getContext) return null;
    const dpr = Math.min(2, (typeof window !== "undefined" && window.devicePixelRatio) || 1);
    const w = Math.max(1, Math.round((larghezzaCss || canvas.clientWidth || 960) * dpr));
    const h = Math.max(1, Math.round((altezzaCss || canvas.clientHeight || 420) * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const ctx = canvas.getContext("2d");
    if (ctx) { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    return { ctx, w: w / dpr, h: h / dpr, dpr };
  }

  /** Da usare nei test Node: restituisce true se il motore è caricato. */
  function pronta() { return true; }

  // Le transizioni didattiche condividono la pausa del disegno.
  function orologio() {
    const pendenti = new Set();
    let fermo = false, chiuso = false;
    function programma(t) {
      t.inizio = performance.now();
      t.id = setTimeout(() => {
        if (fermo || chiuso || !pendenti.delete(t)) return;
        t.fn();
      },t.ms);
    }
    function dopo(fn,ms) {
      if (chiuso) return;
      const t = { fn, ms };
      pendenti.add(t);
      if (!fermo) programma(t);
      return t;
    }
    function annulla(t) { if (pendenti.delete(t)) clearTimeout(t.id); }
    return { dopo, annulla,
      pausa() {
        if (fermo) return;
        fermo = true;
        for (const t of pendenti) {
          clearTimeout(t.id);
          t.ms = Math.max(0,t.ms - (performance.now()-t.inizio));
        }
      },
      riprendi() {
        if (!fermo || chiuso) return;
        fermo = false;
        pendenti.forEach(programma);
      },
      chiudi() { chiuso=true; pendenti.forEach(annulla); }
    };
  }
  window.AvventuraMotoreScena = { orologio, creaLoop, preferenze, dimensiona, pronta };
})();
