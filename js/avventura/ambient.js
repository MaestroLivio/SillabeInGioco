"use strict";

/* ==========================================================================
   AVVENTURA · AMBIENTI — strati parallasse e particelle, senza immagini remote
   ========================================================================== */
(function () {
  function particelle(world) {
    if (!world || typeof AvventuraFeedback !== "undefined" && AvventuraFeedback.reduced()) return "";
    const emo = world.particelle || ["✨"];
    let html = "";
    for (let i = 0; i < 6; i++) {
      const e = emo[i % emo.length];
      const left = 6 + ((i * 17 + 5) % 88);
      const dur = 9 + ((i * 3) % 8);
      const delay = (i * 1.3).toFixed(1);
      html += `<span class="av-particle" style="left:${left}%;bottom:-10%;animation-duration:${dur}s;animation-delay:-${delay}s;font-size:${12 + (i % 3) * 3}px">${e}</span>`;
    }
    return html;
  }

  function htmlInterno(worldId, lite) {
    const M = window.MondiAvventura;
    const world = M ? M.perId(worldId) : null;
    const id = world ? world.id : "A";
    const trees = lite ? "" : `<span class="av-tree t1" aria-hidden="true"></span><span class="av-tree t2" aria-hidden="true"></span><span class="av-tree t3" aria-hidden="true"></span><span class="av-tree t4" aria-hidden="true"></span>`;
    return `<div class="av-scene-art" data-av-world="${id}" style="position:absolute;inset:0;z-index:0;overflow:hidden" aria-hidden="true">
      <div class="av-sky"></div>
      <div class="av-sun"></div>
      <div class="av-cloud c1"></div><div class="av-cloud c2"></div><div class="av-cloud c3"></div>
      <div class="av-far"></div>
      <div class="av-mid"></div>
      <div class="av-near"></div>
      ${trees}
      <div class="av-particles">${particelle(world)}</div>
    </div>`;
  }

  /** Monta lo sfondo del mondo dentro un contenitore già posizionato. */
  function mount(el, worldId) {
    if (!el) return;
    const M = window.MondiAvventura;
    const world = M ? M.perId(worldId) : { id: "A" };
    el.setAttribute("data-av-world", world.id);
    let bg = el.querySelector(":scope > .av-ambient-bg");
    if (!bg) {
      bg = document.createElement("div");
      bg.className = "av-ambient-bg av-world-host";
      bg.setAttribute("aria-hidden", "true");
      bg.style.position = "absolute";
      bg.style.inset = "0";
      bg.style.zIndex = "0";
      bg.style.pointerEvents = "none";
      el.prepend(bg);
    }
    bg.setAttribute("data-av-world", world.id);
    bg.innerHTML = htmlInterno(world.id, false);
  }

  function html(worldId) { return htmlInterno(worldId, true); }

  window.AvventuraAmbient = { mount, html, particelle };
})();
