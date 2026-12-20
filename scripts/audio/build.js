#!/usr/bin/env node
/**
 * Genera TUTTI i testi dell'app con una sola voce italiana: Piper
 * «Serena» (modello it_IT-serena-high, voce sintetica italiana neutra,
 * licenza CC BY 4.0 di Committa).
 *
 * Sorgenti del testo: scripts/audio/extract.js (sillabe, parole, frasi,
 * frasi del viaggio, battute dell'interfaccia). I gruppi generati sono
 * syl, parole, frasi, frasiViaggio e ui; i fonemi hanno il loro script
 * (scripts/fonemi/build.js) e le lezioni/registrazioni il loro
 * (scripts/clips/build.js), sempre con la stessa voce.
 *
 * SILLABE: si sintetizzano con i fonemi IPA (espeak-ng, `[[ … ]]` di Piper),
 * non con il testo grezzo, così la voce legge la sillaba voluta (per esempio
 * «che» /ke/, «gli» /ʎi/) e non la compita. La tabella delle correzioni è
 * SILLABA_IPA qui sotto.
 *
 * PAROLE E FRASI: testo normale. Le frasi del viaggio sono tutte in
 * maiuscolo nel sorgente: si passano in minuscolo (con l'iniziale maiuscola)
 * perché la voce non le legga come sigle.
 *
 * PRONUNCIA: `scripts/audio/pronunciation.js` corregge i token che la voce
 * legge male (OVERRIDES, forma grafemica) o con il suono sbagliato (IPA_PAROLE:
 * «zuppa» e «zucchero» con la z sorda /ts/). La parola «pesce» passa dal
 * worker con `pulisci_hf`: la banda alta della /ʃ/ viene ripulita dal ronzio
 * periodico del modello (~191 Hz), lasciando intatta la banda sotto 2,5 kHz.
 *
 * QUALITÀ: ogni clip viene rifilata (via i silenzi ai bordi), controllata
 * nell'inviluppo (continuità, nessuna pausa interna lunga), portata allo
 * stesso livello sonoro (−17,5 dBFS di RMS attivo, picco ≤ −1,5 dBFS) e
 * codificata in MP3 mono 96 kbps, 22,05 kHz. La voce usa
 * noise_scale 0.5 e noise_w_scale 0.2 (scripts/voce/piper_worker.py): durate
 * stabili, senza vocali mangiate. Se il controllo non passa, la clip si
 * salva lo stesso e il manifest la segna con `avviso: "qualità da verificare"`.
 *
 * Uso:
 *   bash scripts/voce/setup.sh                installa la voce (una volta)
 *   node scripts/audio/build.js                 rigenera tutto
 *   node scripts/audio/build.js --resume        completa i clip mancanti
 *   node scripts/audio/build.js --only=syl      rigenera solo un gruppo
 *   node scripts/audio/build.js --missing       alias di --resume
 *   node scripts/audio/build.js --reindex       ricostruisce il manifest dai file
 *   node scripts/audio/build.js --limit=3       solo i primi 3 clip (prova)
 *
 * Richiede Python con Piper (scripts/voce/setup.sh), espeak-ng per le
 * sillabe e ffmpeg/ffprobe.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync, spawnSync } = require("child_process");

const { syllables, sentences, words, uiSource, viaggioSentences } = require("./extract");
const { OVERRIDES, IPA_PAROLE } = require("./pronunciation");

const ROOT = path.join(__dirname, "..", "..");
const AUDIO = path.join(ROOT, "audio");
const MANIFEST = path.join(AUDIO, "manifest.json");

const VOICE_NAME = "Piper · Serena (it_IT-serena-high)";
const MODEL_NAME = "it_IT-serena-high";
const ENGINE = "Piper TTS (VITS, ONNX)";
const LANGUAGE = "Italian";
const VOICE_LICENSE = "CC BY 4.0 (committa/it_IT-serena-high)";
const PYTHON = process.env.PIPER_PYTHON || path.join(ROOT, "cache", "voce", "venv", "bin", "python");
const MODEL = process.env.PIPER_MODEL || path.join(ROOT, "cache", "voce", "model", MODEL_NAME + ".onnx");
const WORKER = path.join(__dirname, "..", "voce", "piper_worker.py");

const MP3_KBPS = 96;            // mono 22,05 kHz: fricative chiare (48 kbps aggiungeva ronzio)
const SR = 22050;
const TARGET_RMS_DB = -17.5;    // RMS attivo, vicino alle clip già registrate
const MAX_PEAK_DB = -1.5;

/* Velocità di lettura e pausa fra le frasi, gruppo per gruppo. */
const LUNGHEZZA = { syl: 1.5, parole: 1.3, frasi: 1.25, frasiViaggio: 1.55, ui: 1.25 };
const PAUSA_FRASE = { frasi: 0.3, frasiViaggio: 0.3, ui: 0.15 };
/* Testi brevissimi che a velocità normale durano troppo poco. */
const LUNGHEZZA_ECCEZIONI = {
  syl: {
    "au": 1.85, "ha": 1.6, "mu": 2.0, "uc": 2.8, "um": 2.1,
    "pu": 2.0, "un": 1.8, "ur": 2.1, "pep": 2.0, "par": 1.8
  },
  parole: {
    "ha": 1.75, "chi": 2.4, "uva": 1.5, "bimbo": 1.45,
    "è": 2.8, "gnu": 2.6, "un": 1.8
  }
};

/* Correzioni IPA per le sillabe che espeak-ng legge male da sole o che
   rende troppo brevi (la /u/ e la /a/ di «ha» hanno bisogno della : lunga). */
const SILLABA_IPA = {
  "au": "ˈau",
  "flau": "flˈau",
  "gli": "ʎˈi",
  "zio": "tsjˈo",
  "glia": "ʎˈa",
  "glie": "ʎˈe",
  "glio": "ʎˈo",
  "gloo": "ɡlˈo",
  "può": "pwˈɔ",
  "ri": "rˈi",
  "ha": "ˈaː",
  "chi": "kˈiː",
  "gu": "ɡˈuː",
  "mu": "mˈuː",
  "uc": "ˈuːk",
  "gnu": "ɲˈuː"
};

/* Varianti sonore delle sillabe ambigue: stessa grafia, un altro suono.
   I file stanno in audio/syl/<sillaba>/<chiave>.mp3 e il manifest li
   elenca sotto la voce base. */
const VARIANTI_SILLABA = {
  sa: { za: "zˈa" },
  so: { zo: "zˈo" },
  si: { zi: "zˈi" },
  zio: { tsjo: "tsjˈo", dzjo: "dzjˈo" }
};

const args = process.argv.slice(2);
const only = (args.find(a => a.startsWith("--only=")) || "").split("=")[1] || "all";
const RESUME = args.includes("--resume") || args.includes("--missing");
const checkOnly = args.includes("--check");
const LIMIT = Number((args.find(a => a.startsWith("--limit=")) || "").split("=")[1] || 0);

/* ------------------------------------------------------------------ */
/* utilità                                                             */
/* ------------------------------------------------------------------ */
function sh(cmd, argv, opts = {}) {
  return execFileSync(cmd, argv, { stdio: ["ignore", "pipe", "pipe"], timeout: 60000, maxBuffer: 2e8, ...opts });
}

function probeDuration(file) {
  const out = sh("ffprobe", ["-v", "error", "-show_entries", "format=duration",
    "-of", "default=nw=1:nk=1", file]).toString().trim();
  return +(parseFloat(out) || 0).toFixed(3);
}

/** Nome file stabile e leggibile: traslitterazione ASCII del token. */
const RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/;
function slug(token) {
  const map = {
    "à": "a1", "è": "e1", "é": "e2", "ì": "i1", "ò": "o1", "ù": "u1",
    "'": "-", " ": "_"
  };
  let s = token.toLowerCase().split("").map(c => map[c] !== undefined ? map[c] : c).join("");
  s = s.replace(/[<>:"/\\|?*,;]/g, "_").replace(/^\.+/, "").replace(/[. ]+$/, "");
  if (!s) s = "clip";
  return RESERVED.test(s) ? s + "_" : s;
}

/* ------------------------------------------------------------------ */
/* fonemi IPA delle sillabe                                            */
/* ------------------------------------------------------------------ */
function pulisciIpa(s) {
  return s
    .replace(/\u200d/g, "")   // ZWJ che espeak inserisce in d͡ʒ / d͡z
    .replace(/ɪ/g, "i")       // simboli che il modello Piper non conosce
    .replace(/ʊ/g, "u")
    .replace(/g/g, "ɡ")
    .replace(/\s+/g, " ")
    .trim();
}

function ipaSillaba(tok) {
  if (SILLABA_IPA[tok]) return SILLABA_IPA[tok];
  const out = sh("espeak-ng", ["-v", "it", "--ipa", "-q", tok], { encoding: "utf8" });
  const ipa = pulisciIpa(out);
  if (!ipa) throw new Error(`IPA vuoto per la sillaba «${tok}»`);
  return ipa;
}

/* ------------------------------------------------------------------ */
/* analisi dell'inviluppo e controllo qualità                          */
/* ------------------------------------------------------------------ */
function decodePcm(file) {
  const buf = sh("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", file,
    "-ac", "1", "-ar", String(SR), "-f", "s16le", "-"]);
  return new Int16Array(buf.buffer, buf.byteOffset, Math.floor(buf.length / 2));
}

/**
 * Misura l'inviluppo a finestre di 30 ms (passo 20 ms).
 * Restituisce durata attiva, copertura (quota di finestre con voce fra la
 * prima e l'ultima), pausa interna più lunga, livello mediano e indici
 * della prima/ultima finestra con voce.
 */
function analizza(pcm) {
  const W = Math.round(0.03 * SR), H = Math.round(0.02 * SR), SOGLIA = -42;
  const frames = [];
  for (let i = 0; i + W <= pcm.length; i += H) {
    let e = 0;
    for (let j = 0; j < W; j++) e += pcm[i + j] * pcm[i + j];
    frames.push(10 * Math.log10(e / W / 32768 / 32768 + 1e-12));
  }
  const voce = frames.map(d => d > SOGLIA);
  const first = voce.indexOf(true), last = voce.lastIndexOf(true);
  if (first < 0) {
    return { vuoto: true, durata: pcm.length / SR, attiva: 0, copertura: 0, pausaMax: 99, mediana: -120, first: -1, last: -1 };
  }
  let attive = 0, run = 0, pausaMax = 0;
  const vals = [];
  for (let i = first; i <= last; i++) {
    if (voce[i]) { attive++; run = 0; vals.push(frames[i]); } else { run++; if (run > pausaMax) pausaMax = run; }
  }
  vals.sort((a, b) => a - b);
  return {
    vuoto: false,
    durata: +(pcm.length / SR).toFixed(2),
    attiva: +(attive * H / SR).toFixed(2),
    copertura: +(attive / (last - first + 1)).toFixed(2),
    pausaMax: +(pausaMax * H / SR).toFixed(2),
    mediana: +vals[Math.floor(vals.length / 2)].toFixed(1),
    first, last, W, H
  };
}

/** Il controllo cambia con il tipo di clip: una frase ha pause naturali. */
function qualitaOk(m, tipo) {
  if (m.vuoto) return false;
  if (tipo === "frase") {
    return m.attiva >= 0.35 && m.copertura >= 0.4 && m.pausaMax <= 1.3 && m.durata <= 90 && m.mediana >= -45;
  }
  if (tipo === "sillaba") {
    return m.attiva >= 0.12 && m.copertura >= 0.5 && m.pausaMax <= 0.2 && m.durata <= 2.4 && m.mediana >= -45;
  }
  return m.attiva >= 0.1 && m.copertura >= 0.5 && m.pausaMax <= 0.2 && m.durata <= 3.4 && m.mediana >= -45;
}

/* ------------------------------------------------------------------ */
/* rifinitura: taglio, livello, MP3                                    */
/* ------------------------------------------------------------------ */
function rifinisci(pcm, m, outMp3) {
  const padIn = Math.round(0.03 * SR), padOut = Math.round(0.06 * SR);
  const inizio = Math.max(0, m.first * m.H - padIn);
  const fine = Math.min(pcm.length, m.last * m.H + m.W + padOut);

  /* RMS del solo tratto con voce (finestre fra first e last) */
  let eAtt = 0, nAtt = 0;
  for (let k = m.first; k <= m.last; k++) {
    const start = k * m.H;
    const end = Math.min(pcm.length, start + m.W);
    let e = 0;
    for (let i = start; i < end; i++) { const v = pcm[i] / 32768; e += v * v; }
    const db = 10 * Math.log10(e / Math.max(1, end - start) + 1e-12);
    if (db > -42) { eAtt += e / Math.max(1, end - start); nAtt++; }
  }
  const rmsDb = 10 * Math.log10(eAtt / Math.max(1, nAtt) + 1e-12);
  const gain = Math.pow(10, (TARGET_RMS_DB - rmsDb) / 20);
  /* I picchi più alti della voce (scoppi, clic) vengono ammorbiditi con un
     limitatore a ginocchio morbido: il corpo della voce arriva al livello
     giusto senza toccare il fondo scala. */
  const C = Math.pow(10, MAX_PEAK_DB / 20);
  const KNEE = 0.72 * C;
  const limita = x => {
    const ax = Math.abs(x);
    if (ax <= KNEE) return x;
    return Math.sign(x) * (KNEE + (C - KNEE) * Math.tanh((ax - KNEE) / (C - KNEE)));
  };

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sillabe-voce-"));
  const wav = path.join(tmp, "t.wav");
  try {
    const len = fine - inizio;
    const buf = Buffer.alloc(44 + len * 2);
    buf.write("RIFF", 0); buf.writeUInt32LE(36 + len * 2, 4); buf.write("WAVE", 8);
    buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
    buf.writeUInt16LE(1, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28);
    buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
    buf.write("data", 36); buf.writeUInt32LE(len * 2, 40);
    for (let i = 0; i < len; i++) {
      let v = Math.round(limita(pcm[inizio + i] / 32768 * gain) * 32768);
      if (v > 32767) v = 32767; else if (v < -32768) v = -32768;
      buf.writeInt16LE(v, 44 + i * 2);
    }
    fs.writeFileSync(wav, buf);
    fs.mkdirSync(path.dirname(outMp3), { recursive: true });
    sh("ffmpeg", ["-y", "-loglevel", "error", "-i", wav,
      "-ac", "1", "-ar", String(SR), "-codec:a", "libmp3lame", "-b:a", MP3_KBPS + "k", outMp3]);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

/* ------------------------------------------------------------------ */
/* ambiente Piper                                                      */
/* ------------------------------------------------------------------ */
function verificaVoce(gruppi) {
  if (!fs.existsSync(PYTHON)) {
    throw new Error("voce Piper non installata (manca " + PYTHON + "): esegui `bash scripts/voce/setup.sh`");
  }
  if (!fs.existsSync(MODEL)) {
    throw new Error("modello Piper assente (" + MODEL + "): esegui `bash scripts/voce/setup.sh`");
  }
  if (gruppi.includes("syl")) {
    try {
      execFileSync("espeak-ng", ["--version"], { stdio: "ignore" });
    } catch (e) {
      throw new Error("espeak-ng non trovato nel PATH: serve per l'IPA delle sillabe");
    }
  }
}

/** Toglie i file AppleDouble «._*» (volume exFAT): Python li legge come .pth. */
function pulisciAppleDouble(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) pulisciAppleDouble(p);
    else if (e.name.startsWith("._")) { try { fs.unlinkSync(p); } catch (err) { /* niente */ } }
  }
}

function chiamaWorker(jobs, wavDir) {
  pulisciAppleDouble(path.join(ROOT, "cache", "voce", "venv"));
  const jobsFile = path.join(path.dirname(wavDir), "jobs.json");
  fs.mkdirSync(wavDir, { recursive: true });
  fs.writeFileSync(jobsFile, JSON.stringify(jobs));
  const r = spawnSync(PYTHON, [WORKER, "--jobs", jobsFile, "--model", MODEL, "--out", wavDir, "--progress", "25"], {
    stdio: ["ignore", "inherit", "inherit"]
  });
  if (r.error) throw r.error;
  return wavDir;
}

/* ------------------------------------------------------------------ */
/* manifest                                                            */
/* ------------------------------------------------------------------ */
function scriviManifest(manifest) {
  const tmp = MANIFEST + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(manifest, null, 1) + "\n");
  fs.renameSync(tmp, MANIFEST);
}

function nuovoManifest() {
  return {
    version: 3, voice: VOICE_NAME, model: MODEL_NAME, engine: ENGINE,
    language: LANGUAGE, license: VOICE_LICENSE,
    length_scale: LUNGHEZZA, groups: {}
  };
}

/** Il testo che la voce deve leggere (le frasi del viaggio sono in maiuscolo). */
function testoPerVoce(testo, gruppo) {
  if (gruppo === "frasiViaggio") {
    const basso = testo.toLocaleLowerCase("it");
    return basso.charAt(0).toLocaleUpperCase("it") + basso.slice(1);
  }
  return testo;
}

/** Voci del piano di generazione, gruppo per gruppo. */
function piano() {
  const g = {};
  g.syl = syllables.map(tok => ({
    key: tok, file: `audio/syl/${slug(tok)}.mp3`, testo: OVERRIDES[tok] || tok, tipo: "sillaba",
    varianti: Object.entries(VARIANTI_SILLABA[tok] || {}).map(([chiave, ipa]) => ({
      chiave, ipa, file: `audio/syl/${slug(tok)}/${chiave}.mp3`
    }))
  }));
  g.parole = words.map(w => ({
    key: w, file: `audio/parole/${slug(w)}.mp3`, testo: OVERRIDES[w] || w,
    ipa: IPA_PAROLE[w] || null, tipo: "parola"
  }));
  g.frasi = sentences.map((s, i) => ({
    key: String(i + 1), file: `audio/frasi/${String(i + 1).padStart(2, "0")}.mp3`, testo: s, tipo: "frase"
  }));
  g.frasiViaggio = viaggioSentences.map(({ id, testo }) => ({
    key: id, file: `audio/frasiViaggio/${slug(id)}.mp3`, testo: testoPerVoce(testo, "frasiViaggio"), tipo: "frase"
  }));
  g.ui = uiSource.map(phrase => ({
    key: phrase, file: `audio/ui/${slug(phrase)}.mp3`, testo: phrase, tipo: "frase"
  }));
  return g;
}

/* ------------------------------------------------------------------ */
/* main                                                                */
/* ------------------------------------------------------------------ */
function main() {
  if (args.includes("--reindex")) {
    const manifest = nuovoManifest();
    const p = piano();
    for (const [gruppo, voci] of Object.entries(p)) {
      const out = {};
      for (const v of voci) {
        const abs = path.join(ROOT, v.file);
        if (fs.existsSync(abs) && fs.statSync(abs).size > 800) {
          const entry = { file: v.file, dur: probeDuration(abs), spoken: v.testo, ipa: v.ipa || undefined };
          if (v.varianti && v.varianti.length) {
            entry.varianti = {};
            for (const va of v.varianti) {
              const vabs = path.join(ROOT, va.file);
              if (fs.existsSync(vabs) && fs.statSync(vabs).size > 800) {
                entry.varianti[va.chiave] = { file: va.file, dur: probeDuration(vabs), ipa: va.ipa };
              }
            }
          }
          out[v.key] = entry;
        }
      }
      manifest.groups[gruppo] = out;
    }
    scriviManifest(manifest);
    console.log("manifest ricostruito: " + Object.entries(manifest.groups).map(([k, v]) => `${k} ${Object.keys(v).length}`).join(", "));
    return;
  }

  const p = piano();
  const gruppi = only === "all" ? Object.keys(p) : [only];
  for (const g of gruppi) if (!p[g]) throw new Error(`gruppo sconosciuto: ${g}`);

  let manifest = nuovoManifest();
  let base = null;
  if (fs.existsSync(MANIFEST)) {
    try { base = JSON.parse(fs.readFileSync(MANIFEST, "utf8")); } catch (e) { base = null; }
  }
  const stessaVoce = base && base.voice === VOICE_NAME && base.model === MODEL_NAME && base.groups;
  if (stessaVoce && (RESUME || only !== "all")) manifest.groups = JSON.parse(JSON.stringify(base.groups));
  else manifest.groups = {};
  for (const g of gruppi) if (!manifest.groups[g]) manifest.groups[g] = {};

  fs.mkdirSync(AUDIO, { recursive: true });
  scriviManifest(manifest);
  if (checkOnly) { console.log("controllo: nessuna sintesi richiesta"); return; }

  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), "sillabe-piper-"));
  let fatti = 0, saltati = 0, avvisi = 0, erroriTotali = 0;
  const listaAvvisi = [];
  const t0 = Date.now();

  try {
    verificaVoce(gruppi);
    for (const gruppo of gruppi) {
      let voci = p[gruppo];
      if (LIMIT > 0) voci = voci.slice(0, LIMIT);

      /* clip già presenti e valide (solo con --resume o --only); per le
         sillabe con varianti servono anche tutti i file delle varianti */
      const daFare = [];
      for (const v of voci) {
        const abs = path.join(ROOT, v.file);
        const gia = manifest.groups[gruppo][v.key];
        const variantiOk = (v.varianti || []).every(va =>
          gia && gia.varianti && gia.varianti[va.chiave] &&
          fs.existsSync(path.join(ROOT, va.file)) && fs.statSync(path.join(ROOT, va.file)).size > 800);
        if ((RESUME || only !== "all") && gia && gia.file && fs.existsSync(abs) && fs.statSync(abs).size > 800 && variantiOk) {
          saltati++;
          continue;
        }
        daFare.push(v);
      }
      if (!daFare.length) { console.log(`\n== ${gruppo}: niente da generare (${voci.length} già presenti) ==`); continue; }

      /* ogni voce base più le sue varianti diventano lavori di sintesi */
      const lavori = [];
      for (const v of daFare) {
        lavori.push({ v, chiave: null, file: v.file, ipa: v.ipa || null, tipo: v.tipo });
        for (const va of (v.varianti || [])) {
          lavori.push({ v, chiave: va.chiave, file: va.file, ipa: va.ipa, tipo: v.tipo });
        }
      }

      console.log(`\n== ${gruppo}: ${lavori.length} clip da generare ==`);
      const eccezioni = LUNGHEZZA_ECCEZIONI[gruppo] || {};
      const jobs = lavori.map((lav, i) => {
        const v = lav.v;
        const job = {
          id: String(i), mode: "text", text: v.testo,
          length_scale: eccezioni[v.key] || LUNGHEZZA[gruppo], sentence_silence: PAUSA_FRASE[gruppo] || 0
        };
        if (gruppo === "syl") {
          job.mode = "ipa";
          job.text = lav.ipa || ipaSillaba(v.testo);
          job.sentence_silence = 0;
        }
        if (lav.ipa) {
          job.mode = "ipa";
          job.text = lav.ipa;
          job.sentence_silence = 0;
        }
        if (gruppo === "parole" && v.key === "pesce") job.pulisci_hf = true;
        return job;
      });
      const wavDir = path.join(tmpBase, gruppo);
      chiamaWorker(jobs, wavDir);

      for (let i = 0; i < lavori.length; i++) {
        const lav = lavori[i];
        const v = lav.v;
        const abs = path.join(ROOT, lav.file);
        const wav = path.join(wavDir, jobs[i].id + ".wav");
        const etichetta = lav.chiave ? `${v.key}/${lav.chiave}` : v.key;
        if (!fs.existsSync(wav)) {
          erroriTotali++;
          console.log(`[${gruppo} ${i + 1}/${lavori.length}] ${etichetta} · ERRORE: nessun audio`);
          continue;
        }
        try {
          const pcm = decodePcm(wav);
          const m = analizza(pcm);
          if (m.vuoto) throw new Error("audio vuoto");
          rifinisci(pcm, m, abs);
          const dur = probeDuration(abs);
          const ok = qualitaOk(m, lav.tipo);
          if (lav.chiave) {
            const base = manifest.groups[gruppo][v.key];
            if (!base) throw new Error("voce base assente nel manifest");
            if (!base.varianti) base.varianti = {};
            base.varianti[lav.chiave] = { file: lav.file, dur, ipa: lav.ipa };
            if (!ok) { base.varianti[lav.chiave].avviso = "qualità da verificare"; avvisi++; listaAvvisi.push(`${gruppo}/${v.key}/${lav.chiave}`); }
          } else {
            const entry = { file: v.file, dur, spoken: v.testo };
            if (gruppo === "syl") entry.ipa = jobs[i].text;
            if (v.ipa) entry.ipa = v.ipa;
            if (v.varianti && v.varianti.length) entry.varianti = {};
            if (!ok) { entry.avviso = "qualità da verificare"; avvisi++; listaAvvisi.push(`${gruppo}/${v.key}`); }
            manifest.groups[gruppo][v.key] = entry;
          }
          scriviManifest(manifest);
          fatti++;
          if (i % 25 === 0 || !ok || LIMIT > 0) {
            console.log(`[${gruppo} ${i + 1}/${lavori.length}] ${etichetta}${gruppo === "syl" ? " " + jobs[i].text : ""} · ${dur.toFixed(2)}s · ${ok ? "ok" : "⚠ qualità da verificare"}`);
          }
        } catch (e) {
          erroriTotali++;
          console.log(`[${gruppo} ${i + 1}/${lavori.length}] ${etichetta} · ERRORE: ${e.message}`);
        }
      }
    }
  } finally {
    fs.rmSync(tmpBase, { recursive: true, force: true });
  }

  pulisciAppleDouble(AUDIO);
  manifest = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
  const tot = Object.values(manifest.groups).reduce((n, g) => n + Object.keys(g).length, 0);
  console.log(`\nFine: ${fatti} generati, ${saltati} già presenti, ${erroriTotali} errori, ${avvisi} da verificare, ${((Date.now() - t0) / 60000).toFixed(1)} min`);
  console.log(`manifest: ${tot} clip totali, voce «${manifest.voice}»`);
  if (listaAvvisi.length) console.log("Qualità da verificare: " + listaAvvisi.slice(0, 60).join(", ") + (listaAvvisi.length > 60 ? " …" : ""));
  if (erroriTotali) process.exitCode = 1;
}

try {
  main();
} catch (err) {
  console.error("✘ generazione interrotta:", err.message);
  process.exit(1);
}
