"use strict";

/* ------------------------------------------------------------------
   0. BLOCCO DI ZOOM E GESTI DI INGRANDIMENTO

   L'app deve restare della misura decisa da `fitScreen()`: lo zoom del
   browser (pinch, doppio tocco, Ctrl+rotella, Ctrl +/−) romperebbe il
   calcolo e farebbe uscire i contenuti dallo schermo. Il viewport è già
   `user-scalable=no`; qui si chiudono le altre strade, senza toccare i
   gesti normali (tocco, trascinamento delle tessere, scorrimento dei
   pannelli).
   ------------------------------------------------------------------ */
(function bloccaZoom() {
  const stop = e => { if (e.cancelable) e.preventDefault(); };
  // pinch su Safari (iOS e macOS)
  ["gesturestart", "gesturechange", "gestureend"].forEach(t =>
    document.addEventListener(t, stop, { passive: false }));
  // zoom da trackpad/browser: Ctrl o Cmd + rotella
  window.addEventListener("wheel", e => {
    if (e.ctrlKey || e.metaKey) stop(e);
  }, { passive: false });
  // scorciatoie da tastiera del browser
  window.addEventListener("keydown", e => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    if (["+", "-", "=", "_", "0"].includes(e.key)) stop(e);
  }, { passive: false });
})();

/* ==========================================================================
   SILLABE IN GIOCO — logica applicativa
   Sezioni: dati · stato · voce · suoni · illustrazioni · schermate ·
            livello · drag&drop · assistenza · esercizi · stampa · trofei
   ========================================================================== */
