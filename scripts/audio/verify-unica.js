#!/usr/bin/env node
"use strict";
/**
 * Test dedicato alla voce unica, alle varianti di sillaba e all'ordine
 * delle frasi (TEC-01 / VOC-01 / VOC-02 / DID-01).
 *
 * Controlla che:
 *  - tutti i manifest dichiarino la stessa voce (Piper «Serena»,
 *    it_IT-serena-high) e la lingua italiana;
 *  - nessun sorgente dell'app usi la voce di sistema (speechSynthesis /
 *    speakSynth) e il lettore delle clip sappia restare senza audio;
 *  - le varianti SA→za, SO→zo, SI→zi, ZIO→tsjo/dzjo esistano con il loro
 *    file e che ogni sillaba ambigua di PAROLE si risolva nel contesto;
 *  - nessuna parola dell'app abbia E/O/S/Z ambigue nel lessico;
 *  - ogni unità-sillaba abbia almeno 3 frasi, tutte con audio, in ordine
 *    crescente per complessità interna (ordine 1..5), senza etichette di
 *    difficoltà nell'interfaccia del bambino.
 *
 * Uso: node scripts/audio/verify-unica.js
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const MANIFEST = path.join(ROOT, "audio", "manifest.json");
const CLIPS = path.join(ROOT, "audio", "clips", "manifest.json");
const V = require(path.join(ROOT, "js", "viaggio-dati.js"));
const Fonemi = require(path.join(ROOT, "js", "fonemi.js"));

const VOCE_UNICA = "Piper · Serena (it_IT-serena-high)";
const errors = [];
const fail = m => errors.push(m);
const ok = (cond, msg) => { if (!cond) fail(msg); return !!cond; };

const manifest = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
const groups = manifest.groups || {};

/* 1. Una sola voce in ogni manifest */
ok(manifest.voice === VOCE_UNICA, `audio/manifest.json: voce «${manifest.voice}»`);
ok(manifest.model === "it_IT-serena-high", `audio/manifest.json: modello «${manifest.model}»`);
ok(manifest.engine === "Piper TTS (VITS, ONNX)", `audio/manifest.json: motore «${manifest.engine}»`);
ok(manifest.language === "Italian", `audio/manifest.json: lingua «${manifest.language}»`);

if (!fs.existsSync(CLIPS)) fail("audio/clips/manifest.json assente");
else {
  const clips = JSON.parse(fs.readFileSync(CLIPS, "utf8"));
  const ids = Object.keys(clips);
  ok(ids.length >= 152, `audio/clips/manifest.json: solo ${ids.length} clip`);
  ids.forEach(id => {
    const rec = clips[id];
    if (rec.voce !== VOCE_UNICA) fail(`clip ${id}: voce «${rec.voce}»`);
    if (rec.lingua !== "Italian") fail(`clip ${id}: lingua «${rec.lingua}»`);
  });
}
const attr = path.join(ROOT, "audio", "fonemi", "ATTRIBUZIONI.md");
ok(fs.existsSync(attr) && /it_IT-serena-high/.test(fs.readFileSync(attr, "utf8")),
  "audio/fonemi/ATTRIBUZIONI.md non dichiara la voce it_IT-serena-high");

/* 2. Nessuna voce di sistema nei sorgenti dell'app */
const sorgenti = ["index.html", "js/fonemi.js", "js/viaggio.js", "js/viaggio-clips.js",
  ...fs.readdirSync(path.join(ROOT, "js", "app")).filter(f => f.endsWith(".js")).map(f => "js/app/" + f)];
sorgenti.forEach(rel => {
  const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
  if (/speechSynthesis|speakSynth/.test(src)) fail(`${rel}: contiene ancora la voce di sistema`);
});
const lettore = fs.readFileSync(path.join(ROOT, "js", "viaggio-clips.js"), "utf8");
ok(lettore.includes("avviaSenzaVoce"), "js/viaggio-clips.js non gestisce una clip senza audio");

/* 3. Varianti di sillaba */
const VARIANTI = { sa: ["za"], so: ["zo"], si: ["zi"], zio: ["tsjo", "dzjo"] };
Object.entries(VARIANTI).forEach(([base, lista]) => {
  const info = (groups.syl || {})[base];
  if (!info) { fail(`syl/«${base}» assente`); return; }
  if (!info.file || !fs.existsSync(path.join(ROOT, info.file))) fail(`syl/«${base}»: file base mancante`);
  lista.forEach(v => {
    const rec = info.varianti && info.varianti[v];
    if (!rec) { fail(`syl/«${base}»: manca la variante «${v}»`); return; }
    const abs = path.join(ROOT, rec.file || "");
    ok(rec.file && fs.existsSync(abs) && fs.statSync(abs).size >= 800, `syl/«${base}»/«${v}»: file mancante o vuoto`);
    ok(Number(rec.dur) > 0.12 && Number(rec.dur) < 2.2, `syl/«${base}»/«${v}»: durata non plausibile (${rec.dur})`);
  });
});

const casi = [
  ["ZIO", "ZIO", 0, "dzjo"],
  ["ZIO", "NEGOZIO", 2, "tsjo"],
  ["ZIO", "SILENZIO", 2, "tsjo"],
  ["ZIO", "SPAZIO", 2, "tsjo"],
  ["SA", "SALE", 0, "sa"],
  ["SA", "CASA", 2, "za"],
  ["SA", "ROSA", 2, "za"],
  ["SO", "SOLE", 0, "so"],
  ["SO", "NASO", 2, "zo"],
  ["SO", "GRASSO", 2, "so"],
  ["SO", "FLUSSO", 2, "so"],
  ["SI", "SIRENA", 0, "si"],
  ["SI", "SUSINA", 2, "zi"],
  ["SI", "CRISI", 2, "zi"]
];
casi.forEach(([s, p, i, atteso]) => {
  const chiave = Fonemi.pronunciaSillaba(s, p, i);
  if (chiave !== atteso) fail(`pronunciaSillaba(${s}, ${p}): «${chiave}», attesa «${atteso}»`);
});
if (Fonemi.pronunciaSillaba("SA") !== "ambiguo") fail("pronunciaSillaba senza parola deve restare «ambiguo»");

const baseSyl = groups.syl || {};
V.PAROLE.forEach(w => {
  w.sillabe.forEach((s, i) => {
    if (!Fonemi.SILLABE_AMBIGUE || !Fonemi.SILLABE_AMBIGUE[s.toUpperCase()]) return;
    const chiave = Fonemi.pronunciaSillaba(s, w.testo, i);
    if (chiave === "ambiguo") { fail(`${w.testo}: sillaba «${s}» ambigua senza chiave audio`); return; }
    const base = s.toLowerCase();
    const info = baseSyl[base];
    if (!info) return;
    if (chiave !== base) {
      const rec = info.varianti && info.varianti[chiave];
      if (!rec || !rec.file || !fs.existsSync(path.join(ROOT, rec.file))) {
        fail(`${w.testo}: manca la variante audio «${chiave}» per «${base}»`);
      }
    }
  });
});

/* 4. Lessico completo per le parole dell'app */
const norm = x => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const paroleApp = new Set();
V.PAROLE.forEach(w => paroleApp.add(w.testo));
V.FRASI.forEach(f => f.parole.forEach(p => paroleApp.add(p.testo)));
for (const w of [...paroleApp].filter(x => /^[A-ZÀ-Ù]+$/.test(x))) {
  const low = w.toLowerCase();
  const mappa = Fonemi.LESSICO[norm(w).replace(/[^a-z]/g, "")] || {};
  for (let i = 0; i < low.length; i++) {
    const c = low[i];
    if ("eo".includes(c) && mappa[i] === undefined) fail(`${w}: ${c.toUpperCase()} alla posizione ${i} senza voce nel lessico`);
    if ("sz".includes(c) && Fonemi.fonemaPerLettera(c, low, i).ambiguo) fail(`${w}: ${c.toUpperCase()} alla posizione ${i} ambigua`);
  }
}

/* 5. DID-01: frasi, audio e ordine interno */
const fv = groups.frasiViaggio || {};
const paroleGroup = groups.parole || {};
ok(V.FRASI.length >= 300, `frasi del viaggio: ${V.FRASI.length}, attese almeno 300`);
const unitaSillaba = V.UNITA.filter(u => u.tipo === "sillaba");
ok(unitaSillaba.length === 104, `unità-sillaba: ${unitaSillaba.length}, attese 104`);
const testi = new Set();
V.FRASI.forEach(f => {
  if (testi.has(f.testo)) fail(`frase duplicata: «${f.testo}»`);
  testi.add(f.testo);
  if (!(Number.isInteger(f.ordine) && f.ordine >= 1 && f.ordine <= 5)) fail(`${f.id}: ordine non valido (${f.ordine})`);
  const rec = fv[f.id];
  if (!rec || !rec.file) fail(`${f.id}: manca la clip della frase`);
  else ok(fs.existsSync(path.join(ROOT, rec.file)), `${f.id}: file mancante ${rec.file}`);
  f.parole.forEach(p => {
    if (p.testo.endsWith("'")) return;
    if (!paroleGroup[p.audioKey]) fail(`${f.id}: manca il clip della parola «${p.testo}»`);
  });
});
unitaSillaba.forEach(u => {
  const lista = V.frasiPerUnita(u.testo);
  if (lista.length < 3) fail(`${u.testo}: ${lista.length} frasi, minimo 3`);
  for (let i = 1; i < lista.length; i++) {
    const a = lista[i - 1], b = lista[i];
    const ca = [a.ordine, a.maxSillabe, a.totSillabe, a.nParole];
    const cb = [b.ordine, b.maxSillabe, b.totSillabe, b.nParole];
    const k = ca.findIndex((v, idx) => v !== cb[idx]);
    if (k >= 0 && cb[k] < ca[k]) {
      fail(`${u.testo}: ordine delle frasi non crescente (${a.id} ${ca.join("/")} prima di ${b.id} ${cb.join("/")})`);
    }
  }
});
const ordiniPresenti = new Set(V.FRASI.map(f => f.ordine));
[1, 2, 3, 4, 5].forEach(n => ok(ordiniPresenti.has(n), `nessuna frase nel gradino interno ${n}`));

/* 6. Nessuna etichetta di difficoltà o numero annunciato nell'interfaccia del bambino */
const viaggioJs = fs.readFileSync(path.join(ROOT, "js", "viaggio.js"), "utf8");
const etichetteVietate = [
  /ex\.difficolta\s*\}\s*<\/span>/,
  /Difficoltà\s*\$\{/,
  /Hai totalizzato/,
  /Hai risposto bene a\s*\$\{/
];
etichetteVietate.forEach(re => {
  if (re.test(viaggioJs)) fail(`js/viaggio.js: etichetta o frase con numero non più ammessa (${re})`);
});
if (/Difficoltà/.test(viaggioJs)) fail("js/viaggio.js: contiene ancora la parola «Difficoltà» nell'interfaccia");

if (errors.length) {
  console.error(`✘ voce unica / varianti / frasi: ${errors.length} problemi`);
  errors.forEach(e => console.error("  - " + e));
  process.exit(1);
}
console.log(`✔ voce unica: «${VOCE_UNICA}» in tutti i manifest, nessuna voce di sistema nei sorgenti`);
console.log(`✔ varianti: ${Object.values(VARIANTI).reduce((a, v) => a + v.length, 0)} clip (sa/za, so/zo, si/zi, zio/tsjo/dzjo), ${casi.length} casi di contesto, lessico completo per ${paroleApp.size} parole`);
const dist = {};
V.FRASI.forEach(f => { dist[f.ordine] = (dist[f.ordine] || 0) + 1; });
console.log(`✔ DID-01: ${V.FRASI.length} frasi, ${unitaSillaba.length} unità-sillaba con almeno 3 frasi, ordini ${JSON.stringify(dist)}`);
