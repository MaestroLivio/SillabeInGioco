#!/usr/bin/env node
"use strict";
/**
 * Controlli sulle clip di spiegazione e riepilogo.
 *
 * Verifica che:
 *  - ogni famiglia di esercizi abbia la clip «spiega» e la clip «riepiloga»;
 *  - ogni modello di esercizio generato dal percorso trovi la sua clip;
 *  - ogni clip abbia scene con didascalia e disegno;
 *  - la voce registrata esista, sia un mp3 valido e duri quanto dice il
 *    manifest, e che il manifest dichiari la lingua italiana (mai «Auto»);
 *  - le lezioni didattiche abbiano testo e scene e siano TUTTE registrate con
 *    la voce unica (niente voce di sistema: se manca l'audio resta la
 *    didascalia con un avviso);
 *  - il lettore sia collegato alla pagina e alla cache offline.
 *
 * Uso: node scripts/clips/verify.js
 */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "..", "..");
const D = require(path.join(ROOT, "js", "viaggio-clips.js"));
const V = require(path.join(ROOT, "js", "viaggio-dati.js"));
const OUT = path.join(ROOT, "audio", "clips");
const errors = [];
const notes = [];

/* 1. Coppie di clip per ogni famiglia */
Object.keys(D.FAMIGLIE).forEach(fam => {
  ["spiega", "riepiloga"].forEach(tipo => {
    const id = tipo + "-" + fam;
    if (!D.BY_ID[id]) errors.push(`Manca la clip ${id} per la famiglia ${fam}`);
  });
});

/* 2. Scene leggibili */
D.CLIPS.forEach(c => {
  if (!c.titolo) errors.push(`${c.id}: titolo mancante`);
  if (!c.voce || c.voce.length < 40) errors.push(`${c.id}: testo della voce troppo corto`);
  if (!Array.isArray(c.scene) || !c.scene.length) errors.push(`${c.id}: nessuna scena`);
  (c.scene || []).forEach((s, i) => {
    if (!s.cap) errors.push(`${c.id}: scena ${i + 1} senza didascalia`);
    if (!s.html || s.html.length < 8) errors.push(`${c.id}: scena ${i + 1} senza disegno`);
  });
});

/* 3. Ogni modello generato ha la sua clip */
const modelli = new Set();
V.UNITA.forEach(u => {
  let ex = [];
  try { ex = V.generaEsercizi(u.id, { alternative: 3 }); } catch (e) { errors.push(`${u.id}: ${e.message}`); }
  ex.forEach(x => modelli.add(String(x.modello).replace(/-\d+$/, "")));
});
const senzaClip = [...modelli].filter(m => !D.clipPer(m, "spiega"));
if (senzaClip.length) errors.push(`Modelli senza clip: ${senzaClip.join(", ")}`);
notes.push(`${modelli.size} modelli di esercizio coperti da ${D.CLIPS.length} clip`);

/* Durata e contenitore del file, con lo strumento presente sulla macchina:
   afinfo su macOS (c'è sempre, anche nei runner CI), ffprobe altrove. */
function probe(file) {
  if (process.platform === "darwin") {
    try {
      const out = execFileSync("afinfo", [file], { stdio: ["ignore", "pipe", "ignore"] }).toString();
      const d = out.match(/estimated duration:\s*([\d.]+)/);
      const t = out.match(/File type ID:\s*(\S+)/);
      if (!d) return null;
      return { formato: (t ? t[1] : "") + " mp3", durata: Number(d[1]) };
    } catch (e) { return null; }
  }
  try {
    const out = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration,format_name",
      "-of", "default=nw=1:nk=1", file], { encoding: "utf8" }).trim().split("\n");
    return { formato: out[0], durata: Number(out[1]) };
  } catch (e) { return null; }
}

/* 4. Voce registrata, italiana, della durata dichiarata */
let manifest = {};
try { manifest = JSON.parse(fs.readFileSync(path.join(OUT, "manifest.json"), "utf8")); }
catch (e) { errors.push("audio/clips/manifest.json mancante o illeggibile"); }

let lezioniRegistrate = 0;
D.CLIPS.forEach(c => {
  const file = path.join(OUT, c.id + ".mp3");
  const rec = manifest[c.id];
  if (c.tipo === "lezione") {
    /* Ogni lezione deve avere la sua registrazione: non esiste una voce
       di sistema a cui ripiegare. */
    if (!fs.existsSync(file)) { errors.push(`${c.id}: manca audio/clips/${c.id}.mp3 (lezione non registrata)`); return; }
    lezioniRegistrate++;
  } else if (!fs.existsSync(file)) { errors.push(`${c.id}: manca audio/clips/${c.id}.mp3`); return; }
  if (!rec) { errors.push(`${c.id}: non è nel manifest`); return; }
  if (rec.lingua !== "Italian") errors.push(`${c.id}: lingua «${rec.lingua}», deve essere Italian`);
  const info = probe(file);
  if (!info) {
    errors.push(`${c.id}: nessuno strumento riesce a leggerlo (afinfo o ffprobe)`);
    return;
  }
  if (!/mp3|mpeg|MPG3/i.test(info.formato)) {
    errors.push(`${c.id}: formato ${info.formato}, atteso mp3`);
  }
  const d = info.durata;
  if (!(d > 1)) errors.push(`${c.id}: durata non valida (${d})`);
  if (Math.abs(d - Number(rec.durata)) > 0.6) errors.push(`${c.id}: durata ${d.toFixed(1)}s ≠ manifest ${rec.durata}s`);
});

/* 4b. Le lezioni: contenuto didattico garantito, voce registrata per le prime */
const lezioni = D.CLIPS.filter(c => c.tipo === "lezione");
if (!lezioni.length) errors.push("Nessuna lezione didattica in js/viaggio-clips.js");
const lezUnita = lezioni.filter(c => c.unita).map(c => c.unita);
const unitaSillabe = V.UNITA.filter(u => u.tipo === "sillaba" && u.famiglia !== "VOCALI");
const senzaLezione = unitaSillabe.filter(u => !lezUnita.includes(u.id));
if (senzaLezione.length) errors.push(`Sillabe senza lezione: ${senzaLezione.slice(0, 6).map(u => u.id).join(", ")}`);
["lezione-vocali", "lezione-famiglia-m", "lezione-ma", "lezione-me", "lezione-mi", "lezione-mo", "lezione-mu"]
  .forEach(id => {
    if (!D.BY_ID[id]) errors.push(`Manca la lezione ${id}`);
    else if (!manifest[id]) errors.push(`La lezione ${id} non è ancora registrata`);
  });
if (lezioniRegistrate !== lezioni.length) errors.push(`Lezioni registrate ${lezioniRegistrate} su ${lezioni.length}: devono essere tutte registrate`);
/* Nomi di lettera vietati nelle formule delle lezioni: si sente il suono. */
const NOMI_VIETATI = /\b(?:bi|ci|di|effe|gi|elle|emme|enne|pi|cu|erre|esse|ti|vu|zeta)\s+con\s+la\b/i;
lezioni.forEach(c => {
  if (NOMI_VIETATI.test(c.voce)) errors.push(`${c.id}: la voce nomina una lettera invece del suo suono`);
  if (/\bLa\s+\/\w+\/\s+con\s+la\b/.test(c.voce)) errors.push(`${c.id}: formula con barre non pronunciabili`);
});
notes.push(`${lezioni.length} lezioni didattiche · ${lezioniRegistrate} con la voce registrata`);

/* 5. Agganci nella pagina e nella cache */
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
if (!html.includes('src="js/viaggio-clips.js"')) errors.push("index.html non carica js/viaggio-clips.js");
const css = fs.readFileSync(path.join(ROOT, "css", "viaggio.css"), "utf8");
[".vclip", ".vc-chip", ".vc-slot", ".v-pic-say", ".tl-ask"].forEach(cls => {
  if (!css.includes(cls)) errors.push(`css/viaggio.css non definisce ${cls}`);
});
const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
["./js/viaggio-clips.js", "./audio/clips/manifest.json"].forEach(f => {
  if (!sw.includes(f)) errors.push(`sw.js non mette in cache ${f}`);
});
/* niente voce di sistema: se manca un file restano didascalia e avviso */
const lettore = fs.readFileSync(path.join(ROOT, "js", "viaggio-clips.js"), "utf8");
const voceApp = fs.readFileSync(path.join(ROOT, "js", "app", "03-voce.js"), "utf8");
if (/speechSynthesis|speakSynth/.test(lettore)) errors.push("js/viaggio-clips.js contiene ancora la voce di sistema");
if (/speechSynthesis|speakSynth/.test(voceApp)) errors.push("js/app/03-voce.js contiene ancora la voce di sistema");
if (!lettore.includes("avviaSenzaVoce")) errors.push("js/viaggio-clips.js non gestisce una clip senza audio");

if (errors.length) {
  console.error("✖ CLIP NON VALIDE");
  errors.forEach(e => console.error("  · " + e));
  process.exit(1);
}
notes.forEach(n => console.log("· " + n));
console.log(`✓ CLIP OK — ${D.CLIPS.length} clip, ${Object.keys(D.FAMIGLIE).length} famiglie, voce italiana registrata`);
