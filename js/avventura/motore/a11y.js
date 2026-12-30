"use strict";

/* ==========================================================================
   AVVENTURA · MOTORE · A11Y
   Lo specchio accessibile delle scene: ogni scena ha azioni DOM reali
   (button), un annuncio aria-live e il focus gestito.
   ========================================================================== */
(function () {
  function live(host) {
    if (!host || typeof document === "undefined") return null;
    let el = host.querySelector("[data-av-live]");
    if (!el) {
      el = document.createElement("div");
      el.className = "sr-only";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      el.setAttribute("data-av-live", "1");
      host.appendChild(el);
    }
    return el;
  }

  function annuncia(host, testo) {
    const el = live(host);
    if (el) el.textContent = testo || "";
    else if (window.AvventuraMotoreFeedback) AvventuraMotoreFeedback.annuncia(testo);
  }

  /**
   * creaGruppo({ etichetta, voci:[{val,testo,aria,classe,disabilitato}], colonne, onScelta })
   * Restituisce il contenitore con bottoni reali, navigabili con Tab e frecce.
   */
  function creaGruppo(opzioni) {
    const o = opzioni || {};
    const wrap = document.createElement("div");
    wrap.className = "av-a11y-group" + (o.classe ? " " + o.classe : "");
    wrap.setAttribute("role", "group");
    wrap.setAttribute("aria-label", o.etichetta || "Scegli");
    (o.voci || []).forEach(v => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "av-choice" + (v.classe ? " " + v.classe : "");
      b.dataset.avVal = String(v.val);
      const risposta = String(v.testo || "").trim().toUpperCase().replace(/’/g, "'");
      if (/^[A-ZÀÈÉÌÒÙ' ]+$/.test(risposta)) b.dataset.risposta = risposta;
      if (v.aria) b.setAttribute("aria-label", v.aria);
      if (v.disabilitato) b.disabled = true;
      b.textContent = v.testo == null ? String(v.val) : String(v.testo);
      if (v.illustrata) FigureCAA.scelta(b, v.testo);
      b.addEventListener("click", () => { if (!b.disabled && o.onScelta) o.onScelta(v.val, b); });
      wrap.appendChild(b);
    });
    wrap.addEventListener("keydown", e => {
      const k = e.key;
      if (k !== "ArrowRight" && k !== "ArrowDown" && k !== "ArrowLeft" && k !== "ArrowUp") return;
      const lista = Array.from(wrap.querySelectorAll("button:not([disabled])"));
      if (!lista.length) return;
      e.preventDefault();
      const i = lista.indexOf(document.activeElement);
      const dir = (k === "ArrowRight" || k === "ArrowDown") ? 1 : -1;
      const next = lista[(i + dir + lista.length) % lista.length];
      if (next && next.focus) next.focus();
    });
    return wrap;
  }

  function focusPrimo(host) {
    if (!host) return;
    const el = host.querySelector(".av-a11y-group button:not([disabled])") || host.querySelector("button:not([disabled])");
    if (el && el.focus) { try { el.focus({ preventScroll: true }); } catch (e) { /* niente */ } }
  }

  window.AvventuraMotoreA11y = { live, annuncia, creaGruppo, focusPrimo };
})();
