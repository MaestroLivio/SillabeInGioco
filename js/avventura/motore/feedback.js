"use strict";

/* ==========================================================================
   AVVENTURA · MOTORE · FEEDBACK
   Un solo punto per gli eventi di gioco: fasce piccolo / medio / grande.
   Ogni evento accende più canali (suono + particelle + annuncio) e rispetta
   "riduci animazioni".
   ========================================================================== */
(function () {
  const FASCE = {
    piccolo: { suono: "av-pick", particelle: 4, classe: "av-fx-small" },
    medio: { suono: "av-bloom", particelle: 10, classe: "av-fx-medium" },
    grande: { suono: "av-festa", particelle: 18, classe: "av-fx-large" }
  };
  const COLORI = ["#FFD23F", "#FF8A00", "#7CCF6A", "#6FC3E8", "#FFB3BE", "#C7B6F0"];

  function ridotto() {
    try {
      if (window.AvventuraMotoreScena && AvventuraMotoreScena.preferenze) return AvventuraMotoreScena.preferenze().ridotto;
    } catch (e) { /* fallback sotto */ }
    try {
      if (window.AvventuraFeedback && AvventuraFeedback.reduced) return AvventuraFeedback.reduced();
    } catch (e) { /* niente */ }
    return false;
  }

  function annuncia(testo) {
    if (!testo) return;
    try { if (typeof announce === "function") { announce(testo); return; } } catch (e) { /* niente */ }
    try {
      const live = document.querySelector("#avLive") || document.querySelector("#live");
      if (live) live.textContent = testo;
    } catch (e) { /* niente */ }
  }

  /**
   * emetti(host, fascia, opzioni)
   * host: contenitore posizionato (position:relative/absolute) per le particelle.
   * opzioni: { x, y (0..1 del riquadro), colore, suono (nome), testo, forza }
   */
  function emetti(host, fascia, opzioni) {
    const o = opzioni || {};
    const f = FASCE[fascia] || FASCE.piccolo;
    if (o.suono !== false) {
      try {
        const suono = o.suono || f.suono;
        if (window.AvventuraAudio && AvventuraAudio.play) AvventuraAudio.play(suono);
        else if (typeof fx === "function") fx(suono);
      } catch (e) { /* audio facoltativo */ }
    }
    if (o.testo) annuncia(o.testo);
    if (ridotto() || !host || o.particelle === false) return;
    try {
      if (typeof document === "undefined") return;
      const n = Math.min(20, o.forza || f.particelle);
      const x = Math.round((o.x == null ? 0.5 : o.x) * 100);
      const y = Math.round((o.y == null ? 0.5 : o.y) * 100);
      const colore = o.colore || null;
      for (let i = 0; i < n; i++) {
        const s = document.createElement("span");
        s.className = "av-fx-spark";
        const ang = (Math.PI * 2 * i) / n + (i % 3) * 0.3;
        const dist = 24 + (i % 4) * 16;
        s.style.left = x + "%";
        s.style.top = y + "%";
        s.style.setProperty("--dx", Math.round(Math.cos(ang) * dist) + "px");
        s.style.setProperty("--dy", Math.round(Math.sin(ang) * dist - 18) + "px");
        s.style.background = colore || COLORI[i % COLORI.length];
        s.style.animationDelay = (i % 3) * 30 + "ms";
        host.appendChild(s);
        setTimeout(() => s.remove(), 900);
      }
    } catch (e) { /* le particelle sono un di più */ }
  }

  window.AvventuraMotoreFeedback = { FASCE, emetti, annuncia, ridotto };
})();
