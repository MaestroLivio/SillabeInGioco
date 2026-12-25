"use strict";

/* ------------------------------------------------------------------
   6. NAVIGAZIONE SCHERMATE
   ------------------------------------------------------------------ */
const SCREENS = ["home", "percorsi", "words", "syll", "level", "exercises", "results", "trophies", "viaggio", "stories", "tachy", "unita", "avventura"];
function showScreen(name) {
  const prevScreen = L.screen;
  // cambiando schermata l'esercizio di scrittura non è più quello in corso
  if (document.body.classList.contains("typing-mode") || document.querySelector(".app.typing-mode")) {
    stopTyping(true);
  }
  // «Scrivi» resta acceso fra un livello e l'altro (riepilogo compreso) e si spegne lasciando il percorso.
  SCREENS.forEach(s => {
    const node = $("#screen-" + s);
    if (node) node.classList.toggle("active", s === name);
  });
  L.screen = name;
  if (typeof WRITE !== "undefined" && WRITE.on) {
    if (["level", "results"].includes(name)) {
      if (name === "level") resumeWriteMode();
    } else {
      WRITE.on = false;
      syncWriteButton();
    }
  }
  // non c'è niente da scorrere: la schermata viene ridimensionata per entrare
  // tutta nella finestra (vedi «Adattamento alla finestra»)
  scheduleFit();
  // ogni schermata ha la sua barra inferiore, di altezza diversa: si ricalcola
  // la variabile --bar-h dopo lo scambio, altrimenti il padding resta quello
  // della schermata precedente e l'ultima tessera finisce sotto la barra
  syncBottomBarHeight();
  if (name === "unita" && typeof renderUnita === "function") renderUnita();
  if (name === "percorsi" && window.PercorsiDebug) window.PercorsiDebug.render();
  if (name === "home" || name === "viaggio" || name === "tachy" || name === "unita") {
    closeMenus(null);
    if (name === "home") renderHome();
    // sul telefono queste schermate scorrono: si riparte dall'alto
    const lunga = $("#screen-" + name);
    if (lunga) lunga.scrollTop = 0;
  }
  if (name === "trophies") renderTrophies();
  if (name === "stories") renderStory();
  /* Direzione del cambio: si entra da destra quando si avanza e da sinistra
     quando si torna indietro. Solo le schede si muovono: un transform sulla
     schermata sposterebbe la barra fissa in fondo. */
  const prev = prevScreen;
  if (prev && prev !== name && SCREENS.includes(prev)) {
    const dir = SCREENS.indexOf(name) < SCREENS.indexOf(prev) ? "enter-back" : "enter-forward";
    const active = $("#screen-" + name);
    if (active) {
      active.classList.remove("enter-forward", "enter-back");
      void active.offsetWidth;
      active.classList.add(dir);
      setTimeout(() => active.classList.remove("enter-forward", "enter-back"), 600);
    }
    fx(dir === "enter-back" ? "whoosh-back" : "whoosh");
  }
}
