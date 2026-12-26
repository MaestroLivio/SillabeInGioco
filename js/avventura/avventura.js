"use strict";

/* ==========================================================================
   AVVENTURA · BOOTSTRAP
   Integra il Nido e la mappa con l'app esistente senza riscriverne i flussi.
   ========================================================================== */
(function () {
  const UI = window.AvventuraUI;
  const Arcade = window.AvventuraArcade;

  function aggiornaDiario() {
    try {
      if (UI && UI.renderMap && document.querySelector("#screen-avventura.active")) UI.renderMap();
      if (UI) UI.renderNido();
    } catch (e) { /* la UI si aggiorna al prossimo ingresso */ }
  }

  function onScreenChange(name) {
    try {
      if (name === "avventura" && UI) UI.renderMap();
      if (name === "home" && UI) UI.renderNido();
      if (name === "home" || name === "avventura") {
        const p = window.AvventuraStore && AvventuraStore.profilo();
        if (p) {
          const home = document.querySelector("#screen-home");
          if (home) home.setAttribute("data-av-world", p.mondo || "A");
          const nido = document.querySelector("#av-nido");
          if (nido && UI) UI.renderNido();
        }
      }
      if (name === "unita") {
        const p = window.AvventuraStore && AvventuraStore.profilo();
        if (p) {
          const map = document.querySelector("#avUnitGames");
          if (map && Arcade) {
            const uid = (window.UnitaDebug && UnitaDebug.unitaCorrenteCalcolata()) || p.unitaCorrente;
            const u = window.UnitaApprendimento && UnitaApprendimento.unita(uid);
            const mom = u && u.momenti ? u.momenti[0] : "riconosco";
            fillGames(map, uid, mom);
          }
        }
      }
    } catch (e) { /* nessun blocco di navigazione */ }
  }

  function fillGames(box, uid, momento) {
    if (!box || !Arcade) return;
    const giochi = Arcade.giochiPer(uid, momento, false).slice(0, 8);
    const scene = (window.AvventuraScene && AvventuraScene.compatibili) ? AvventuraScene.compatibili(uid, momento, false) : [];
    if (!giochi.length && !scene.length) { box.innerHTML = ""; return; }
    box.innerHTML = "";
    giochi.forEach(g => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "av-game-card";
      b.innerHTML = `<span class="av-game-emoji" aria-hidden="true">${g.icona || "🎮"}</span><span><span class="av-game-name">${g.nome}</span><span class="av-game-desc">${g.desc || ""}</span></span>`;
      b.setAttribute("aria-label", `${g.nome}: ${g.desc || ""}. Apre il gioco con i contenuti dell'unità ${uid}.`);
      b.onclick = () => { if (typeof fx === "function") fx("click"); Arcade.avvia(g.id, { unit: uid, momento }); };
      box.appendChild(b);
    });
    scene.forEach(s => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "av-game-card av-game-scene";
      b.innerHTML = `<span class="av-game-emoji" aria-hidden="true">${s.icona || "✨"}</span><span><span class="av-game-name">${s.nome}</span><span class="av-game-desc">${s.desc || ""}</span></span>`;
      b.setAttribute("aria-label", `${s.nome}: ${s.desc || ""}. Apre la scena con i contenuti dell'unità ${uid}.`);
      b.onclick = () => { if (typeof fx === "function") fx("click"); AvventuraScene.avvia(s.id, { unit: uid, momento }); };
      box.appendChild(b);
    });
  }

  function init() {
    try {
      // La schermata mappa entra nell'elenco delle schermate dell'app.
      if (typeof SCREENS !== "undefined" && !SCREENS.includes("avventura")) SCREENS.push("avventura");
    } catch (e) { /* nessun problema */ }
    try {
      if (typeof window.showScreen === "function" && !window.showScreen.__avWrap) {
        const base = window.showScreen;
        const wrap = function (name) {
          const r = base.apply(this, arguments);
          onScreenChange(name);
          return r;
        };
        wrap.__avWrap = true;
        window.showScreen = wrap;
      }
    } catch (e) { /* nessun blocco */ }
    try {
      if (typeof window.renderHome === "function" && !window.renderHome.__avWrap) {
        const baseHome = window.renderHome;
        const wrapHome = function () {
          const r = baseHome.apply(this, arguments);
          try { if (UI) UI.renderNido(); } catch (e) { /* niente */ }
          return r;
        };
        wrapHome.__avWrap = true;
        window.renderHome = wrapHome;
      }
    } catch (e) { /* nessun blocco */ }
    // bottoni della nuova schermata mappa
    const homeBtn = document.querySelector("#avMapHomeBtn");
    if (homeBtn) homeBtn.onclick = () => { if (typeof stopAudio === "function") stopAudio(); if (typeof showScreen === "function") showScreen("home"); };
    const closeBtn = document.querySelector("#avMapCloseBtn");
    if (closeBtn) closeBtn.onclick = () => { if (typeof stopAudio === "function") stopAudio(); if (typeof showScreen === "function") showScreen("home"); };
    if (UI) UI.renderNido();
    const p = window.AvventuraStore && AvventuraStore.profilo();
    if (p) {
      const home = document.querySelector("#screen-home");
      if (home) home.setAttribute("data-av-world", p.mondo || "A");
    }
  }

  window.Avventura = { init, renderNido: () => UI && UI.renderNido(), openMap: id => UI && UI.openMap(id), renderMap: () => UI && UI.renderMap(), aggiornaDiario, onScreenChange, fillGames, arcade: Arcade };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
