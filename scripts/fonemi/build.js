#!/usr/bin/env node
/**
 * Costruisce la libreria dei 30 fonemi: audio/fonemi/*.mp3
 *
 * Una sola voce per tutto il programma: Piper «Serena»
 * (modello it_IT-serena-high, licenza CC BY 4.0 di Committa), la stessa di
 * sillabe, parole, frasi, battute e lezioni.
 *
 * COME NASCONO I SUONI ISOLATI
 * Piper non legge bene una consonante da sola (esce un soffio o un rumore).
 * Ogni consonante si chiede dentro una parola italiana vera (per esempio
 * «pˈane», «sˈole», «ɲˈɔmo», «fˈiʎʎo») e si taglia con l'allineamento dei
 * fonemi che Piper restituisce: il file contiene solo la consonante, seguita
 * da un appoggio brevissimo e attenuato dei primi millisecondi della vocale
 * (`support_ms`, con dissolvenza e livello ridotto rispetto alla consonante).
 * L'appoggio non è il nome della lettera e non è una vocale piena: è una
 * traccia neutra che rende udibile lo scoppio o la transizione. Per le
 * affricate si tengono i due fonemi che le compongono (t+s, d+z, t+ʃ, d+ʒ).
 * Le vocali /a/ e /u/ vengono dalle parole «ape» e «uva», senza il loro
 * attacco; le altre vocali sono vocali lunghe accentate, rallentate
 * («ˈeː», «ˈɛː», «ˈɔː»).
 *
 * FRICATIVE: il modello aggiunge ad alcune sibilanti un ronzio periodico
 * (~191 Hz). Con `pulisci_hf` il worker sostituisce la sola banda alta
 * (>3,2 kHz) con un rumore di pari spettro e inviluppo ma a fase casuale; la
 * banda sotto 2,5 kHz (vocali) resta com'è. Lo usano solo i fonemi che ne
 * hanno bisogno (sc, ts, tʃ, dʒ, g_dolce): s, z, f, gn, gli e r vengono da
 * parole naturali e non hanno il ronzio.
 *
 * Il file audio non contiene il NOME della lettera («emme», «esse»).
 * Uscita: audio/fonemi/<id>.mp3 (MP3 mono 96 kbps, 44,1 kHz) e
 * audio/fonemi/ATTRIBUZIONI.md (voce, fonema richiesto, durata).
 *
 * Uso:
 *   bash scripts/voce/setup.sh            installa la voce (una volta)
 *   node scripts/fonemi/build.js          genera (serve la voce Piper)
 *   node scripts/fonemi/build.js --report stampa le durate dei file presenti
 *
 * Richiede Python con Piper (scripts/voce/setup.sh) e ffmpeg/ffprobe.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync, spawnSync } = require("child_process");

const ROOT = path.join(__dirname, "..", "..");
const OUT = path.join(ROOT, "audio", "fonemi");
const PYTHON = process.env.PIPER_PYTHON || path.join(ROOT, "cache", "voce", "venv", "bin", "python");
const MODEL_NAME = "it_IT-serena-high";
const MODEL = process.env.PIPER_MODEL || path.join(ROOT, "cache", "voce", "model", MODEL_NAME + ".onnx");
const WORKER = path.join(__dirname, "..", "voce", "piper_worker.py");
const VOICE_NAME = "Piper · Serena (it_IT-serena-high)";
const VOICE_LICENSE = "CC BY 4.0 (committa/it_IT-serena-high)";
const SR = 22050;
const TARGET_PEAK_DB = -3;     // dopo la codifica MP3 il picco resta sotto −1,5 dBFS
const args = process.argv.slice(2);
const soloReport = args.includes("--report");

/* ------------------------------------------------------------------
   I 30 fonemi: id → simbolo IPA, sorgente chiesta a Piper (`say`, con
   `modo` "ipa" o "testo"), fonemi dell'allineamento da tenere (`keep`),
   velocità (`ls`), rumore (`nw`), ripulitura della banda alta (`pulisci_hf`),
   durata massima del clip.
   Le consonanti si chiedono con una u brevissima e neutra (non la schwa,
   che la voce rende come una «e»); le vocali /a/ e /u/ vengono dalle parole
   «ape» e «uva», le altre sono vocali lunghe accentate.
   I limiti sono quelli del controllo di forma: occlusive ≤ 0,50 s,
   continue ≤ 0,62 s, vocali ≤ 0,85 s (la codifica MP3 aggiunge ~0,05 s).
   ------------------------------------------------------------------ */
const SPEC = {
  /* vocali: /a/ e /u/ dalle parole, senza l'attacco; le altre lunghe */
  a:          { ipa: "/a/",  say: "ˈape",  keep: ["ˈ", "a"], ls: 2.6, nw: 0.2, max: 0.34, trim_start_ms: 35, tipo: "vocale" },
  e:          { ipa: "/e/",  say: "ˈeː",   keep: ["ˈ", "e", "ː"], ls: 2.0, nw: 0, max: 0.85, tipo: "vocale" },
  e_aperta:   { ipa: "/ɛ/",  say: "ˈɛː",   keep: ["ˈ", "ɛ", "ː"], ls: 2.4, nw: 0, max: 0.85, tipo: "vocale" },
  i:          { ipa: "/i/",  say: "ˈiː",   keep: ["ˈ", "i", "ː"], ls: 2.2, nw: 0, max: 0.85, tipo: "vocale" },
  o:          { ipa: "/o/",  say: "ˈoː",   keep: ["ˈ", "o", "ː"], ls: 2.1, nw: 0, max: 0.85, tipo: "vocale" },
  o_aperta:   { ipa: "/ɔ/",  say: "ˈɔː",   keep: ["ˈ", "ɔ", "ː"], ls: 2.3, nw: 0, max: 0.85, tipo: "vocale" },
  u:          { ipa: "/u/",  say: "uva",   modo: "testo", keep: ["ˈ", "u"], ls: 3.4, nw: 0.2, max: 0.85, tipo: "vocale" },
  /* occlusive: lo scoppio della parola vera + appoggio brevissimo */
  p:          { ipa: "/p/",  say: "pˈane",   keep: ["p"], ls: 2.0, nw: 0.2, max: 0.50, support_ms: 50, tipo: "occlusiva" },
  b:          { ipa: "/b/",  say: "bˈu",     keep: ["b", "ˈ", "u"], ls: 1.6, nw: 0.2, max: 0.50, tipo: "occlusiva" },
  t:          { ipa: "/t/",  say: "tˈɔpo",   keep: ["t"], ls: 1.8, nw: 0.2, max: 0.50, support_ms: 50, tipo: "occlusiva" },
  d:          { ipa: "/d/",  say: "dˈito",   keep: ["d"], ls: 1.6, nw: 0.2, max: 0.50, support_ms: 50, tipo: "occlusiva" },
  k:          { ipa: "/k/",  say: "kˈu",     keep: ["k", "ˈ", "u"], ls: 1.5, nw: 0.2, max: 0.50, tipo: "occlusiva" },
  g:          { ipa: "/g/",  say: "ɡˈatto",  keep: ["ɡ"], ls: 1.6, nw: 0.2, max: 0.50, support_ms: 50, tipo: "occlusiva" },
  /* fricative: dalla parola vera, senza ronzio; la banda alta si ripulisce
     solo dove serve (sc, ts, tʃ, dʒ) */
  f:          { ipa: "/f/",  say: "fˈata",   keep: ["f"], ls: 1.6, nw: 0.2, max: 0.62, support_ms: 50, tipo: "continua" },
  v:          { ipa: "/v/",  say: "vˈela",   keep: ["v"], ls: 1.6, nw: 0.2, max: 0.62, support_ms: 50, tipo: "continua" },
  s:          { ipa: "/s/",  say: "sˈole",   keep: ["s"], ls: 1.6, nw: 0.2, max: 0.62, support_ms: 50, tipo: "continua" },
  z_sonora_fricativa: { ipa: "/z/", say: "zˈu", keep: ["z"], ls: 1.8, nw: 0.2, max: 0.62, support_ms: 50, tipo: "continua" },
  /* nasali, laterali, vibrante, approssimanti: dalla parola vera */
  m:          { ipa: "/m/",  say: "mˈare",   keep: ["m"], ls: 1.6, nw: 0.2, max: 0.62, support_ms: 50, tipo: "continua" },
  n:          { ipa: "/n/",  say: "nˈave",   keep: ["n"], ls: 1.6, nw: 0.2, max: 0.62, support_ms: 50, tipo: "continua" },
  gn:         { ipa: "/ɲ/",  say: "ɲˈɔmo",   keep: ["ɲ"], ls: 1.6, nw: 0.2, max: 0.62, support_ms: 50, tipo: "continua" },
  l:          { ipa: "/l/",  say: "lˈu",     keep: ["l", "ˈ", "u"], ls: 2.0, nw: 0.2, max: 0.62, tipo: "continua" },
  gli:        { ipa: "/ʎ/",  say: "fˈiʎʎo", keep: ["ʎ"], ls: 1.6, nw: 0.2, max: 0.62, support_ms: 50, tipo: "continua" },
  r:          { ipa: "/r/",  say: "tˈɛrra",  keep: ["r"], ls: 1.6, nw: 0.2, max: 0.62, support_ms: 50, tipo: "continua" },
  sc_dolce:   { ipa: "/ʃ/",  say: "ʃˈu",     keep: ["ʃ", "ˈ", "u"], ls: 1.6, nw: 0.2, max: 0.62, tipo: "continua", pulisci_hf: true },
  j:          { ipa: "/j/",  say: "jˈɛri",   keep: ["j"], ls: 1.6, nw: 0.2, max: 0.62, support_ms: 50, tipo: "continua" },
  w:          { ipa: "/w/",  say: "wˈɔvo",   keep: ["w"], ls: 1.8, nw: 0.2, max: 0.62, support_ms: 50, tipo: "continua" },
  /* affricate */
  z_sorda_affricata:  { ipa: "/ts/", say: "tsˈukka", keep: ["t", "s"], ls: 1.6, nw: 0.2, max: 0.62, support_ms: 50, tipo: "continua", pulisci_hf: true },
  z_sonora_affricata: { ipa: "/dz/", say: "dzˈɛro",  keep: ["d", "z"], ls: 1.6, nw: 0.2, max: 0.62, support_ms: 50, tipo: "continua" },
  c_dolce:            { ipa: "/tʃ/", say: "tʃˈena",  keep: ["t", "ʃ"], ls: 1.6, nw: 0.2, max: 0.62, support_ms: 50, tipo: "continua", pulisci_hf: true },
  g_dolce:            { ipa: "/dʒ/", say: "dʒˈu",    keep: ["d", "ʒ", "ˈ", "u"], ls: 1.6, nw: 0.2, max: 0.62, tipo: "continua", pulisci_hf: true }
};

/** Toglie i file AppleDouble «._*» (volume exFAT): Python li legge come .pth. */
function pulisciAppleDouble(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) pulisciAppleDouble(p);
    else if (e.name.startsWith("._")) { try { fs.unlinkSync(p); } catch (err) { /* niente */ } }
  }
}

function sh(cmd, argv) {
  return execFileSync(cmd, argv, { stdio: ["ignore", "pipe", "pipe"], timeout: 60000, maxBuffer: 5e7 });
}
function duration(file) {
  try {
    return +(parseFloat(sh("ffprobe", ["-v", "error", "-show_entries", "format=duration",
      "-of", "default=nw=1:nk=1", file]).toString().trim()) || 0).toFixed(3);
  } catch (e) { return 0; }
}

function pcmDi(file) {
  const buf = sh("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", file,
    "-ac", "1", "-ar", String(SR), "-f", "s16le", "-"]);
  return new Int16Array(buf.buffer, buf.byteOffset, Math.floor(buf.length / 2));
}

/**
 * Taglia alla durata massima della classe e porta il picco a −3 dBFS.
 * Il taglio del worker è già esatto: parte dal primo fonema richiesto e
 * finisce con l'ultimo, più `support_ms` di appoggio. L'appoggio è una
 * vocale appena accennata: il suo livello viene ridotto rispetto alla
 * consonante e sfuma fino a zero, così il suono resta la consonante.
 * Il taglio non usa soglie di energia, che eliminerebbero fricative deboli.
 */
function costruisci(pcm, spec, outMp3) {
  const inizio = 0;
  let fine = pcm.length;
  const maxCampioni = Math.round(spec.max * SR);
  if (fine - inizio > maxCampioni) fine = inizio + maxCampioni;
  fine = Math.min(fine, pcm.length);
  if (fine <= inizio) throw new Error("nessun suono udibile");

  const len = fine - inizio;
  const fade = Math.min(Math.round(0.006 * SR), Math.floor(len / 4));
  /* appoggio: gli ultimi support_ms del taglio sono la vocale portatrice */
  const supporto = spec.support_ms ? Math.min(Math.round(spec.support_ms * SR / 1000), Math.floor(len / 2)) : 0;
  const testa = len - supporto;
  const rmsDi = (da, a) => {
    if (a <= da) return 0;
    let e = 0;
    for (let i = da; i < a; i++) { const v = pcm[inizio + i] / 32768; e += v * v; }
    return Math.sqrt(e / (a - da));
  };
  /* la vocale di appoggio non deve superare il 75% del livello della
     consonante: per le fricative deboli (f) diventa quasi impercettibile */
  let gainAppoggio = 1;
  if (supporto > 0) {
    const rmsC = rmsDi(0, testa), rmsS = rmsDi(testa, len);
    if (rmsS > 0) gainAppoggio = Math.min(1, 0.75 * (rmsC || 0) / rmsS);
  }
  let picco = 0;
  for (let i = 0; i < len; i++) {
    let v = Math.abs(pcm[inizio + i] / 32768);
    if (i >= testa && supporto > 0) v *= gainAppoggio * (1 - (i - testa) / supporto);
    if (v > picco) picco = v;
  }
  const gain = Math.pow(10, TARGET_PEAK_DB / 20) / (picco || 1e-9);

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "fonemi-"));
  const wav = path.join(tmp, "f.wav");
  try {
    const buf = Buffer.alloc(44 + len * 2);
    buf.write("RIFF", 0); buf.writeUInt32LE(36 + len * 2, 4); buf.write("WAVE", 8);
    buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
    buf.writeUInt16LE(1, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28);
    buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
    buf.write("data", 36); buf.writeUInt32LE(len * 2, 40);
    for (let i = 0; i < len; i++) {
      let v = (pcm[inizio + i] / 32768) * gain;
      if (i < fade) v *= i / fade;
      if (i >= testa && supporto > 0) {
        const k = (i - testa) / supporto;
        v *= gainAppoggio * (1 - k);
      }
      if (i >= len - fade) v *= (len - 1 - i) / fade;
      let s = Math.round(v * 32768);
      if (s > 32767) s = 32767; else if (s < -32768) s = -32768;
      buf.writeInt16LE(s, 44 + i * 2);
    }
    fs.writeFileSync(wav, buf);
    fs.mkdirSync(OUT, { recursive: true });
    sh("ffmpeg", ["-y", "-loglevel", "error", "-i", wav,
      "-c:a", "libmp3lame", "-b:a", "96k", "-ac", "1", "-ar", "44100", outMp3]);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

function attribuzioni(risultati) {
  const righe = risultati.map(r => [
    `### \`${r.id}.mp3\``,
    "",
    `- **Fonema**: ${r.ipa}`,
    `- **Fonemi chiesti alla voce**: ${r.modo === "testo" ? `parola «${r.say}»` : `\`[[ ${r.say} ]]\``} (tenuti: \`${r.keep.join("")}\`${r.trim_start_ms ? `, tolti ${r.trim_start_ms} ms di attacco` : ""}${r.support_ms ? `, appoggio di ${r.support_ms} ms attenuato e in dissolvenza` : ""}${r.pulisci_hf ? ", banda alta ripulita dal ronzio" : ""})`,
    `- **Voce**: ${VOICE_NAME} (modello ${MODEL_NAME})`,
    `- **Durata**: ${r.dur.toFixed(2)} s`,
    `- **File**: \`audio/fonemi/${r.id}.mp3\``,
    ""
  ].join("\n")).join("\n");

  return `# Fonemi — voce e provenienza

I 30 file di \`audio/fonemi/\` sono generati con **la stessa voce di tutto il
programma**: ${VOICE_NAME}, modello Piper \`${MODEL_NAME}\` di Committa
(voce sintetica italiana, licenza ${VOICE_LICENSE}), motore Piper TTS (VITS,
ONNX). Non ci sono registrazioni di terzi: una sola voce per sillabe, parole,
frasi, battute, lezioni e fonemi.

## Come sono costruiti

Piper non legge in modo affidabile una consonante da sola. Ogni consonante
si chiede quindi dentro una parola italiana vera (per esempio
\`[[ pˈane ]]\`, \`[[ sˈole ]]\`, \`[[ ɲˈɔmo ]]\`, \`[[ fˈiʎʎo ]]\`) e si
taglia con l'allineamento dei fonemi che Piper restituisce: il file contiene
la consonante e un appoggio brevissimo (50 ms) dei primi millisecondi della
vocale che segue, attenuato e in dissolvenza. La u non è il nome della
lettera e non è una vocale piena: è appena accennata e rende udibile lo
scoppio o la transizione. Per le affricate si tengono i due fonemi che le
compongono (\`t+s\`, \`d+z\`, \`t+ʃ\`, \`d+ʒ\`). Le vocali /a/ e /u/ vengono
dalle parole «ape» e «uva», senza il loro attacco; le altre sono vocali
lunghe accentate (\`[[ ˈeː ]]\`, \`[[ ˈɛː ]]\`, \`[[ ˈɔː ]]\`).
Nelle sibilanti che lo richiedono (sc, ts, tʃ, dʒ) la banda alta viene
ripulita dal ronzio periodico del modello, lasciando intatta la banda sotto
2,5 kHz; s, z, f, gn, gli e r vengono da parole naturali senza ronzio.

Ogni clip viene rifilata, tagliata alla durata massima del tipo di suono,
normalizzata di picco a −3 dBFS e codificata in MP3 mono 96 kbps, 44,1 kHz.
Il progetto è distribuito con licenza CC BY 4.0.

Rigenerazione: \`npm run fonemi\` (dopo \`bash scripts/voce/setup.sh\`).
Verifica: \`npm run test:fonemi\`.

## Elenco dei file

${righe}
---
`;
}

function main() {
  const motore = require(path.join(ROOT, "js", "fonemi.js"));
  const ids = Object.keys(SPEC);
  if (ids.length !== 30) throw new Error(`la specifica ha ${ids.length} fonemi, devono essere 30`);
  const senzaFonte = motore.ID_FONEMI.filter(id => !SPEC[id]);
  const senzaMotore = ids.filter(id => !motore.FONEMI[id]);
  if (senzaFonte.length || senzaMotore.length) {
    throw new Error("libreria e motore non coincidono: " + [...senzaFonte, ...senzaMotore].join(", "));
  }

  if (soloReport) {
    for (const id of ids) {
      const f = path.join(OUT, id + ".mp3");
      console.log(`${id.padEnd(22)} ${fs.existsSync(f) ? duration(f).toFixed(2) + " s" : "MANCANTE"}`);
    }
    return;
  }

  if (!fs.existsSync(PYTHON)) throw new Error("voce Piper non installata: esegui `bash scripts/voce/setup.sh`");
  if (!fs.existsSync(MODEL)) throw new Error("modello Piper assente: esegui `bash scripts/voce/setup.sh`");

  fs.mkdirSync(OUT, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "fonemi-piper-"));
  const risultati = [];
  let errori = 0;
  try {
    const jobs = ids.map((id, i) => {
      const s = SPEC[id];
      const job = {
        id: String(i), mode: s.modo || "ipa", text: s.say, length_scale: s.ls || 1.3,
        noise_w_scale: s.nw === undefined ? 0 : s.nw, sentence_silence: 0,
        phonemes: s.keep, extend_ms: s.extend_ms || 0,
        support_ms: s.support_ms || 0, trim_start_ms: s.trim_start_ms || 0
      };
      if (s.pulisci_hf) job.pulisci_hf = true;
      return job;
    });
    const jobsFile = path.join(tmp, "jobs.json");
    fs.writeFileSync(jobsFile, JSON.stringify(jobs));
    const wavDir = path.join(tmp, "wav");
    fs.mkdirSync(wavDir, { recursive: true });
    pulisciAppleDouble(path.join(ROOT, "cache", "voce", "venv"));
    console.log(`→ Sintesi di ${ids.length} fonemi con ${VOICE_NAME}`);
    const r = spawnSync(PYTHON, [WORKER, "--jobs", jobsFile, "--model", MODEL, "--out", wavDir, "--progress", "10"], {
      stdio: ["ignore", "inherit", "inherit"]
    });
    if (r.error) throw r.error;

    for (let i = 0; i < ids.length; i++) {
      const id = ids[i], spec = SPEC[id];
      const outMp3 = path.join(OUT, id + ".mp3");
      process.stdout.write(`→ ${id.padEnd(20)} `);
      const wav = path.join(wavDir, i + ".wav");
      try {
        if (!fs.existsSync(wav)) throw new Error("sintesi mancante");
        costruisci(pcmDi(wav), spec, outMp3);
        const dur = duration(outMp3);
        risultati.push({
          id, ipa: spec.ipa, say: spec.say, modo: spec.modo || "ipa", keep: spec.keep,
          pulisci_hf: !!spec.pulisci_hf, extend_ms: spec.extend_ms || 0,
          support_ms: spec.support_ms || 0, trim_start_ms: spec.trim_start_ms || 0, dur
        });
        console.log(`ok ${dur.toFixed(2)}s`);
      } catch (e) {
        errori++;
        console.log("ERRORE " + e.message);
      }
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  if (risultati.length) {
    fs.writeFileSync(path.join(OUT, "ATTRIBUZIONI.md"), attribuzioni(risultati));
  }
  pulisciAppleDouble(OUT);
  console.log(`\n${risultati.length}/30 fonemi generati, ${errori} errori · voce: ${VOICE_NAME}`);
  if (errori) process.exitCode = 1;
}

if (require.main === module) {
  main();
  // le funzioni asincrone non servono: il worker è sincrono
}
module.exports = { SPEC };
