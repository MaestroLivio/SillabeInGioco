"use strict";

/* ==========================================================================
   AVVENTURA · FEEDBACK — feste brevi, errori gentili, particelle
   ========================================================================== */
(function () {
  function reduced() {
    let arcade = false;
    try { arcade = !!(window.AvventuraStore && AvventuraStore.profilo().impostazioniArcade.particelle === false); } catch (e) { /* niente */ }
    return arcade || (typeof settings !== "undefined" && (settings.reduceMotion || settings.focusMode)) ||
      (document.body && document.body.classList.contains("reduce-motion"));
  }

  function pioggia(host, emoji, n) {
    if (!host || reduced()) return;
    const count = Math.max(1, Math.min(n || 10, 18));
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      s.className = "av-fall";
      s.textContent = emoji || "✨";
      s.style.left = (6 + Math.random() * 88) + "%";
      s.style.animationDuration = (0.9 + Math.random() * 0.8) + "s";
      s.style.animationDelay = (Math.random() * 0.25) + "s";
      s.style.fontSize = (12 + Math.random() * 10) + "px";
      s.style.background = "transparent";
      s.style.width = "auto";
      s.style.height = "auto";
      host.appendChild(s);
      setTimeout(() => s.remove(), 2200);
    }
  }

  function festa(esito) {
    const host = document.querySelector("#av-arcade .av-arcade-bg");
    pioggia(host, "✨", 10);
    if (typeof confetti === "function" && esito && esito.stelle >= 2) {
      try { confetti(esito.stelle); } catch (e) { /* il confetti è un di più */ }
    }
    if (typeof AvventuraAudio !== "undefined") AvventuraAudio.play("av-festa");
  }

  function erroreGentile(el) {
    if (el) {
      el.classList.remove("av-wrong");
      void el.offsetWidth;
      el.classList.add("av-wrong");
    }
    if (typeof AvventuraAudio !== "undefined") AvventuraAudio.play("av-softno");
  }

  function pulse(el) {
    if (!el || reduced()) return;
    el.classList.remove("av-pop");
    void el.offsetWidth;
    el.classList.add("av-pop");
  }

  window.AvventuraFeedback = { festa, erroreGentile, pulse, pioggia, reduced };
})();
