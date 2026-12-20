/* ==========================================================================
   SILLABE IN GIOCO — «Unità di apprendimento»
   Dati del percorso unico: 6 fasi, 20 unità, 9 abilità, 7 momenti.

   Questo file è la mappa del curricolo. Non duplica parole, sillabazioni,
   frasi o audio: cita le famiglie, le parole e le frasi già presenti in
   js/viaggio-dati.js, js/app/01-dati.js e js/app/17-tachitoscopio.js.

   Caricabile dal browser (`window.UnitaApprendimento`) e da Node
   (`require`) con la stessa API.
   ========================================================================== */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.UnitaApprendimento = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  /* Le nove abilità: sono le stesse per tutti gli strumenti. */
  const ABILITA = [
    { id: "AS", nome: "Ascolto e discriminazione fonologica" },
    { id: "ME", nome: "Memoria fonologica e posizione" },
    { id: "GR", nome: "Grafema e suono" },
    { id: "SI", nome: "Sillaba" },
    { id: "PA", nome: "Parola" },
    { id: "FR", nome: "Frase" },
    { id: "VE", nome: "Riconoscimento visivo rapido" },
    { id: "SC", nome: "Scrittura" },
    { id: "PR", nome: "Produzione e comprensione" }
  ];

  /* I sette momenti tipo. ★ = obbligatorio per registrare la padronanza. */
  const MOMENTI = [
    { id: "ascolto", nome: "Ascolto", numero: 1, obbligatorio: true, abilita: ["AS", "GR"] },
    { id: "riconosco", nome: "Riconosco", numero: 2, obbligatorio: true, abilita: ["AS", "ME", "GR"] },
    { id: "costruisco", nome: "Costruisco", numero: 3, obbligatorio: false, abilita: ["SI", "PA", "ME"] },
    { id: "leggo", nome: "Leggo", numero: 4, obbligatorio: true, abilita: ["PA", "FR", "PR"] },
    { id: "occhio", nome: "Occhio veloce", numero: 5, obbligatorio: true, abilita: ["VE", "PA", "SI"] },
    { id: "scrivo", nome: "Scrivo", numero: 6, obbligatorio: false, abilita: ["SC", "GR"] },
    { id: "verifica", nome: "Verifica", numero: 7, obbligatorio: true, abilita: ["AS", "ME", "GR", "SI", "PA", "FR", "VE", "SC", "PR"] }
  ];

  const FASI = [
    { id: "A", nome: "Ascoltare", focus: "Suoni, vocali, sillaba come pezzo di parola", unita: ["U01", "U02"] },
    { id: "B", nome: "Sillabe aperte", focus: "Famiglie consonanti, dalla M alla Z", unita: ["U03", "U04", "U05"] },
    { id: "C", nome: "Suoni che cambiano", focus: "C e G, H, digrammi, gruppi, QU/CQU", unita: ["U06", "U07", "U08", "U09", "U10"] },
    { id: "D", nome: "Forma della parola", focus: "Sillabe inverse, chiuse, doppie, dittonghi, accento, trappole", unita: ["U11", "U12", "U13"] },
    { id: "E", nome: "La frase", focus: "Dalla prima frase guidata alla frase intrecciata", unita: ["U14", "U15", "U16", "U17"] },
    { id: "F", nome: "Padronanza", focus: "Storie, scrittura, transfer e ripasso", unita: ["U18", "U19", "U20"] }
  ];

  /* Le 20 schede «Suoni difficili» (js/app/01-dati.js, SOUND_ITEMS) entrano
     nelle unità U06–U10. `fraseId` cita una frase del Viaggio già esistente;
     altrimenti `frase` è una frase bersaglio nuova, di parole tutte con clip. */
  const SCHEDE_SUONO = [
    { sound: "che", schedaId: 1, unita: "U06", fraseId: null, frase: ["IL", "PRATO", "HA", "LE", "FORMICHE"] },
    { sound: "chi", schedaId: 2, unita: "U06", fraseId: "chi-1", frase: null },
    { sound: "ce",  schedaId: 3, unita: "U06", fraseId: null, frase: ["IL", "CESTO", "È", "SUL", "TAVOLO"] },
    { sound: "ci",  schedaId: 4, unita: "U06", fraseId: "ci-3", frase: null },
    { sound: "cia", schedaId: 5, unita: "U08", fraseId: "cia-1", frase: null },
    { sound: "cio", schedaId: 6, unita: "U08", fraseId: "cio-2", frase: null },
    { sound: "ciu", schedaId: 7, unita: "U08", fraseId: null, frase: ["IL", "CIUFFO", "È", "SUL", "PRATO"] },
    { sound: "ge",  schedaId: 8, unita: "U07", fraseId: "to-3", frase: null },
    { sound: "gi",  schedaId: 9, unita: "U07", fraseId: "fa-2", frase: null },
    { sound: "ghe", schedaId: 10, unita: "U07", fraseId: "ghe-3", frase: null },
    { sound: "ghi", schedaId: 11, unita: "U07", fraseId: "scio-1", frase: null },
    { sound: "gli", schedaId: 12, unita: "U09", fraseId: "glio-1", frase: null },
    { sound: "gn",  schedaId: 13, unita: "U09", fraseId: "ba-2", frase: null },
    { sound: "gno", schedaId: 14, unita: "U09", fraseId: "ra-1", frase: null },
    { sound: "sci", schedaId: 15, unita: "U09", fraseId: null, frase: ["LA", "SCIARPA", "È", "SUL", "LETTO"] },
    { sound: "sce", schedaId: 16, unita: "U09", fraseId: "sce-2", frase: null },
    { sound: "spr", schedaId: 17, unita: "U10", fraseId: null, frase: ["LA", "SPREMUTA", "È", "SUL", "TAVOLO"] },
    { sound: "str", schedaId: 18, unita: "U10", fraseId: null, frase: ["LA", "STRADA", "VA", "AL", "MARE"] },
    { sound: "squ", schedaId: 19, unita: "U10", fraseId: null, frase: ["LO", "SQUALO", "NUOTA", "NEL", "MARE"] },
    { sound: "qua", schedaId: 20, unita: "U10", fraseId: "qua-2", frase: null }
  ];

  /* Mappa dei contenuti del Viaggio (40 famiglie -> unità di apprendimento).
     Ogni famiglia del Viaggio appartiene a una sola unità primaria. */
  const MAPPA_FAMIGLIE = {
    VOCALI: "U01",
    VC_NASALI: "U02", VC_LIQUIDE: "U02", VC_VIBRANTI: "U02", VC_NASALI2: "U02",
    M: "U03", P: "U03", L: "U03", T: "U03",
    S: "U04", N: "U04", R: "U04", F: "U04",
    V: "U05", B: "U05", D: "U05", Z: "U05",
    CA_CO_CU: "U06", CE_CI: "U06", CHE_CHI: "U06",
    GA_GO_GU: "U07", GE_GI: "U07", GHE_GHI: "U07",
    CIA_CIU: "U08", GIA_GIU: "U08",
    SCA_SCU: "U09", SCE_SCI: "U09", SCIA_SCIU: "U09", GN: "U09", GLI: "U09",
    QU: "U10", CQU: "U10", GRUPPI_LR: "U10", S_GRUPPI: "U10",
    CVC: "U11",
    DOPPIE: "U12", DITTONGHI: "U12", POLISILLABE: "U12",
    ACCENTO: "U13", TRAPPOLE: "U13"
  };

  const MAPPA_LIVELLI = { da: 1, a: 40, gruppi: [
    { unita: "U14", livelli: [1, 10] },
    { unita: "U15", livelli: [11, 20] },
    { unita: "U16", livelli: [21, 30] },
    { unita: "U17", livelli: [31, 40] }
  ] };

  const MAPPA_STORIE = { unita: "U18", storie: [0, 1, 2, 3] };

  /* Le 20 parole del laboratorio: tutte in U19 e, dove si studiano, anche
     nell'unità indicata. */
  const MAPPA_LAB = {
    ape: "U01", mela: "U03", sole: "U04", luna: "U04", pane: "U03", casa: "U03",
    dado: "U05", faro: "U04", gatto: "U11", cane: "U03", pesce: "U09",
    rana: "U04", topo: "U03", fiore: "U04", palla: "U11", treno: "U10",
    nave: "U05", libro: "U10", ombrello: "U11", campana: "U11"
  };

  /* Le 20 unità di apprendimento. */
  const UNITA_APP = [
    {
      id: "U01", titolo: "Le vocali", fase: "A", prerequisiti: [],
      obiettivo: "Ascolto, distinguo e abbino le cinque vocali A E I O U.",
      contenuti: { famiglie: ["VOCALI"], parole: ["APE", "AGO", "ARIA", "AMICO", "ARANCIA"], schedeSuono: [], livelli: [], storie: [] },
      momenti: ["ascolto", "riconosco", "costruisco", "occhio", "verifica"],
      abilita: ["AS", "GR", "SI", "VE"],
      tachisto: { kind: "letters", activity: "recognize", timing: "manual", prompt: "after", count: 5 },
      giochi: ["famiglie", "trenino"],
      adattamenti: { senzaFrase: true, senzaScrittura: false }
    },
    {
      id: "U02", titolo: "La sillaba come pezzo di parola", fase: "A", prerequisiti: ["U01"],
      obiettivo: "Sento e conto le sillabe, distingo inizio, mezzo e fine; riconosco i pezzi suono-consonante dentro le parole.",
      contenuti: { famiglie: ["VC_NASALI", "VC_LIQUIDE", "VC_VIBRANTI", "VC_NASALI2"], parole: ["MAMMA", "CANE", "GATTO", "RANA", "TOPO"], schedeSuono: [], livelli: [], storie: [] },
      momenti: ["ascolto", "riconosco", "costruisco", "occhio", "verifica"],
      abilita: ["AS", "ME", "SI", "VE"],
      tachisto: { kind: "syllables", activity: "recognize", timing: "manual", prompt: "always", count: 5 },
      giochi: ["trenino", "famiglie"],
      adattamenti: { senzaFrase: true, senzaScrittura: true }
    },
    {
      id: "U03", titolo: "Prime famiglie: M, P, L, T", fase: "B", prerequisiti: ["U02"],
      obiettivo: "Leggo, riconosco e costruisco le sillabe aperte di M, P, L, T e formo parole bisillabe.",
      contenuti: { famiglie: ["M", "P", "L", "T"], parole: ["MANO", "PANE", "LAGO", "TOPO", "MELA"], schedeSuono: [], livelli: [], storie: [] },
      momenti: ["ascolto", "riconosco", "costruisco", "leggo", "occhio", "scrivo", "verifica"],
      abilita: ["AS", "ME", "GR", "SI", "PA", "FR", "VE", "SC"],
      tachisto: { kind: "words", activity: "recognize", timing: "manual", prompt: "after", count: 5 },
      giochi: ["mercato", "bosco", "trenino"],
      adattamenti: { senzaFrase: false, senzaScrittura: false }
    },
    {
      id: "U04", titolo: "Nuove famiglie: S, N, R, F", fase: "B", prerequisiti: ["U03"],
      obiettivo: "Leggo e costruisco S, N, R, F in sillabe aperte e in parole; distinguo S sorda e S sonora in ascolto.",
      contenuti: { famiglie: ["S", "N", "R", "F"], parole: ["SALE", "NASO", "RANA", "FATA", "SOLE"], schedeSuono: [], livelli: [], storie: [] },
      momenti: ["ascolto", "riconosco", "costruisco", "leggo", "occhio", "scrivo", "verifica"],
      abilita: ["AS", "ME", "GR", "SI", "PA", "FR", "VE", "SC"],
      tachisto: { kind: "words", activity: "recognize", timing: "manual", prompt: "after", count: 10 },
      giochi: ["pesca", "ponte", "bosco"],
      adattamenti: { senzaFrase: false, senzaScrittura: false }
    },
    {
      id: "U05", titolo: "Famiglie complete: V, B, D, Z", fase: "B", prerequisiti: ["U04"],
      obiettivo: "Completo le sillabe aperte; leggo e scrivo parole con V, B, D, Z; so che ZU e VU non formano sempre sillaba aperta.",
      contenuti: { famiglie: ["V", "B", "D", "Z"], parole: ["VASCA", "BANANA", "DADO", "ZEBRA", "NAVE"], schedeSuono: [], livelli: [], storie: [] },
      momenti: ["ascolto", "riconosco", "costruisco", "leggo", "occhio", "scrivo", "verifica"],
      abilita: ["AS", "ME", "GR", "SI", "PA", "FR", "VE", "SC"],
      tachisto: { kind: "words", activity: "recognize", timing: "manual", prompt: "after", count: 10 },
      giochi: ["detective", "trenino"],
      adattamenti: { senzaFrase: false, senzaScrittura: false }
    },
    {
      id: "U06", titolo: "C dura e C dolce", fase: "C", prerequisiti: ["U05"],
      obiettivo: "Leggo e scrivo parole e frasi con C dura (CA, CO, CU, CHE, CHI) e C dolce (CE, CI).",
      contenuti: { famiglie: ["CA_CO_CU", "CE_CI", "CHE_CHI"], parole: ["CASA", "CENA", "CHITARRA", "CITTÀ", "CESTO"], schedeSuono: ["che", "chi", "ce", "ci"], livelli: [], storie: [] },
      momenti: ["ascolto", "riconosco", "costruisco", "leggo", "occhio", "scrivo", "verifica"],
      abilita: ["AS", "GR", "PA", "FR", "VE", "SC"],
      tachisto: { kind: "syllables", activity: "recognize", timing: "manual", prompt: "after", count: 10 },
      giochi: ["famiglie", "mercato"],
      adattamenti: { senzaFrase: false, senzaScrittura: false }
    },
    {
      id: "U07", titolo: "G dura e G dolce", fase: "C", prerequisiti: ["U06"],
      obiettivo: "Leggo e scrivo G dura (GA, GO, GU, GHE, GHI) e G dolce (GE, GI) in parole e frasi.",
      contenuti: { famiglie: ["GA_GO_GU", "GE_GI", "GHE_GHI"], parole: ["GELATO", "GIRAFFA", "GHIRO", "MAGO", "ALGHE"], schedeSuono: ["ge", "gi", "ghe", "ghi"], livelli: [], storie: [] },
      momenti: ["ascolto", "riconosco", "costruisco", "leggo", "occhio", "scrivo", "verifica"],
      abilita: ["AS", "GR", "PA", "FR", "VE", "SC"],
      tachisto: { kind: "syllables", activity: "recognize", timing: "manual", prompt: "after", count: 10 },
      giochi: ["bosco", "famiglie"],
      adattamenti: { senzaFrase: false, senzaScrittura: false }
    },
    {
      id: "U08", titolo: "I gruppi di C e G: CIA, GIO, GIA…", fase: "C", prerequisiti: ["U07"],
      obiettivo: "Leggo e scrivo le sillabe con la i che non si pronuncia: CIA CIO CIU, GIA GIO GIU, in parole e frasi.",
      contenuti: { famiglie: ["CIA_CIU", "GIA_GIU"], parole: ["CAMICIA", "CIOTOLA", "OROLOGIO", "FRECCIA", "CILIEGIA"], schedeSuono: ["cia", "cio", "ciu"], livelli: [], storie: [] },
      momenti: ["ascolto", "riconosco", "costruisco", "leggo", "occhio", "scrivo", "verifica"],
      abilita: ["AS", "GR", "PA", "FR", "VE", "SC"],
      tachisto: { kind: "syllables", activity: "recognize", timing: "manual", prompt: "after", count: 10 },
      giochi: ["pesca", "mercato"],
      adattamenti: { senzaFrase: false, senzaScrittura: false }
    },
    {
      id: "U09", titolo: "I gruppi di S, GN, GLI", fase: "C", prerequisiti: ["U08"],
      obiettivo: "Leggo e scrivo SCA SCO SCU, SCE SCI, SCIA SCIO SCIU, GN, GLI in parole e frasi.",
      contenuti: { famiglie: ["SCA_SCU", "SCE_SCI", "SCIA_SCIU", "GN", "GLI"], parole: ["PESCE", "BAGNO", "AGLIO", "SCALA", "RAGNO"], schedeSuono: ["sci", "sce", "gli", "gn", "gno"], livelli: [], storie: [] },
      momenti: ["ascolto", "riconosco", "costruisco", "leggo", "occhio", "scrivo", "verifica"],
      abilita: ["AS", "GR", "PA", "FR", "VE", "SC"],
      tachisto: { kind: "words", activity: "recognize", timing: "manual", prompt: "after", count: 10 },
      giochi: ["detective", "ponte"],
      adattamenti: { senzaFrase: false, senzaScrittura: false }
    },
    {
      id: "U10", titolo: "QU, CQU e gruppi con consonante", fase: "C", prerequisiti: ["U09"],
      obiettivo: "Leggo e scrivo QUA QUE QUI QUO, ACQUA/CQU e i gruppi con L, R, S in parole e frasi.",
      contenuti: { famiglie: ["QU", "CQU", "GRUPPI_LR", "S_GRUPPI"], parole: ["QUADERNO", "ACQUA", "TRENO", "STELLA", "STRADA"], schedeSuono: ["spr", "str", "squ", "qua"], livelli: [], storie: [] },
      momenti: ["ascolto", "riconosco", "costruisco", "leggo", "occhio", "scrivo", "verifica"],
      abilita: ["AS", "GR", "PA", "FR", "VE", "SC"],
      tachisto: { kind: "words", activity: "recognize", timing: "manual", prompt: "after", count: 10 },
      giochi: ["trenino", "pesca"],
      adattamenti: { senzaFrase: false, senzaScrittura: false }
    },
    {
      id: "U11", titolo: "Sillabe inverse e sillabe chiuse", fase: "D", prerequisiti: ["U10"],
      obiettivo: "Leggo e riconosco sillabe che finiscono con consonante (CVC: GAT, MAM, PAL, GOM, MUC) dentro parole vere.",
      contenuti: { famiglie: ["CVC"], parole: ["GATTO", "MAMMA", "PALLA", "GOMMA", "MUCCA"], schedeSuono: [], livelli: [], storie: [] },
      momenti: ["ascolto", "riconosco", "costruisco", "leggo", "occhio", "scrivo", "verifica"],
      abilita: ["AS", "ME", "PA", "FR", "VE", "SC"],
      tachisto: { kind: "words", activity: "recognize", timing: "manual", prompt: "after", count: 10 },
      giochi: ["famiglie", "trenino"],
      adattamenti: { senzaFrase: false, senzaScrittura: false }
    },
    {
      id: "U12", titolo: "Doppie, dittonghi e parole lunghe", fase: "D", prerequisiti: ["U11"],
      obiettivo: "Leggo e scrivo parole con doppie, dittonghi e trittonghi, parole di quattro o più sillabe.",
      contenuti: { famiglie: ["DOPPIE", "DITTONGHI", "POLISILLABE"], parole: ["PALLA", "FIORE", "SCUOLA", "OMBRELLO", "CAMPANA"], schedeSuono: [], livelli: [], storie: [] },
      momenti: ["ascolto", "riconosco", "costruisco", "leggo", "occhio", "scrivo", "verifica"],
      abilita: ["AS", "ME", "PA", "FR", "VE", "SC"],
      tachisto: { kind: "words", activity: "recognize", timing: "manual", prompt: "after", count: 10 },
      giochi: ["ponte", "detective"],
      adattamenti: { senzaFrase: false, senzaScrittura: false }
    },
    {
      id: "U13", titolo: "Accento e trappole della lettura", fase: "D", prerequisiti: ["U12"],
      obiettivo: "Leggo parole con l'accento tonico e non confondo la sillaba con una semplice lettera (MA in MAMMA, MU in MUCCA, GA in GATTO).",
      contenuti: { famiglie: ["ACCENTO", "TRAPPOLE"], parole: ["PAPÀ", "PERCHÉ", "MAMMA", "MUCCA", "CHIAVE"], schedeSuono: [], livelli: [], storie: [] },
      momenti: ["ascolto", "riconosco", "costruisco", "leggo", "occhio", "scrivo", "verifica"],
      abilita: ["AS", "ME", "PA", "FR", "VE", "SC"],
      tachisto: { kind: "words", activity: "recognize", timing: "manual", prompt: "after", count: 10 },
      giochi: ["detective", "famiglie"],
      adattamenti: { senzaFrase: false, senzaScrittura: false }
    },
    {
      id: "U14", titolo: "La prima frase guidata", fase: "E", prerequisiti: ["U13"],
      obiettivo: "Leggo la frase con l'aiuto delle sillabe già messe al posto giusto, poi la completo da solo.",
      contenuti: { famiglie: [], parole: ["GATTO", "LATTE", "MAMMA", "BIMBO", "PIATTI"], schedeSuono: [], livelli: [1, 10], storie: [0] },
      momenti: ["costruisco", "leggo", "occhio", "scrivo", "verifica"],
      abilita: ["PA", "FR", "PR", "VE", "SC"],
      tachisto: { kind: "words", activity: "recognize", timing: "manual", prompt: "after", count: 5 },
      giochi: ["ponte"],
      adattamenti: { senzaFrase: false, senzaScrittura: false }
    },
    {
      id: "U15", titolo: "Frasi semplici", fase: "E", prerequisiti: ["U14"],
      obiettivo: "Leggo da solo frasi semplici di 4–6 parole e le completo.",
      contenuti: { famiglie: [], parole: ["BAMBINA", "FIORE", "TRENO", "FARFALLA", "GIARDINO"], schedeSuono: [], livelli: [11, 20], storie: [1] },
      momenti: ["costruisco", "leggo", "occhio", "scrivo", "verifica"],
      abilita: ["PA", "FR", "PR", "VE", "SC"],
      tachisto: { kind: "words", activity: "recognize", timing: "manual", prompt: "after", count: 10 },
      giochi: ["ponte", "bosco"],
      adattamenti: { senzaFrase: false, senzaScrittura: false }
    },
    {
      id: "U16", titolo: "Frasi che si uniscono", fase: "E", prerequisiti: ["U15"],
      obiettivo: "Leggo frasi con due parti unite da un connettore e ne capisco il legame.",
      contenuti: { famiglie: [], parole: ["CUCINA", "APPARECCHIA", "LUNA", "STELLE", "NAVE"], schedeSuono: [], livelli: [21, 30], storie: [2] },
      momenti: ["costruisco", "leggo", "occhio", "scrivo", "verifica"],
      abilita: ["PA", "FR", "PR", "VE", "SC"],
      tachisto: { kind: "words", activity: "recognize", timing: "manual", prompt: "after", count: 10 },
      giochi: ["ponte", "detective"],
      adattamenti: { senzaFrase: false, senzaScrittura: false }
    },
    {
      id: "U17", titolo: "Frasi che si intrecciano", fase: "E", prerequisiti: ["U16"],
      obiettivo: "Leggo frasi lunghe e complesse, le ordino e le comprendo.",
      contenuti: { famiglie: [], parole: ["OMBRELLO", "SCUOLA", "GIORNALE", "PRIMAVERA", "CAMPANA"], schedeSuono: [], livelli: [31, 40], storie: [3] },
      momenti: ["costruisco", "leggo", "occhio", "scrivo", "verifica"],
      abilita: ["PA", "FR", "PR", "VE", "SC"],
      tachisto: { kind: "words", activity: "recognize", timing: "manual", prompt: "after", count: 10 },
      giochi: ["ponte"],
      adattamenti: { senzaFrase: false, senzaScrittura: false }
    },
    {
      id: "U18", titolo: "Storie illustrate", fase: "F", prerequisiti: ["U17"],
      obiettivo: "Leggo e racconto una piccola storia; completo e riordino le frasi.",
      contenuti: { famiglie: [], parole: ["CASA", "FARFALLA", "GATTO", "SCUOLA"], schedeSuono: [], livelli: [], storie: [0, 1, 2, 3] },
      momenti: ["leggo", "costruisco", "occhio", "scrivo", "verifica"],
      abilita: ["PA", "FR", "PR", "VE", "SC"],
      tachisto: { kind: "words", activity: "recognize", timing: "manual", prompt: "after", count: 10 },
      giochi: ["ponte"],
      adattamenti: { senzaFrase: false, senzaScrittura: false }
    },
    {
      id: "U19", titolo: "Scrivere e dettare parole e frasi", fase: "F", prerequisiti: ["U18"],
      obiettivo: "Scrivo parole e frasi che so leggere; copio e, se attivato, scrivo sotto dettato.",
      contenuti: { famiglie: [], parole: ["APE", "MELA", "SOLE", "LUNA", "PANE", "CASA", "GATTO", "PESCE", "TRENO", "CAMPANA"], schedeSuono: [], livelli: [], storie: [] },
      momenti: ["leggo", "occhio", "scrivo", "verifica"],
      abilita: ["PA", "GR", "VE", "SC"],
      tachisto: { kind: "words", activity: "recall", timing: "manual", prompt: "after", count: 10 },
      giochi: [],
      adattamenti: { senzaFrase: false, senzaScrittura: false }
    },
    {
      id: "U20", titolo: "Padronanza e transfer", fase: "F", prerequisiti: ["U19"],
      obiettivo: "Uso ciò che ho imparato in situazioni nuove e ripasso ciò che è fragile.",
      contenuti: { famiglie: [], parole: ["PALLA", "FIORE", "BAGNO", "QUADERNO", "GELATO"], schedeSuono: ["che", "chi", "ce", "ci", "ge", "gi", "ghe", "ghi", "cia", "cio", "ciu", "sci", "sce", "gli", "gn", "gno", "spr", "str", "squ", "qua"], livelli: [], storie: [0, 1, 2, 3] },
      momenti: ["riconosco", "costruisco", "leggo", "occhio", "scrivo", "verifica"],
      abilita: ["AS", "ME", "GR", "SI", "PA", "FR", "VE", "SC", "PR"],
      tachisto: { kind: "words", activity: "recognize", timing: "manual", prompt: "after", count: 10 },
      giochi: ["mercato", "bosco", "trenino", "pesca", "ponte", "detective", "famiglie"],
      adattamenti: { senzaFrase: false, senzaScrittura: false }
    }
  ];

  const PER_ID = {};
  UNITA_APP.forEach(u => { PER_ID[u.id] = u; });
  const FASE_PER_ID = {};
  FASI.forEach(f => { FASE_PER_ID[f.id] = f; });
  const SCHEDA_PER_SOUND = {};
  SCHEDE_SUONO.forEach(s => { SCHEDA_PER_SOUND[s.sound] = s; });

  function unita(id) { return PER_ID[id] || null; }
  function fase(id) { return FASE_PER_ID[id] || null; }
  function unitaDiFamiglia(famId) { return MAPPA_FAMIGLIE[famId] || null; }
  function famiglieDiUnita(unitId) {
    const u = unita(unitId);
    return u ? u.contenuti.famiglie.slice() : [];
  }
  function schedeDiUnita(unitId) {
    const u = unita(unitId);
    if (!u) return [];
    return u.contenuti.schedeSuono.map(s => SCHEDA_PER_SOUND[s]).filter(Boolean);
  }
  function unitaCorrente() { return UNITA_APP[0].id; }
  function tachistoPresetDaUnita(unitId) {
    const u = unita(unitId);
    if (!u) return null;
    return Object.assign({ audio: true, wordSet: "all", cue: "focus", preset: "" }, u.tachisto, { unita: unitId });
  }
  function unitaDiLivello(livello) {
    for (const g of MAPPA_LIVELLI.gruppi) {
      if (livello >= g.livelli[0] && livello <= g.livelli[1]) return g.unita;
    }
    return null;
  }
  function unitaDiStoria(index) { return MAPPA_STORIE.unita; }
  function unitaDiParolaLab(word) {
    const key = String(word || "").toLowerCase();
    return MAPPA_LAB[key] || "U19";
  }

  return {
    FASI, ABILITA, MOMENTI, UNITA_APP, SCHEDE_SUONO,
    MAPPA_FAMIGLIE, MAPPA_LIVELLI, MAPPA_STORIE, MAPPA_LAB,
    PER_ID, FASE_PER_ID, SCHEDA_PER_SOUND,
    unita, fase, unitaDiFamiglia, famiglieDiUnita, schedeDiUnita,
    unitaCorrente, tachistoPresetDaUnita, unitaDiLivello, unitaDiStoria, unitaDiParolaLab
  };
});
