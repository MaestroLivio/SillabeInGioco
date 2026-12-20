#!/usr/bin/env node
/**
 * Test di regressione sulla pronuncia delle SILLABE.
 *
 * I clip delle sillabe sono generati da Piper con la voce unica
 * «Serena» (it_IT-serena-high, scripts/audio/build.js), usando i fonemi IPA
 * delle sillabe. Questo test controlla sui file già generati che:
 *
 *   - il manifest dichiari la voce unica e il gruppo «syl» esista;
 *   - le sillabe critiche (ac, ap, ia, ta, uc, …) esistano, siano udibili e
 *     non abbiano la durata di una lettura compitata (> 1,8 s);
 *   - le sillabe ambigue abbiano le varianti previste dal contesto
 *     (SA→za, SO→zo, SI→zi, ZIO→tsjo e dzjo), con file presenti e integri;
 *   - pronunciaSillaba scelga la variante giusta per ZIO, SA, SO, SI;
 *   - nessuna lettera isolata sia rimasta nel gruppo «syl»: le lettere
 *     usano la libreria dei fonemi (audio/fonemi/, js/fonemi.js).
 *
 * Non serve Piper né `say`: il test lavora sui file presenti e gira
 * anche in CI.
 *
 * Uso: node scripts/audio/test-pronunciation.js
 */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "..", "..");
const MANIFEST = path.join(ROOT, "audio", "manifest.json");
const Fonemi = require(path.join(ROOT, "js", "fonemi.js"));

/* sillabe che una voce non neurale compita, rilevate con l'audit:
   sono il caso concreto che ha motivato i clip preregistrati */
const KNOWN_TRAPS = ["ac", "ap", "ia", "ta", "uc"];
const VOCE_UNICA = "Piper · Serena (it_IT-serena-high)";
const VARIANTI = {
  sa: ["za"],
  so: ["zo"],
  si: ["zi"],
  zio: ["tsjo", "dzjo"]
};

function duration(file) {
  try {
    if (process.platform === "darwin") {
      const out = execFileSync("afinfo", [file], { stdio: ["ignore", "pipe", "ignore"] }).toString();
      const m = out.match(/estimated duration:\s*([\d.]+)/);
      return m ? parseFloat(m[1]) : null;
    }
    const out = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration",
      "-of", "default=nw=1:nk=1", file], { stdio: ["ignore", "pipe", "ignore"] }).toString();
    return parseFloat(out.trim()) || null;
  } catch (e) { return null; }
}

const errors = [];
const manifest = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
const sylGroup = (manifest.groups && manifest.groups.syl) || {};

if (manifest.voice !== VOCE_UNICA) {
  errors.push(`voce del manifest: «${manifest.voice}», attesa «${VOCE_UNICA}»`);
}

function controllaClip(etichetta, info) {
  if (!info || !info.file) { errors.push(`${etichetta}: voce senza file`); return; }
  const clip = path.join(ROOT, info.file);
  if (!fs.existsSync(clip)) { errors.push(`${etichetta}: file ${info.file} mancante`); return; }
  const dur = duration(clip);
  if (dur === null) { errors.push(`${etichetta}: durata illeggibile`); return; }
  if (dur > 1.8) errors.push(`${etichetta}: durata ${dur.toFixed(2)}s, compatibile con compitazione`);
  if (dur < 0.12) errors.push(`${etichetta}: durata ${dur.toFixed(2)}s, clip troncato`);
}

/* --- 1. i clip delle sillabe-trappola esistono e non sono compitati --- */
for (const token of KNOWN_TRAPS) {
  const info = sylGroup[token];
  if (!info) { errors.push(`«${token}»: nessun clip preregistrato`); continue; }
  controllaClip(`«${token}»`, info);
}

/* --- 1b. varianti delle sillabe ambigue: file presenti e integri --- */
for (const [base, varianti] of Object.entries(VARIANTI)) {
  const info = sylGroup[base];
  if (!info) { errors.push(`«${base}»: nessun clip base`); continue; }
  controllaClip(`«${base}»`, info);
  for (const v of varianti) {
    const vinfo = info.varianti && info.varianti[v];
    if (!vinfo) { errors.push(`«${base}»: manca la variante «${v}» nel manifest`); continue; }
    controllaClip(`«${base}»/«${v}»`, vinfo);
  }
}

/* --- 2. pronunciaSillaba sceglie la chiave giusta dal contesto --- */
const attese = [
  ["ZIO", "ZIO", 0, "dzjo"],
  ["ZIO", "ZIO", 2, "dzjo"],
  ["ZIO", "NEGOZIO", 2, "tsjo"],
  ["ZIO", "SILENZIO", 2, "tsjo"],
  ["ZIO", "SPAZIO", 2, "tsjo"],
  ["SA", "SALE", 0, "sa"],
  ["SA", "CASA", 2, "za"],
  ["SA", "ROSA", 2, "za"],
  ["SA", "SCUSA", 3, "za"],
  ["SO", "SOLE", 0, "so"],
  ["SO", "NASO", 2, "zo"],
  ["SO", "RISO", 2, "zo"],
  ["SO", "GRASSO", 2, "so"],
  ["SO", "FLUSSO", 2, "so"],
  ["SI", "SIRENA", 0, "si"],
  ["SI", "SUSINA", 2, "zi"],
  ["SI", "CRISI", 2, "zi"],
  ["SI", "QUESITO", 2, "zi"]
];
if (typeof Fonemi.pronunciaSillaba !== "function") {
  errors.push("js/fonemi.js: manca pronunciaSillaba");
} else {
  for (const [sillaba, parola, posizione, attesa] of attese) {
    const chiave = Fonemi.pronunciaSillaba(sillaba, parola, posizione);
    if (chiave !== attesa) errors.push(`pronunciaSillaba(${sillaba}, ${parola}): «${chiave}», attesa «${attesa}»`);
    const base = sillaba.toLowerCase();
    const info = sylGroup[base];
    const rec = chiave === base ? info : info && info.varianti && info.varianti[chiave];
    if (!rec || !rec.file || !fs.existsSync(path.join(ROOT, rec.file))) {
      errors.push(`${sillaba} in ${parola}: manca il file per la chiave «${chiave}»`);
    }
  }
  if (Fonemi.pronunciaSillaba("SA") !== "ambiguo") {
    errors.push("pronunciaSillaba(SA) senza parola deve restare «ambiguo»");
  }
}

/* --- 3. nessuna lettera sciolta nel gruppo delle sillabe ---
   Se una lettera restasse qui, qualche percorso potrebbe ancora suonare il
   suo NOME invece del fonema. Le lettere vivono in audio/fonemi/. */
for (const token of Object.keys(sylGroup)) {
  if (token === "è") continue;   // parola di una lettera («il pane è pronto»)
  if (/^[a-zàèéìòù]$/i.test(token)) {
    errors.push(`«${token}»: una lettera isolata non è una sillaba (usa audio/fonemi/)`);
  }
}

/* --- esito --- */
if (errors.length) {
  console.error("✘ pronuncia:");
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}
console.log(`✔ pronuncia: ${KNOWN_TRAPS.length} sillabe critiche, ${Object.values(VARIANTI).reduce((a, v) => a + v.length, 0)} varianti (${attese.length} casi di contesto) e voce unica ${VOCE_UNICA}; nessuna lettera nel gruppo «syl»`);
