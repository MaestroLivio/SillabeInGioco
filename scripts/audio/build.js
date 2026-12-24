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
 * CONTESTO PORTATORE: Piper, da solo, indebolisce molto la fine di una
 * sillaba isolata (le consonanti finali quasi scompaiono e le vocali si
 * spengono: «ab» sembra «a», «bat» sembra «ba», «do» sembra «d»). La stessa
 * cosa succede alle parole isolate che finiscono con una consonante («sport»,
 * «robot», «con»). Per questo ogni sillaba si chiede dentro un piccolo
 * contesto: `ipa + "ta"` per le sillabe aperte («dˈo» → «dˈota») e
 * `ipa + "ala"` per quelle chiuse («bˈat» → «bˈatala»). La /t/ dopo la vocale
 * evita che la /l/ portatrice sporchi l'ultima vocale (e rende netta «ta»).
 * Nel contesto la /u/ si chiede come /ʊ/: Piper rende /u/ isolata o dopo
 * /v/, /m/ come una vocale avanzata simile a /i/, mentre /ʊ/ dà una vera /u/
 * italiana. Il worker taglia l'audio con l'allineamento dei fonemi
 * (`keep_tokens`): tiene solo i fonemi della sillaba. Il confine
 * dell'allineamento cade qualche decina di ms dopo il vero inizio della vocale
 * portatrice: per le sillabe chiuse si taglia `trim_end_ms` prima della fine,
 * con una guardia diversa per ogni consonante finale (32 ms per /t/, 42 ms per
 * /l/ e /r/, 48 ms per /b/, 22 ms per /s/ e /f/, ...), così resta lo scoppio
 * della consonante ma non la vocale che segue. Dopo le occlusive finali
 * (p/t/k/b/d/g) si aggiunge un appoggio neutro di 30 ms, molto attenuato e in
 * dissolvenza: fa sentire lo scoppio senza diventare una seconda sillaba.
 * «chi» e «chio» usano /c/ davanti a /i/ (evita [tʃ], cioè «ci»); «ghe/ghi/ghia/
 * ghiac» usano /ɟ/ (g dura palatale, invece della [dʒ] che Piper produce con
 * /ɡ/ davanti a vocale palatale). Lo stesso taglio con contesto si usa per le
 * parole isolate che finiscono in consonante e per la frase che finisce con
 * «robot».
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
 *   node scripts/audio/build.js --only=syl      rigenera un gruppo (salta i clip già presenti)
 *   node scripts/audio/build.js --only=syl --force       rigenera tutto il gruppo
 *   node scripts/audio/build.js --only=parole --force=chi,gio,con  rigenera solo le chiavi indicate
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
/* Le sillabe usano 2.0 invece di 1.5: il taglio del contesto elimina la coda
   portatrice, quindi la velocità più lenta riporta la durata della sillaba
   a quella di prima (~0,4 s) e dà tempo a vocali e consonanti finali. */
const LUNGHEZZA = { syl: 2.0, parole: 1.3, frasi: 1.25, frasiViaggio: 1.55, ui: 1.25 };
const PAUSA_FRASE = { frasi: 0.3, frasiViaggio: 0.3, ui: 0.15 };
/* Testi brevissimi che a velocità normale durano troppo poco. */
const LUNGHEZZA_ECCEZIONI = {
  syl: {
    "au": 2.0, "ha": 2.0, "mu": 2.4, "uc": 2.8, "um": 2.1,
    "pu": 2.0, "un": 2.2, "ur": 2.1, "pep": 2.0, "par": 2.2, "chi": 2.5,
    "ta": 2.4, "tà": 2.4
  },
  parole: {
    "ha": 1.75, "chi": 2.5, "uva": 1.5, "bimbo": 1.45,
    "è": 2.8, "gnu": 2.6, "un": 1.8, "gio": 1.5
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
  "chi": "kˈi",
  "ghia": "ɡjˈa",
  "spa": "spˈa",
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

/* Contesti portatori speciali: la chiave è la sillaba o la parola; `tieni`
   è il numero di fonemi dell'allineamento da conservare, `salta` quanti
   saltarne all'inizio (per esempio la /s/ di «stˈata»). `chiusa` dice se il
   target finisce in consonante (per il taglio con guardia). */
const SILLABA_CONTESTO = {
  chi: { testo: "cˈila", tieni: 3, guardia: 15 },        // c + ˈ + i: /k/ pulita
  chio: { testo: "cˈiota", tieni: 4 },                   // c + ˈ + i + o
  ghe: { testo: "ɟˈeta", tieni: 3 },                     // ɟ = g dura palatale
  ghi: { testo: "ɟˈiːta", tieni: 4 },
  ghia: { testo: "ɟjˈata", tieni: 4 },
  ghiac: { testo: "ɟjˈakala", tieni: 5, chiusa: true }
};
const PAROLA_CONTESTO = {
  chi: { testo: "cˈila", tieni: 3, guardia: 15 },
  gio: { testo: "dʒˈɔta", tieni: 4 }   // d + ʒ + ˈ + ɔ, poi /t/ (niente /l/)
};
/* Frasi che finiscono con una consonante: si aggiunge «ala» all'ultima parola
   e si taglia prima della vocale portatrice, come per le sillabe chiuse. */
const FRASE_CONTESTO = {
  "frasiViaggio/ro-1": { ipa: "rˈɔza ˈama il robˈɔt" }
};
const FADE_IN_MS = 4;         // evita il clic all'attacco del taglio
const FADE_VOCALE_MS = 14;    // dissolvenza sulla vocale finale delle sillabe aperte
const FADE_CODA_MS = 8;       // dissolvenza sul taglio della consonante finale
const GUARDIA_APERTA_MS = 8;  // il contesto «…ta» è già chiuso da /t/: si taglia poco
/* Di quanto tagliare prima della fine del token IPA per togliere la vocale
   portatrice che l'allineamento include nell'ultima consonante. */
const GUARDIA_FINALE_MS = {
  p: 35, b: 48, t: 32, d: 42, k: 32, "ɡ": 35, g: 35,
  f: 22, s: 22, "ʃ": 22, ts: 22,
  m: 35, n: 35, "ɲ": 35,
  l: 42, "ʎ": 42, r: 42,
  j: 38, w: 30
};
const GUARDIA_PREDEFINITA_MS = 32;
/* Dopo le occlusive finali si lascia un appoggio brevissimo (30 ms, -10 dB
   circa) della vocale portatrice: fa sentire lo scoppio di p/t/k/b/d/g senza
   diventare una seconda sillaba. */
const NEUTRAL_TAIL_MS = 30;
const NEUTRAL_TAIL_GAIN = 0.30;
const FINALE_STOP = new Set(["p", "b", "t", "d", "k", "ɡ", "g"]);

const args = process.argv.slice(2);
const only = (args.find(a => a.startsWith("--only=")) || "").split("=")[1] || "all";
const RESUME = args.includes("--resume") || args.includes("--missing");
const FORCE_ALL = args.includes("--force");
const FORCE_KEYS = new Set(((args.find(a => a.startsWith("--force=")) || "").split("=")[1] || "").split(",").filter(Boolean));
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

function ipaParola(w) {
  if (IPA_PAROLE[w]) return IPA_PAROLE[w];
  const ipa = pulisciIpa(sh("espeak-ng", ["-v", "it", "--ipa", "-q", w], { encoding: "utf8" }));
  if (!ipa) throw new Error(`IPA vuoto per la parola «${w}»`);
  return ipa;
}

/** Nel contesto portatore la /u/ si chiede come /ʊ/: Piper rende la /u/
 *  isolata o dopo v/m come una vocale avanzata simile a /i/, mentre /ʊ/
 *  produce una vera /u/ italiana (verificato con analisi dei formanti). */
function sostituisciU(ipa) {
  return ipa.replace(/u/g, "ʊ");
}

function baseIpa(ipa) {
  return Array.from(ipa).filter(c => !"ˈˌː".includes(c));
}

function ultimoFonema(ipa) {
  const base = baseIpa(ipa);
  return base[base.length - 1] || "";
}

/** L'IPA finisce con una vocale (le semivocali j/w chiudono il dittongo). */
function finisceInVocale(ipa) {
  const ultimo = ultimoFonema(ipa);
  return ultimo !== "" && "aeiouɛɔ".includes(ultimo);
}

function guardiaFinale(ipa) {
  const ultimo = ultimoFonema(ipa);
  return GUARDIA_FINALE_MS[ultimo] || GUARDIA_PREDEFINITA_MS;
}

/** Parametri del worker per il taglio contestuale (vedi intestazione). */
function parametriContesto(testo, tieni, chiusa, guardiaMs = 0, coda = false, salta = 0) {
  const job = {
    mode: "ipa", text: testo, sentence_silence: 0,
    keep_tokens: tieni, fade_in_ms: FADE_IN_MS
  };
  if (salta) job.skip_tokens = salta;
  if (chiusa) {
    job.trim_end_ms = guardiaMs || GUARDIA_PREDEFINITA_MS;
    if (coda) {
      job.support_ms = NEUTRAL_TAIL_MS;
      job.support_gain = NEUTRAL_TAIL_GAIN;
    } else {
      job.fade_out_ms = FADE_CODA_MS;
    }
  } else {
    job.trim_end_ms = guardiaMs || GUARDIA_APERTA_MS;
    job.fade_out_ms = FADE_VOCALE_MS;
  }
  return job;
}

/** Sillaba IPA + contesto portatore, con il numero di fonemi da tenere. */
function preparaSillaba(chiave, ipa) {
  const speciale = SILLABA_CONTESTO[chiave];
  if (speciale) {
    const chiusa = speciale.chiusa !== undefined ? speciale.chiusa : !finisceInVocale(ipa);
    const coda = chiusa && FINALE_STOP.has(ultimoFonema(ipa));
    return {
      ipa,
      ...parametriContesto(
        speciale.testo, speciale.tieni, chiusa,
        speciale.guardia || (chiusa ? guardiaFinale(ipa) : 0),
        coda, speciale.salta || 0
      )
    };
  }
  const chiusa = !finisceInVocale(ipa);
  const testo = sostituisciU(ipa) + (chiusa ? "ala" : "ta");
  return {
    ipa,
    ...parametriContesto(
      testo, Array.from(ipa).length, chiusa,
      chiusa ? guardiaFinale(ipa) : 0,
      chiusa && FINALE_STOP.has(ultimoFonema(ipa))
    )
  };
}

/** Parola isolata: contesto solo se finisce con una consonante (o è speciale). */
function preparaParola(chiave, ipaForzata) {
  const speciale = PAROLA_CONTESTO[chiave];
  if (speciale) return parametriContesto(speciale.testo, speciale.tieni, false, speciale.guardia || 0);
  if (!ipaForzata && !/[bcdfghjklmnpqrstvwxyz]$/i.test(chiave)) return null;
  const ipa = ipaForzata || ipaParola(chiave);
  if (!finisceInVocale(ipa)) {
    return parametriContesto(
      sostituisciU(ipa) + "ala", Array.from(ipa).length, true,
      guardiaFinale(ipa), FINALE_STOP.has(ultimoFonema(ipa))
    );
  }
  return null;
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
  if (gruppi.includes("syl") || gruppi.includes("parole")) {
    try {
      execFileSync("espeak-ng", ["--version"], { stdio: "ignore" });
    } catch (e) {
      throw new Error("espeak-ng non trovato nel PATH: serve per l'IPA di sillabe e parole");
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
        const forzato = FORCE_ALL || (FORCE_KEYS.size > 0 && FORCE_KEYS.has(v.key));
        if (!forzato && (RESUME || only !== "all") && gia && gia.file && fs.existsSync(abs) && fs.statSync(abs).size > 800 && variantiOk) {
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
        const fraseCtx = FRASE_CONTESTO[`${gruppo}/${v.key}`];
        if (fraseCtx) {
          Object.assign(job, parametriContesto(
            fraseCtx.ipa + "ala", Array.from(fraseCtx.ipa).length, true,
            guardiaFinale(fraseCtx.ipa), FINALE_STOP.has(ultimoFonema(fraseCtx.ipa))
          ));
          lav.ipaCanonica = fraseCtx.ipa;
        } else if (gruppo === "syl") {
          const ipa = lav.ipa || ipaSillaba(v.testo);
          lav.ipaCanonica = ipa;
          const s = preparaSillaba(v.key, ipa);
          job.mode = "ipa";
          job.text = s.text;
          job.sentence_silence = 0;
          job.keep_tokens = s.keep_tokens;
          job.fade_in_ms = s.fade_in_ms;
          if (s.skip_tokens) job.skip_tokens = s.skip_tokens;
          if (s.trim_end_ms) job.trim_end_ms = s.trim_end_ms;
          if (s.fade_out_ms) job.fade_out_ms = s.fade_out_ms;
          if (s.support_ms) {
            job.support_ms = s.support_ms;
            job.support_gain = s.support_gain;
          }
        } else if (gruppo === "parole") {
          const ctx = preparaParola(v.key, v.ipa || null);
          if (ctx) {
            Object.assign(job, ctx);
            /* il taglio toglie la coda portatrice: si rallenta un po' per
               tenere la durata della parola isolata di prima */
            if (!PAROLA_CONTESTO[v.key]) job.length_scale = +(job.length_scale * 1.25).toFixed(2);
            lav.ipaSintesi = ctx.text;
          } else if (lav.ipa) {
            job.mode = "ipa";
            job.text = sostituisciU(lav.ipa);
            job.sentence_silence = 0;
          } else if (/u/i.test(v.testo)) {
            /* la /u/ del testo Piper esce spesso avanzata (simile a /i/):
               la si chiede in IPA come /ʊ/, che dà la vera /u/ italiana */
            job.mode = "ipa";
            job.text = sostituisciU(ipaParola(v.key));
            job.sentence_silence = 0;
          }
          if (v.key === "pesce") job.pulisci_hf = true;
        } else if (lav.ipa) {
          job.mode = "ipa";
          job.text = lav.ipa;
          job.sentence_silence = 0;
        }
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
            if (gruppo === "syl") entry.ipa = lav.ipaCanonica || jobs[i].text;
            if (v.ipa) entry.ipa = v.ipa;
            if (v.varianti && v.varianti.length) entry.varianti = {};
            if (!ok) { entry.avviso = "qualità da verificare"; avvisi++; listaAvvisi.push(`${gruppo}/${v.key}`); }
            manifest.groups[gruppo][v.key] = entry;
          }
          scriviManifest(manifest);
          fatti++;
          if (i % 25 === 0 || !ok || LIMIT > 0) {
            console.log(`[${gruppo} ${i + 1}/${lavori.length}] ${etichetta}${gruppo === "syl" ? " " + (lav.ipaCanonica || jobs[i].text) : ""} · ${dur.toFixed(2)}s · ${ok ? "ok" : "⚠ qualità da verificare"}`);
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
