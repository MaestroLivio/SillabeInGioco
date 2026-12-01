"use strict";

/* ------------------------------------------------------------------
   3. VOCE

   Due sorgenti, in ordine di preferenza:
   a) file preregistrati in audio/ (voce neurale italiana, identica su tutti
      i dispositivi, nessuna dipendenza dal sistema);
   b) sintesi di sistema (Web Speech API) come riserva, se un file manca.

   Il percorso a file esiste perché la sintesi di sistema, su molte
   configurazioni, legge le sillabe isolate come sigle: «ac», «ap», «ta»,
   «uc» vengono compitate lettera per lettera invece di essere lette come
   sillabe. I file preregistrati evitano il problema alla radice.
   ------------------------------------------------------------------ */
const synth = window.speechSynthesis || null;

/* Indice dei file audio: { "ac": "audio/syl/ac.mp3", ... }.
   Costruito pigramente dal manifest, così l'app parte anche se il manifest
   non è raggiungibile (in quel caso resta la sintesi di sistema). */
const AUDIO_MANIFEST_URL = "audio/manifest.json";
let audioIndex = null;          // { syl: {...}, parole: {...}, frasi: {...}, ui: {...} }
let audioManifestPromise = null;
let currentClip = null;         // Audio in riproduzione

function loadAudioManifest() {
  if (audioManifestPromise) return audioManifestPromise;
  audioManifestPromise = fetch(AUDIO_MANIFEST_URL)
    .then(r => (r.ok ? r.json() : null))
    .then(data => {
      audioIndex = {};
      if (data && data.groups) {
        for (const [group, entries] of Object.entries(data.groups)) {
          audioIndex[group] = new Map();
          for (const [key, info] of Object.entries(entries)) {
            audioIndex[group].set(key, info.file);
          }
        }
      }
      return audioIndex;
    })
    .catch(() => { audioIndex = {}; return audioIndex; });
  return audioManifestPromise;
}

/**
 * Percorso del file per `text`, oppure null se non esiste un file.
 * `group` può essere un nome solo o un array: si prova nell'ordine dato
 * (serve al quiz, che legge sia parole intere sia sillabe).
 */
function audioFileFor(text, group) {
  if (!audioIndex || !text) return null;
  for (const name of Array.isArray(group) ? group : [group]) {
    const g = audioIndex[name];
    if (!g) continue;
    const hit = g.get(text) || g.get(text.toLowerCase());
    if (hit) return hit;
  }
  return null;
}

/** Ferma la riproduzione in corso (file o sintesi). */
function stopAudio() {
  if (currentClip) {
    try { currentClip.pause(); } catch (e) { /* già fermo */ }
    currentClip = null;
  }
  if (synth) synth.cancel();
}

/**
 * Riproduce il file preregistrato di `text`; se manca, usa la sintesi.
 * Ritorna una Promise risolta a fine riproduzione, così la lettura
 * scandita può concatenare le sillabe.
 */
function playClip(file, opts = {}) {
  return new Promise(resolve => {
    const a = new Audio(file);
    a.preload = "auto";
    currentClip = a;
    let done = false;
    const end = ok => {
      if (done) return;
      done = true;
      if (currentClip === a) currentClip = null;
      resolve(ok);
    };
    a.onended = () => end(true);
    a.onerror = () => end(false);
    // il volume segue le impostazioni, il ritmo è già nel file
    a.volume = typeof settings.volume === "number" ? Math.max(0, Math.min(1, settings.volume)) : 1;
    const p = a.play();
    if (p && p.catch) p.catch(() => end(false));
  });
}

let voices = [];
let itVoice = null;

function refreshVoices() {
  if (!synth) return;
  voices = synth.getVoices() || [];
  const italian = voices.filter(v => /it(-|_)?/i.test(v.lang));
  const saved = settings.voiceURI && voices.find(v => v.voiceURI === settings.voiceURI);
  // preferisce le voci "neurali"/premium, che non compitano le sillabe
  const neural = italian.find(v => /premium|enhanced|neural|siri/i.test(v.name));
  itVoice = saved || neural
    || italian.find(v => /Alice|Elsa|Federica|Silvia|Luca|Google/i.test(v.name))
    || italian[0] || null;
}
if (synth) {
  refreshVoices();
  synth.onvoiceschanged = refreshVoices;
}

/* ------------------------------------------------------------------
   IL MOTORE DEI FONEMI

   Le lettere singole non si leggono più con la voce: hanno una libreria
   propria (audio/fonemi/, 30 registrazioni fonetiche) e un motore che sa
   che suono ha una lettera *dentro la parola*. La logica sta tutta in
   js/fonemi.js: qui si crea un solo gestore, condiviso da tutte le
   attività, che ferma la voce dell'app prima di suonare (un suono alla
   volta) e legge volume e pausa dalle impostazioni.

   Se manca un file, il gestore lo segnala in console: NON ripiega sul
   nome della lettera. «Emme» al posto di /m/ è esattamente l'errore da
   non fare.
   ------------------------------------------------------------------ */
const FonemiAudio = (window.Fonemi && typeof window.Fonemi.creaGestoreAudio === "function")
  ? window.Fonemi.creaGestoreAudio({
      stopOther: stopAudio,
      volume: () => (typeof settings.volume === "number" ? settings.volume : 1),
      intervallo: () => (typeof settings.fonemeGap === "number" ? settings.fonemeGap : 0.28),
      log: msg => console.warn("[fonemi] " + msg)
    })
  : null;

if (!FonemiAudio) console.warn("[fonemi] js/fonemi.js non caricato: le lettere non hanno il loro suono");

/** Parole di una sola lettera: si leggono come parole, non come tessere.
    «il pane è pronto»: la tessera «è» è il verbo, non la lettera E, e ha la
    sua registrazione in audio/syl/. Trattarla come fonema sarebbe un errore
    di lettura (e perderebbe l'accento della frase). */
const PAROLE_UNA_LETTERA = new Set(["è"]);

/** Vero solo per una tessera-lettera: «a», «M», «c». Non per «ma», «gli»,
    e non per le parole di una lettera («è»). */
function isSingleLetter(text) {
  if (typeof text !== "string") return false;
  const t = text.trim();
  return /^[a-zàèéìòù]$/i.test(t) && !PAROLE_UNA_LETTERA.has(t.toLowerCase());
}

/**
 * Riproduce il suono di una lettera nel contesto della parola.
 * `parola` e `posizione` scelgono il fonema giusto: la C di CASA è /k/,
 * quella di CENA è /tʃ/. Senza contesto valgono le associazioni semplici e
 * il risultato è marcato ambiguo dal motore.
 */
function playLetterSound(letter, parola, posizione) {
  if (!FonemiAudio) return Promise.resolve(false);
  return FonemiAudio.playLetter(letter, { parola: parola || "", posizione: posizione });
}

/**
 * Legge `text`.
 *   opts.group        "syl" | "parole" | "frasi" | "ui" — dove cercare il file
 *   opts.fallbackText testo da passare alla sintesi se il file non esiste
 *                     (serve quando la chiave del file è un id, non il testo)
 *   opts.onend        chiamata a fine lettura (file o sintesi)
 * Il file preregistrato ha la precedenza; la sintesi resta come riserva.
 */
function speak(text, opts = {}) {
  if (!text) return;

  /* UNA LETTERA ISOLATA È UN FONEMA. La regola vale qui, in un punto solo:
     anche se un'attività passasse dal vecchio percorso, non può più
     pronunciare il nome della lettera né finire nella sintesi di sistema.
     `parola` e `posizione` (quando ci sono) scelgono il suono nel contesto;
     senza contesto il motore usa le associazioni semplici e lo dichiara. */
  if (isSingleLetter(text) && (!opts.group || opts.group === "syl")) {
    playLetterSound(text, opts.parola, opts.posizione).then(() => {
      if (opts.onend) opts.onend();
    });
    return;
  }

  // il manifest può non essere ancora arrivato: si aspetta, altrimenti la
  // prima frase verrebbe letta con la voce di sistema (quella che compita)
  const ready = (audioManifestPromise && audioIndex === null) ? audioManifestPromise : Promise.resolve(audioIndex);

  ready.then(() => {
    if (opts.isCurrent && !opts.isCurrent()) return;
    const file = audioFileFor(text, opts.group);
    if (!file) { speakSynth(opts.fallbackText || text, opts); return; }
    if (!opts.queue) stopAudio();
    playClip(file).then(ok => {
      if (opts.isCurrent && !opts.isCurrent()) return;
      if (!ok) { speakSynth(opts.fallbackText || text, opts); return; }
      if (opts.onend) opts.onend();
    });
  });
}

/** Sintesi di sistema: riserva quando il file audio non c'è. */
function speakSynth(text, opts = {}) {
  if (!text || !synth) { if (opts.onend) opts.onend(); return; }
  const rate = opts.rate !== undefined ? opts.rate : settings.rate;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "it-IT";
  // il limite inferiore scende per i fonemi: una lettera va tenuta lenta
  u.rate = Math.max(opts.allowSlow ? 0.3 : 0.5, Math.min(1.6, rate));
  u.pitch = opts.pitch !== undefined ? opts.pitch : 1.05;
  u.volume = typeof settings.volume === "number" ? Math.max(0, Math.min(1, settings.volume)) : 1;
  if (itVoice) u.voice = itVoice;
  if (opts.onend) u.onend = opts.onend;
  if (opts.onstart) u.onstart = opts.onstart;
  if (!opts.queue) synth.cancel();
  synth.speak(u);
  return u;
}

/** Legge le sillabe una alla volta, con pausa: utile per la lettura scandita. */
function speakSyllables(list) {
  if (!list || !list.length) return;
  stopAudio();
  let i = 0;
  const next = () => {
    if (i >= list.length) return;
    const s = list[i++];
    speak(s, { group: "syl", rate: Math.max(0.6, settings.rate - 0.15), onend: () => setTimeout(next, 130) });
  };
  next();
}

/**
 * Legge più frammenti in sequenza. Serve per le frasi che contengono un
 * dato variabile (un numero, una sillaba): i frammenti fissi hanno un file
 * preregistrato, il resto passa dalla sintesi. `parts` è un array di
 * { text, group } letti nell'ordine dato.
 */
function speakSequence(parts, opts = {}) {
  const list = (parts || []).filter(p => p && p.text);
  if (!list.length) return;
  stopAudio();
  let i = 0;
  const next = () => {
    if (i >= list.length) return;
    const p = list[i++];
    const isLast = i >= list.length;
    speak(p.text, {
      group: p.group,
      rate: opts.rate,
      onend: () => setTimeout(next, isLast ? 0 : 90)
    });
  };
  next();
}

function speakSentence(level, scandito = false) {
  if (!level) return;
  if (scandito) { speakSyllables(level.syllables); return; }
  // il file della frase è indicizzato per numero di livello (1..40)
  const full = level.sentence || level.parts.map(p => p.syllables.join("")).join(" " + (level.connector ? level.connector + " " : ""));
  speak(String(level.id), {
    group: "frasi",
    fallbackText: full,
    rate: Math.max(0.65, settings.rate - 0.05)
  });
  progress.listens = (progress.listens || 0) + 1;
  saveJSON(STORE_KEY, progress);
}

loadAudioManifest();
