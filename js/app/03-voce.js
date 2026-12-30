"use strict";

/* ------------------------------------------------------------------
   3. VOCE

   Una sola voce per tutto il programma: i file preregistrati in audio/
   (Piper «Serena», it_IT-serena-high). Non c'è una seconda sorgente:
   se un file manca, l'app lo segnala e mostra la didascalia, ma non
   legge mai con la voce del dispositivo (che cambia da sistema a sistema
   e compita le sillabe isolate come sigle).

   Per le sillabe ambigue (SA, SO, SI, ZIO) il file giusto dipende dalla
   parola: `speak(text, { group: "syl", parola, posizione })` chiede la
   chiave a js/fonemi.js e sceglie la variante registrata nel manifest.
   ------------------------------------------------------------------ */

/* Indice dei file audio: { syl: Map(chiave -> {file, varianti}), ... }.
   Costruito pigramente dal manifest; l'app parte anche se il manifest non
   è raggiungibile (in quel caso l'audio preregistrato non è disponibile). */
const AUDIO_MANIFEST_URL = "audio/manifest.json";
let audioIndex = null;          // { syl: Map, parole: Map, frasi: Map, ui: Map }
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
            audioIndex[group].set(key, {
              file: info.file,
              varianti: info.varianti || null,
              dur: info.dur
            });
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
 * `chiave` è la variante fonetica per le sillabe ambigue (za, zo, zi,
 * dzjo, tsjo…): se il manifest la contiene, vince sul file base.
 */
function audioFileFor(text, group, chiave) {
  if (!audioIndex || !text) return null;
  for (const name of Array.isArray(group) ? group : [group]) {
    const g = audioIndex[name];
    if (!g) continue;
    const hit = g.get(text) || g.get(text.toLowerCase());
    if (hit) {
      const info = typeof hit === "string" ? { file: hit } : hit;
      if (chiave && info.varianti && info.varianti[chiave] && info.varianti[chiave].file) {
        return info.varianti[chiave].file;
      }
      return info.file;
    }
  }
  return null;
}

/** Ferma la riproduzione in corso. */
function stopAudio() {
  if (currentClip) {
    try { currentClip.pause(); } catch (e) { /* già fermo */ }
    currentClip = null;
  }
}

/**
 * Riproduce il file preregistrato di `text`.
 * Ritorna una Promise risolta a fine riproduzione, così la lettura
 * scandita può concatenare le sillabe.
 */
function playClip(file, opts = {}) {
  return new Promise(resolve => {
    const a = new Audio(file);
    a.preload = "auto";
    if(opts.lento)a.playbackRate=.75;
    currentClip = a;
    let done = false;
    const end = ok => {
      if (done) return;
      done = true;
      if (currentClip === a) currentClip = null;
      resolve(ok);
    };
    a.onended = () => end(true);
    a.onerror = () => {
      if (!done && currentClip === a && typeof toast === "function") toast("Audio non disponibile. Riprova con Riascolta o scegli una prova visiva.");
      end(false);
    };
    // il volume segue le impostazioni, il ritmo è già nel file
    a.volume = typeof settings.volume === "number" ? Math.max(0, Math.min(1, settings.volume)) : 1;
    const p = a.play();
    if (p && p.catch) p.catch(err => {
      // Se il browser blocca l'avvio automatico (o la clip viene interrotta),
      // il file esiste: non è un audio mancante. Solo un errore di lettura
      // del file (media error / sorgente non supportata) lo segnala.
      if (a.error || (err && err.name === "NotSupportedError")) end(false);
      else end(true);
    });
  });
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

/** Avviso non invadente quando un file audio non è disponibile. */
function segnalaAudioMancante(text, opts = {}) {
  const cosa = opts.fallbackText || text;
  console.warn("[voce] file audio assente o illeggibile: " + cosa);
  if (typeof toast === "function") toast("Audio non disponibile: " + cosa);
  if (opts.onend) opts.onend();
}

/**
 * Legge `text`.
 *   opts.group        "syl" | "parole" | "frasi" | "frasiViaggio" | "ui"
 *   opts.parola       parola in cui compare la sillaba (per le varianti)
 *   opts.posizione    posizione della sillaba nella parola
 *   opts.onend        chiamata a fine lettura
 * Se il file non c'è, l'app lo dice e mostra la didascalia: non usa una
 * voce diversa.
 */
function speak(text, opts = {}) {
  if (!text) return;

  /* UNA LETTERA ISOLATA È UN FONEMA. La regola vale qui, in un punto solo:
     anche se un'attività passasse dal vecchio percorso, non può più
     pronunciare il nome della lettera. `parola` e `posizione` (quando ci
     sono) scelgono il suono nel contesto; senza contesto il motore usa le
     associazioni semplici e lo dichiara. */
  if (isSingleLetter(text) && (!opts.group || opts.group === "syl")) {
    playLetterSound(text, opts.parola, opts.posizione).then(() => {
      if (opts.onend) opts.onend();
    });
    return;
  }

  // il manifest può non essere ancora arrivato: si aspetta prima di cercare
  const ready = (audioManifestPromise && audioIndex === null) ? audioManifestPromise : Promise.resolve(audioIndex);

  ready.then(() => {
    if (opts.isCurrent && !opts.isCurrent()) return;
    let chiave = null;
    const gruppi = Array.isArray(opts.group) ? opts.group : [opts.group];
    if (opts.parola && gruppi.includes("syl") && window.Fonemi && typeof window.Fonemi.pronunciaSillaba === "function") {
      chiave = window.Fonemi.pronunciaSillaba(text, opts.parola, opts.posizione);
    }
    const file = audioFileFor(text, opts.group, chiave);
    if (!file) { segnalaAudioMancante(text, opts); return; }
    if (!opts.queue) stopAudio();
    playClip(file,{lento:opts.lento}).then(ok => {
      if (opts.isCurrent && !opts.isCurrent()) return;
      if (!ok) { segnalaAudioMancante(text, opts); return; }
      if (opts.onend) opts.onend();
    });
  });
}

/**
 * Legge le sillabe una alla volta, con pausa: utile per la lettura scandita.
 * Ogni voce può essere una stringa oppure { text, parola, posizione }, così
 * la sillaba presa da una parola usa la variante giusta.
 */
function speakSyllables(list, opts = {}) {
  const done = () => { if (typeof opts.onend === "function") opts.onend(); };
  if (!list || !list.length) { done(); return; }
  stopAudio();
  let i = 0;
  const next = () => {
    if (i >= list.length) { done(); return; }
    const voce = list[i++];
    const s = typeof voce === "string" ? { text: voce } : voce;
    speak(s.text, {
      group: "syl",
      parola: s.parola,
      posizione: s.posizione,
      rate: Math.max(0.6, settings.rate - 0.15),
      onend: () => setTimeout(next, 130)
    });
  };
  next();
}

/**
 * Legge più frammenti in sequenza. Serve per le frasi che contengono un
 * dato variabile (un numero, una sillaba): i frammenti fissi hanno un file
 * preregistrato. `parts` è un array di { text, group, parola, posizione }
 * letti nell'ordine dato.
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
      parola: p.parola,
      posizione: p.posizione,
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
