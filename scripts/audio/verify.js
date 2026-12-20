#!/usr/bin/env node
/**
 * Verifica i file audio dell'app.
 *
 * Controlla che:
 *  1. il manifest audio esista, elenchi i cinque gruppi e dichiari la voce
 *     unica (Piper «Serena», it_IT-serena-high), la stessa di clip e fonemi;
 *  2. ogni voce del manifest punti a un file realmente presente;
 *  3. ogni sillaba dei livelli abbia il proprio clip (inclusi i distrattori);
 *  4. ogni frase e ogni parola degli esercizi abbiano il clip;
 *  5. i file non siano vuoti e abbiano una durata plausibile;
 *  6. nessun file sia orfano (presente su disco ma fuori dal manifest).
 *
 * Uso: node scripts/audio/verify.js
 * Esce con codice 1 se qualcosa non torna.
 */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "..", "..");
const AUDIO = path.join(ROOT, "audio");
const MANIFEST = path.join(AUDIO, "manifest.json");
const data = require("./extract");

const errors = [];
const warnings = [];
const fail = m => errors.push(m);
const warn = m => warnings.push(m);

/* --- 1. manifest --- */
if (!fs.existsSync(MANIFEST)) {
  console.error("✘ audio/manifest.json assente: esegui `npm run audio`");
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
for (const g of ["syl", "parole", "frasi", "frasiViaggio", "ui"]) {
  if (!manifest.groups || !manifest.groups[g]) fail(`gruppo «${g}» assente dal manifest`);
}
const VOCE_UNICA = "Piper · Serena (it_IT-serena-high)";
if (manifest.voice !== VOCE_UNICA) {
  fail(`voce del manifest: «${manifest.voice}» (attesa «${VOCE_UNICA}»: una sola voce per tutto il programma)`);
}
if (manifest.model !== "it_IT-serena-high") {
  fail(`modello del manifest: ${manifest.model} (atteso it_IT-serena-high)`);
}
if (manifest.engine !== "Piper TTS (VITS, ONNX)") {
  fail(`motore del manifest: ${manifest.engine} (atteso Piper TTS (VITS, ONNX))`);
}
if (manifest.language !== "Italian") {
  fail(`lingua del manifest: ${manifest.language} (attesa Italian)`);
}

/* La stessa voce deve valere per le clip del viaggio (audio/clips/) e per i
   fonemi (audio/fonemi/): niente voci di terzi o voci di sistema. */
const clipsManifest = path.join(AUDIO, "clips", "manifest.json");
if (!fs.existsSync(clipsManifest)) {
  fail("audio/clips/manifest.json assente");
} else {
  try {
    const cm = JSON.parse(fs.readFileSync(clipsManifest, "utf8"));
    for (const [id, rec] of Object.entries(cm)) {
      if (rec.voce !== VOCE_UNICA) fail(`clip ${id}: voce «${rec.voce}», attesa «${VOCE_UNICA}»`);
      if (rec.lingua !== "Italian") fail(`clip ${id}: lingua «${rec.lingua}», attesa Italian`);
    }
  } catch (e) {
    fail("audio/clips/manifest.json illeggibile: " + e.message);
  }
}
const attribuzioni = path.join(AUDIO, "fonemi", "ATTRIBUZIONI.md");
if (!fs.existsSync(attribuzioni)) {
  fail("manca audio/fonemi/ATTRIBUZIONI.md (voce e provenienza dei fonemi)");
} else if (!/it_IT-serena-high/.test(fs.readFileSync(attribuzioni, "utf8"))) {
  fail("audio/fonemi/ATTRIBUZIONI.md non dichiara la voce it_IT-serena-high");
}

/* --- 2. durata di un MP3 --- */
function duration(file) {
  try {
    // afinfo è macOS; altrove si ripiega su ffprobe
    if (process.platform === "darwin") {
      const out = execFileSync("afinfo", [file], { stdio: ["ignore", "pipe", "ignore"] }).toString();
      const m = out.match(/estimated duration:\s*([\d.]+)/);
      return m ? +m[1] : null;
    }
    const out = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration",
      "-of", "default=nw=1:nk=1", file], { stdio: ["ignore", "pipe", "ignore"] }).toString();
    return parseFloat(out.trim());
  } catch (e) { return null; }
}

/* --- 3. ogni voce del manifest ha il suo file --- */
const referenced = new Set();
let checked = 0;
const daVerificare = [];
for (const [group, entries] of Object.entries(manifest.groups)) {
  for (const [key, info] of Object.entries(entries)) {
    if (!info || !info.file) { fail(`${group}/«${key}»: voce senza percorso`); continue; }
    const daControllare = [{ etichetta: `${group}/«${key}»`, rec: info }];
    if (info.varianti && typeof info.varianti === "object") {
      for (const [vk, vrec] of Object.entries(info.varianti)) {
        if (!vrec || !vrec.file) { fail(`${group}/«${key}»: variante «${vk}» senza percorso`); continue; }
        daControllare.push({ etichetta: `${group}/«${key}»/variante «${vk}»`, rec: vrec });
      }
    }
    for (const { etichetta, rec } of daControllare) {
      if (rec.avviso) daVerificare.push(etichetta);
      const abs = path.join(ROOT, rec.file);
      referenced.add(path.resolve(abs));
      if (!fs.existsSync(abs)) { fail(`${etichetta}: file mancante ${rec.file}`); continue; }
      const size = fs.statSync(abs).size;
      if (size < 800) { fail(`${etichetta}: file troppo piccolo (${size} B), probabile audio vuoto`); continue; }
      const dur = duration(abs);
      if (dur === null) { fail(`${etichetta}: durata illeggibile`); continue; }
      if (dur < 0.12) fail(`${etichetta}: durata ${dur.toFixed(2)}s troppo breve, sillaba troncata`);
      if (group === "syl" && dur > 2.2) fail(`${etichetta}: durata ${dur.toFixed(2)}s sospetta (compitata?)`);
      if ((group === "frasi" || group === "frasiViaggio") && dur < 0.6) fail(`${etichetta}: frase troppo breve (${dur.toFixed(2)}s)`);
      checked++;
    }
  }
}

/* --- 4. copertura del contenuto dell'app --- */
function missingKeys(group, keys) {
  const g = manifest.groups[group] || {};
  return keys.filter(k => !g[k]);
}

const missSyl = missingKeys("syl", data.syllables);
if (missSyl.length) fail(`sillabe senza clip (${missSyl.length}): ${missSyl.join(", ")}`);

const missFrasi = missingKeys("frasi", data.sentences.map((_, i) => String(i + 1)));
if (missFrasi.length) fail(`frasi senza clip: ${missFrasi.join(", ")}`);

const missParole = missingKeys("parole", data.words);
if (missParole.length) fail(`parole senza clip (${missParole.length}): ${missParole.join(", ")}`);

const missUi = missingKeys("ui", data.uiSource);
if (missUi.length) fail(`battute interfaccia senza clip: ${missUi.join(", ")}`);

const missViaggioFrasi = missingKeys("frasiViaggio", (data.viaggioSentences || []).map(s => s.id));
if (missViaggioFrasi.length) fail(`frasi del viaggio senza clip (${missViaggioFrasi.length}): ${missViaggioFrasi.join(", ")}`);

/* --- 5. file orfani --- */
const onDisk = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) {
      /* audio/fonemi/ e audio/clips/ non sono indicizzate da questo manifest:
         hanno il loro indice (js/fonemi.js, audio/clips/manifest.json) e il
         loro test (test:fonemi, test:clips). Non sono file orfani. */
      if (e.name === "fonemi" || e.name === "clips") continue;
      walk(p);
    } else if (e.name.startsWith("._")) {
      fail(`file AppleDouble da rimuovere: ${path.relative(ROOT, p)}`);
    } else if (p.endsWith(".mp3")) onDisk.push(path.resolve(p));
  }
})(AUDIO);
const orphans = onDisk.filter(p => !referenced.has(p));
if (orphans.length) warn(`file non indicizzati nel manifest: ${orphans.length}`);

/* --- 6. le lettere singole NON sono più clip della voce ---
   Fino alla 2.3.1 una lettera isolata era un clip del gruppo «syl», con il
   fonema ritagliato dalla voce. Ora è una registrazione fonetica in
   audio/fonemi/, con il suo motore (js/fonemi.js) e il suo test
   (`npm run test:fonemi`). Qui si controlla solo che il vecchio percorso sia
   davvero chiuso: nel gruppo «syl» non deve restare nessuna lettera sciolta,
   altrimenti qualche schermata potrebbe ancora far sentire il nome. */
for (const tok of Object.keys(manifest.groups.syl || {})) {
  if (tok === "è") continue;   // «è» è una parola di una lettera, non una tessera
  if (/^[a-zàèéìòù]$/i.test(tok)) {
    fail(`syl/«${tok}»: una lettera isolata non è una sillaba, il suo suono sta in audio/fonemi/`);
  }
}

/* --- 6b. la libreria dei fonemi deve essere completa ---
   Il motore è la fonte di verità delle lettere: se un fonema non ha il file,
   il tap resta muto (non ripiega sul nome, per scelta). Meglio saperlo qui. */
const Fonemi = require(path.join(ROOT, "js", "fonemi.js"));
const libreria = Fonemi.creaGestoreAudio({}).validatePhonemeLibrary({
  esiste: rel => fs.existsSync(path.join(ROOT, rel))
});
if (!libreria.ok) {
  for (const p of libreria.problemi) fail(`fonemi: ${p}`);
}

/* --- 6c. una sola voce, nessuna voce di sistema ---
   Nessun percorso dell'app chiama speechSynthesis o il vecchio speakSynth:
   la voce è la stessa Serena registrata nei file. */
for (const rel of ["js/app/03-voce.js", "js/viaggio-clips.js", "js/viaggio.js"]) {
  const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
  if (/speechSynthesis|speakSynth/.test(src)) fail(`${rel}: contiene ancora la voce di sistema`);
}

/* --- 6d. le varianti di sillaba coprono tutte le parole dell'app ---
   Ogni sillaba ambigua di PAROLE deve risolversi in una chiave audio:
   la base o una variante presente nel manifest (per esempio SA→za in CASA,
   SO→zo in NASO, SI→zi in SUSINA, ZIO→tsjo in NEGOZIO e dzjo in ZIO). */
const Viaggio = require(path.join(ROOT, "js", "viaggio-dati.js"));
if (!Fonemi.SILLABE_AMBIGUE || typeof Fonemi.pronunciaSillaba !== "function") {
  fail("js/fonemi.js: mancano SILLABE_AMBIGUE o pronunciaSillaba per le varianti di sillaba");
} else {
  for (const w of Viaggio.PAROLE) {
    w.sillabe.forEach((s, i) => {
      const base = s.toLowerCase();
      if (!Fonemi.SILLABE_AMBIGUE[s.toUpperCase()]) return;
      const chiave = Fonemi.pronunciaSillaba(s, w.testo, i);
      if (chiave === "ambiguo") { fail(`parola ${w.testo}: sillaba «${s}» ambigua senza chiave audio`); return; }
      const info = (manifest.groups.syl || {})[base];
      if (!info) return;
      if (chiave !== base) {
        if (!info.varianti || !info.varianti[chiave] || !info.varianti[chiave].file) {
          fail(`sillaba «${base}» in ${w.testo}: manca la variante audio «${chiave}»`);
        }
      }
    });
  }
}

/* --- 7. i nomi dei file devono essere portabili su Windows ---
   Git non riesce a fare il checkout di un file chiamato `con.mp3`: CON è un
   nome di dispositivo riservato e la build Windows fallisce con
   "invalid path". Il controllo blocca il problema prima del push. */
const RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;
const BAD_CHARS = /[<>:"\\|?*\u0000-\u001f]/;
const seenLower = new Map();
for (const abs of onDisk) {
  const base = path.basename(abs);
  const stem = base.replace(/\.mp3$/i, "");
  const dir = path.basename(path.dirname(abs));
  if (RESERVED.test(stem)) fail(`${dir}/${base}: nome riservato di Windows (CON, PRN, AUX, NUL, COM1-9, LPT1-9)`);
  if (BAD_CHARS.test(base)) fail(`${dir}/${base}: carattere non ammesso su Windows`);
  if (/[. ]$/.test(stem)) fail(`${dir}/${base}: nome che termina con punto o spazio`);
  const key = `${dir}/${base}`.toLowerCase();
  if (seenLower.has(key)) fail(`${dir}: nomi che differiscono solo per maiuscole (${base}, ${seenLower.get(key)})`);
  seenLower.set(key, base);
}

if (daVerificare.length) {
  warn(`${daVerificare.length} clip segnate «qualità da verificare» dal filtro di generazione: ` +
    daVerificare.slice(0, 12).join(", ") + (daVerificare.length > 12 ? " …" : ""));
}

/* --- esito --- */
for (const w of warnings) console.warn("! " + w);
if (errors.length) {
  console.error(`\n✘ ${errors.length} problemi audio:`);
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}
console.log(`✔ audio: ${checked} clip verificati (${data.syllables.length} sillabe, ${data.sentences.length} frasi storiche, ${data.viaggioSentences.length} frasi del viaggio, ${data.words.length} parole, ${data.uiSource.length} battute)`);
