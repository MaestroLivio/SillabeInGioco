"use strict";

/* ------------------------------------------------------------------
   8. LIVELLO — rendering
   ------------------------------------------------------------------ */
function startLevel(index) {
  stopAudio();
  L.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  progress.lastLevel = L.levelIndex + 1;
  progress.lastStep = { percorso: "lab", id: L.levelIndex, quando: Date.now() };
  saveJSON(STORE_KEY, progress);
  buildLevel();
  showScreen("level");
  if (settings.autoRead && !WRITE.on) setTimeout(() => speakSentence(currentLevel()), 420);
}

function currentLevel() { return LEVELS[L.levelIndex]; }

/* Contesto della casella (indice piatto) nella frase: parola e posizione
   della sillaba, per scegliere il suono giusto (SA di CASA è /za/). */
function contestoParolaLivello(level, piatto) {
  if (!level) return {};
  const k = parolaDellaCasella(level, piatto);
  if (k < 0 || !level.words || !level.words[k]) return {};
  return { parola: level.words[k].parola, posizione: piatto - level.words[k].start };
}
function parolaDiSillabaLivello(level, sillaba) {
  if (!level || !level.words) return "";
  const t = String(sillaba).toUpperCase();
  for (const w of level.words) {
    const syls = level.syllables.slice(w.start, w.end);
    if (syls.some(s => String(s).toUpperCase() === t)) return w.parola;
  }
  return "";
}

function buildLevel() {
  const tvReset = document.querySelector(".tv");
  if (tvReset) tvReset.classList.remove("complete");
  const lvl = currentLevel();
  L.slots = [];
  L.mistakes = 0;
  L.hints = 0;
  L.listenCount = 0;
  L.completed = false;
  L.selectedTile = null;
  L.startedAt = Date.now();

  $("#levelTitle").textContent = lvl.title;
  $("#levelGroupBadge").textContent = lvl.badge;
  $("#levelCounter").textContent = `${lvl.id} / ${LEVELS.length}`;
  $("#prevBtn").disabled = L.levelIndex === 0;
  $("#nextBtn").disabled = L.levelIndex === LEVELS.length - 1;

  // TV — illustrazione della frase: PNG "da libro" incluso nel pacchetto,
  // con riserva sullo SVG disegnato al volo se il file non è disponibile.
  const tv = $("#tvImage");
  tv.innerHTML = "";
  const img = new Image();
  img.alt = "Illustrazione della frase: " + lvl.text;
  img.style.width = "100%";
  img.style.display = "block";
  img.style.borderRadius = "10px";
  img.onerror = () => {
    if (img.dataset.fallback) return;
    img.dataset.fallback = "1";
    img.src = illustrationSVG(lvl);
  };
  img.src = illustrationFile(lvl);
  tv.appendChild(img);

  // Nessuna frase già completa in anteprima: la mascotte può dare solo un
  // aiuto puntuale sulla prossima sillaba.
  const oldHint = $("#hintLine");
  if (oldHint) oldHint.remove();

  // slot
  const wrap = $("#slotsWrap");
  wrap.innerHTML = "";
  let globalIdx = 0;

  lvl.parts.forEach((part, pIdx) => {
    /* Nelle coordinate il connettore è una tessera grafica fra le due
       proposizioni (e non occupa una casella). Nelle subordinate è già
       composto dalle prime sillabe della prima parte: aggiungere il badge
       anche lì lo duplicava visivamente nelle frasi che si intrecciano. */
    if (pIdx > 0 && lvl.connector && lvl.mode === "coordinated") {
      const conn = el("div", "connector");
      conn.innerHTML = `<span class="line"></span><span class="badge-c" aria-label="Congiunzione ${lvl.connector}">${lvl.connector}</span><span class="line"></span>`;
      wrap.appendChild(conn);
    }

    const partBox = el("div", "part");
    const head = el("div", "part-head");
    head.innerHTML = `<span class="dot" aria-hidden="true"></span>${part.label}`;
    partBox.appendChild(head);

    const row = el("div", "slotrow");
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", `${part.label}: ${part.syllables.length} caselle`);

    /* Le caselle stanno per parola: fra una parola e la successiva c'è un
       divisore, così si vede dove finisce «gatto» e comincia «dorme».
       Dentro la parola resta il trattino arancione fra sillaba e sillaba. */
    const wordGroups = slotWordGroups(lvl)[pIdx];
    wordGroups.forEach((indici, gi) => {
      if (gi > 0) row.appendChild(el("span", "wordgap"));
      const group = el("span", "wordgroup");
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", `Parola ${gi + 1} di ${wordGroups.length}`);
      row.appendChild(group);
      indici.forEach(sIdx => {
      const syl = part.syllables[sIdx];
      const slot = el("button", "slot");
      slot.type = "button";
      slot.dataset.index = String(globalIdx);
      slot.dataset.part = String(pIdx);
      slot.dataset.pos = String(sIdx);
      slot.dataset.word = String(gi);
      const pre = part.prefilled[sIdx];
      if (pre) {
        slot.classList.add("prefilled");
        slot.textContent = syl;
        slot.setAttribute("aria-label", `Casella ${sIdx + 1}, già compilata: ${syl}`);
        slot.disabled = true;
      } else {
        slot.setAttribute("aria-label", `Casella ${sIdx + 1}, vuota`);
        slot.addEventListener("click", () => onSlotClick(slot));
        slot.addEventListener("keydown", e => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSlotClick(slot); }
        });
      }
      slot.addEventListener("dragover", e => { e.preventDefault(); slot.classList.add("drop-hover"); });
      slot.addEventListener("dragleave", () => slot.classList.remove("drop-hover"));
      group.appendChild(slot);
      L.slots.push({ index: globalIdx, part: pIdx, pos: sIdx, syllable: syl, prefilled: pre, filled: pre });
      globalIdx++;
      });
    });

    partBox.appendChild(row);
    wrap.appendChild(partBox);
  });

  // tessere
  const needing = [];
  lvl.parts.forEach((part, pIdx) => {
    part.syllables.forEach((syl, sIdx) => {
      if (!part.prefilled[sIdx]) needing.push({ text: syl, part: pIdx, pos: sIdx });
    });
  });
  L.tiles = shuffleArr(needing.concat(lvl.distractors.map(d => ({ text: d, part: -1, pos: -1 }))));
  renderTiles();

  // pannello laterale
  $("#radioSub").textContent = lvl.mode === "coordinated" ? "le due frasi" : lvl.mode === "complex" ? "la frase intera" : "la frase intera";
  updateProgressText();
  setMascot(lvl.guided ? "Scrivi le sillabe nelle caselle o componile con le tessere." : "Tocca una tessera per ascoltarla.");
  syncBottomBarHeight();
}

function renderTiles() {
  const pool = $("#tilePool");
  pool.innerHTML = "";
  L.tiles.forEach((t, i) => {
    if (t.used) return;
    const tile = el("button", "tile", t.text);
    tile.type = "button";
    tile.dataset.tile = String(i);
    tile.setAttribute("aria-label", `Tessera ${t.text}. Premi Invio per selezionarla, oppure trascinala in una casella.`);
    tile.addEventListener("click", () => onTileClick(tile, t));
    tile.addEventListener("pointerdown", e => startDrag(e, tile, t));
    tile.addEventListener("dragstart", e => {
      e.dataTransfer.setData("text/plain", String(i));
      e.dataTransfer.effectAllowed = "move";
    });
    pool.appendChild(tile);
  });
  if (!pool.children.length) {
    const empty = el("p", "muted", "Tutte le tessere sono state usate. Controlla le caselle!");
    pool.appendChild(empty);
  }
}

function updateProgressText() {
  const total = L.slots.length;
  const done = L.slots.filter(s => s.filled).length;
  $("#levelProgressText").textContent = `${done} di ${total} sillabe al posto giusto`;
}

/* ------------------------------------------------------------------
   9b. ADATTAMENTO ALLA FINESTRA — niente scrolling

   La pagina non si scorre (html e body sono overflow:hidden): l'app viene
   ridotta con `zoom` quel tanto che serve perché ogni schermata entri tutta
   fra il bordo alto e la barra inferiore. Si misura l'ingombro naturale a
   scala 1, si applica il fattore e si ripete: stringendo il testo va a capo
   diversamente, quindi al primo calcolo non ci si può fermare. Se la finestra
   è abbastanza alta la scala resta 1 e non cambia nulla.
   ------------------------------------------------------------------ */
const FIT_MIN = 0.4;    // sotto questa scala il testo non sarebbe leggibile
let fitZoom = 1;        // scala applicata adesso (la usa il fantasma del drag)
let fitQueued = false;

/** Altezza reale della barra inferiore come variabile CSS (in px dello spazio
    zoomato, così il padding del contenuto scala insieme alla barra). */
let barObserver = null;
function syncBottomBarHeight(zoom) {
  const z = zoom || fitZoom || 1;
  // ogni schermata (livello, parole) ha la sua barra fissa: si misura quella
  // visibile, non la prima del documento, che potrebbe essere nascosta
  const active = document.querySelector(".screen.active");
  const bar = (active && active.querySelector(".bottombar")) || document.querySelector(".bottombar");
  if (!bar) return;
  /* Aggiorna la riserva e dice se è cambiata davvero (in px di progetto):
     quando cambia solo lo zoom il rapporto resta uguale, quindi non si
     rientra nel riadattamento. */
  const set = node => {
    const h = Math.ceil(node.getBoundingClientRect().height);
    if (h <= 0) return false;
    /* 10px di cuscinetto: la barra può crescere di qualche pixel quando un
       font di ripiego manda a capo un'etichetta, e la riserva deve coprirla
       anche quando la crescita arriva dopo la misura. */
    const next = Math.ceil(h / z) + 10 + "px";
    if (document.documentElement.style.getPropertyValue("--bar-h") === next) return false;
    document.documentElement.style.setProperty("--bar-h", next);
    return true;
  };
  set(bar);
  if (!barObserver && "ResizeObserver" in window) {
    barObserver = new ResizeObserver(() => {
      // la barra osservata può cambiare quando si cambia schermata
      const now = document.querySelector(".screen.active .bottombar");
      if (!now) return;
      if (now !== bar) { barObserver.unobserve(bar); barObserver.observe(now); }
      /* Se la barra è cresciuta davvero (font di ripiego, etichetta andata a
         capo) va rimisurata, altrimenti copre l'ultima fila di tessere. Se è
         cambiata solo per lo zoom il valore in px di progetto resta uguale e
         non si rientra qui. */
      if (set(now)) scheduleFit();
    });
    barObserver.observe(bar);
  }
}

/** Vero se la schermata attiva non sta nella finestra, misurata com'è adesso.

    L'ingombro si misura sulla schermata vera e sulla sua barra: `scrollHeight`
    di un riquadro con overflow visibile non dice quanto sborda davvero. */
function fitSfora() {
  const app = document.querySelector(".app");
  const active = document.querySelector(".screen.active");
  if (!app || !active) return false;
  const z = Number(app.style.zoom || 1);
  const bar = active.querySelector(".bottombar");
  const altezza = active.getBoundingClientRect().height +
    (bar ? bar.getBoundingClientRect().height : 0) + 24 * z;
  const tastiera = app.classList.contains("typing-level") && OSK.open ? $("#osk").getBoundingClientRect().height + 14 : 0;
  if (altezza + tastiera > window.innerHeight + 1) return true;
  /* Le tessere sono l'ultimo contenuto prima della barra: se la barra le copre
     la schermata non entra, anche quando l'altezza complessiva sembra bastare. */
  const pool = ["#tilePool", "#wordsTilePool", "#syllTilePool"]
    .map(s => document.querySelector(s))
    .find(n => n && n.offsetParent);
  return !!(pool && bar && pool.getBoundingClientRect().bottom > bar.getBoundingClientRect().top - 2);
}

/** Schermate in cui lo slider A+/A− ingrandisce caselle e tessere. */
function isSlotScreen(active) {
  return !!active && /^screen-(level|words|syll)$/.test(active.id);
}

/** Sceglie il livello di sacrificio meno invasivo che entra davvero.

    Prima si misura a scala naturale: se la scena intera entra, resta; se non
    entra si prova la scena ridotta, poi nascosta, poi le etichette compatte.
    Le vecchie soglie fisse (1,4 / 1,65) nascondevano la scena anche quando
    c'era ancora spazio, soprattutto su Windows dove font e barra sono più
    alti: il risultato era una schermata vuota nella parte bassa. */
function fitNota(msg) {
  /* Traccia compatta delle decisioni di adattamento: i test la stampano
     quando una schermata non entra, per capire quale misura ha deciso. */
  const log = window.__fitDebug || (window.__fitDebug = []);
  log.push(msg);
  if (log.length > 40) log.shift();
}

function chooseSlotLevel(app, active, widthMax) {
  if (!isSlotScreen(active)) {
    app.style.removeProperty("--stage-max");
    return "0";
  }
  const scala = Number(settings.slotScale) || 1;
  if (scala <= 1.02) {
    app.style.removeProperty("--stage-max");
    return "0";
  }
  const bar = active.querySelector(".bottombar");
  const stage = active.querySelector(".stage");
  app.style.width = widthMax + "px";
  app.style.maxWidth = widthMax + "px";
  app.dataset.slots = "0";
  syncBottomBarHeight(1);

  /* Quanto spazio resta alla scena se le caselle crescono? Si misura la
     schermata *senza* la scena, lasciando visibili riga-parola ed etichette:
     la differenza è lo spazio verticale che la scena può occupare davvero.
     Così non si nasconde la scena quando basterebbe rimpicciolirla, e non
     resta il vuoto in fondo che si vedeva su Windows. */
  let disponibile = 0;
  if (stage) {
    const prima = stage.style.display;
    stage.style.display = "none";
    const attivoSenzaScena = active.getBoundingClientRect().height;
    const barra = bar ? bar.getBoundingClientRect().height : 0;
    disponibile = Math.floor(window.innerHeight - attivoSenzaScena - barra - 24);
    stage.style.display = prima;
  }
  fitNota(`scala=${scala} disponibile=${disponibile} altezza=${Math.round(active.getBoundingClientRect().height)}`);
  const SOGLIA_SCENA = 80; // sotto questa altezza la scena non è più utile
  if (disponibile >= SOGLIA_SCENA) {
    const margine = stage ? (parseFloat(getComputedStyle(stage).marginTop) || 0) : 0;
    app.dataset.slots = "1";
    app.style.setProperty("--stage-max", Math.max(0, Math.min(420, disponibile - margine)) + "px");
    syncBottomBarHeight(1);
    if (!fitSfora()) return "1";
    fitNota("slot1 sfora");
  }
  /* Se anche la scena ridotta non entra, si sacrificano prima i testi
     secondari, poi la scena del tutto. */
  app.style.removeProperty("--stage-max");
  app.dataset.slots = "2";
  syncBottomBarHeight(1);
  if (!fitSfora()) return "2";
  fitNota("slot2 sfora");
  app.dataset.slots = "3";
  syncBottomBarHeight(1);
  return "3";
}

/** Vero per le schermate che scorrono a scala piena invece di essere
    rimpicciolite: la home e la mappa del viaggio. Sono elenchi che crescono
    (sottomenu che si aprono, 136 unità) e lo zoom per farli entrare ridurrebbe
    i caratteri fino a renderli illeggibili: meglio scorrere.
    Il Tachitoscopio non scorre: le sue schermate hanno contenuto fisso e
    vengono adattate come gli esercizi, così il bambino non deve trascinare. */
function schermataCheScorre() {
  const active = document.querySelector(".screen.active");
  return !!active && ["screen-home", "screen-percorsi", "screen-viaggio"].includes(active.id);
}

/** Riduce l'app quanto basta perché la schermata attiva entri nella finestra. */
function fitScreen() {
  const app = document.querySelector(".app");
  const active = document.querySelector(".screen.active");
  if (!app || !active) return;
  /* Telefono: la home resta a scala 1 e si scorre (vedi sezione 7c). Lo zoom
     di adattamento tornerebbe a rimpicciolire i menu fino a renderli
     illeggibili, che è esattamente il problema da evitare. */
  if (schermataCheScorre()) {
    app.style.zoom = "";
    app.style.height = "";
    app.style.width = "";
    app.style.maxWidth = "";
    app.style.removeProperty("--stage-max");
    app.dataset.slots = "0";
    syncBottomBarHeight(1);
    fitZoom = 1;
    window.__fitZoom = 1;
    applyOskReserve(1);
    return;
  }
  const widthMax = Math.min(1080, document.documentElement.clientWidth);
  app.style.zoom = "";
  app.style.height = "";
  app.style.width = "";
  app.style.maxWidth = "";
  /* il livello delle caselle si decide prima di ridurre tutto: così lo
     slider ingrandisce davvero e non fa rimpicciolire l'intera interfaccia */
  app.dataset.slots = chooseSlotLevel(app, active, widthMax);
  const applica = valore => {
    app.style.zoom = String(valore);
    app.style.width = (widthMax / valore) + "px";
    app.style.maxWidth = (widthMax / valore) + "px";
    syncBottomBarHeight(valore);
  };
  /* la stessa misura che usa la verifica differita: così le due non possono
     divergere sul significato di «non entra» */
  const nonEntra = fitSfora;
  const chiudi = valore => {
    applica(valore);
    fitZoom = valore;
    window.__fitZoom = valore;   // lo leggono anche i fantasmi del trascinamento
    applyOskReserve(valore);     // la riserva per la tastiera scala con lo zoom
  };
  applica(1);
  if (!nonEntra()) return chiudi(1);
  /* Si cerca il fattore più grande che entra, per bisezione: ridurre di colpo
     al rapporto H/ingombro sarebbe troppo prudente, perché allargando il
     riquadro il testo va a capo diversamente e serve meno riduzione. */
  let basso = FIT_MIN, alto = 1, scelto = FIT_MIN;
  for (let giro = 0; giro < 6; giro++) {
    const prova = (basso + alto) / 2;
    applica(prova);
    if (!nonEntra()) { scelto = prova; basso = prova; } else { alto = prova; }
  }
  // ritocco finale: pochi pixel che mancano dopo la bisezione
  for (let giro = 0; giro < 8 && nonEntra(); giro++) {
    scelto = Math.max(FIT_MIN, scelto * 0.97);
    applica(scelto);
  }
  chiudi(scelto);
  const barra = active.querySelector(".bottombar");
  const vassoio = ["#tilePool", "#wordsTilePool", "#syllTilePool"]
    .map(s => document.querySelector(s)).find(n => n && n.offsetParent);
  fitNota(`fit zoom=${Math.round(scelto * 1000) / 1000}` +
    ` h=${Math.round(active.getBoundingClientRect().height)}` +
    ` bar=${barra ? Math.round(barra.getBoundingClientRect().height) : 0}` +
    ` pool=${vassoio ? Math.round(vassoio.getBoundingClientRect().height) : 0}` +
    ` sfora=${fitSfora()}`);
}

/** Pannelli (impostazioni, aiuto, tappe, mappa): mai rimpiccioliti.

    Ridurre il foglio per farci stare l'elenco portava i caratteri (e i
    pulsanti) sotto la soglia leggibile: quando le voci aumentano — un'opzione
    in più, una tappa in più — il pannello deve scorrere, non ristringersi.
    Il foglio ha già `overflow:auto`: qui si azzera lo zoom e basta. */
function fitSheet() {
  const sheet = document.querySelector("#overlay.open .sheet");
  if (!sheet) return;
  if (sheet.style.zoom) sheet.style.zoom = "";
  if (sheet.style.width) sheet.style.width = "";
  if (sheet.style.maxHeight) sheet.style.maxHeight = "";
}

let fitVerificaTimer = null;
function scheduleFit() {
  if (fitQueued) return;
  fitQueued = true;
  /* Quante verifiche differite sono in coda: i test (layout-audit) aspettano
     che scenda a zero prima di misurare, così non leggono un istante di
     passaggio in cui lo zoom non è ancora quello definitivo. */
  window.__fitPending = true;
  /* Un solo timer di verifica esiste alla volta: se ne arriva uno nuovo,
     clearTimeout cancella il precedente. Per questo lo stato è un booleano e
     non un contatore: un contatore crescerebbe a ogni timer cancellato. */
  const finito = () => { window.__fitPending = false; };
  /* timer e non requestAnimationFrame: il fit deve girare anche quando la
     finestra non disegna (avvio minimizzato, test in background) */
  setTimeout(() => {
    fitQueued = false;
    // durante un trascinamento non si rimisura: le classi cambiano a ogni
    // movimento e il layout è già a posto
    if (typeof drag !== "undefined" && drag && drag.moved) { finito(); return; }
    fitScreen();
    fitSheet();
    /* Verifica dopo il disegno. Certe altezze arrivano quando la misura è già
       stata fatta — una figura decodificata, un font di ripiego, una tessera
       in più — e lasciano qualche pixel fuori: in CI la barra finiva sopra
       l'ultima fila di tessere per 4 px. Se la schermata sfora ancora si
       riadatta; il secondo giro non riarma il timer, quindi non c'è ciclo. */
    clearTimeout(fitVerificaTimer);
    fitVerificaTimer = setTimeout(() => {
      if (typeof drag !== "undefined" && drag && drag.moved) { finito(); return; }
      /* Home e mappa del viaggio sul telefono scorrono apposta: sforare è
         normale e rimpicciolire no. */
      if (schermataCheScorre()) { finito(); return; }
      if (fitSfora()) fitScreen();
      finito();
    }, 240);
  }, 0);
}
// il viaggio (js/viaggio.js) lo richiama dopo ogni render: è un modulo, quindi
// non vede direttamente le funzioni di questo script
window.__scheduleFit = scheduleFit;
/* i font possono arrivare dopo il primo fit e cambiare l'altezza della barra */
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => scheduleFit());
/* Le figure arrivano dopo il primo fit: prima di decodificare un <img> ha
   altezza zero, quindi la schermata sembra più bassa di quello che sarà (in
   CI l'immagine arrivava dopo la misura e la barra finiva sulle tessere). */
document.addEventListener("load", e => {
  if (e.target && e.target.tagName === "IMG") scheduleFit();
}, true);
document.addEventListener("error", e => {
  if (e.target && e.target.tagName === "IMG") scheduleFit();
}, true);

window.addEventListener("resize", scheduleFit);

/* Il contenuto può cambiare misura anche dopo l'ultimo controllo differito:
   un font di ripiego che arriva tardi, una tessera che va a capo, una figura
   decodificata a finestra già misurata. In CI succedeva che «caselle grandi»
   restasse fuori di 78 px pur avendo già chiesto un riadattamento, perché il
   vassoio cresceva dopo la verifica. Un ResizeObserver riarma il fit quando
   la misura cambia davvero; la chiave evita il ciclo quando non c'è spazio
   nemmeno alla scala minima (stessa schermata, stessa finestra, stesso zoom,
   stessa altezza: riprovare non cambierebbe nulla). */
if (typeof ResizeObserver === "function") {
  let ultimoTentativo = "";
  const guarda = new ResizeObserver(() => {
    if (fitQueued || schermataCheScorre() || !fitSfora()) return;
    const attiva = document.querySelector(".screen.active");
    const app = document.querySelector(".app");
    const chiave = [
      attiva ? attiva.id : "",
      window.innerHeight,
      app ? app.style.zoom || "1" : "1",
      app ? Math.round(app.getBoundingClientRect().height) : 0
    ].join("|");
    if (chiave === ultimoTentativo) return;
    ultimoTentativo = chiave;
    scheduleFit();
  });
  /* Non basta il body: l'app ha altezza fissa e il contenuto può crescere
     dentro senza cambiarne la misura (una figura decodificata tardi, una
     tessera che va a capo). Si osservano anche schermate, scene e barre. */
  [document.body, document.querySelector(".app")]
    .concat(Array.from(document.querySelectorAll(".screen, .stage, .bottombar")))
    .forEach(n => { if (n) guarda.observe(n); });
}
window.addEventListener("orientationchange", () => setTimeout(scheduleFit, 260));
if (window.visualViewport) window.visualViewport.addEventListener("resize", scheduleFit);
// qualunque cosa cambi dentro l'app (schermata nuova, tessera in più, figura
// caricata) cambia l'ingombro: si rimisura al frame successivo
if ("MutationObserver" in window) {
  const opzioni = {
    childList: true, subtree: true, characterData: true,
    attributes: true, attributeFilter: ["class", "hidden"]
  };
  new MutationObserver(scheduleFit).observe(document.querySelector(".app"), opzioni);
  // i pannelli stanno fuori dall'app (sono sopra tutto): si osservano a parte
  const pannello = document.querySelector("#overlay");
  if (pannello) new MutationObserver(scheduleFit).observe(pannello, opzioni);
}
document.addEventListener("load", scheduleFit, true);

function setMascot(text) {
  const node = $("#mascotText");
  if (node) node.textContent = text;
}

/* ------------------------------------------------------------------
   8b. FORMAZIONE DI PAROLE — lettere prima, sillabe poi

   Riusa la stessa grammatica visiva del livello (caselle + tessere), ma
   con una fila sola: la parola da comporre. La riga `.wordbig` mostra la
   parola mentre cresce. Le lettere singole stanno nel gruppo audio «syl»,
   le parole intere nel gruppo «parole».
   ------------------------------------------------------------------ */
function startWord(index) {
  stopAudio();
  W.index = Math.max(0, Math.min(WORDS.length - 1, index));
  const w = WORDS[W.index];
  progress.lastStep = { percorso: "parola", id: W.index, quando: Date.now() };
  saveJSON(STORE_KEY, progress);
  buildWordLab();
  showScreen("words");
  if (settings.autoRead) setTimeout(() => speakWord(w), 380);
}

function currentWord() { return WORDS[W.index]; }

/** Legge la parola intera, se la lettura delle parole è attiva. */
function speakWord(w, opts = {}) {
  if (!w || !settings.readWords) { if (opts.onend) opts.onend(); return; }
  speak(w.word, { group: "parole", rate: Math.max(0.6, settings.rate - 0.1), onend: opts.onend });
}

function buildWordLab() {
  const w = currentWord();
  stopTyping(true);
  W.slots = [];
  W.tiles = [];
  W.selectedTile = null;
  W.completed = false;
  W.mistakes = 0;
  W.hints = 0;

  $("#wordsTitle").textContent = w.title;
  $("#wordsStageBadge").textContent = w.stage === "letters" ? "Unisco le lettere" : "Unisco le sillabe";
  $("#wordsCounter").textContent = `${w.id} / ${WORDS.length}`;
  $("#wordsPrevBtn").disabled = W.index === 0;
  $("#wordsNextBtn").disabled = W.index === WORDS.length - 1;
  $("#wordsTilesHead").textContent = w.stage === "letters" ? "Lettere" : "Sillabe";
  /* I suoni in sequenza esistono solo dove i pezzi sono lettere: nella tappa
     delle sillabe si ascoltano le sillabe registrate, non i loro fonemi. */
  const soundsBtn = $("#wordsSoundsBtn");
  if (soundsBtn) {
    soundsBtn.disabled = w.stage !== "letters";
    soundsBtn.setAttribute("aria-label", w.stage === "letters"
      ? `Ascolta uno alla volta i suoni delle lettere di ${w.word}`
      : "I suoni delle lettere si ascoltano nella tappa delle lettere");
  }
  if (w.stage === "letters" && FonemiAudio) FonemiAudio.preloadPhonemes();
  if (FonemiAudio) FonemiAudio.stopPhoneme();
  // illustrazione della parola (PNG 41-60, nessun testo)
  const tv = $("#wordsImage");
  tv.innerHTML = "";
  const img = new Image();
  img.alt = "Illustrazione della parola da comporre";
  img.style.width = "100%";
  img.style.display = "block";
  img.style.borderRadius = "10px";
  img.src = `illustrations/${String(w.img).padStart(2, "0")}.png`;
  tv.appendChild(img);

  // caselle
  const wrap = $("#wordsSlotsWrap");
  wrap.innerHTML = "";
  const row = el("div", "slotrow");
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", `${w.units.length} caselle da riempire`);
  w.units.forEach((unit, i) => {
    const slot = el("button", "slot");
    slot.type = "button";
    slot.dataset.index = String(i);
    slot.dataset.pos = String(i);
    slot.setAttribute("aria-label", `Casella ${i + 1}, vuota`);
    slot.addEventListener("click", () => onWordSlotClick(slot));
    slot.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onWordSlotClick(slot); }
    });
    slot.addEventListener("dragover", e => { e.preventDefault(); slot.classList.add("drop-hover"); });
    slot.addEventListener("dragleave", () => slot.classList.remove("drop-hover"));
    row.appendChild(slot);
    W.slots.push({ index: i, unit, filled: false });
  });
  wrap.appendChild(row);

  // tessere: i pezzi giusti + 3 distrattori
  W.tiles = shuffleArr(
    w.units.map(u => ({ text: u, correct: true }))
      .concat(w.distractors.map(d => ({ text: d, correct: false })))
  );
  renderWordTiles();
  updateWordProgress();
  $("#wordsMascotText").textContent = w.stage === "letters"
    ? "Tocca una lettera per ascoltarla."
    : "Tocca una sillaba per ascoltarla.";
  syncBottomBarHeight();
}

function renderWordTiles() {
  const pool = $("#wordsTilePool");
  pool.innerHTML = "";
  W.tiles.forEach((t, i) => {
    if (t.used) return;
    const tile = el("button", "tile", t.text);
    tile.type = "button";
    tile.dataset.tile = String(i);
    tile.setAttribute("aria-label", `Pezzo ${t.text}. Premi Invio per selezionarlo, oppure trascinalo in una casella.`);
    tile.addEventListener("click", () => onWordTileClick(tile, t));
    tile.addEventListener("pointerdown", e => startDrag(e, tile, t, "words"));
    pool.appendChild(tile);
  });
  if (!pool.children.length) {
    pool.appendChild(el("p", "muted", "Tutti i pezzi sono al loro posto. Controlla la parola!"));
  }
}

function updateWordProgress() {
  const done = W.slots.filter(s => s.filled).length;
  $("#wordsProgressText").textContent = `${done} di ${W.slots.length} pezzi`;
  $("#wordsWordBig").textContent = W.slots.map(s => s.filled ? s.unit : "·").join("");
}

function onWordTileClick(tile, t) {
  if (W.completed) return;
  fx("click");
  // una sola lettura per gesto: il pointerdown non parla (vedi startDrag)
  speak(t.text, { group: "syl", parola: currentWord().word, rate: Math.max(0.6, settings.rate - 0.2) });
  if (tile.classList.contains("selected")) {
    tile.classList.remove("selected");
    W.selectedTile = null;
    return;
  }
  $$("#wordsTilePool .tile.selected").forEach(n => n.classList.remove("selected"));
  tile.classList.add("selected");
  W.selectedTile = { tile, data: t };
  $("#wordsMascotText").textContent = `Hai scelto «${t.text}»: tocca la casella giusta.`;
  announce(`Pezzo ${t.text} selezionato. Scegli una casella.`);
}

function onWordSlotClick(slot) {
  if (W.completed || !W.selectedTile) {
    if (!W.selectedTile) $("#wordsMascotText").textContent = "Prima scegli un pezzo, poi tocca la casella.";
    return;
  }
  const sel = W.selectedTile;
  tryPlaceWord(sel.tile, sel.data, slot);
  W.selectedTile = null;
  $$("#wordsTilePool .tile.selected").forEach(n => n.classList.remove("selected"));
}

function tryPlaceWord(tileEl, data, slotEl) {
  if (!slotEl || W.completed) return;
  const slot = W.slots[Number(slotEl.dataset.index)];
  if (!slot || slot.filled) {
    slotEl.classList.add("shake");
    setTimeout(() => slotEl.classList.remove("shake"), 400);
    $("#wordsMascotText").textContent = "Questa casella è già occupata: scegline un'altra.";
    return;
  }
  if (slot.unit.toLowerCase() === data.text.toLowerCase()) {
    placeWordUnit(slotEl, slot, data);
  } else {
    W.mistakes++;
    fx("wrong");
    slotEl.classList.add("shake");
    setTimeout(() => slotEl.classList.remove("shake"), 420);
    tileEl.classList.add("shake-anim");
    setTimeout(() => tileEl.classList.remove("shake-anim"), 420);
    $("#wordsMascotText").textContent = `«${data.text}» non va bene qui. Riascolta e riprova.`;
    speak("Riprova", { group: "ui", rate: 1 });
  }
}

function placeWordUnit(slotEl, slot, data) {
  slotEl.textContent = slot.unit;
  slotEl.classList.add("filled");
  microBurst(slotEl);
  slotEl.setAttribute("aria-label", `Casella ${slot.index + 1}: ${slot.unit}`);
  slot.filled = true;
  data.used = true;
  const tile = $$("#wordsTilePool .tile").find(t => t.dataset.tile === String(W.tiles.indexOf(data)));
  if (tile) { flyTile(tile, slotEl); tile.remove(); }
  fx("place");
  /* la lettera ha la sua POSIZIONE: è quella che decide /k/ o /tʃ/ */
  speak(slot.unit, { group: "syl", parola: currentWord().word, posizione: slot.index,
    rate: Math.max(0.6, settings.rate - 0.15) });
  $("#wordsMascotText").textContent = `Bravo! «${slot.unit}» è al posto giusto.`;
  updateWordProgress();
  checkWordCompletion();
}

function checkWordCompletion() {
  if (W.completed || !W.slots.every(s => s.filled)) return;
  W.completed = true;
  const w = currentWord();
  $$("#wordsSlotsWrap .slot.filled").forEach(s => s.classList.add("done"));
  fx("win");
  confetti(3);
  progress.words = progress.words || {};
  const prev = progress.words[w.id];
  const stars = W.mistakes === 0 ? 3 : W.mistakes <= 2 ? 2 : 1;
  progress.words[w.id] = { stars: Math.max(stars, prev ? prev.stars : 0), mistakes: W.mistakes };
  saveJSON(STORE_KEY, progress);
  $("#wordsWordBig").textContent = w.word;
  $("#wordsMascotText").textContent = `Hai formato «${w.word}»! Complimenti.`;
  /* finita la composizione, si PROPONE di scrivere: il passo in più è
     facoltativo e lo decide il bambino (tastiera vera o a schermo).
     Prima si aspetta che la parola sia letta per intero, così il pannello
     di scrittura non taglia la voce. */
  const typingOpts = { target: w.word, area: "words", img: w.img, emoji: w.emo[0], label: "parola" };
  const typingDone = () => W.completed && currentWord() === w &&
    document.querySelector("#screen-words").classList.contains("active");
  setTimeout(() => {
    if (!typingDone()) return;
    speakWord(w, { onend: () => {
      if (typingDone()) askTyping(typingOpts, typingDone, 250);
    } });
  }, 420);
}

/**
 * Ascolta la parola «a suoni»: un fonema alla volta, nell'ordine delle
 * lettere, con la pausa scelta nelle impostazioni.
 *
 * È un ascolto, non una promessa di fusione: la concatenazione di fonemi
 * non produce la parola. La parola intera resta quella registrata, che si
 * ascolta con il pulsante ASCOLTA. Nella tappa delle sillabe il pulsante è
 * disattivato: lì si ascoltano le sillabe vere, non i loro fonemi.
 */
function wordSounds() {
  const w = currentWord();
  if (!w || W.completed) return;
  if (w.stage !== "letters") {
    toast("Qui i pezzi sono sillabe: ascolta le sillabe, una alla volta.");
    return;
  }
  if (!FonemiAudio) { toast("I suoni delle lettere non sono disponibili."); return; }
  stopAudio();
  W.selectedTile = null;
  $$("#wordsTilePool .tile.selected").forEach(n => n.classList.remove("selected"));
  const pausa = typeof settings.fonemeGap === "number" ? settings.fonemeGap : 0.28;
  const suoni = FonemiAudio.getPhonemesForWord(w.word).map(f => f.ipa).join(" ");
  $("#wordsMascotText").textContent = `Ascolta i suoni: ${suoni}.`;
  announce(`Ascolto dei suoni della parola ${w.word}`);
  FonemiAudio.playPhonemeSequence(w.word, { intervallo: pausa });
}

function wordHint() {
  if (W.completed) { toast("Parola già completata! 🎉"); return; }
  const slot = W.slots.find(s => !s.filled);
  if (!slot) return;
  W.hints++;
  const slotEl = document.querySelector(`#wordsSlotsWrap .slot[data-index="${slot.index}"]`);
  const tileEl = Array.from(document.querySelectorAll("#wordsTilePool .tile")).find(t => t.textContent === slot.unit);
  if (slotEl) { slotEl.classList.add("target"); setTimeout(() => slotEl.classList.remove("target"), 2600); }
  if (tileEl) {
    tileEl.classList.add("blink");
    tileEl.scrollIntoView({ block: "nearest", behavior: settings.reduceMotion ? "auto" : "smooth" });
    setTimeout(() => tileEl.classList.remove("blink"), 2000);
  }
  fx("hint");
  speak(slot.unit, { group: "syl", parola: w.word, posizione: slot.index,
    rate: Math.max(0.6, settings.rate - 0.25) });
  $("#wordsMascotText").textContent = `Il prossimo pezzo è «${slot.unit}».`;
}

function wordReset() {
  buildWordLab();
  toast("Parola ricominciata da capo");
}

/* ------------------------------------------------------------------
   8c. LA PRIMA PAROLA — percorso sillabico

   Tre modi di comporre, una sola meccanica:
     · «vowel»  una casella, cinque vocali da scegliere
     · «syl»    due caselle (consonante, vocale): la tessera della
                consonante è quella giusta; la vocale si sceglie fra cinque
     · «syl1»   una casella, il gruppo già formato (che, chi, ce, cia…)
     · «word»   le sillabe della parola, in ordine

   La differenza con il laboratorio parole è didattica, non estetica: qui
   la sillaba *si costruisce* mettendo insieme i suoi due pezzi, che è
   l'atto che insegna il metodo sillabico. Nel laboratorio parole la
   sillaba arriva già intera.
   ------------------------------------------------------------------ */
const SY = {
  step: 0,
  index: 0,
  slots: [],
  tiles: [],
  selectedTile: null,
  completed: false,
  mistakes: 0,
  hints: 0
};

/** L'item in corso, oppure null. */
function currentSyll() {
  const step = SYLL_STEPS[SY.step];
  return step ? step.items[SY.index] || null : null;
}
function currentSyllStep() { return SYLL_STEPS[SY.step]; }

/** Apre il percorso all'item indicato (indice piatto in SYLL_ITEMS). */
function startSyll(flatIndex) {
  stopAudio();
  const i = Math.max(0, Math.min(SYLL_ITEMS.length - 1, flatIndex | 0));
  const item = SYLL_ITEMS[i];
  SY.step = item.step;
  SY.index = item.index;
  buildSyllLab();
  showScreen("syll");
  if (settings.autoRead) setTimeout(() => speakSyllTarget(), 420);
}

/** Apre la prima tappa, o la prima non completata. */
function startSyllPath() {
  progress.syll = progress.syll || {};
  progress.lastStep = { percorso: "primaParola", quando: Date.now() };
  saveJSON(STORE_KEY, progress);
  const next = SYLL_ITEMS.find(it => !progress.syll[it.key]);
  startSyll(next ? SYLL_ITEMS.indexOf(next) : 0);
}

/** Indice piatto dell'item in corso: serve ai pulsanti ← → e al contatore. */
function syllFlatIndex() {
  return SYLL_ITEMS.findIndex(it => it.step === SY.step && it.index === SY.index);
}

/** Fa sentire il bersaglio: la sillaba intera, la parola o l'opzione da
    riconoscere. `group` decide il registro giusto (sillabe o parole). */
function speakSyllTarget(opts = {}) {
  const item = currentSyll();
  if (!item) { if (opts.onend) opts.onend(); return; }
  const group = item.group || (item.kind === "word" ? "parole" : "syl");
  speak(item.say, {
    group,
    rate: Math.max(group === "parole" ? 0.6 : 0.55, settings.rate - (group === "parole" ? 0.1 : 0.2)),
    onend: opts.onend
  });
}

/** Consonanti della serie in corso (per i distrattori delle vocali). */
function seriesConsonants(step) {
  const list = new Set();
  step.items.forEach(it => { if (it.kind === "syl") list.add(it.units[0]); });
  return Array.from(list);
}

function buildSyllLab() {
  const item = currentSyll();
  const step = currentSyllStep();
  if (!item || !step) return;

  stopTyping(true);
  SY.slots = [];
  SY.tiles = [];
  SY.selectedTile = null;
  SY.completed = false;
  SY.mistakes = 0;
  SY.hints = 0;

  $("#syllBadge").textContent = `La prima parola · tappa ${step.index + 1}`;
  $("#syllTitle").textContent = `${step.name}`;
  $("#syllCounter").textContent = `${syllFlatIndex() + 1} / ${SYLL_ITEMS.length}`;
  $("#syllPrevBtn").disabled = syllFlatIndex() === 0;
  $("#syllNextBtn").disabled = syllFlatIndex() === SYLL_ITEMS.length - 1;

  /* La verifica dei suoni non si compone: si ascolta e si sceglie. Ha una
     disposizione propria, quindi si stacca subito dopo l'intestazione. */
  if (item.kind === "discrimina") {
    buildDiscriminaLab(item, step);
    return;
  }
  $("#syllTilesWrap").hidden = false;

  // Illustrazione: per le parole la TV mostra la scena disegnata della parola
  // (la stessa del laboratorio «Formazione di parole»); per sillabe e vocali
  // mostra le caselle, che sono il vero contenuto dell'esercizio.
  const tv = $("#syllImage");
  tv.innerHTML = "";
  if (item.kind === "word") {
    const box = el("div", "syllfigure");
    const emo = item.emoji || SYLL_WORD_EMO[item.say] || "🔤";
    const num = item.img || SYLL_WORD_IMG[item.say] || 0;
    if (num) {
      const img = el("img", "fimg");
      img.src = `illustrations/${String(num).padStart(2, "0")}.png`;
      img.alt = item.say;
      // Se il disegno non c'è, la parola non resta senza figura.
      img.addEventListener("error", () => {
        img.remove();
        const span = el("span", "fem");
        span.setAttribute("aria-hidden", "true");
        span.textContent = emo;
        box.insertBefore(span, box.firstChild);
      });
      box.appendChild(img);
    } else {
      const span = el("span", "fem");
      span.setAttribute("aria-hidden", "true");
      span.textContent = emo;
      box.appendChild(span);
    }
    /* la parola non si scrive sopra il disegno: si ascolta, e il disegno dice
       di cosa si tratta. Scritta, la si copierebbe invece di comporla. */
    tv.appendChild(box);
  } else {
    /* Nemmeno la sillaba da comporre si scrive: la TV resta un invito ad
       ascoltare, senza la risposta da copiare. */
    const card = el("div", "soundcard");
    card.innerHTML = `<span class="focus" aria-hidden="true">🔊</span>
      <div class="cap">${item.kind === "syl" ? "una consonante + una vocale" : "un suono da ascoltare"}</div>`;
    tv.appendChild(card);
  }

  // Caselle
  const wrap = $("#syllSlotsWrap");
  wrap.innerHTML = "";
  const row = el("div", "slotrow");
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", `${item.units.length} caselle da riempire`);
  item.units.forEach((u, i) => {
    const slot = el("button", "slot");
    slot.type = "button";
    slot.dataset.index = String(i);
    slot.setAttribute("aria-label", `Casella ${i + 1}, vuota`);
    slot.addEventListener("click", () => onSyllSlotClick(slot));
    slot.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSyllSlotClick(slot); }
    });
    row.appendChild(slot);
    SY.slots.push({ index: i, unit: u, filled: false });
  });
  wrap.appendChild(row);

  // Tessere
  SY.tiles = buildSyllTiles(item, step);
  $("#syllTilesHead").textContent = item.kind === "word" ? "Sillabe"
    : item.kind === "syl" ? "Consonanti e vocali" : "Lettere e gruppi";
  $("#syllRadioSub").textContent = item.kind === "word" ? "la parola" : "il suono da comporre";
  renderSyllTiles();
  updateSyllProgress();
  $("#syllMascotText").textContent = item.kind === "word"
    ? "Metti le sillabe nell'ordine giusto."
    : "Tocca una tessera per ascoltarla.";
  syncBottomBarHeight();
}

/* ------------------------------------------------------------------
   VERIFICA DEI SUONI — si ascolta e si sceglie
   ------------------------------------------------------------------ */
function buildDiscriminaLab(item, step) {
  // TV: solo l'invito ad ascoltare. La risposta non si scrive, altrimenti
  // si copierebbe invece di riconoscerla.
  const tv = $("#syllImage");
  tv.innerHTML = "";
  const card = el("div", "soundcard");
  card.innerHTML = `<span class="focus" aria-hidden="true">🔊</span>
    <div class="cap">${step.kind === "word" ? "una parola da riconoscere" : "una sillaba da riconoscere"}</div>`;
  tv.appendChild(card);

  const wrap = $("#syllSlotsWrap");
  wrap.innerHTML = "";
  const grid = el("div", "disc-grid");
  grid.setAttribute("role", "group");
  grid.setAttribute("aria-label", "Scegli il suono che hai sentito");
  const opts = item.options.slice();
  shuffleArr(opts);
  opts.forEach(opt => {
    const b = el("button", "disc-opt", opt.text);
    b.type = "button";
    b.dataset.answer = opt.text;
    b.setAttribute("aria-label", `Risposta ${opt.text}`);
    b.addEventListener("click", () => answerDiscrimina(b, opt));
    grid.appendChild(b);
  });
  wrap.appendChild(grid);

  $("#syllTilesWrap").hidden = true;
  $("#syllWordBig").textContent = "";
  $("#syllProgressText").textContent = "Scegli il suono giusto";
  $("#syllMascotText").textContent = "Ascolta con attenzione: quale hai sentito?";
  $("#syllRadioSub").textContent = "il suono da riconoscere";
  syncBottomBarHeight();
}

function answerDiscrimina(btn, opt) {
  const item = currentSyll();
  if (!item || item.kind !== "discrimina" || SY.completed) return;
  if (opt.correct) { finishDiscrimina(btn); return; }
  SY.mistakes++;
  fx("wrong");
  btn.classList.add("bad");
  setTimeout(() => btn.classList.remove("bad"), 900);
  speak(opt.text, { group: item.group || "syl", rate: Math.max(0.55, settings.rate - 0.15) });
  $("#syllMascotText").textContent =
    `Hai scelto «${opt.text}»: non è quello che hai sentito. Riascolta e riprova.`;
  announce(`Risposta ${opt.text} non corretta. Riascolta.`);
}

function finishDiscrimina(btn) {
  const item = currentSyll();
  if (!item || SY.completed) return;
  SY.completed = true;
  const correct = $$("#syllSlotsWrap .disc-opt")
    .find(b => b.dataset.answer.toLowerCase() === item.say.toLowerCase()) || btn;
  correct.classList.add("good");
  $$("#syllSlotsWrap .disc-opt").forEach(b => {
    if (b !== correct) b.classList.add("dim");
  });
  fx("win");
  confetti(2);
  recordSyllResult(item);
  $("#syllWordBig").textContent = item.say;
  $("#syllMascotText").textContent = `Esatto: «${item.say}»! Premi → per continuare.`;
  announce(`Esatto: ${item.say}.`);
  setTimeout(() => speakSyllTarget(), 260);
  scheduleFit();
}

/** Salva stelle ed errori dell'esercizio appena chiuso. */
function recordSyllResult(item) {
  progress.syll = progress.syll || {};
  const prev = progress.syll[item.key];
  const stars = SY.mistakes === 0 ? 3 : SY.mistakes <= 2 ? 2 : 1;
  progress.syll[item.key] = {
    stars: Math.max(stars, prev ? prev.stars : 0),
    mistakes: SY.mistakes
  };
  saveJSON(STORE_KEY, progress);
  return stars;
}

/**
 * Tessere dell'esercizio. Contengono sempre tutti i pezzi corretti più
 * distrattori plausibili:
 *  · «vowel»  cinque vocali, una sola giusta;
 *  · «syl»    la consonante giusta + due consonanti estranee alla serie, e
 *             le cinque vocali: la vocale si sceglie, non si indovina;
 *  · «syl1»   il gruppo giusto + tre altri gruppi della stessa famiglia;
 *  · «word»   le sillabe della parola + due sillabe estranee.
 * I distrattori sono sempre suoni con un clip: si pescano dagli inventari
 * dell'app, non si inventano stringhe che poi non si possono ascoltare.
 */
function buildSyllTiles(item, step) {
  const units = item.units.map(u => u.toLowerCase());
  const tiles = item.units.map(u => ({ text: u, correct: true }));
  const added = new Set(units);

  const add = text => {
    const t = String(text);
    if (added.has(t.toLowerCase()) || !t) return;
    added.add(t.toLowerCase());
    tiles.push({ text: t, correct: false });
  };

  if (item.kind === "vowel") {
    ["a","e","i","o","u"].forEach(add);
  } else if (item.kind === "syl") {
    ["a","e","i","o","u"].forEach(add);
    const own = seriesConsonants(step);
    shuffleArr(SYLL_CONS_POOL.filter(c => !own.includes(c))).slice(0, 2).forEach(add);
  } else if (item.kind === "syl1") {
    const family = step.items.filter(it => !it.check).map(it => it.say).filter(s => s !== item.say);
    shuffleArr(family).slice(0, 3).forEach(add);
  } else {
    /* Parole: si pescano sillabe vere. Le parole di raccordo portano con
       sé i distrattori scelti quando sono state create, così la scelta non
       resta mai senza alternative. */
    const other = item.distractors && item.distractors.length
      ? item.distractors
      : step.items.filter(it => !it.check && it.say !== item.say)
        .flatMap(it => it.units || []);
    shuffleArr(Array.from(new Set(other))).slice(0, 2).forEach(add);
  }
  return shuffleArr(tiles);
}

function renderSyllTiles() {
  const pool = $("#syllTilePool");
  pool.innerHTML = "";
  SY.tiles.forEach((t, i) => {
    if (t.used) return;
    const tile = el("button", "tile", t.text);
    tile.type = "button";
    tile.dataset.tile = String(i);
    tile.setAttribute("aria-label", `Tessera ${t.text}. Premi Invio per selezionarla.`);
    tile.addEventListener("click", () => onSyllTileClick(tile, t));
    pool.appendChild(tile);
  });
  if (!pool.children.length) {
    pool.appendChild(el("p", "muted", "Tutte le tessere sono al loro posto. Controlla il risultato!"));
  }
}

function updateSyllProgress() {
  const done = SY.slots.filter(s => s.filled).length;
  $("#syllProgressText").textContent = `${done} di ${SY.slots.length} caselle`;
  $("#syllWordBig").textContent = SY.slots.map(s => s.filled ? s.unit : "·").join("");
}

function onSyllTileClick(tile, t) {
  if (SY.completed) return;
  fx("click");
  // la tessera fa sentire il proprio suono: è il gesto che insegna
  speak(t.text, { group: t.text.length > 1 ? ["syl", "parole"] : "syl",
    parola: currentSyll().say, rate: Math.max(0.55, settings.rate - 0.2) });
  if (tile.classList.contains("selected")) {
    tile.classList.remove("selected");
    SY.selectedTile = null;
    return;
  }
  $$("#syllTilePool .tile.selected").forEach(n => n.classList.remove("selected"));
  tile.classList.add("selected");
  SY.selectedTile = { tile, data: t };
  $("#syllMascotText").textContent = `Hai scelto «${t.text}»: tocca la casella giusta.`;
  announce(`Tessera ${t.text} selezionata. Scegli una casella.`);
}

function onSyllSlotClick(slot) {
  if (SY.completed || !SY.selectedTile) {
    if (!SY.selectedTile) $("#syllMascotText").textContent = "Prima scegli una tessera, poi tocca la casella.";
    return;
  }
  const sel = SY.selectedTile;
  tryPlaceSyll(sel.tile, sel.data, slot);
  SY.selectedTile = null;
  $$("#syllTilePool .tile.selected").forEach(n => n.classList.remove("selected"));
}

function tryPlaceSyll(tileEl, data, slotEl) {
  if (!slotEl || SY.completed) return;
  const slot = SY.slots[Number(slotEl.dataset.index)];
  if (!slot || slot.filled) {
    slotEl.classList.add("shake");
    setTimeout(() => slotEl.classList.remove("shake"), 400);
    $("#syllMascotText").textContent = "Questa casella è già occupata: scegline un'altra.";
    return;
  }
  if (slot.unit.toLowerCase() === data.text.toLowerCase()) {
    placeSyllUnit(slotEl, slot, data);
  } else {
    SY.mistakes++;
    fx("wrong");
    slotEl.classList.add("shake");
    setTimeout(() => slotEl.classList.remove("shake"), 420);
    tileEl.classList.add("shake-anim");
    setTimeout(() => tileEl.classList.remove("shake-anim"), 420);
    $("#syllMascotText").textContent = `«${data.text}» non va bene qui. Riascolta e riprova.`;
    speak("Riprova", { group: "ui", rate: 1 });
  }
}

function placeSyllUnit(slotEl, slot, data) {
  slotEl.textContent = slot.unit;
  slotEl.classList.add("filled");
  microBurst(slotEl);
  slotEl.setAttribute("aria-label", `Casella ${slot.index + 1}: ${slot.unit}`);
  slot.filled = true;
  data.used = true;
  const idx = SY.tiles.indexOf(data);
  const tile = $$("#syllTilePool .tile").find(t => t.dataset.tile === String(idx));
  if (tile) { flyTile(tile, slotEl); tile.remove(); }
  fx("place");
  if (!checkSyllCompletion()) {
    // il pezzo appena messo si sente; se la sillaba è finita si sente intera
    const complete = SY.slots.every(s => s.filled);
    if (complete) speakSyllTarget();
    else speak(slot.unit, { group: "syl", parola: currentSyll().say, posizione: slot.index,
      rate: Math.max(0.55, settings.rate - 0.2) });
    $("#syllMascotText").textContent = `Bravo! «${slot.unit}» è al posto giusto.`;
  }
  updateSyllProgress();
}

/** Chiude l'esercizio quando tutte le caselle sono piene. Ritorna true se ha chiuso. */
function checkSyllCompletion() {
  if (SY.completed || !SY.slots.every(s => s.filled)) return false;
  SY.completed = true;
  const item = currentSyll();
  $$("#syllSlotsWrap .slot.filled").forEach(s => s.classList.add("done"));
  fx("win");
  confetti(3);
  recordSyllResult(item);
  $("#syllWordBig").textContent = item.say;
  $("#syllMascotText").textContent = item.kind === "word"
    ? `Hai formato «${item.say}»! Complimenti.`
    : `Hai formato «${item.say}»! Adesso si legge.`;
  /* dopo la composizione arriva la scrittura con la tastiera; si aspetta
     che il risultato sia letto per intero prima di aprire il pannello */
  const typingOpts = {
    target: item.say,
    area: "syll",
    img: item.img || SYLL_WORD_IMG[item.say] || 0,
    emoji: item.emoji || SYLL_WORD_EMO[item.say] || "🔤",
    label: item.kind === "word" || item.group === "parole" ? "parola" : "sillaba",
    group: item.group || (item.kind === "word" ? "parole" : "syl")
  };
  const typingDone = () => SY.completed && currentSyll() === item &&
    document.querySelector("#screen-syll").classList.contains("active");
  setTimeout(() => {
    if (!typingDone()) return;
    speakSyllTarget({ onend: () => {
      if (typingDone()) scheduleTyping(typingOpts, typingDone, 250);
    } });
  }, 380);
  return true;
}

function syllHint() {
  if (SY.completed) { toast("Esercizio già completato! 🎉"); return; }
  const item = currentSyll();
  if (item && item.kind === "discrimina") {
    SY.hints++;
    fx("hint");
    const right = $$("#syllSlotsWrap .disc-opt")
      .find(b => b.dataset.answer.toLowerCase() === item.say.toLowerCase());
    if (right) {
      right.classList.add("target");
      setTimeout(() => right.classList.remove("target"), 2600);
    }
    speakSyllTarget();
    $("#syllMascotText").textContent = "Riascolta il suono: la risposta giusta si illumina.";
    return;
  }
  const slot = SY.slots.find(s => !s.filled);
  if (!slot) return;
  SY.hints++;
  const slotEl = document.querySelector(`#syllSlotsWrap .slot[data-index="${slot.index}"]`);
  const tileEl = Array.from(document.querySelectorAll("#syllTilePool .tile"))
    .find(t => t.textContent.toLowerCase() === slot.unit.toLowerCase());
  if (slotEl) { slotEl.classList.add("target"); setTimeout(() => slotEl.classList.remove("target"), 2600); }
  if (tileEl) {
    tileEl.classList.add("blink");
    tileEl.scrollIntoView({ block: "nearest", behavior: settings.reduceMotion ? "auto" : "smooth" });
    setTimeout(() => tileEl.classList.remove("blink"), 2000);
  }
  fx("hint");
  speak(slot.unit, { group: "syl", parola: currentSyll().say, posizione: slot.index,
    rate: Math.max(0.55, settings.rate - 0.25) });
  $("#syllMascotText").textContent = `Il prossimo pezzo è «${slot.unit}».`;
}

function syllReset() {
  buildSyllLab();
  toast("Esercizio ricominciato da capo");
}

/** Passa all'item successivo della fila, se esiste. */
function syllNext(delta) {
  const i = syllFlatIndex() + delta;
  if (i < 0 || i >= SYLL_ITEMS.length) return;
  startSyll(i);
}

/** Elenco delle dodici tappe, con quante voci sono state completate. */
function openSyllSteps() {
  progress.syll = progress.syll || {};
  const rows = SYLL_STEPS.map(step => {
    const done = step.items.filter(it => progress.syll[it.key]).length;
    const pct = Math.round(done / step.items.length * 100);
    return `<button class="steprow" data-step="${step.index}">
      <span class="se" aria-hidden="true">${step.emoji}</span>
      <span class="sb">
        <span class="sn">Tappa ${step.index + 1}. ${step.name}</span>
        <span class="ss">${step.items.length} esercizi · ${done} completati</span>
        <span class="mini-bar"><i style="width:${pct}%"></i></span>
      </span>
      <span class="sc">${done}/${step.items.length}</span>
    </button>`;
  }).join("");
  openSheet("Le tappe del percorso", `
    <p class="muted" style="font-size:.84rem;margin-bottom:10px">
      Dal suono alla sillaba, dalla sillaba alla parola. Ogni tappa aggiunge una
      consonante o un gruppo nuovo; le precedenti restano e si mescolano.
    </p>
    <div class="steplist">${rows}</div>
    <div class="row" style="justify-content:flex-end;margin-top:12px">
      <button class="btn ghost small" id="stepsDone">Chiudi</button>
    </div>
  `, { wide: true });
  $$("#overlayBody .steprow").forEach(btn => {
    btn.addEventListener("click", () => {
      const step = SYLL_STEPS[Number(btn.dataset.step)];
      closeSheet();
      startSyll(SYLL_ITEMS.indexOf(step.items[0]));
    });
  });
  const done = $("#stepsDone");
  if (done) done.onclick = closeSheet;
}


/* ------------------------------------------------------------------
   8d. «SCRIVI» — digitazione della parola o della frase

   Per parole e sillabe si scrive dopo la composizione; nei livelli la
   digitazione corretta completa l'esercizio. La tastiera è un pannello
   flottante: si apre dal pulsante TASTIERA, si trascina dall'intestazione e si
   riduce a una barretta, senza mai coprire le caselle da riempire.
   ------------------------------------------------------------------ */
const TYPE = {
  active: false,
  target: "",
  typed: "",
  area: null,          // "words" | "syll" | "level"
  done: false,
  mistakes: 0,
  img: 0,
  emoji: "🔤",
  label: "parola",
  group: "parole",     // gruppo audio per rileggere il bersaglio
  onDone: null         // richiamata per le aree senza registro (viaggio)
};

/* «SCRIVI» nei livelli è un interruttore: resta acceso finché non lo si
   spegne, anche passando al livello successivo. Mentre è acceso le tessere
   spariscono e le sillabe si compongono solo con la tastiera (visiva o
   fisica); la mascotte mostra la prossima sillaba da ricopiare. */
const WRITE = { on: false };

function levelWriteLocked() {
  return WRITE.on && L.screen === "level";
}

function syncWriteButton() {
  const btn = $("#levelKbdBtn");
  if (!btn) return;
  btn.classList.toggle("active", WRITE.on);
  btn.setAttribute("aria-pressed", WRITE.on ? "true" : "false");
  btn.setAttribute("aria-label", WRITE.on
    ? "Disattiva la scrittura con la tastiera"
    : "Scrivi la frase con la tastiera");
}

function showSlotCopy(slotEl, text) {
  if (!slotEl || !text) return;
  slotEl.dataset.copy = text;
  slotEl.classList.add("show-copy");
  slotEl.setAttribute("aria-label", `Copia la sillaba ${text}`);
}

function clearSlotCopy(slotEl) {
  if (!slotEl) return;
  slotEl.classList.remove("show-copy");
  delete slotEl.dataset.copy;
}

/** Accende «Scrivi» e prepara la digitazione del livello in corso. */
function enterWriteMode() {
  if (L.screen !== "level") return;
  WRITE.on = true;
  window.AvventuraStore?.pratica("level",L.levelIndex);
  syncWriteButton();
  L.selectedTile = null;
  $$(".tile.selected").forEach(n => n.classList.remove("selected"));
  const opts = typingOptionsForCurrent();
  if (!opts) {
    WRITE.on = false;
    syncWriteButton();
    return;
  }
  typingPrepare(opts);
  setMascot("Modalità scrivi: componi le sillabe con la tastiera. Tocca l'orso per la prossima sillaba.");
  announce("Modalità scrivi attiva. Le tessere sono nascoste: usa la tastiera.");
}

/** Spegne «Scrivi» e riporta le tessere da trascinare. */
function exitWriteMode() {
  WRITE.on = false;
  syncWriteButton();
  stopTyping(true);
  if (L.screen === "level") {
    $$(".slot.show-copy").forEach(clearSlotCopy);
    renderTiles();
    setMascot("Ora puoi spostare le tessere nelle caselle.");
    announce("Modalità scrivi disattivata. Le tessere sono di nuovo disponibili.");
  }
}

/** Dopo un cambio di livello, se «Scrivi» è acceso si riprende da lì. */
function resumeWriteMode() {
  if (!WRITE.on || L.screen !== "level") return;
  const opts = typingOptionsForCurrent();
  if (opts) typingPrepare(opts);
}

/* ===== Tastiera flottante ===== */
const OSK_KEY = "sillabe.osk.v1";
const OSK = { open: false, min: false, left: null, top: null, drag: null };

function buildOsk() {
  const body = $("#oskBody");
  if (!body || body.children.length) return;
  ["qwertyuiop", "asdfghjkl", "zxcvbnm", "àèéìòù"].forEach(letters => {
    const row = el("div", "osk-row");
    letters.split("").forEach(ch => {
      const b = el("button", "osk-key", ch.toUpperCase());
      b.type = "button";
      b.dataset.key = ch;
      b.setAttribute("aria-label", `Lettera ${ch}`);
      b.addEventListener("click", () => pressOsk(ch));
      row.appendChild(b);
    });
    body.appendChild(row);
  });
  const last = el("div", "osk-row");
  const space = el("button", "osk-key wide", "␣ Spazio");
  space.type = "button";
  space.dataset.key = "space";
  space.setAttribute("aria-label", "Inserisci uno spazio");
  space.addEventListener("click", () => pressOsk(" "));
  last.appendChild(space);
  const apostrophe = el("button", "osk-key", "’");
  apostrophe.type = "button";
  apostrophe.setAttribute("aria-label", "Inserisci apostrofo");
  apostrophe.addEventListener("click", () => pressOsk("'"));
  last.appendChild(apostrophe);
  const back = el("button", "osk-key wide", "⌫ Cancella");
  back.type = "button";
  back.setAttribute("aria-label", "Cancella l'ultima lettera");
  back.addEventListener("click", typeBackspace);
  last.appendChild(back);
  const clear = el("button", "osk-key wide", "Pulisci");
  clear.type = "button";
  clear.setAttribute("aria-label", "Cancella tutte le lettere");
  clear.addEventListener("click", clearTyped);
  last.appendChild(clear);
  body.appendChild(last);
  document.getElementById("oskCenter").onclick = () => {
    OSK.left = OSK.top = null;
    saveOskPrefs(); applyOskPos();
  };
}

function pressOsk(ch) {
  const key = document.querySelector(`#oskBody .osk-key[data-key="${ch}"]`);
  if (key) {
    key.classList.add("press");
    setTimeout(() => key.classList.remove("press"), 110);
  }
  if (!TYPE.active) {
   toast("La tastiera serve mentre scrivi.");
    return;
  }
  typeChar(ch);
}

function loadOskPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(OSK_KEY) || "null");
    if (p && typeof p === "object") {
      if (Number.isFinite(p.left)) OSK.left = p.left;
      if (Number.isFinite(p.top)) OSK.top = p.top;
      OSK.min = !!p.min;
    }
  } catch (e) { /* preferenze illeggibili: si riparte dalla posizione comoda */ }
}
function saveOskPrefs() {
  try {
    localStorage.setItem(OSK_KEY, JSON.stringify({ left: OSK.left, top: OSK.top, min: OSK.min }));
  } catch (e) { /* storage pieno o disattivato: la tastiera funziona lo stesso */ }
}

function applyOskPos() {
  const osk = $("#osk");
  if (!osk) return;
  if (OSK.left == null || OSK.top == null) {
    osk.style.left = "";
    osk.style.top = "";
    osk.style.bottom = "";
    osk.style.transform = "";
  } else {
    osk.style.transform = "none";
    osk.style.left = OSK.left + "px";
    osk.style.top = OSK.top + "px";
    osk.style.bottom = "auto";
  }
  clampOsk();
}

function clampOsk() {
  const osk = $("#osk");
  if (!osk || osk.hidden || OSK.left == null || OSK.top == null) return;
  const r = osk.getBoundingClientRect();
  const m = 6;
  const maxL = Math.max(m, window.innerWidth - r.width - m);
  const maxT = Math.max(m, window.innerHeight - r.height - m);
  const l = Math.min(Math.max(m, OSK.left), maxL);
  const t = Math.min(Math.max(m, OSK.top), maxT);
  if (l !== OSK.left || t !== OSK.top) {
    OSK.left = Math.round(l);
    OSK.top = Math.round(t);
    osk.style.left = OSK.left + "px";
    osk.style.top = OSK.top + "px";
  }
}

function startOskDrag(e) {
  if(e.target?.closest("button"))return;
  if (e.pointerType === "mouse" && e.button !== 0) return;
  const osk = $("#osk");
  if (!osk) return;
  const r = osk.getBoundingClientRect();
  if (OSK.left == null || OSK.top == null || osk.style.transform !== "none") {
    OSK.left = Math.round(r.left);
    OSK.top = Math.round(r.top);
    osk.style.transform = "none";
    osk.style.left = OSK.left + "px";
    osk.style.top = OSK.top + "px";
    osk.style.bottom = "auto";
  }
  OSK.drag = { dx: e.clientX - OSK.left, dy: e.clientY - OSK.top };
  try {
    if (e.currentTarget.setPointerCapture) e.currentTarget.setPointerCapture(e.pointerId);
  } catch (err) { /* un pointer sintetico non ha cattura: il trascinamento continua */ }
  document.addEventListener("pointermove", moveOskDrag);
  document.addEventListener("pointerup", endOskDrag);
  document.addEventListener("pointercancel", endOskDrag);
  e.preventDefault();
}

function moveOskDrag(e) {
  if (!OSK.drag) return;
  OSK.left = e.clientX - OSK.drag.dx;
  OSK.top = e.clientY - OSK.drag.dy;
  const osk = $("#osk");
  osk.style.left = OSK.left + "px";
  osk.style.top = OSK.top + "px";
  clampOsk();
}

function endOskDrag() {
  document.removeEventListener("pointermove", moveOskDrag);
  document.removeEventListener("pointerup", endOskDrag);
  document.removeEventListener("pointercancel", endOskDrag);
  if (!OSK.drag) return;
  OSK.drag = null;
  saveOskPrefs();
  refreshOskReserve();
}

/** Riserva spazio in fondo alla schermata per la tastiera (in px di progetto). */
function applyOskReserve(zoom) {
  const osk = $("#osk");
  const app = document.querySelector(".app");
  const on = !!(osk && !osk.hidden && app && app.classList.contains("typing-mode"));
  const z = zoom || fitZoom || 1;
  const h = on ? Math.ceil((osk.getBoundingClientRect().height + 12) / z) : 0;
  const value = h ? h + "px" : "0px";
  if (document.documentElement.style.getPropertyValue("--osk-h") !== value) {
    document.documentElement.style.setProperty("--osk-h", value);
  }
}
function refreshOskReserve() {
  applyOskReserve();
  scheduleFit();
}

function openOsk() {
  const osk = $("#osk");
  if (!osk) return;
  buildOsk();
  osk.hidden = false;
  OSK.open = true;
  osk.classList.toggle("min", OSK.min);
  const btn = $("#oskMinBtn");
  const title = $("#oskTitle");
  if (title) title.textContent = "Tastiera";
  if (btn) {
    btn.textContent = OSK.min ? "⌨" : "−";
    btn.setAttribute("aria-expanded", OSK.min ? "false" : "true");
    btn.setAttribute("aria-label", OSK.min ? "Ingrandisci la tastiera" : "Riduci la tastiera");
  }
  applyOskPos();
  refreshOskReserve();
}

function hideOskPanel() {
  const osk = $("#osk");
  if (!osk) return;
  osk.hidden = true;
  OSK.open = false;
  document.documentElement.style.setProperty("--osk-h", "0px");
  scheduleFit();
}

function toggleOsk() {
  if (OSK.open) hideOskPanel();
  else openOsk();
}

function toggleOskMin() {
  OSK.min = !OSK.min;
  const osk = $("#osk");
  if (!osk) return;
  osk.classList.toggle("min", OSK.min);
  const btn = $("#oskMinBtn");
  if (btn) {
    btn.textContent = OSK.min ? "⌨" : "−";
    btn.setAttribute("aria-expanded", OSK.min ? "false" : "true");
    btn.setAttribute("aria-label", OSK.min ? "Ingrandisci la tastiera" : "Riduci la tastiera");
  }
  applyOskPos();
  saveOskPrefs();
  refreshOskReserve();
}

/* ===== Esercizio di digitazione ===== */
function typingPrepare(opts) {
  const lab = $("#typelab");
  if (!lab) return;
  const area = ["syll", "viaggio", "level"].includes(opts.area) ? opts.area : "words";
  const screen = document.querySelector(area === "words" ? "#screen-words" : area === "syll" ? "#screen-syll" : area === "level" ? "#screen-level" : "#screen-viaggio");
  if (!screen) return;
  hideTypingAsk();
  if (area === "viaggio") {
    /* nel viaggio il pannello sta sotto la testata, non in fondo alla pagina */
    const view = screen.querySelector("#viaggioView");
    screen.insertBefore(lab, view || null);
  } else {
    const bar = screen.querySelector(".bottombar");
    screen.insertBefore(lab, bar || null);
  }

  TYPE.active = true;
  TYPE.onDone = typeof opts.onDone === "function" ? opts.onDone : null;
  TYPE.target = String(opts.target || "").normalize("NFC").replace(/[’‘]/g,"'").toLowerCase();
  TYPE.typed = "";
  TYPE.done = false;
  TYPE.mistakes = 0;
  TYPE.area = area;
  TYPE.img = opts.img || 0;
  TYPE.emoji = opts.emoji || "🔤";
  TYPE.label = opts.label || "parola";
  TYPE.group = opts.group || (area === "words" ? "parole" : "syl");

  const app = document.querySelector(".app");
  if (app) {
    app.classList.add("typing-mode");
    app.classList.toggle("typing-level", area === "level");
  }
  lab.hidden = false;
  if (area === "level") {
    $$(".slot.show-copy").forEach(node => node.classList.remove("show-copy"));
    L.selectedTile = null;
    $$(".tile.selected").forEach(n => n.classList.remove("selected"));
  }

  $("#tlWord").textContent = TYPE.target;
  $("#tlSub").textContent = area === "level" ? "Scrivi tutta la frase" : "Scrivi quello che hai composto";
  const iw = $("#tlImgWrap");
  iw.innerHTML = "";
  if (area === "viaggio" || area === "level") {
    iw.innerHTML = FigureCAA.html(opts.target, TYPE.img, TYPE.emoji);
  } else if (TYPE.img) {
    const im = document.createElement("img");
    im.alt = "";
    im.src = `illustrations/${String(TYPE.img).padStart(2, "0")}.png`;
    im.addEventListener("error", () => {
      im.remove();
      const s = document.createElement("span");
      s.textContent = TYPE.emoji;
      iw.appendChild(s);
    });
    iw.appendChild(im);
  } else {
    const s = document.createElement("span");
    s.textContent = TYPE.emoji;
    iw.appendChild(s);
  }
  const next = $("#tlNext");
  if (next) next.hidden = true;
  renderTyped();
  setTypingFeedback(area === "level"
    ? "Scrivi la sillaba nella casella evidenziata."
    : "Tocca le lettere sulla tastiera. Puoi correggere con ⌫.", "");
  announce(area === "level"
    ? "Scrivi una sillaba alla volta nella casella evidenziata. La tastiera sullo schermo è disponibile."
    : `Adesso scrivi «${TYPE.target}» con la tastiera.`);
  /* La tastiera a schermo è una scelta: con `osk:false` resta chiusa e si
     scrive con la tastiera del dispositivo. */
  if (opts.osk !== false) openOsk();
  if (area !== "level") scheduleFit();
}

function renderTyped() {
  const disp = $("#tlDisplay");
  if (!disp) return;
  disp.innerHTML = "";
  const n = Math.max(1, TYPE.target.length);
  for (let i = 0; i < n; i++) {
    const ch = TYPE.typed[i] || "";
    const cell = el("span", "tl-cell" + (TYPE.target[i] === " " ? " space" : ""), ch || (TYPE.target[i] === " " ? " " : ""));
    if (ch) {
      cell.classList.add("filled");
      if (TYPE.target[i] === ch) cell.classList.add("good");
      else cell.classList.add("bad");
    }
    cell.setAttribute("aria-label", ch ? `Lettera ${i + 1}: ${ch}` : `Lettera ${i + 1}: vuota`);
    disp.appendChild(cell);
  }
}

function setTypingFeedback(text, tone) {
  const node = $("#tlFeedback");
  if (!node) return;
  node.textContent = text;
  node.classList.remove("ok", "bad");
  if (tone) node.classList.add(tone);
}

function typeChar(ch) {
  if (!TYPE.active || TYPE.done) return false;
  if (TYPE.area === "level") return typeLevelSyllable(ch);
  const letter = String(ch || "").normalize("NFC").replace(/[’‘]/g,"'").toLowerCase();
  if (!/^[a-zàèéìòù '.,!?]$/.test(letter)) return false;
  if (TYPE.typed.length >= TYPE.target.length) return false;
  TYPE.typed += letter;
  fx("click");
  renderTyped();
  if (TYPE.typed.length === TYPE.target.length) {
    setTimeout(checkTyping, 120);
  } else {
    setTypingFeedback("Continua…", "");
  }
  return true;
}

function typeLevelSyllable(ch) {
  const letter = String(ch || "").normalize("NFC").replace(/[’‘]/g,"'").toLowerCase();
  if (!/^[a-zàèéìòù']$/i.test(letter)) return false;
  const slot = L.slots.find(s => !s.filled);
  if (!slot) return false;
  const slotEl = document.querySelector(`.slot[data-index="${slot.index}"]`);
  if (!slotEl) return false;
  slot.typed = slot.typed || "";
  const next = slot.typed + letter;
  const fold = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const expected = fold(slot.syllable.toLowerCase());
  const candidate = fold(next);
  if (!expected.startsWith(candidate)) {
    L.mistakes++;
    fx("wrong");
    slotEl.classList.add("shake");
    setTimeout(() => slotEl.classList.remove("shake"), 400);
    slot.typed = "";
    slotEl.textContent = "";
    slotEl.classList.remove("typing-current");
    if (slotEl.dataset.copy) slotEl.classList.add("show-copy");
    setMascot("Questa lettera non continua la sillaba. Riprova.");
    announce("Lettera non corretta. Riprova la sillaba.");
    return true;
  }
  slot.typed = next;
  slotEl.textContent = next;
  slotEl.classList.remove("show-copy");
  slotEl.classList.add("typing-current");
  slotEl.setAttribute("aria-label", `Scrivi la sillaba ${slot.pos + 1}: ${next}`);
  fx("click");
  if (candidate === expected) {
    const data = L.tiles.find(item => !item.used && item.part === slot.part && item.pos === slot.pos);
    if (data) placeSyllable(slotEl, slot, data);
    slot.typed = "";
    slotEl.classList.remove("typing-current");
    if (!L.slots.some(item => !item.filled)) {
      TYPE.done = true;
      recordTyped();
      completeLevel();
    }
  }
  return true;
}

function typeBackspace() {
  if (!TYPE.active || TYPE.done) return;
  if (TYPE.area === "level") {
    const slot = L.slots.find(s => !s.filled);
    if (!slot || !slot.typed) return;
    slot.typed = slot.typed.slice(0, -1);
    const slotEl = document.querySelector(`.slot[data-index="${slot.index}"]`);
    if (slotEl) {
      slotEl.textContent = slot.typed;
      slotEl.setAttribute("aria-label", `Scrivi la sillaba ${slot.pos + 1}: ${slot.typed || "vuota"}`);
      if (!slot.typed) {
        slotEl.classList.remove("typing-current");
        if (slotEl.dataset.copy) slotEl.classList.add("show-copy");
      }
    }
    return;
  }
  if (!TYPE.typed) return;
  TYPE.typed = TYPE.typed.slice(0, -1);
  renderTyped();
  setTypingFeedback("Ultima lettera cancellata.", "");
}

function clearTyped() {
  if (!TYPE.active || TYPE.done) return;
  if (TYPE.area === "level") {
    const slot = L.slots.find(s => !s.filled);
    if (!slot) return;
    slot.typed = "";
    const slotEl = document.querySelector(`.slot[data-index="${slot.index}"]`);
    if (slotEl) {
      slotEl.textContent = "";
      slotEl.classList.remove("typing-current");
      if (slotEl.dataset.copy) slotEl.classList.add("show-copy");
      slotEl.setAttribute("aria-label", `Casella ${slot.pos + 1}, vuota`);
    }
    return;
  }
  TYPE.typed = "";
  renderTyped();
  setTypingFeedback("Ricomincia da capo.", "");
}

function checkTyping() {
  if (!TYPE.active || TYPE.done) return;
  if (TYPE.typed.length < TYPE.target.length) return;
  const cells = $$("#tlDisplay .tl-cell");
  if (TYPE.typed === TYPE.target) {
    TYPE.done = true;
    cells.forEach(c => { c.classList.remove("bad"); c.classList.add("good"); });
    fx("win");
    confetti(3);
    setTypingFeedback(`Bravissimo! Hai scritto «${TYPE.target}».`, "ok");
    const next = $("#tlNext");
    if (next) next.hidden = false;
    recordTyped();
    if (TYPE.area === "level") completeLevel();
    speak(TYPE.target, {
      group: TYPE.group,
      rate: Math.max(0.6, settings.rate - 0.1)
    });
    announce(`Hai scritto ${TYPE.target}. Bravissimo!`);
    scheduleFit();
  } else {
    TYPE.mistakes++;
    fx("wrong");
    cells.forEach((c, i) => {
      c.classList.toggle("bad", TYPE.typed[i] !== TYPE.target[i]);
    });
    const disp = $("#tlDisplay");
    disp.classList.add("shake");
    setTimeout(() => disp.classList.remove("shake"), 420);
    setTypingFeedback("Quasi! Le lettere rosse non vanno bene: usa ⌫ o Pulisci e riprova.", "bad");
    speak("Riprova", { group: "ui", rate: 1 });
  }
}

function recordTyped() {
  if (TYPE.area === "viaggio") {
    if (typeof TYPE.onDone === "function") TYPE.onDone(TYPE.target);
    return;
  }
  if (TYPE.area === "words") {
    const w = currentWord();
    if (!w) return;
    progress.words = progress.words || {};
    const rec = progress.words[w.id] || {};
    rec.typed = true;
    rec.typeMistakes = (rec.typeMistakes || 0) + TYPE.mistakes;
    progress.words[w.id] = rec;
  } else if (TYPE.area === "level") {
    const level = currentLevel();
    if (!level) return;
    progress.sentenceWriting = progress.sentenceWriting || {};
    const rec = progress.sentenceWriting[level.id] || {};
    rec.typed = true;
    rec.typeMistakes = (rec.typeMistakes || 0) + TYPE.mistakes;
    progress.sentenceWriting[level.id] = rec;
  } else {
    const item = currentSyll();
    if (!item) return;
    progress.syll = progress.syll || {};
    const rec = progress.syll[item.key] || {};
    rec.typed = true;
    rec.typeMistakes = (rec.typeMistakes || 0) + TYPE.mistakes;
    progress.syll[item.key] = rec;
  }
  saveJSON(STORE_KEY, progress);
}

function stopTyping(hideOsk) {
  TYPE.active = false;
  TYPE.done = false;
  TYPE.onDone = null;
  hideTypingAsk();
  const app = document.querySelector(".app");
  if (app) app.classList.remove("typing-mode", "typing-level");
  const lab = $("#typelab");
  if (lab) lab.hidden = true;
  document.documentElement.style.setProperty("--osk-h", "0px");
  if (hideOsk) hideOskPanel();
  scheduleFit();
}

function advanceTyping() {
  const area = TYPE.area;
  stopTyping(true);
  if (area === "viaggio") { toast("Bravissimo: la parola è composta e anche scritta! 🎉"); return; }
  if (area === "words") {
    if (W.index < WORDS.length - 1) startWord(W.index + 1);
    else toast("Hai scritto tutte le parole! 🎉");
  } else if (area === "syll") {
    const i = syllFlatIndex();
    if (i < SYLL_ITEMS.length - 1) startSyll(i + 1);
    else toast("Hai finito il percorso! 🎉");
  } else if (area === "level") {
    toast("Hai scritto tutta la frase! 🎉");
  }
}

/* ===== aggancio dell'esercizio alla fine della composizione ===== */
/** Opzioni per scrivere l'esercizio in corso (parola o sillaba). */
function typingOptionsForCurrent() {
  if (L.screen === "level") {
    const level = currentLevel();
    if (!level) return null;
    return {
      target: level.sentence.replace(/[.!?]$/, "").toLowerCase(),
      area: "level",
      label: "frase",
      group: "frasi"
    };
  }
  if (L.screen === "words") {
    const w = currentWord();
    if (!w) return null;
    return { target: w.word, area: "words", img: w.img, emoji: w.emo[0], label: "parola" };
  }
  if (L.screen === "syll") {
    const item = currentSyll();
    if (!item) return null;
    return {
      target: item.say,
      area: "syll",
      img: item.img || SYLL_WORD_IMG[item.say] || 0,
      emoji: item.emoji || SYLL_WORD_EMO[item.say] || "🔤",
      label: item.kind === "word" || item.group === "parole" ? "parola" : "sillaba",
      group: item.group || (item.kind === "word" ? "parole" : "syl")
    };
  }
  return null;
}

/** Il pulsante TASTIERA: apre la scrittura se la composizione è finita,
    altrimenti spiega perché la tastiera non serve ancora. */
function openTypingOrKeyboard() {
  if (TYPE.active) { toggleOsk(); return; }
  /* La verifica dei suoni non si scrive: è un ascolto, non una composizione.
     Aprire la tastiera mostrerebbe la parola da copiare e toglierebbe senso
     all'esercizio. */
  const disc = L.screen === "syll" && currentSyll() && currentSyll().kind === "discrimina";
  if (disc) {
    toast("Qui si ascolta e si sceglie: la tastiera arriva negli esercizi da comporre.");
    speak("Ascolta il suono e scegli quello giusto.", { group: "ui" });
    return;
  }
  if (L.screen === "level") {
    const opts = typingOptionsForCurrent();
    if (opts) typingPrepare(opts);
    return;
  }
  const done = L.screen === "words" ? W.completed : L.screen === "syll" ? SY.completed : false;
  if (!done) {
    toast("Prima metti tutti i pezzi al posto giusto: poi si scrive.");
    speak("Prima completa la parola", { group: "ui" });
    return;
  }
  const opts = typingOptionsForCurrent();
  if (!opts) { toggleOsk(); return; }
  typingPrepare(opts);
}

function scheduleTyping(opts, doneCheck, delay = 1150) {
  setTimeout(() => {
    if (!doneCheck()) return;
    typingPrepare(opts);
  }, delay);
}

/** Propone la scrittura dopo la composizione: si può accettare o saltare.
    Due strade, la tastiera del dispositivo o quella sullo schermo. */
function askTyping(opts, doneCheck, delay = 900) {
  setTimeout(() => {
    if (!doneCheck()) return;
    const host = opts.area === "syll" ? $("#screen-syll") : $("#screen-words");
    if (!host) return;
    let ask = $("#tlAsk");
    if (!ask) {
      ask = el("div", "tl-ask");
      ask.id = "tlAsk";
      ask.setAttribute("role", "region");
      ask.setAttribute("aria-label", "Scrivere la parola con la tastiera");
    }
    host.appendChild(ask);
    ask.hidden = false;
    ask.innerHTML = `<span class="tl-ask-q"></span>
      <span class="tl-ask-acts">
        <button class="btn primary small" type="button" data-mode="key">Scrivo con la tastiera</button>
        <button class="btn ghost small" type="button" data-mode="osk">⌨️ Tastiera sullo schermo</button>
        <button class="btn ghost small" type="button" data-mode="no">No, avanti</button>
      </span>`;
    ask.querySelector(".tl-ask-q").textContent = `✍️ Vuoi scrivere «${opts.target}»?`;
    ask.querySelectorAll("button").forEach(b => {
      b.onclick = () => {
        const mode = b.dataset.mode;
        hideTypingAsk();
        if (mode === "no") { toast("Va bene: la scrittura resta lì quando vuoi 🙂"); return; }
        typingPrepare(Object.assign({}, opts, { osk: mode === "osk" }));
      };
    });
    announce(`Vuoi scrivere ${opts.target} con la tastiera?`);
    scheduleFit();
  }, delay);
}

function hideTypingAsk() {
  const ask = $("#tlAsk");
  if (!ask) return;
  ask.hidden = true;
  ask.innerHTML = "";
}

function initTypingControls() {
  buildOsk();
  loadOskPrefs();
  const head = $("#oskHead");
  if (head) head.addEventListener("pointerdown", startOskDrag);
  const min = $("#oskMinBtn");
  if (min) {
    min.addEventListener("pointerdown", e => e.stopPropagation());
    min.addEventListener("click", e => { e.stopPropagation(); toggleOskMin(); });
  }
  const bind = (sel, fn) => {
    const node = $(sel);
    if (node) node.onclick = fn;
  };
  bind("#wordsKbdBtn", () => { fx("click"); openTypingOrKeyboard(); });
  bind("#syllKbdBtn", () => { fx("click"); openTypingOrKeyboard(); });
  bind("#levelKbdBtn", () => {
    fx("click");
    if (WRITE.on) exitWriteMode();
    else enterWriteMode();
  });
  bind("#tlListen", () => {
    if (!TYPE.active) return;
    speak(TYPE.target, {
      group: TYPE.group,
      rate: Math.max(0.6, settings.rate - 0.15)
    });
  });
  bind("#tlBack", typeBackspace);
  bind("#tlKbd", toggleOsk);
  bind("#tlNext", advanceTyping);
  bind("#tlSkip", () => {
    stopTyping(true);
    toast("Puoi scrivere la parola quando vuoi 🙂");
  });
  syncWriteButton();
  window.addEventListener("resize", () => { if (OSK.open) { clampOsk(); refreshOskReserve(); } });
}

function onTileClick(tile, t) {
  if (L.completed || levelWriteLocked()) return;
  fx("click");
  const parola = parolaDiSillabaLivello(currentLevel(), t.text);
  speak(t.text, { group: "syl", parola, rate: Math.max(0.6, settings.rate - 0.2) });
  if (tile.classList.contains("selected")) {
    tile.classList.remove("selected");
    L.selectedTile = null;
    return;
  }
  $$(".tile.selected").forEach(n => n.classList.remove("selected"));
  tile.classList.add("selected");
  L.selectedTile = { tile, data: t };
  setMascot(`Hai scelto «${t.text}»: tocca la casella giusta.`);
  announce(`Tessera ${t.text} selezionata. Scegli una casella.`);
}

function onSlotClick(slot) {
  if (levelWriteLocked()) {
    setMascot("In modalità scrivi usa la tastiera: tocca l'orso per copiare la sillaba.");
    return;
  }
  if (L.completed || !L.selectedTile) {
    if (!L.selectedTile && !slot.classList.contains("prefilled")) {
      setMascot("Prima scegli una tessera, poi tocca la casella.");
    }
    return;
  }
  const sel = L.selectedTile;
  tryPlace(sel.tile, sel.data, slot);
  L.selectedTile = null;
  $$(".tile.selected").forEach(n => n.classList.remove("selected"));
}

/* --- drag con Pointer Events (funziona con mouse, dito, penna) ---
   ATTENZIONE: qui NON si parla. Un tap produce pointerdown *seguito* da
   click: se entrambi chiamassero speak(), la sillaba verrebbe letta due
   volte (era il bug delle «sillabe doppie»). Il suono parte dal click
   per il tap e da onDragMove quando il trascinamento comincia davvero. */
let drag = null;

/**
 * Inizio del trascinamento. `area` vale "level" (default) oppure "words":
 * serve a scegliere il gestore giusto al rilascio.
 */
function startDrag(e, tile, data, area) {
  const scope = area || "level";
  if (scope === "level" && levelWriteLocked()) return;
  const done = scope === "words" ? W.completed : L.completed;
  if (done) return;
  if (e.pointerType === "mouse" && e.button !== 0) return;
  drag = {
    tile, data, area: scope,
    startX: e.clientX, startY: e.clientY, moved: false, ghost: null, pointerId: e.pointerId
  };
  tile.setPointerCapture && tile.setPointerCapture(e.pointerId);
  document.addEventListener("pointermove", onDragMove);
  document.addEventListener("pointerup", onDragEnd);
  document.addEventListener("pointercancel", onDragEnd);
}

function onDragMove(e) {
  if (!drag) return;
  const dx = e.clientX - drag.startX, dy = e.clientY - drag.startY;
  if (!drag.moved && Math.hypot(dx, dy) < 7) return;
  if (!drag.moved) {
    drag.moved = true;
    const rect = drag.tile.getBoundingClientRect();
    const ghost = drag.tile.cloneNode(true);
    ghost.classList.add("ghost");
    ghost.classList.remove("selected");
    ghost.style.width = rect.width + "px";
    ghost.style.height = rect.height + "px";
    // il fantasma è agganciato al body, fuori dallo zoom dell'app: si scala a
    // mano, altrimenti in una schermata ridotta il suo testo sembra enorme
    ghost.style.transform = `translate(-50%,-50%) scale(${(1.06 * (window.__fitZoom || 1)).toFixed(3)})`;
    document.body.appendChild(ghost);
    drag.ghost = ghost;
    drag.offsetX = drag.startX - rect.left;
    drag.offsetY = drag.startY - rect.top;
    drag.tile.classList.add("dragging");
    document.body.style.cursor = "grabbing";
    // il trascinamento è iniziato davvero: qui parte l'unico suono della
    // tessera (il click non arriva, perché il dito si è mosso)
    fx("click");
    const parolaDrag = drag.area === "words" ? currentWord().word
      : drag.area === "level" ? parolaDiSillabaLivello(currentLevel(), drag.data.text)
      : drag.area === "syll" ? (currentSyll() && currentSyll().say) || "" : "";
    speak(drag.data.text, { group: "syl", parola: parolaDrag,
      rate: Math.max(0.6, settings.rate - 0.2) });
  }
  if (drag.ghost) {
    // misura reale (zoom compreso), così il fantasma resta sotto il dito
    const g = drag.ghost.getBoundingClientRect();
    drag.ghost.style.left = (e.clientX - drag.offsetX + g.width / 2) + "px";
    drag.ghost.style.top = (e.clientY - drag.offsetY + g.height / 2) + "px";
  }
  $$(".slot.drop-hover").forEach(s => s.classList.remove("drop-hover"));
  const target = slotNear(e.clientX, e.clientY);
  if (target && !target.disabled) target.classList.add("drop-hover");
}

function slotAt(x, y) {
  const node = document.elementFromPoint(x, y);
  return node ? node.closest(".slot") : null;
}

/* Casella più vicina al puntatore, anche a qualche decina di pixel di
   distanza: il rilascio non deve chiedere precisione da cecchino. Si
   preferisce sempre la casella sotto il dito; se non c'è, si prende la
   casella libera più vicina entro un margine generoso. */
function slotNear(x, y, raggio) {
  const direct = slotAt(x, y);
  if (direct && !direct.disabled) return direct;
  const max = raggio || 48;
  let best = null, bestD = max;
  document.querySelectorAll(".slot").forEach(s => {
    if (s.disabled || s.classList.contains("filled") || s.offsetParent === null) return;
    const r = s.getBoundingClientRect();
    if (!r.width) return;
    const dx = Math.max(r.left - x, 0, x - r.right);
    const dy = Math.max(r.top - y, 0, y - r.bottom);
    const d = Math.hypot(dx, dy);
    if (d < bestD) { bestD = d; best = s; }
  });
  return best;
}

function onDragEnd(e) {
  document.removeEventListener("pointermove", onDragMove);
  document.removeEventListener("pointerup", onDragEnd);
  document.removeEventListener("pointercancel", onDragEnd);
  if (!drag) return;
  const d = drag;
  drag = null;
  document.body.style.cursor = "";
  if (d.ghost) d.ghost.remove();
  d.tile.classList.remove("dragging");
  $$(".slot.drop-hover").forEach(s => s.classList.remove("drop-hover"));

  if (!d.moved) return; // è stato un tap: gestisce il click
  const slot = slotNear(e.clientX, e.clientY);
  if (slot && !slot.disabled) {
    if (d.area === "words") tryPlaceWord(d.tile, d.data, slot);
    else tryPlace(d.tile, d.data, slot);
  } else {
    // fuori da uno slot: la tessera torna al suo posto
    d.tile.classList.add("shake-anim");
    setTimeout(() => d.tile.classList.remove("shake-anim"), 420);
    if (d.area === "words") $("#wordsMascotText").textContent = "Il pezzo è tornato al suo posto: prova in una casella.";
    else setMascot("La tessera è tornata al suo posto: prova in una casella.");
  }
}

/* --- collocazione e verifica --- */
function tryPlace(tileEl, data, slotEl) {
  if (levelWriteLocked()) return;
  if (!slotEl || slotEl.disabled || L.completed) return;
  const idx = Number(slotEl.dataset.index);
  const slot = L.slots[idx];
  if (!slot || slot.filled) {
    slotEl.classList.add("shake");
    setTimeout(() => slotEl.classList.remove("shake"), 400);
    setMascot("Questa casella è già occupata: scegline un'altra.");
    return;
  }
  if (slot.syllable.toLowerCase() === data.text.toLowerCase()) {
    placeSyllable(slotEl, slot, data);
  } else {
    L.mistakes++;
    fx("wrong");
    slotEl.classList.add("shake");
    setTimeout(() => slotEl.classList.remove("shake"), 420);
    tileEl.classList.add("shake-anim");
    setTimeout(() => tileEl.classList.remove("shake-anim"), 420);
    setMascot(`«${data.text}» non va bene qui. Riascolta la sillaba e riprova.`);
    announce(`Sbagliato: la sillaba ${data.text} non va in questa casella.`);
    speak("Riprova", { group: "ui", rate: 1 });
  }
}

function placeSyllable(slotEl, slot, data) {
  slotEl.textContent = slot.syllable;
  slotEl.classList.remove("show-copy");
  delete slotEl.dataset.copy;
  slotEl.classList.add("filled");
  microBurst(slotEl);
  slotEl.setAttribute("aria-label", `Casella ${slot.pos + 1}: ${slot.syllable}`);
  slot.filled = true;
  data.used = true;
  const tile = $$(".tile").find(t => t.dataset.tile === String(L.tiles.indexOf(data)));
  if (tile) { flyTile(tile, slotEl); tile.remove(); }
  fx("place");
  const ctxSlot = contestoParolaLivello(currentLevel(), slot.index);
  speak(slot.syllable, { group: "syl", parola: ctxSlot.parola, posizione: ctxSlot.posizione, rate: Math.max(0.6, settings.rate - 0.15) });
  setMascot(`Bravo! «${slot.syllable}» è al posto giusto.`);
  updateProgressText();
  checkCompletion();
}

function checkCompletion() {
  const allDone = L.slots.every(s => s.filled);
  if (!allDone || L.completed) return;
  if (TYPE.active && TYPE.area === "level" && !TYPE.done) return;
  completeLevel();
}

function completeLevel() {
  if (L.completed) return;
  L.completed = true;
  const lvl = currentLevel();
  $$(".slot.filled").forEach(s => s.classList.add("done"));
  fx("win");
  const tv = document.querySelector(".tv");
  if (tv) tv.classList.add("complete");
  const seconds = Math.round((Date.now() - L.startedAt) / 1000);
  const stars = L.mistakes === 0 ? 3 : L.mistakes <= 2 ? 2 : 1;
  confetti(stars);
  const prev = progress.levels[lvl.id];
  if (!prev || stars > prev.stars) {
    progress.levels[lvl.id] = { stars, mistakes: L.mistakes, seconds, date: new Date().toISOString() };
  } else {
    prev.mistakes = Math.min(prev.mistakes ?? 99, L.mistakes);
  }
  saveJSON(STORE_KEY, progress);

  /* Prima si leggono tutte le sillabe inserite, poi compare la schermata
     con il livello successivo: la voce non viene mai tagliata. */
  const thisLevel = lvl;
  setTimeout(() => {
    speakSyllables(thisLevel.syllables, {
      onend: () => {
        if (!L.completed || currentLevel() !== thisLevel) return;
        if (!document.querySelector("#screen-level").classList.contains("active")) return;
        showResults(stars, seconds);
      }
    });
  }, 260);
}
