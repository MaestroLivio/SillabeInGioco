"use strict";

/* ------------------------------------------------------------------
   00b. UTILITÀ CONDIVISE

   Prima erano in mezzo alla sezione «stato»; con i file separati
   servono già durante il caricamento dei dati (i livelli mescolano i
   distrattori appena nascono), quindi stanno in un file caricato per
   primo. Nessun'altra funzione qui: si aggiunge solo se davvero serve a
   più sezioni durante il caricamento.
   ------------------------------------------------------------------ */
function shuffleArr(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
