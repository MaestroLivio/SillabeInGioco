#!/usr/bin/env node
"use strict";
/**
 * Validazione delle «Unità di apprendimento» (piano Fase 3).
 *
 * Controlla:
 *  - 6 fasi, 20 unità U01–U20, prerequisiti ordinati e senza cicli;
 *  - campi obbligatori: obiettivo, momenti, abilità, preset tachistoscopio;
 *  - copertura di tutte le 136 unità del Viaggio (40 famiglie), delle 20
 *    schede suono, dei 40 livelli delle frasi, delle 4 storie e delle 20
 *    parole del laboratorio;
 *  - ogni scheda suono ha la sua frase bersaglio con la parola difficile;
 *  - le parole citate esistono nel dizionario del Viaggio o nelle schede suono;
 *  - le frasi bersaglio nuove usano solo parole con clip audio.
 *
 * Uso: node scripts/validate-unita.js
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const U = require(path.join(ROOT, "js", "unita-apprendimento.js"));
const D = require(path.join(ROOT, "js", "viaggio-dati.js"));

const errors = [];
const warnings = [];
const fail = m => errors.push(m);
const warn = m => warnings.push(m);

const FASI_ATTESE = ["A", "B", "C", "D", "E", "F"];
const MOMENTI_VALIDI = ["ascolto", "riconosco", "costruisco", "leggo", "occhio", "scrivo", "verifica"];
const ABILITA_VALIDE = new Set(U.ABILITA.map(a => a.id));
const TACHY_KINDS = ["words", "syllables", "letters"];
const TACHY_ACTIVITIES = ["recognize", "picture", "recall", "build"];
const TACHY_TIMINGS = ["manual", "300", "600", "1000", "2000"];
const TACHY_PROMPTS = ["before", "after", "always", "off"];
const TACHY_COUNTS = [5, 10, 20];
const GIOCHI_VALIDI = ["mercato", "bosco", "trenino", "pesca", "ponte", "detective", "famiglie"];

/* --- 1. fasi e unità --- */
if (U.FASI.length !== 6) fail(`Attese 6 fasi, trovate ${U.FASI.length}`);
if (U.FASI.map(f => f.id).join(",") !== FASI_ATTESE.join(",")) fail("Le fasi non sono A–F in ordine");
if (U.UNITA_APP.length !== 20) fail(`Attese 20 unità, trovate ${U.UNITA_APP.length}`);
const viste = new Set();
const perFase = {};
U.FASI.forEach(f => {
  perFase[f.id] = f.unita.length;
  f.unita.forEach(id => {
    const u = U.unita(id);
    if (!u) { fail(`Fase ${f.id}: unità inesistente ${id}`); return; }
    if (u.fase !== f.id) fail(`${id}: fase dichiarata ${u.fase}, ma compare nella fase ${f.id}`);
  });
});
U.UNITA_APP.forEach((u, i) => {
  const atteso = "U" + String(i + 1).padStart(2, "0");
  if (u.id !== atteso) fail(`Unità ${i + 1}: id ${u.id}, atteso ${atteso}`);
  if (viste.has(u.id)) fail(`Unità duplicata: ${u.id}`);
  viste.add(u.id);
  if (!u.titolo || !u.obiettivo) fail(`${u.id}: titolo o obiettivo mancante`);
  if (!U.fase(u.fase)) fail(`${u.id}: fase sconosciuta ${u.fase}`);
  if (!Array.isArray(u.prerequisiti)) fail(`${u.id}: prerequisiti mancanti`);
  u.prerequisiti.forEach(p => {
    if (!U.unita(p)) fail(`${u.id}: prerequisito inesistente ${p}`);
    else if (U.UNITA_APP.findIndex(x => x.id === p) >= i) fail(`${u.id}: prerequisito ${p} non viene prima`);
  });
  if (!u.momenti.length) fail(`${u.id}: nessun momento`);
  u.momenti.forEach(m => { if (!MOMENTI_VALIDI.includes(m)) fail(`${u.id}: momento sconosciuto ${m}`); });
  if (new Set(u.momenti).size !== u.momenti.length) fail(`${u.id}: momenti ripetuti`);
  /* momenti minimi: almeno uno di ascolto/riconosco, sempre leggo per B–F tranne U19/U20 gestiti,
     sempre verifica e occhio veloce */
  if (!u.momenti.includes("verifica")) fail(`${u.id}: manca il momento Verifica`);
  if (!u.momenti.includes("occhio")) fail(`${u.id}: manca il momento Occhio veloce`);
  if (u.fase !== "A" && !u.momenti.includes("leggo")) fail(`${u.id}: manca il momento Leggo`);
  if (u.fase === "A" && u.momenti.includes("leggo") && !u.adattamenti.senzaFrase) fail(`${u.id}: frase in fase A senza adattamento`);
  u.abilita.forEach(a => { if (!ABILITA_VALIDE.has(a)) fail(`${u.id}: abilità sconosciuta ${a}`); });
  if (!u.abilita.length) fail(`${u.id}: nessuna abilità`);
  /* il momento Leggo richiede FR (o PA in fase A) */
  if (u.momenti.includes("leggo") && !u.abilita.some(a => ["FR", "PA"].includes(a))) fail(`${u.id}: Leggo senza PA/FR`);
  /* tachistoscopio */
  const t = u.tachisto;
  if (!t) fail(`${u.id}: preset tachistoscopio mancante`);
  else {
    if (!TACHY_KINDS.includes(t.kind)) fail(`${u.id}: tachisto.kind non valido ${t.kind}`);
    if (!TACHY_ACTIVITIES.includes(t.activity)) fail(`${u.id}: tachisto.activity non valida ${t.activity}`);
    if (!TACHY_TIMINGS.includes(t.timing)) fail(`${u.id}: tachisto.timing non valido ${t.timing}`);
    if (!TACHY_PROMPTS.includes(t.prompt)) fail(`${u.id}: tachisto.prompt non valido ${t.prompt}`);
    if (!TACHY_COUNTS.includes(Number(t.count))) fail(`${u.id}: tachisto.count non valido ${t.count}`);
    if (t.timing !== "manual") fail(`${u.id}: l'esposizione iniziale deve essere manuale`);
    if (t.activity === "picture" && t.kind !== "words") fail(`${u.id}: attività picture con stimolo ${t.kind}`);
    if (t.activity === "build" && t.kind !== "words") fail(`${u.id}: attività build con stimolo ${t.kind}`);
  }
  if (u.abilita.includes("VE") && !u.momenti.includes("occhio")) fail(`${u.id}: VE senza Occhio veloce`);
  (u.giochi || []).forEach(g => { if (!GIOCHI_VALIDI.includes(g)) fail(`${u.id}: gioco sconosciuto ${g}`); });
});

/* --- 2. copertura delle 40 famiglie (136 unità Viaggio) --- */
const famIds = D.FAMIGLIE.map(f => f.id);
const mancantiFam = famIds.filter(id => !U.MAPPA_FAMIGLIE[id]);
if (mancantiFam.length) fail(`Famiglie del Viaggio non assegnate (${mancantiFam.length}): ${mancantiFam.join(", ")}`);
Object.entries(U.MAPPA_FAMIGLIE).forEach(([fam, uid]) => {
  if (!famIds.includes(fam)) fail(`Mappa famiglie: famiglia inesistente ${fam}`);
  if (!U.unita(uid)) fail(`Mappa famiglie: unità inesistente ${uid} per ${fam}`);
});
/* copertura delle 136 unità reali del Viaggio */
const coperteViaggio = new Set();
D.UNITA.forEach(x => {
  const uid = U.MAPPA_FAMIGLIE[x.famiglia];
  if (uid) coperteViaggio.add(x.id);
});
if (coperteViaggio.size !== D.UNITA.length) fail(`Copertura Viaggio: ${coperteViaggio.size}/${D.UNITA.length} unità`);
U.UNITA_APP.forEach(u => {
  u.contenuti.famiglie.forEach(fam => {
    if (!famIds.includes(fam)) fail(`${u.id}: famiglia inesistente ${fam}`);
    else if (U.MAPPA_FAMIGLIE[fam] !== u.id) fail(`${u.id}: la famiglia ${fam} appartiene a ${U.MAPPA_FAMIGLIE[fam]}`);
  });
});

/* --- 3. copertura livelli e storie --- */
const livelliCoperti = new Set();
U.MAPPA_LIVELLI.gruppi.forEach(g => {
  if (!U.unita(g.unita)) fail(`Mappa livelli: unità inesistente ${g.unita}`);
  const u = U.unita(g.unita);
  const [da, a] = g.livelli;
  if (da < 1 || a > 40 || da > a) fail(`Mappa livelli: intervallo non valido ${da}–${a}`);
  if (u && (u.contenuti.livelli[0] !== da || u.contenuti.livelli[1] !== a)) fail(`${g.unita}: contenuti.livelli non corrisponde a ${da}–${a}`);
  for (let n = da; n <= a; n++) {
    if (livelliCoperti.has(n)) fail(`Livello ${n} coperto due volte`);
    livelliCoperti.add(n);
  }
});
if (livelliCoperti.size !== 40) fail(`Copertura livelli: ${livelliCoperti.size}/40`);
const storie = new Set();
U.MAPPA_STORIE.storie.forEach(i => storie.add(i));
if (storie.size !== 4) fail(`Copertura storie: ${storie.size}/4`);
U.UNITA_APP.forEach(u => {
  if (u.contenuti.livelli.length && U.MAPPA_LIVELLI.gruppi.find(g => g.unita === u.id) == null) {
    fail(`${u.id}: dichiara livelli ma non è nella mappa`);
  }
});

/* --- 4. copertura delle 20 schede suono e frasi bersaglio --- */
const SOUND_ITEMS = (() => {
  const src = fs.readFileSync(path.join(ROOT, "js", "app", "01-dati.js"), "utf8");
  const start = src.indexOf("const SOUND_ITEMS = [");
  const end = src.indexOf("];", start);
  if (start < 0 || end < 0) return [];
  const sandbox = {};
  const vm = require("vm");
  vm.createContext(sandbox);
  vm.runInContext(src.slice(start, end + 2).replace("const SOUND_ITEMS", "globalThis.SOUND_ITEMS"), sandbox);
  return sandbox.SOUND_ITEMS || [];
})();
if (SOUND_ITEMS.length !== 20) fail(`Schede suono non lette: ${SOUND_ITEMS.length}`);
const schedaPerSound = {};
SOUND_ITEMS.forEach((it, i) => { schedaPerSound[it.sound] = { ...it, id: i + 1 }; });
const assegnate = new Set();
const manifest = (() => {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, "audio", "manifest.json"), "utf8")); }
  catch (e) { return { groups: {} }; }
})();
const clipParole = manifest.groups.parole || {};
U.SCHEDE_SUONO.forEach(s => {
  if (assegnate.has(s.sound)) fail(`Scheda suono duplicata: ${s.sound}`);
  assegnate.add(s.sound);
  const item = schedaPerSound[s.sound];
  if (!item) { fail(`Scheda suono inesistente nel gioco: ${s.sound}`); return; }
  if (item.id !== s.schedaId) fail(`Scheda ${s.sound}: id ${s.schedaId}, atteso ${item.id}`);
  const u = U.unita(s.unita);
  if (!u) fail(`Scheda ${s.sound}: unità inesistente ${s.unita}`);
  else if (!u.contenuti.schedeSuono.includes(s.sound)) fail(`${u.id}: la scheda ${s.sound} non è nei contenuti`);
  if (!["U06", "U07", "U08", "U09", "U10"].includes(s.unita)) fail(`Scheda ${s.sound}: unità fuori da U06–U10 (${s.unita})`);
  /* frase bersaglio: esistente nel Viaggio oppure nuova con parole tutte con clip */
  const parole = s.fraseId ? (D.frase(s.fraseId) ? D.frase(s.fraseId).parole.map(p => p.testo) : null) : s.frase;
  if (!parole) { fail(`Scheda ${s.sound}: frase bersaglio mancante`); return; }
  if (!parole.some(w => w.toLowerCase() === item.word.toLowerCase())) {
    fail(`Scheda ${s.sound}: la frase bersaglio non contiene «${item.word}» (${parole.join(" ")})`);
  }
  if (!s.fraseId) {
    parole.forEach(w => {
      const key = w.toLowerCase().replace(/[’']/g, "'");
      if (key.endsWith("'")) return;
      if (!clipParole[key]) fail(`Scheda ${s.sound}: parola «${w}» della frase nuova senza clip audio`);
    });
    if (parole.length < 2 || parole.length > 6) fail(`Scheda ${s.sound}: frase nuova di ${parole.length} parole (2–6)`);
  }
});
Object.keys(schedaPerSound).forEach(sound => {
  if (!assegnate.has(sound)) fail(`Scheda suono non assegnata a nessuna unità: ${sound}`);
});
/* ogni unità dichiara esattamente le schede della sua voce della mappa */
U.UNITA_APP.forEach(u => {
  u.contenuti.schedeSuono.forEach(s => {
    const scheda = U.SCHEDA_PER_SOUND[s];
    if (!scheda) fail(`${u.id}: scheda suono sconosciuta ${s}`);
    /* U20 è il ripasso: mescola apposta le schede di tutte le fasi C. */
    else if (u.id !== "U20" && scheda.unita !== u.id) fail(`${u.id}: la scheda ${s} appartiene a ${scheda.unita}`);
  });
});

/* --- 5. parole citate --- */
const suoniWords = new Map(SOUND_ITEMS.map(it => [it.word.toLowerCase(), it.sound]));
U.UNITA_APP.forEach(u => {
  u.contenuti.parole.forEach(w => {
    const key = String(w).toLowerCase();
    const inViaggio = !!D.parola(w) || !!D.PAROLE.find(p => p.testo.toLowerCase() === key);
    const inSuoni = suoniWords.has(key);
    const inAudio = !!clipParole[key];
    if (!inViaggio && !inSuoni && !inAudio) fail(`${u.id}: parola «${w}» inesistente nel dizionario o nelle schede suono`);
  });
});
const labWords = ["ape","mela","sole","luna","pane","casa","dado","faro","gatto","cane","pesce","rana","topo","fiore","palla","treno","nave","libro","ombrello","campana"];
labWords.forEach(w => {
  if (!U.MAPPA_LAB[w]) fail(`Mappa laboratorio: parola mancante ${w}`);
  else if (!U.unita(U.MAPPA_LAB[w])) fail(`Mappa laboratorio: unità inesistente per ${w}`);
});
if (Object.keys(U.MAPPA_LAB).length !== 20) fail(`Mappa laboratorio: ${Object.keys(U.MAPPA_LAB).length} parole invece di 20`);

/* --- report --- */
console.log("UNITÀ DI APPRENDIMENTO");
console.log(`Fasi: ${U.FASI.length} · Unità: ${U.UNITA_APP.length} · Abilità: ${U.ABILITA.length} · Momenti: ${U.MOMENTI.length}`);
console.log(`Fasi: ${U.FASI.map(f => `${f.id} (${f.unita.length})`).join(" · ")}`);
console.log(`Copertura Viaggio: ${coperteViaggio.size}/${D.UNITA.length} unità · famiglie ${Object.keys(U.MAPPA_FAMIGLIE).length}/${famIds.length}`);
console.log(`Copertura livelli: ${livelliCoperti.size}/40 · storie: ${storie.size}/4 · schede suono: ${assegnate.size}/20 · parole laboratorio: ${Object.keys(U.MAPPA_LAB).length}/20`);
if (warnings.length) {
  console.log("\nAvvisi:");
  warnings.forEach(w => console.log("  ! " + w));
}
if (errors.length) {
  console.error("\nErrori:");
  errors.forEach(e => console.error("  ✖ " + e));
  process.exit(1);
}
console.log("\n✔ Unità di apprendimento valide");
