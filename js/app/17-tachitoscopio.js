"use strict";

/* ------------------------------------------------------------------
   17. TACHITOSCOPIO — percorso autonomo di attenzione visiva e lessico
   ------------------------------------------------------------------ */
const TACHY_PROGRESS_KEY = "sillabe.tachitoscopio.v1";
const TACHY_SETTINGS_KEY = "sillabe.tachitoscopio.settings.v1";
const TACHY_DEFAULTS = {
  kind: "words", activity: "recognize", timing: "manual", prompt: "after",
  cue: "focus", count: "10", wordSet: "all", audio: true, preset: ""
};
const TACHY_PRESETS = {
  lexicon: { activity: "picture", wordSet: "simple" },
  plain: { prompt: "off", audio: false },
  sounds: { kind: "syllables", prompt: "before" }
};
const TACHY_FIELDS = {
  kind: "#tachyKind", activity: "#tachyActivity", timing: "#tachyTiming",
  prompt: "#tachyPrompt", cue: "#tachyCue", count: "#tachyCount",
  wordSet: "#tachyWordSet", preset: "#tachyPreset"
};
const TACHY_SHORT_WORDS = {
  ape: ["a", "pe"], mela: ["me", "la"], sole: ["so", "le"], luna: ["lu", "na"],
  pane: ["pa", "ne"], casa: ["ca", "sa"], dado: ["da", "do"], faro: ["fa", "ro"]
};
const TACHY_PICTURE_DESCRIPTIONS = {
  ape: "Insetto giallo a strisce nere con le ali, sopra i fiori.",
  mela: "Frutto rosso rotondo con un picciolo e una foglia.",
  sole: "Disco luminoso giallo con raggi, in cielo.",
  luna: "Disco chiaro con crateri nel cielo notturno.",
  pane: "Pagnotta dorata con tagli sulla crosta, sul tavolo.",
  casa: "Edificio con tetto rosso, porta e finestre.",
  dado: "Piccolo cubo bianco con pallini rossi sulle facce.",
  faro: "Torre a strisce sulla costa che illumina il mare.",
  gatto: "Felino arancione con baffi e coda, seduto sul prato.",
  cane: "Animale domestico marrone con orecchie pendenti, vicino a un osso.",
  pesce: "Animale arancione con pinne che nuota sott’acqua.",
  rana: "Anfibio verde con grandi occhi, sulla superficie dello stagno.",
  topo: "Piccolo roditore grigio con orecchie tonde, vicino al formaggio.",
  fiore: "Corolla rosa con centro giallo su uno stelo verde.",
  palla: "Giocattolo sferico rosso, arancione e giallo sul prato.",
  treno: "Locomotiva rossa che traina un vagone verde sui binari.",
  nave: "Imbarcazione con due vele sul mare.",
  libro: "Pagine rilegate e aperte sul pavimento, vicino a uno scaffale.",
  ombrello: "Cupola rossa con manico che ripara dalla pioggia.",
  campana: "Oggetto dorato appeso, con batacchio, che oscilla per suonare."
};
const TACHY = {
  items: [],
  index: 0,
  correct: 0,
  assisted: 0,
  assistedFirstTry: 0,
  retried: 0,
  skipped: 0,
  helped: false,
  audioRequest: 0,
  answered: false,
  exposed: false,
  mistakes: 0,
  timer: null,
  config: null,
  selected: []
};

function tachyIllustration(item, image = $("#tachyImage")) {
  image.src = FigureCAA.cerca(item.anchor)[0]?.src || (typeof item.img === "string"
    ? item.img : `illustrations/${String(item.img).padStart(2, "0")}.png`);
  let alt = TACHY_PICTURE_DESCRIPTIONS[item.anchor] || item.descrizione || `Figura di ${item.anchor}`;
  if (alt.length <= 10) alt = `Illustrazione: ${alt}`;
  image.alt = alt;
  image.hidden = false;
}

/* Le 20 parole illustrate del laboratorio restano in testa; vi si aggiungono
   le parole del Viaggio con la loro sillabazione e il loro disegno. Il
   repertorio delle lettere e delle sillabe cresce di conseguenza. */
function tachyViaggioWords() {
  const D = window.ViaggioDati;
  if (!D) return [];
  const U = window.UnitaApprendimento;
  const unitaDi = w => {
    if (!U) return null;
    const du = D.unita(w.sillabaIniziale);
    return du ? U.unitaDiFamiglia(du.famiglia) : null;
  };
  return D.PAROLE.filter(w => w.immagine && w.immagine.src).map(w => ({
    target: w.testo.toLowerCase(), anchor: w.testo.toLowerCase(),
    img: w.immagine.src, descrizione: w.alt || w.testo,
    units: w.sillabe.map(s => s.toLowerCase()), type: "word",
    wordSet: w.sillabe.length <= 2 ? "simple" : "complex",
    unita: unitaDi(w)
  }));
}

function tachyDataset(kind) {
  if (kind === "words") {
    const lab = WORDS.map(w => ({
      target: w.word.toLowerCase(), anchor: w.word.toLowerCase(), img: w.img,
      units: TACHY_SHORT_WORDS[w.word] || w.units, type: "word",
      wordSet: /^(gatto|pesce|fiore|palla|treno|libro|ombrello|campana)$/.test(w.word) ? "complex" : "simple"
    }));
    const seen = new Set(lab.map(w => w.target));
    return lab.concat(tachyViaggioWords().filter(w => !seen.has(w.target)));
  }
  if (kind === "syllables") {
    const seen = new Set();
    return tachyDataset("words").flatMap(word => (word.units || []).map(unit => ({
      target: unit, anchor: word.anchor, img: word.img, type: "syllable"
    }))).filter(item => {
      if (!item.target || seen.has(item.target)) return false;
      seen.add(item.target);
      return true;
    });
  }
  const seen = new Set();
  return tachyDataset("words").map(w => ({
    target: Array.from(w.target)[0],
    anchor: w.anchor, img: w.img, units: [Array.from(w.target)[0]],
    type: "letter"
  })).filter(item => {
    if (!item.target || seen.has(item.target)) return false;
    seen.add(item.target);
    return true;
  });
}

function tachyNormalize(value) {
  return String(value || "").trim().toLocaleLowerCase("it")
    .normalize("NFC")
    .replace(/[’‘]/g, "'");
}

function tachyActivityChanged() {
  const kind = $("#tachyKind").value;
  const activity = $("#tachyActivity");
  if (kind !== "words" && ["picture", "build"].includes(activity.value)) {
    activity.value = "recognize";
  }
  $("#tachyActivityNote").textContent = ({
    recognize: "Lo stimolo appare per il tempo scelto; poi puoi riconoscerlo fra alcune opzioni.",
    picture: "Guarda l’immagine e scegli la parola corrispondente.",
    recall: "Guarda le lettere, la sillaba o la parola. Poi scrivi ciò che hai visto.",
    build: "Dopo l’esposizione, ricostruisci la parola scegliendo le sue parti nell’ordine."
  })[activity.value];
  const pictureMode = activity.value === "picture";
  ["#tachyTiming", "#tachyPrompt", "#tachyCue"].forEach(selector => { $(selector).disabled = pictureMode; });
  $("#tachyWordSet").disabled = kind !== "words";
  activity.querySelector('option[value="picture"]').disabled = kind !== "words";
  activity.querySelector('option[value="build"]').disabled = kind !== "words";
}

function tachyReadSettings() {
  const config = Object.fromEntries(Object.entries(TACHY_FIELDS).map(([key, selector]) => [key, $(selector).value]));
  return { ...config, audio: $("#tachyAudio").checked };
}

function tachyApplySettings(config) {
  for (const [key, selector] of Object.entries(TACHY_FIELDS)) {
    const select = $(selector);
    select.value = Array.from(select.options).some(option => option.value === config[key])
      ? config[key] : TACHY_DEFAULTS[key];
  }
  $("#tachyAudio").checked = typeof config.audio === "boolean" ? config.audio : TACHY_DEFAULTS.audio;
  tachyActivityChanged();
}

function tachyStart(selezione) {
  tachyActivityChanged();
  TACHY.config = tachyReadSettings();
  const { kind, wordSet, count } = TACHY.config;
  const allItems = tachyDataset(kind).filter(item => kind !== "words" || wordSet === "all" || item.wordSet === wordSet);
  TACHY.items = Array.isArray(selezione) ? selezione.slice() : shuffleArr(allItems).slice(0, Number(count));
  if (window.AvventuraStore?.profilo().calma || window.AvventuraStore?.profilo().bloccoTempo) TACHY.config.timing="manual";
  TACHY.ripasso=[];
  if (!TACHY.items.length) return;
  TACHY.index = 0;
  TACHY.correct = 0;
  TACHY.assisted = 0;
  TACHY.assistedFirstTry = 0;
  TACHY.retried = 0;
  TACHY.skipped = 0;
  $("#tachySetup").hidden = true;
  $("#tachySummary").hidden = true;
  $("#tachySession").hidden = false;
  tachyRenderTrial();
}

function tachyRenderTrial() {
  clearTimeout(TACHY.timer);
  TACHY.answered = false;
  TACHY.exposed = false;
  TACHY.mistakes = 0;
  TACHY.helped = false;
  TACHY.selected = [];
  const item = TACHY.items[TACHY.index];
  const config = TACHY.config;
  const prompt = $("#tachyPromptCard");
  const promptImage = $("#tachyPromptImage");
  const image = $("#tachyImage");
  const stimulus = $("#tachyStimulus");
  const response = $("#tachyResponse");
  const feedback = $("#tachyFeedback");
  const continueBtn = $("#tachyContinueBtn");
  $("#tachyProgress").textContent = `Prova ${TACHY.index + 1} di ${TACHY.items.length}`;
  $("#tachySessionHeading").textContent =
    config.activity === "picture" ? "Guarda l’immagine" :
      config.activity === "recall" ? "Osserva e ricorda" :
        config.activity === "build" ? "Guarda la parola" : "Guarda e riconosci";
  $("#tachyPromptSymbol").textContent = ({
    focus: "👁️", guide: "🔤", countdown: "3 · 2 · 1", none: ""
  })[config.cue];
  if (config.activity === "picture") $("#tachyPromptSymbol").textContent = "🖼️";
  $("#tachyPromptText").textContent = config.activity === "picture"
    ? "Guarda l’immagine e scegli la parola corrispondente."
    : config.cue === "guide" ? `Parola guida: ${item.anchor}`
      : config.cue === "countdown" ? "3 · 2 · 1. Premi il pulsante quando vuoi."
        : config.cue === "none" ? "Premi il pulsante quando vuoi."
          : "Occhi sullo stimolo. Premi il pulsante quando sei pronto.";
  promptImage.hidden = true;
  image.hidden = true;
  stimulus.textContent = "";
  stimulus.removeAttribute("aria-label");
  response.hidden = true;
  response.innerHTML = "";
  feedback.textContent = "";
  $("#tachyListenBtn").hidden = !config.audio;
  continueBtn.hidden = false;
  $("#tachyRepeatBtn").hidden = true;
  $("#tachySkipBtn").hidden = false;
  continueBtn.textContent = config.activity === "picture" ? "Mostra le scelte" : "Mostra lo stimolo";

  if (config.activity === "picture" || config.prompt === "before") {
    tachyIllustration(item, promptImage);
  }
  if (config.prompt === "always" && config.activity !== "picture") tachyIllustration(item);
  prompt.hidden = config.cue === "none" && promptImage.hidden;
  continueBtn.focus();
}

function tachyExpose() {
  const item = TACHY.items[TACHY.index];
  if (!item) return;
  clearTimeout(TACHY.timer);
  TACHY.selected = [];
  $("#tachyResponse").hidden = true;
  $("#tachyResponse").replaceChildren();
  $("#tachyFeedback").textContent = "";
  $("#tachyRepeatBtn").hidden = true;
  $("#tachyContinueBtn").hidden = false;
  if (TACHY.config.activity === "picture") {
    tachyShowResponse();
    return;
  }
  TACHY.exposed = true;
  $("#tachyPromptCard").hidden = true;
  $("#tachyImage").hidden = TACHY.config.prompt !== "always";
  $("#tachyStimulus").textContent = item.target;
  $("#tachyStimulus").setAttribute("aria-label", `Stimolo: ${item.target}`);
  $("#tachyContinueBtn").textContent = "Nascondi e rispondi";
  $("#tachyContinueBtn").focus();
  if (TACHY.config.timing === "manual") {
    return;
  }
  const ms = Number(TACHY.config.timing);
  TACHY.timer = setTimeout(tachyShowResponse, ms);
}

function tachyDistractors(item) {
  const pool = TACHY.unitId && Array.isArray(TACHY.poolTargets) && TACHY.poolTargets.length >= 4
    ? TACHY.poolTargets.slice()
    : tachyDataset(TACHY.config.kind).map(entry => entry.target);
  const candidates = shuffleArr(pool.filter(target => target !== item.target));
  candidates.sort((a, b) => Math.abs(a.length - item.target.length) - Math.abs(b.length - item.target.length));
  return shuffleArr([item.target, ...candidates.slice(0, 3)]);
}

function tachyShowResponse() {
  clearTimeout(TACHY.timer);
  TACHY.exposed = false;
  const item = TACHY.items[TACHY.index];
  $("#tachyStimulus").textContent = "";
  $("#tachyStimulus").removeAttribute("aria-label");
  $("#tachyPromptCard").hidden = false;
  $("#tachyPromptSymbol").textContent = TACHY.config.activity === "picture" ? "🖼️" : "💭";
  $("#tachyPromptText").textContent = TACHY.config.activity === "picture"
    ? "Scegli la parola che corrisponde all’immagine."
    : TACHY.config.activity === "recall" ? "Scrivi ciò che hai visto." :
      TACHY.config.activity === "build" ? "Ricostruisci la parola con le sue parti." :
        "Quale stimolo hai visto?";
  $("#tachyPromptImage").hidden = true;
  if (TACHY.config.prompt === "after" || TACHY.config.activity === "picture") {
    tachyIllustration(item);
  } else if (TACHY.config.prompt !== "always") {
    $("#tachyImage").hidden = true;
  }
  const response = $("#tachyResponse");
  response.hidden = false;
  response.innerHTML = "";
  $("#tachyFeedback").textContent = "";
  $("#tachyContinueBtn").hidden = true;
  $("#tachyRepeatBtn").hidden = TACHY.config.activity === "picture";
  response.setAttribute("aria-label", $("#tachyPromptText").textContent);

  if (TACHY.config.activity === "recall") {
    const form = document.createElement("form");
    form.className = "tachy-recall-form";
    const input = document.createElement("input");
    input.id = "tachyAnswer";
    input.type = "text";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.setAttribute("autocapitalize", "off");
    input.setAttribute("aria-label", "Scrivi lo stimolo che hai visto");
    input.placeholder = "Scrivi qui";
    const submit = document.createElement("button");
    submit.className = "btn primary";
    submit.type = "submit";
    submit.textContent = "Verifica";
    form.append(input, submit);
    form.addEventListener("submit", e => {
      e.preventDefault();
      tachyCheck(input.value);
    });
    response.appendChild(form);
    response.tabIndex = -1;
    response.focus();
    return;
  }
  if (TACHY.config.activity === "build") {
    tachyRenderBuild(item, response);
    response.querySelector("button").focus();
    return;
  }
  const choices = tachyDistractors(item);
  const grid = document.createElement("div");
  grid.className = "tachy-choices";
  choices.forEach(choice => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "tachy-choice";
    button.textContent = choice;
    button.addEventListener("click", () => tachyCheck(choice));
    grid.appendChild(button);
  });
  response.appendChild(grid);
  grid.firstElementChild.focus();
}

function tachyRenderBuild(item, response) {
  const expected = item.units.length ? item.units : Array.from(item.target);
  const built = document.createElement("div");
  built.className = "tachy-built";
  built.setAttribute("aria-label", "Parola ricostruita finora");
  built.textContent = TACHY.selected.map(entry => entry.part).join("");
  const choices = document.createElement("div");
  choices.className = "tachy-choices";
  shuffleArr(expected.map((part, index) => ({ part, index }))).forEach(({ part, index }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "tachy-choice";
    button.textContent = part;
    button.dataset.partIndex = String(index);
    button.addEventListener("click", () => {
      if (button.disabled || TACHY.answered) return;
      button.disabled = true;
      TACHY.selected.push({ part, index });
      built.textContent = TACHY.selected.map(entry => entry.part).join("");
      if (TACHY.selected.length === expected.length) {
        tachyCheck(TACHY.selected.map(entry => entry.part).join(""));
      }
      if (!TACHY.answered) (choices.querySelector("button:not(:disabled)") || undo).focus();
    });
    choices.appendChild(button);
  });
  const undo = document.createElement("button");
  undo.type = "button";
  undo.className = "btn ghost";
  undo.textContent = "Cancella l’ultima parte";
  undo.addEventListener("click", () => {
    if (TACHY.answered || !TACHY.selected.length) return;
    const last = TACHY.selected.pop();
    built.textContent = TACHY.selected.map(entry => entry.part).join("");
    const button = Array.from(choices.children).find(node => Number(node.dataset.partIndex) === last.index);
    if (button) button.disabled = false;
  });
  response.append(built, choices, undo);
}

function tachyCheck(value) {
  const item = TACHY.items[TACHY.index];
  if (!item || TACHY.answered) return;
  if (!String(value).trim()) {
    $("#tachyFeedback").textContent = "Scrivi una risposta, oppure salta la prova.";
    return;
  }
  if (tachyNormalize(value) !== tachyNormalize(item.target)) {
    TACHY.mistakes++;
    $("#tachyFeedback").textContent = "Non è questa. Puoi riprovare, rivedere lo stimolo o chiedere aiuto.";
    const retry = $("#tachyResponse").querySelector("input");
    if (retry) retry.focus();
    return;
  }
  TACHY.answered = true;
  tachyIllustration(item);
  if (TACHY.helped) {
    TACHY.assisted++;
    if (!TACHY.mistakes) TACHY.assistedFirstTry++;
  }
  else if (TACHY.mistakes) TACHY.retried++;
  else TACHY.correct++;
  $("#tachyFeedback").textContent = `Sì, ${item.target}. ${item.anchor !== item.target ? `La parola-immagine è ${item.anchor}.` : "Ben riconosciuta."}`;
  $("#tachyContinueBtn").hidden = false;
  $("#tachyContinueBtn").textContent = TACHY.index + 1 >= TACHY.items.length
    ? "Vedi il riepilogo" : "Prossima prova";
  $("#tachyListenBtn").hidden = !TACHY.config.audio;
  $("#tachyResponse").querySelectorAll("button, input").forEach(control => { control.disabled = true; });
  $("#tachyRepeatBtn").hidden = true;
  $("#tachySkipBtn").hidden = true;
  $("#tachyContinueBtn").focus();
}

function tachySpeak() {
  const item = TACHY.items[TACHY.index];
  if (!item) return;
  if (!TACHY.answered) TACHY.helped = true;
  const request = ++TACHY.audioRequest;
  const isCurrent = () => L.screen === "tachy" && request === TACHY.audioRequest;
  if (item.type === "letter") {
    speak(item.target, { group: "syl", parola: item.anchor, posizione: 0 });
  } else {
    speak(item.target, { group: item.type === "word" ? "parole" : "syl", isCurrent });
  }
}

function tachyStopTrial() {
  clearTimeout(TACHY.timer);
  TACHY.audioRequest++;
  FonemiAudio?.stopPhoneme();
  stopAudio();
}

function tachyNextTrial() {
  if (TACHY.mistakes || TACHY.helped || !TACHY.answered) (TACHY.ripasso ||= []).push(TACHY.items[TACHY.index]);
  tachyStopTrial();
  TACHY.index++;
  if (TACHY.index >= TACHY.items.length) tachyFinish();
  else tachyRenderTrial();
}

function tachyAdvance() {
  if (TACHY.answered) {
    tachyNextTrial();
    return;
  }
  if (TACHY.exposed) tachyShowResponse();
  else tachyExpose();
}

function tachyFinish() {
  tachyStopTrial();
  $("#tachySession").hidden = true;
  $("#tachySummary").hidden = false;
  const trials = TACHY.correct + TACHY.assisted + TACHY.retried + TACHY.skipped;
  const firstTry = TACHY.correct + TACHY.assistedFirstTry;
  $("#tachySummaryText").textContent =
    `Al primo tentativo senza aiuti: ${TACHY.correct}. Dopo un nuovo tentativo: ${TACHY.retried}. Con aiuto: ${TACHY.assisted}. Prove saltate: ${TACHY.skipped}.`;
  if (trials) {
    const saved = loadJSON(TACHY_PROGRESS_KEY, { sessions: 0, trials: 0, firstTryCorrect: 0, best: 0 });
    saved.sessions++;
    saved.trials += trials;
    saved.firstTryCorrect += firstTry;
    saved.best = Math.max(saved.best, Math.round(firstTry / trials * 100));
    saveJSON(TACHY_PROGRESS_KEY, saved);
  }
  if (TACHY.unitId && window.UnitaDebug && trials) {
    window.UnitaDebug.onTachistoDone(TACHY.unitId, {
      trials, firstTry, correct: TACHY.correct, retried: TACHY.retried,
      assisted: TACHY.assisted, skipped: TACHY.skipped
    });
    $("#tachyAgainBtn").textContent = "Torna all'unità";
  } else {
    $("#tachyAgainBtn").textContent = "Fai un altro percorso";
  }
  const ripeti=$("#tachyReview");
  ripeti.hidden=!!TACHY.unitId || !TACHY.ripasso?.length;
  ripeti.onclick=()=>tachyStart(TACHY.ripasso);
  $("#tachySummaryTitle").focus();
}

function tachyResetToSetup() {
  tachyStopTrial();
  TACHY.unitId = null;
  TACHY.poolTargets = null;
  $("#tachySession").hidden = true;
  $("#tachySummary").hidden = true;
  $("#tachySetup").hidden = false;
  $("#tachyAgainBtn").textContent = "Fai un altro percorso";
}

function tachyGoHome() {
  tachyResetToSetup();
  const daPercorsi = !!window.__tachyFromPercorsi && window.PercorsiDebug;
  window.__tachyFromPercorsi = false;
  if (daPercorsi) {
    PercorsiDebug.riapriDopoTachy();
  } else {
    showScreen("home");
    const b = $("#tachyOpenBtn");
    if (b) b.focus();
  }
}

/* Sessione di «Occhio veloce» legata a una unità: stesso motore, stesse
   regole di sicurezza, ma con il preset e il dataset dell'unità. */
function tachyAvviaDaUnita(unitId) {
  const UA = window.UnitaApprendimento;
  if (!UA) return false;
  const preset = UA.tachistoPresetDaUnita(unitId);
  if (!preset) return false;
  tachyApplySettings(Object.assign({}, TACHY_DEFAULTS, preset));
  TACHY.config = Object.assign({}, TACHY_DEFAULTS, preset, { audio: true });
  TACHY.unitId = unitId;
  const count = Number(TACHY.config.count) || 5;
  let pool = (window.UnitaDebug && typeof window.UnitaDebug.itemsTachisto === "function")
    ? window.UnitaDebug.itemsTachisto(unitId)
    : tachyDataset(TACHY.config.kind);
  if (!pool || !pool.length) pool = tachyDataset(TACHY.config.kind);
  /* Se l'unità ha pochi stimoli, si completa con il repertorio generale:
     il numero di prove scelto dall'unità resta quello. */
  if (pool && pool.length < count && typeof tachyDataset === "function") {
    const visti = new Set(pool.map(item => item.target));
    pool = pool.concat(tachyDataset(TACHY.config.kind).filter(item => !visti.has(item.target)));
  }
  if (!pool || !pool.length) { TACHY.unitId = null; return false; }
  TACHY.poolTargets = pool.map(item => item.target);
  TACHY.items = shuffleArr(pool).slice(0, count);
  TACHY.index = 0;
  TACHY.correct = 0;
  TACHY.assisted = 0;
  TACHY.assistedFirstTry = 0;
  TACHY.retried = 0;
  TACHY.skipped = 0;
  $("#tachyAgainBtn").textContent = "Fai un altro percorso";
  $("#tachySetup").hidden = true;
  $("#tachySummary").hidden = true;
  $("#tachySession").hidden = false;
  showScreen("tachy");
  tachyRenderTrial();
  return true;
}
window.tachyAvviaDaUnita = tachyAvviaDaUnita;

function initTachitoscopio() {
  const openBtn = $("#tachyOpenBtn");
  if (openBtn) openBtn.addEventListener("click", () => {
    tachyResetToSetup();
    showScreen("tachy");
    $("#tachyPreset").focus();
  });
  ["tachyHomeBtn", "tachyCloseBtn", "tachyFooterHomeBtn"].forEach(id =>
    $("#" + id).addEventListener("click", tachyGoHome));
  $("#tachyPreset").addEventListener("change", event => {
    const preset = event.target.value;
    if (preset) tachyApplySettings({ ...TACHY_DEFAULTS, ...TACHY_PRESETS[preset], preset });
    saveJSON(TACHY_SETTINGS_KEY, tachyReadSettings());
  });
  $("#tachySetup").addEventListener("change", event => {
    if (event.target.id === "tachyPreset") return;
    $("#tachyPreset").value = "";
    tachyActivityChanged();
    saveJSON(TACHY_SETTINGS_KEY, tachyReadSettings());
  });
  $("#tachyDefaultsBtn").addEventListener("click", () => {
    tachyApplySettings(TACHY_DEFAULTS);
    saveJSON(TACHY_SETTINGS_KEY, TACHY_DEFAULTS);
    announce("Impostazioni iniziali ripristinate.");
  });
  $("#tachyStartBtn").addEventListener("click", tachyStart);
  $("#tachySceneBtn").onclick=()=>AvventuraAttivita.apriTachitoscopio(tachyReadSettings());
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden && L.screen==="tachy" && TACHY.exposed && !TACHY.answered) {
      tachyStopTrial(); tachyShowResponse();
    }
  });
  $("#tachyContinueBtn").addEventListener("click", tachyAdvance);
  $("#tachyListenBtn").addEventListener("click", tachySpeak);
  $("#tachyRepeatBtn").addEventListener("click", () => {
    TACHY.helped = true;
    tachyExpose();
  });
  $("#tachySkipBtn").addEventListener("click", () => {
    TACHY.skipped++;
    tachyNextTrial();
  });
  $("#tachyExitBtn").addEventListener("click", tachyFinish);
  $("#tachyAgainBtn").addEventListener("click", () => {
    if (TACHY.unitId && window.UnitaDebug) {
      const uid = TACHY.unitId;
      TACHY.unitId = null;
      TACHY.poolTargets = null;
      tachyStopTrial();
      window.UnitaDebug.tornaDaTachisto(uid);
      return;
    }
    tachyResetToSetup();
    $("#tachyPreset").focus();
  });
  tachyApplySettings(loadJSON(TACHY_SETTINGS_KEY, TACHY_DEFAULTS));
}

initTachitoscopio();
