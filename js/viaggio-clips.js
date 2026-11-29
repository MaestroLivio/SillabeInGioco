/* ==========================================================================
   «IL VIAGGIO DELLE SILLABE» — clip di spiegazione e di riepilogo
   --------------------------------------------------------------------------
   Ogni famiglia di esercizi ha due clip brevi, in motion graphics:
     - «spiega-…»   → come funziona l'esercizio (prima di giocare);
     - «riepiloga-…» → che cosa resta da ricordare (dopo aver giocato).
   Le scene sono disegnate con gli stessi colori e gli stessi materiali
   dell'app (tessere, caselle, figure): niente video esterni, niente rete.
   La voce è registrata (audio/clips/<id>.mp3, voce italiana) e le didascalie
   restano sempre leggibili, anche con le animazioni spente.

   Il file espone:
     window.ViaggioClipsDati  → famiglie, mappa modello→famiglia, clip
     window.ViaggioClips      → il lettore (open, openFamily, stop, …)
   ========================================================================== */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.ViaggioClipsDati = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  /* ------------------------------------------------------------------
     1. FAMIGLIE DI ESERCIZI
     ------------------------------------------------------------------ */
  const FAMIGLIE = {
    ascolto:   { nome: "Ascoltare e scegliere", icona: "👂", colore: "#3f8ee6" },
    iniziale:  { nome: "La prima sillaba",      icona: "🖼️", colore: "#41cbb0" },
    finale:    { nome: "L'ultima sillaba",      icona: "🎯", colore: "#ffa12e" },
    caccia:    { nome: "Caccia al suono",       icona: "🔎", colore: "#ff7f6a" },
    completa:  { nome: "Completa la parola",    icona: "🧩", colore: "#9b7bf0" },
    treno:     { nome: "Il treno delle sillabe", icona: "🚂", colore: "#2d7d72" },
    memory:    { nome: "Memory",                icona: "🃏", colore: "#ff9ec7" },
    segmenta:  { nome: "Contare le sillabe",    icona: "✂️", colore: "#3cb463" },
    posizione: { nome: "Dove si trova",         icona: "📍", colore: "#d67d09" },
    frase:     { nome: "Le frasi",              icona: "💬", colore: "#2a63a8" },
    famiglia:  { nome: "Le famiglie",           icona: "👨‍👩‍👧‍👦", colore: "#e8564e" }
  };

  /* I modelli arrivano dal generatore con suffissi varianti (-1, -2, …):
     la mappa usa la chiave senza suffisso. */
  const MAPPA = {
    "ascolta-a": "ascolto", "ascolta-b": "ascolto", "ascolta-suono": "ascolto",
    "ascolta-gruppo": "ascolto", "discrimina": "ascolto", "mod-ascolta": "ascolto",
    "mod-accento": "ascolto",
    "immagine-iniziale": "iniziale", "trova-iniziale": "iniziale",
    "trova-suono": "iniziale", "trova-gruppo": "iniziale",
    "mod-prima-sillaba": "iniziale", "mod-trappola": "iniziale",
    "immagine-finale": "finale", "mod-finale": "finale",
    "caccia-finale": "caccia", "caccia-suono": "caccia", "caccia-gruppo": "caccia",
    "completa": "completa", "completa-suono": "completa", "completa-gruppo": "completa",
    "mod-doppia": "completa", "mod-dittongo": "completa", "mod-cqu": "completa",
    "mod-gruppo": "completa",
    "treno": "treno",
    "memory": "memory", "memory-parola": "memory",
    "segmenta": "segmenta",
    "posizione": "posizione", "posizione-suono": "posizione",
    "posizione-gruppo": "posizione", "mod-posizione": "posizione",
    "frase-ordina": "frase", "frase-nascondi": "frase", "frase-completa": "frase",
    "inventa": "frase",
    "famiglia": "famiglia"
  };

  /* ------------------------------------------------------------------
     2. PEZZI DI SCENA (HTML minimo, animato dal CSS)
     ------------------------------------------------------------------ */
  const chip = (t, cls, d) => `<span class="vc-chip${cls ? " " + cls : ""} anim" style="--d:${d || 0}s">${t}</span>`;
  const pic = (e, cap, cls, d) => `<figure class="vc-pic anim ${cls || ""}" style="--d:${d || 0}s"><span class="vc-emoji" aria-hidden="true">${e}</span><figcaption>${cap}</figcaption></figure>`;
  const slot = (t, filled, d) => `<span class="vc-slot${filled ? " filled" : ""} anim" style="--d:${d || 0}s">${t || "…"}</span>`;
  const tap = d => `<span class="vc-tap" style="--d:${d || 1.2}s" aria-hidden="true"></span>`;
  const ear = () => `<div class="vc-ear anim" aria-hidden="true">👂<i></i><i></i><i></i></div>`;
  const spk = (d) => `<span class="vc-speaker anim" style="--d:${d || 0.15}s" aria-hidden="true">🔊</span>`;
  const row = (inner, cls) => `<div class="vc-row${cls ? " " + cls : ""}">${inner}</div>`;
  const grid = (inner, cls) => `<div class="vc-grid${cls ? " " + cls : ""}">${inner}</div>`;
  const step = (n, text, d) => `<span class="vc-step anim" style="--d:${d || 0}s"><b>${n}</b>${text}</span>`;
  const check = (d) => `<span class="vc-check anim" style="--d:${d || 0.6}s" aria-hidden="true">✔</span>`;
  const clap = (d) => `<span class="vc-clap anim" style="--d:${d || 0}s" aria-hidden="true">👏</span>`;
  const card = (text, cls, d) => `<span class="vc-card${cls ? " " + cls : ""} anim" style="--d:${d || 0}s">${text}</span>`;

  /* ------------------------------------------------------------------
     3. LE CLIP
     `voce` è il testo letto da VoiceStudio (italiano, voce registrata).
     `scene` è la sequenza: `w` è il peso (quanto resta a schermo).
     ------------------------------------------------------------------ */
  const CLIPS = [
    /* ---------------- ASCOLTARE ---------------- */
    {
      id: "spiega-ascolto", famiglia: "ascolto", tipo: "spiega",
      titolo: "Ascoltare e scegliere", sottotitolo: "Il primo passo: ascoltare bene",
      voce: "Prima si ascolta. Tocca l'altoparlante e ascolta con calma la sillaba. Poi scegli, tra le tessere, quella che hai sentito. Se non sei sicuro, riascolta: puoi farlo tutte le volte che vuoi.",
      scene: [
        { w: 1.1, cap: "Prima ascolta: una sillaba alla volta.", html: `${ear()}${spk(0.6)}` },
        { w: 1.2, cap: "Poi scegli la tessera che hai sentito.", html: row([chip("BA", "", 0), chip("BO", "", 0.15), chip("BU", "", 0.3), chip("BI", "", 0.45)]) },
        { w: 1.3, cap: "Tocca la tessera giusta. Puoi riascoltare sempre.", html: row([chip("BA", "dim", 0), chip("BO", "is-target", 0.15) + tap(1.1), chip("BU", "dim", 0.3)]) }
      ]
    },
    {
      id: "riepiloga-ascolto", famiglia: "ascolto", tipo: "riepiloga",
      titolo: "Ricorda: ascolta, poi scegli", sottotitolo: "Riepilogo",
      voce: "Ricorda: ascoltare è il primo passo. Una sillaba alla volta, senza fretta. Prima ascolti, poi scegli. Se ti sembra difficile, rallenta e riascolta: la voce è sempre lì.",
      scene: [
        { w: 1, cap: "Ascolta, scegli, riascolta: sempre in questo ordine.", html: row([step(1, "Ascolta", 0), step(2, "Scegli", 0.2), step(3, "Riascolta", 0.4)]) },
        { w: 1, cap: "Se non sei sicuro, riascolta: non c'è fretta.", html: `${spk(0)}${row([chip("BO", "is-target", 0.3)])}` }
      ]
    },

    /* ---------------- SILLABA INIZIALE ---------------- */
    {
      id: "spiega-iniziale", famiglia: "iniziale", tipo: "spiega",
      titolo: "La prima sillaba", sottotitolo: "Dove comincia la parola",
      voce: "Guarda l'immagine: è una mela. Ascolta il suo nome: me-la. La prima sillaba è me. Tocca la tessera me. Le altre sillabe restano lì: sono solo distrattori.",
      scene: [
        { w: 1, cap: "Guarda: una mela.", html: pic("🍎", "MELA", "vc-pic-xl") },
        { w: 1.2, cap: "Il nome è ME-LA: la prima sillaba è ME.", html: `${pic("🍎", "MELA", "vc-pic-sm", 0)}${row([chip("ME", "is-target", 0.5), chip("LA", "dim", 0.65)])}` },
        { w: 1.2, cap: "Tocca ME: è l'inizio della parola.", html: row([chip("MA", "dim", 0), chip("ME", "is-target", 0.15) + tap(1.1), chip("MO", "dim", 0.3)]) }
      ]
    },
    {
      id: "riepiloga-iniziale", famiglia: "iniziale", tipo: "riepiloga",
      titolo: "Ricorda: la sillaba iniziale", sottotitolo: "Riepilogo",
      voce: "Per trovare la prima sillaba, ascolta l'inizio della parola. Me è l'inizio di mela. Ma è l'inizio di mano. Il primissimo pezzo della parola si chiama sillaba iniziale.",
      scene: [
        { w: 1, cap: "MELA comincia con ME.", html: `${pic("🍎", "MELA", "vc-pic-sm", 0)}${row([chip("ME", "is-target", 0.4), chip("LA", "dim", 0.55)])}` },
        { w: 1, cap: "MANO comincia con MA.", html: `${pic("✋", "MANO", "vc-pic-sm", 0)}${row([chip("MA", "is-target", 0.4), chip("NO", "dim", 0.55)])}` },
        { w: 1, cap: "La sillaba iniziale è il primo pezzo della parola.", html: row([chip("MA", "is-target", 0), chip("ME", "", 0.15), chip("MI", "", 0.3), chip("MO", "", 0.45), chip("MU", "", 0.6)]) }
      ]
    },

    /* ---------------- SILLABA FINALE ---------------- */
    {
      id: "spiega-finale", famiglia: "finale", tipo: "spiega",
      titolo: "L'ultima sillaba", sottotitolo: "Dove finisce la parola",
      voce: "Ascolta tutta la parola: ma-ti-ta. L'ultima sillaba è ta. Tocca ta. La sillaba finale è quella che chiude la parola, come l'ultimo vagone del treno.",
      scene: [
        { w: 1, cap: "Ascolta tutta la parola: ma-ti-ta.", html: pic("✏️", "MATITA", "vc-pic-xl") },
        { w: 1.2, cap: "L'ultimo pezzo è TA.", html: row([chip("MA", "dim", 0), chip("TI", "dim", 0.15), chip("TA", "is-target", 0.3)]) },
        { w: 1, cap: "Tocca la sillaba finale.", html: row([chip("TA", "is-target", 0) + tap(1.1), chip("TI", "dim", 0.2), chip("TO", "dim", 0.35)]) }
      ]
    },
    {
      id: "riepiloga-finale", famiglia: "finale", tipo: "riepiloga",
      titolo: "Ricorda: la sillaba finale", sottotitolo: "Riepilogo",
      voce: "La sillaba finale si sente alla fine. Ascolta la parola intera e cerca l'ultimo pezzo: ta in matita, no in mano. È l'ultimo vagone: chiude la parola.",
      scene: [
        { w: 1, cap: "MATITA finisce con TA.", html: `${pic("✏️", "MATITA", "vc-pic-sm", 0)}${row([chip("MA", "dim", 0.3), chip("TI", "dim", 0.45), chip("TA", "is-target", 0.6)])}` },
        { w: 1, cap: "MANO finisce con NO.", html: `${pic("✋", "MANO", "vc-pic-sm", 0)}${row([chip("MA", "dim", 0.3), chip("NO", "is-target", 0.6)])}` },
        { w: 0.9, cap: "La sillaba finale chiude la parola.", html: row([chip("TA", "is-target", 0), chip("NO", "is-target", 0.2), chip("RE", "is-target", 0.4)]) }
      ]
    },

    /* ---------------- CACCIA ---------------- */
    {
      id: "spiega-caccia", famiglia: "caccia", tipo: "spiega",
      titolo: "Caccia al suono", sottotitolo: "Più risposte, tutte insieme",
      voce: "Qui le risposte giuste sono più di una. Guarda ogni immagine e chiediti: contiene il suono? Tocca tutte le immagini giuste e lascia stare le altre. Quando hai finito, premi Controlla.",
      scene: [
        { w: 1, cap: "Qui le risposte giuste sono più di una.", html: grid(`${card("🍎", "", 0)}${card("🐱", "", 0.12)}${card("🚂", "", 0.24)}${card("🌙", "", 0.36)}`) },
        { w: 1.3, cap: "Tocca solo le immagini che contengono il suono.", html: grid(`${card("🍎", "pick", 0)}${card("🐱", "", 0.1)}${card("🚂", "pick", 0.2)}${card("🌙", "", 0.3)}`) },
        { w: 1, cap: "Poi premi Controlla.", html: `${check(0.2)}${row([chip("🍎", "", 0), chip("🚂", "", 0.15)])}` }
      ]
    },
    {
      id: "riepiloga-caccia", famiglia: "caccia", tipo: "riepiloga",
      titolo: "Ricorda: guarda, ascolta, decidi", sottotitolo: "Riepilogo",
      voce: "Caccia al suono: guarda, ascolta, decidi. Puoi toccare e staccare le tessere quando vuoi, prima di controllare. Non serve indovinare: serve ascoltare con calma.",
      scene: [
        { w: 1, cap: "Guarda, ascolta, decidi.", html: row([step(1, "Guarda", 0), step(2, "Ascolta", 0.2), step(3, "Decidi", 0.4)]) },
        { w: 1, cap: "Tocca e stacca quando vuoi, poi controlla.", html: grid(`${card("🍎", "pick", 0)}${card("🌙", "", 0.15)}${card("🚂", "pick", 0.3)}`) }
      ]
    },

    /* ---------------- COMPLETA LA PAROLA ---------------- */
    {
      id: "spiega-completa", famiglia: "completa", tipo: "spiega",
      titolo: "Completa la parola", sottotitolo: "Il pezzo che manca",
      voce: "La parola ha un buco. Ascolta la parola intera: ma-ti-ta. Manca la sillaba ta. Scegli la tessera giusta e il buco si riempie. La parola torna intera e si legge tutta di fila.",
      scene: [
        { w: 1, cap: "La parola ha un buco.", html: pic("✏️", "MATITA", "vc-pic-xl") },
        { w: 1.1, cap: "Ascolta la parola intera: ma-ti-ta.", html: row([slot("MA", true, 0), slot("TI", true, 0.15), slot("", false, 0.3)]) },
        { w: 1.3, cap: "Scegli il pezzo che manca: TA.", html: `${row([chip("TA", "is-target", 0.1) + tap(1.1), chip("TI", "dim", 0.25), chip("TO", "dim", 0.4)])}` },
        { w: 1, cap: "Ora la parola si legge tutta.", html: row([slot("MA", true, 0), slot("TI", true, 0.15), slot("TA", true, 0.3)]) }
      ]
    },
    {
      id: "riepiloga-completa", famiglia: "completa", tipo: "riepiloga",
      titolo: "Ricorda: completa il puzzle", sottotitolo: "Riepilogo",
      voce: "Completare una parola è come finire un puzzle: ascolta, guarda il buco, scegli il pezzo che manca. Alla fine rileggi tutta la parola, dall'inizio alla fine.",
      scene: [
        { w: 1, cap: "Ascolta la parola intera.", html: `${spk(0)}${row([slot("MA", true, 0.2), slot("TI", true, 0.35), slot("", false, 0.5)])}` },
        { w: 1, cap: "Guarda il buco, scegli il pezzo.", html: row([chip("MA", "", 0), chip("TI", "", 0.15), chip("TA", "is-target", 0.3)]) },
        { w: 1, cap: "Ora la parola si legge tutta.", html: row([slot("MA", true, 0), slot("TI", true, 0.15), slot("TA", true, 0.3)]) }
      ]
    },

    /* ---------------- TRENO DELLE SILLABE ---------------- */
    {
      id: "spiega-treno", famiglia: "treno", tipo: "spiega",
      titolo: "Il treno delle sillabe", sottotitolo: "Mettere le sillabe in ordine",
      voce: "Le sillabe sono vagoni in disordine. Ascolta la parola: ma-ti-ta. Il primo vagone è ma, poi ti, poi ta. Tocca le sillabe nell'ordine giusto e il treno parte.",
      scene: [
        { w: 1, cap: "Le sillabe sono vagoni in disordine.", html: row([chip("TA", "", 0), chip("MA", "", 0.15), chip("TI", "", 0.3)]) },
        { w: 1.1, cap: "Ascolta: ma-ti-ta.", html: `${spk(0)}${row([chip("MA", "is-target", 0.4), chip("TI", "", 0.55), chip("TA", "", 0.7)])}` },
        { w: 1.2, cap: "Metti ogni sillaba al suo posto: il treno parte!", html: row([slot("MA", true, 0), slot("TI", true, 0.15), slot("TA", true, 0.3)]) + `<span class="vc-train anim" style="--d:.8s" aria-hidden="true">🚂</span>` }
      ]
    },
    {
      id: "riepiloga-treno", famiglia: "treno", tipo: "riepiloga",
      titolo: "Ricorda: prima, poi, dopo", sottotitolo: "Riepilogo",
      voce: "Prima, poi, dopo: è l'ordine delle sillabe. Ogni sillaba al suo posto e la parola si legge tutta di fila, dall'inizio alla fine.",
      scene: [
        { w: 1, cap: "Prima, poi, dopo: l'ordine delle sillabe.", html: row([step(1, "Prima", 0), step(2, "Poi", 0.2), step(3, "Dopo", 0.4)]) },
        { w: 1, cap: "La parola si legge tutta di fila.", html: row([slot("MA", true, 0), slot("TI", true, 0.15), slot("TA", true, 0.3)]) }
      ]
    },

    /* ---------------- MEMORY ---------------- */
    {
      id: "spiega-memory", famiglia: "memory", tipo: "spiega",
      titolo: "Memory delle sillabe", sottotitolo: "Trovare le coppie",
      voce: "Le tessere sono coperte. Gira due tessere: se sono la stessa coppia, cioè immagine e sillaba insieme, restano aperte. Se non sono la stessa coppia, si rigirano. Ricorda dove sono.",
      scene: [
        { w: 1, cap: "Le tessere sono coperte.", html: grid(`${card("?", "back", 0)}${card("?", "back", 0.1)}${card("?", "back", 0.2)}${card("?", "back", 0.3)}`) },
        { w: 1.2, cap: "Gira due tessere: immagine e sillaba.", html: grid(`${card("🍎", "pick", 0)}${card("ME", "pick", 0.15)}${card("?", "back", 0.25)}${card("?", "back", 0.35)}`) },
        { w: 1, cap: "Se sono la stessa coppia, restano aperte.", html: grid(`${card("🍎", "pair", 0)}${card("ME", "pair", 0.15)}`) }
      ]
    },
    {
      id: "riepiloga-memory", famiglia: "memory", tipo: "riepiloga",
      titolo: "Ricorda: guarda e ricorda", sottotitolo: "Riepilogo",
      voce: "Memory: guarda, ricorda, abbina. Immagine e sillaba insieme fanno una coppia. Prima guarda con calma dove sono le tessere, poi gira.",
      scene: [
        { w: 1, cap: "Guarda dove sono le tessere.", html: grid(`${card("?", "back", 0)}${card("?", "back", 0.1)}${card("?", "back", 0.2)}${card("?", "back", 0.3)}`) },
        { w: 1, cap: "Immagine e sillaba: una coppia.", html: grid(`${card("🍎", "pair", 0)}${card("ME", "pair", 0.15)}`) }
      ]
    },

    /* ---------------- SEGMENTA ---------------- */
    {
      id: "spiega-segmenta", famiglia: "segmenta", tipo: "spiega",
      titolo: "Contare le sillabe", sottotitolo: "Un battito per ogni pezzo",
      voce: "Quante sillabe ha la parola? Ascoltala e batti le mani: ma-ti-ta. Tre battiti, tre sillabe. Tocca il numero giusto.",
      scene: [
        { w: 1, cap: "Ascolta e batti le mani: ma-ti-ta.", html: pic("✏️", "MATITA", "vc-pic-xl") },
        { w: 1.1, cap: "Tre battiti, tre sillabe.", html: `${clap(0)}${clap(0.45)}${clap(0.9)}` },
        { w: 1.2, cap: "Tocca il numero giusto: 3.", html: row([chip("2", "dim", 0), chip("3", "is-target", 0.15) + tap(1.1), chip("4", "dim", 0.3)]) }
      ]
    },
    {
      id: "riepiloga-segmenta", famiglia: "segmenta", tipo: "riepiloga",
      titolo: "Ricorda: un battito, una sillaba", sottotitolo: "Riepilogo",
      voce: "Segmentare vuol dire dividere la parola in pezzi. Batti le mani a ogni pezzo: ogni battito è una sillaba. Ma-ti-ta: uno, due, tre.",
      scene: [
        { w: 1, cap: "Batti le mani a ogni pezzo.", html: `${clap(0)}${clap(0.45)}${clap(0.9)}` },
        { w: 1, cap: "Ogni battito è una sillaba.", html: row([chip("MA", "", 0), chip("TI", "", 0.2), chip("TA", "", 0.4)]) }
      ]
    },

    /* ---------------- POSIZIONE ---------------- */
    {
      id: "spiega-posizione", famiglia: "posizione", tipo: "spiega",
      titolo: "Inizio, mezzo o fine?", sottotitolo: "Dove si sente la sillaba",
      voce: "Dove si sente la sillaba? All'inizio, in mezzo o alla fine? In ma-ti-ta la sillaba ta è alla fine. Ascolta la parola e scegli la posizione giusta.",
      scene: [
        { w: 1, cap: "Dove si sente la sillaba?", html: row([chip("MA", "", 0), chip("TI", "", 0.15), chip("TA", "is-target", 0.3)]) },
        { w: 1.1, cap: "In ma-ti-ta, TA è alla fine.", html: row([card("INIZIO", "dim", 0), card("MEZZO", "dim", 0.15), card("FINE", "pick", 0.3)]) },
        { w: 1, cap: "Scegli: inizio, mezzo o fine.", html: row([card("INIZIO", "", 0), card("MEZZO", "", 0.15), card("FINE", "", 0.3)]) }
      ]
    },
    {
      id: "riepiloga-posizione", famiglia: "posizione", tipo: "riepiloga",
      titolo: "Ricorda: come un treno", sottotitolo: "Riepilogo",
      voce: "Inizio, mezzo, fine: come un treno con la locomotiva davanti e il vagone in coda. La prima sillaba è all'inizio, l'ultima alla fine, le altre stanno in mezzo.",
      scene: [
        { w: 1, cap: "Inizio, mezzo, fine: come un treno.", html: row([card("INIZIO", "pick", 0), card("MEZZO", "", 0.15), card("FINE", "pick", 0.3)]) },
        { w: 1, cap: "La prima sillaba è all'inizio, l'ultima alla fine.", html: row([chip("MA", "is-target", 0), chip("TI", "", 0.2), chip("TA", "is-target", 0.4)]) }
      ]
    },

    /* ---------------- FRASI ---------------- */
    {
      id: "spiega-frase", famiglia: "frase", tipo: "spiega",
      titolo: "Costruire una frase", sottotitolo: "Una parola dopo l'altra",
      voce: "Ascolta la frase, poi costruiscila: una parola dopo l'altra, come un muretto. Se una parola non va bene, toglila e riprova. Alla fine rileggi tutto.",
      scene: [
        { w: 1, cap: "Ascolta la frase, poi costruiscila.", html: `${spk(0)}${row([chip("DORME", "", 0.3), chip("IL", "", 0.45), chip("GATTO", "", 0.6)])}` },
        { w: 1.1, cap: "Una parola dopo l'altra.", html: row([slot("IL", true, 0), slot("GATTO", true, 0.15), slot("", false, 0.3)]) },
        { w: 1.2, cap: "Se una parola non va, toglila e riprova.", html: row([slot("IL", true, 0), slot("GATTO", true, 0.15), slot("DORME", true, 0.3)]) + check(0.9) }
      ]
    },
    {
      id: "riepiloga-frase", famiglia: "frase", tipo: "riepiloga",
      titolo: "Ricorda: le parole in ordine", sottotitolo: "Riepilogo",
      voce: "Le parole in ordine fanno una frase che si capisce. Rileggi sempre dall'inizio: il senso arriva alla fine.",
      scene: [
        { w: 1, cap: "Le parole in ordine fanno una frase.", html: row([chip("IL", "", 0), chip("GATTO", "", 0.2), chip("DORME", "", 0.4)]) },
        { w: 1, cap: "Rileggi dall'inizio: il senso arriva alla fine.", html: `${row([slot("IL", true, 0), slot("GATTO", true, 0.15), slot("DORME", true, 0.3)])}${check(0.8)}` }
      ]
    },

    /* ---------------- FAMIGLIE ---------------- */
    {
      id: "spiega-famiglia", famiglia: "famiglia", tipo: "spiega",
      titolo: "La famiglia delle sillabe", sottotitolo: "Stessa consonante, vocali diverse",
      voce: "Le sillabe di una famiglia sono parenti: ma, me, mi, mo, mu. Cambia solo la vocale. La consonante resta sempre la stessa. Quale sillaba manca? Toccala e la famiglia è completa.",
      scene: [
        { w: 1.1, cap: "Sono tutti parenti: cambia solo la vocale.", html: row([chip("MA", "", 0), chip("ME", "", 0.12), chip("MI", "", 0.24), chip("MO", "", 0.36), chip("MU", "", 0.48)]) },
        { w: 1.2, cap: "Quale manca?", html: row([chip("MA", "", 0), chip("ME", "", 0.12), chip("MI", "", 0.24), chip("?", "is-empty", 0.36), chip("MU", "", 0.48)]) },
        { w: 1, cap: "Tocca MO e la famiglia è completa.", html: row([chip("MA", "", 0), chip("ME", "", 0.12), chip("MI", "", 0.24), chip("MO", "is-target", 0.36) + tap(1.1), chip("MU", "", 0.48)]) }
      ]
    },
    {
      id: "riepiloga-famiglia", famiglia: "famiglia", tipo: "riepiloga",
      titolo: "Ricorda: la serie della famiglia", sottotitolo: "Riepilogo",
      voce: "La famiglia delle sillabe: stessa consonante, vocali diverse. Se ricordi la serie, trovi subito quella che manca: ma, me, mi, mo, mu.",
      scene: [
        { w: 1, cap: "Stessa consonante, vocali diverse.", html: row([chip("MA", "", 0), chip("ME", "", 0.12), chip("MI", "", 0.24), chip("MO", "", 0.36), chip("MU", "", 0.48)]) },
        { w: 1, cap: "Se ricordi la serie, trovi subito quella che manca.", html: row([chip("A", "is-target", 0), chip("E", "is-target", 0.15), chip("I", "is-target", 0.3), chip("O", "is-target", 0.45), chip("U", "is-target", 0.6)]) }
      ]
    }
  ];

  const BY_ID = {};
  CLIPS.forEach(c => { BY_ID[c.id] = c; });

  function famigliaDi(modello) {
    const key = String(modello || "").replace(/-\d+$/, "");
    return MAPPA[key] || null;
  }

  function clipPer(modello, tipo) {
    const fam = famigliaDi(modello);
    if (!fam) return null;
    const id = (tipo === "riepiloga" ? "riepiloga-" : "spiega-") + fam;
    return BY_ID[id] ? id : null;
  }

  /* Durata di riserva: si usa finché il manifest audio non è disponibile. */
  const DURATA_BASE = 4.6;

  return { FAMIGLIE, MAPPA, CLIPS, BY_ID, DURATA_BASE, famigliaDi, clipPer };
});

/* ==========================================================================
   IL LETTORE (solo browser)
   ========================================================================== */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  const D = window.ViaggioClipsDati;
  if (!D) return;

  const $ = sel => document.querySelector(sel);
  const FALLBACK = D.DURATA_BASE;

  const S = {
    open: false,
    clip: null,
    scenes: [],
    idx: -1,
    audio: null,
    muted: false,
    playing: false,
    elapsed: 0,
    duration: 0,
    raf: 0,
    startAt: 0,
    clockFrom: 0,      // elapsed all'apertura del blocco corrente
    manifest: null,
    manifestLoading: false,
    reduce: false
  };

  function reduceMotion() {
    if (document.body.classList.contains("reduce-motion")) return true;
    if (document.body.classList.contains("focus-mode")) return true;
    try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
  }

  function volumeLevel() {
    try {
      const v = window.settings && typeof window.settings.volume === "number" ? window.settings.volume : 1;
      return Math.max(0, Math.min(1, v));
    } catch (e) { return 1; }
  }

  /* --- manifest delle durate (audio/clips/manifest.json) --- */
  function loadManifest() {
    if (S.manifest || S.manifestLoading) return;
    S.manifestLoading = true;
    fetch("audio/clips/manifest.json", { cache: "force-cache" })
      .then(r => (r.ok ? r.json() : null))
      .then(json => { S.manifest = json || {}; S.manifestLoading = false; })
      .catch(() => { S.manifest = {}; S.manifestLoading = false; });
  }

  function durataOf(clip) {
    const m = S.manifest && (S.manifest[clip.id] || S.manifest["audio/clips/" + clip.id]);
    const d = Number(m && (m.durata || m.duration || m));
    return Number.isFinite(d) && d > 1 ? d : Math.max(9, clip.scene.length * FALLBACK);
  }

  /* --- costruzione della finestra --- */
  function buildDom() {
    if ($("#vClip")) return $("#vClip");
    const host = $("#screen-viaggio") || document.body;
    const wrap = document.createElement("div");
    wrap.id = "vClip";
    wrap.className = "vclip";
    wrap.hidden = true;
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-label", "Clip del viaggio delle sillabe");
    wrap.innerHTML = `
      <div class="vclip-box">
        <div class="vclip-head">
          <span class="vclip-badge" id="vClipBadge">Spiegazione</span>
          <div class="vclip-titles">
            <h3 id="vClipTitle">Clip</h3>
            <p id="vClipSub"></p>
          </div>
          <button class="vclip-x" id="vClipClose" type="button" aria-label="Chiudi la clip">✕</button>
        </div>
        <div class="vclip-stage">
          <div class="vclip-screen" id="vClipScreen" aria-hidden="true"></div>
          <p class="vclip-cap" id="vClipCap" aria-live="polite"></p>
        </div>
        <div class="vclip-foot">
          <button class="btn ghost small" id="vClipReplay" type="button">⟲ Rivedi</button>
          <button class="btn ghost small" id="vClipPause" type="button" aria-pressed="false">⏸ Pausa</button>
          <button class="btn ghost small" id="vClipMute" type="button" aria-pressed="false" aria-label="Togli o rimetti la voce">🔊 Voce</button>
          <div class="vclip-bar" aria-hidden="true"><i id="vClipBar"></i></div>
          <span class="vclip-count" id="vClipCount"></span>
        </div>
      </div>`;
    host.appendChild(wrap);

    $("#vClipClose").onclick = () => stop();
    $("#vClipReplay").onclick = () => { restart(); };
    $("#vClipPause").onclick = () => togglePause();
    $("#vClipMute").onclick = () => toggleMute();
    wrap.addEventListener("click", e => { if (e.target === wrap) stop(); });
    document.addEventListener("keydown", e => {
      if (!S.open) return;
      if (e.key === "Escape") { e.preventDefault(); stop(); }
      if (e.key === " ") { e.preventDefault(); togglePause(); }
    });
    return wrap;
  }

  function renderScene(idx) {
    const screen = $("#vClipScreen");
    if (!screen || !S.clip) return;
    const scene = S.clip.scene[idx];
    if (!scene) return;
    screen.innerHTML = `<div class="vclip-scene is-live">${scene.html}</div>`;
    const cap = $("#vClipCap");
    if (cap) cap.textContent = scene.cap || "";
    const count = $("#vClipCount");
    if (count) count.textContent = `${idx + 1} / ${S.clip.scene.length}`;
    S.idx = idx;
  }

  function sceneAt(t) {
    const total = S.clip.scene.reduce((n, s) => n + (s.w || 1), 0);
    const at = (t / Math.max(0.001, S.duration)) * total;
    let acc = 0;
    for (let i = 0; i < S.clip.scene.length; i++) {
      acc += S.clip.scene[i].w || 1;
      if (at < acc) return i;
    }
    return S.clip.scene.length - 1;
  }

  function tick() {
    if (!S.open) return;
    /* Con la voce in riproduzione il tempo vero è quello dell'audio: lo segue
       sync(). Qui si tiene solo il conto per quando l'audio manca o è in pausa,
       così le due clessidre non si contendono la scena. */
    if (S.audio && !S.audio.paused) {
      S.raf = requestAnimationFrame(tick);
      return;
    }
    const t = Math.min(S.duration, S.elapsed + (performance.now() - S.startAt) / 1000);
    const i = sceneAt(t);
    if (i !== S.idx) renderScene(i);
    const bar = $("#vClipBar");
    if (bar) bar.style.width = Math.round((t / Math.max(0.001, S.duration)) * 100) + "%";
    if (t >= S.duration) {
      S.elapsed = S.duration;
      S.playing = false;
      const pause = $("#vClipPause");
      if (pause) { pause.textContent = "▶ Rivedi"; pause.setAttribute("aria-pressed", "true"); }
      return;
    }
    S.raf = requestAnimationFrame(tick);
  }

  function startClock(from) {
    cancelAnimationFrame(S.raf);
    S.startAt = performance.now();
    S.clockFrom = from || 0;
    S.elapsed = S.clockFrom;
    S.playing = true;
    const pause = $("#vClipPause");
    if (pause) { pause.textContent = "⏸ Pausa"; pause.setAttribute("aria-pressed", "false"); }
    S.raf = requestAnimationFrame(tick);
  }

  function stopAudio() {
    if (S.audio) {
      try { S.audio.pause(); } catch (e) { /* già fermo */ }
      S.audio = null;
    }
  }

  function play() {
    loadManifest();
    stopAudio();
    S.duration = durataOf(S.clip);
    S.elapsed = 0;
    S.idx = -1;
    renderScene(0);
    const bar = $("#vClipBar");
    if (bar) bar.style.width = "0%";
    startClock(0);
    const src = `audio/clips/${S.clip.id}.mp3`;
    const a = new Audio(src);
    a.volume = S.muted ? 0 : volumeLevel();
    a.addEventListener("ended", () => { /* la didascalia resta sull'ultima scena */ });
    a.play().then(() => {
      S.audio = a;
      /* il tempo della clip segue la voce: le scene si aprono con le frasi */
      const sync = () => {
        if (!S.audio || !S.open || S.audio.ended) return;
        if (!S.audio.paused) {
          const t = S.audio.currentTime;
          if (S.audio.duration && Number.isFinite(S.audio.duration)) S.duration = Math.max(S.duration, S.audio.duration + 0.6);
          const i = sceneAt(t);
          if (i !== S.idx) renderScene(i);
          const b = $("#vClipBar");
          if (b) b.style.width = Math.round((t / Math.max(0.001, S.duration)) * 100) + "%";
        }
        requestAnimationFrame(sync);
      };
      requestAnimationFrame(sync);
    }).catch(() => { S.audio = null; });
  }

  function restart() {
    play();
  }

  function togglePause() {
    if (!S.open) return;
    const pause = $("#vClipPause");
    if (S.playing) {
      S.elapsed = S.elapsed + (performance.now() - S.startAt) / 1000;
      S.playing = false;
      cancelAnimationFrame(S.raf);
      if (S.audio) { try { S.audio.pause(); } catch (e) { /* nulla */ } }
      if (pause) { pause.textContent = "▶ Riprendi"; pause.setAttribute("aria-pressed", "true"); }
    } else {
      if (S.elapsed >= S.duration - 0.2) { play(); return; }
      startClock(S.elapsed);
      if (S.audio) { try { S.audio.play(); } catch (e) { /* nulla */ } }
    }
  }

  function toggleMute() {
    S.muted = !S.muted;
    if (S.audio) S.audio.volume = S.muted ? 0 : volumeLevel();
    const b = $("#vClipMute");
    if (b) {
      b.setAttribute("aria-pressed", S.muted ? "true" : "false");
      b.textContent = S.muted ? "🔇 Muta" : "🔊 Voce";
    }
  }

  function open(clipId) {
    const clip = D.BY_ID[clipId];
    if (!clip) return false;
    buildDom();
    S.clip = clip;
    S.open = true;
    S.reduce = reduceMotion();
    const wrap = $("#vClip");
    wrap.hidden = false;
    wrap.classList.toggle("is-still", S.reduce);
    wrap.classList.add("is-on");
    $("#vClipTitle").textContent = clip.titolo;
    $("#vClipSub").textContent = clip.sottotitolo || "";
    $("#vClipBadge").textContent = clip.tipo === "riepiloga" ? "Riepilogo" : "Spiegazione";
    $("#vClipBadge").dataset.kind = clip.tipo;
    $("#vClipBadge").style.setProperty("--vc-col", (D.FAMIGLIE[clip.famiglia] || {}).colore || "#3f8ee6");
    S.muted = false;
    const muteBtn = $("#vClipMute");
    if (muteBtn) { muteBtn.textContent = "🔊 Voce"; muteBtn.setAttribute("aria-pressed", "false"); }
    play();
    setTimeout(() => { const b = $("#vClipClose"); if (b) b.focus({ preventScroll: true }); }, 60);
    return true;
  }

  function openFamily(famiglia, tipo) {
    const id = (tipo === "riepiloga" ? "riepiloga-" : "spiega-") + famiglia;
    return open(id);
  }

  function stop() {
    if (!S.open) return;
    S.open = false;
    S.playing = false;
    cancelAnimationFrame(S.raf);
    stopAudio();
    const wrap = $("#vClip");
    if (wrap) { wrap.classList.remove("is-on"); wrap.hidden = true; }
  }

  function isOpen() { return S.open; }

  window.ViaggioClips = {
    open, openFamily, stop, isOpen,
    famigliaDi: D.famigliaDi, clipPer: D.clipPer,
    clip: id => D.BY_ID[id] || null,
    famiglie: D.FAMIGLIE,
    clips: D.CLIPS
  };
})();
