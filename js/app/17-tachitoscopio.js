"use strict";

/* ------------------------------------------------------------------
   17. TACHITOSCOPIO — percorso autonomo di attenzione visiva e lessico
   ------------------------------------------------------------------ */
const TACHY_PROGRESS_KEY = "sillabe.tachitoscopio.v1";
const TACHY = {
  items: [],
  index: 0,
  correct: 0,
  answered: false,
  exposed: false,
  mistakes: 0,
  timer: null,
  config: null,
  selected: []
};

function tachyIllustration(item) {
  const image = $("#tachyImage");
  if (!image || !item || !item.img) return;
  image.src = `illustrations/${String(item.img).padStart(2, "0")}.png`;
  image.alt = `Immagine associata a ${item.anchor || item.target}`;
  image.hidden = false;
}

function tachyDataset(kind) {
  if (kind === "words") {
    return WORDS.map(w => ({
      target: w.word.toLowerCase(), anchor: w.word.toLowerCase(), img: w.img,
      units: w.units.slice(), type: "word"
    }));
  }
  if (kind === "syllables") {
    const seen = new Set();
    return WORDS.flatMap(w => w.units.map(unit => ({
      target: unit.toLowerCase(), anchor: w.word.toLowerCase(), img: w.img,
      units: [unit.toLowerCase()], type: "syllable"
    }))).filter(item => {
      if (seen.has(item.target)) return false;
      seen.add(item.target);
      return true;
    });
  }
  const seen = new Set();
  return WORDS.map(w => ({
    target: Array.from(w.word.toLowerCase())[0],
    anchor: w.word.toLowerCase(), img: w.img, units: [Array.from(w.word.toLowerCase())[0]],
    type: "letter"
  })).filter(item => {
    if (seen.has(item.target)) return false;
    seen.add(item.target);
    return true;
  });
}

function tachyNormalize(value) {
  return String(value || "").trim().toLocaleLowerCase("it")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[’‘]/g, "'");
}

function tachyActivityChanged() {
  const kind = $("#tachyKind").value;
  const activity = $("#tachyActivity");
  const pictureMode = activity.value === "picture";
  const buildMode = activity.value === "build";
  if (kind !== "words" && (pictureMode || buildMode)) {
    activity.value = "recognize";
  }
  $("#tachyActivityNote").textContent = ({
    recognize: "Lo stimolo appare per il tempo scelto; poi puoi riconoscerlo fra alcune opzioni.",
    picture: "Guarda l’immagine con la sua parola-guida e scegli la parola corrispondente.",
    recall: "Osserva lo stimolo e poi richiamalo scrivendolo. La tastiera sullo schermo resta disponibile.",
    build: "Dopo l’esposizione, ricostruisci la parola scegliendo le sue parti nell’ordine."
  })[activity.value];
  $("#tachyTiming").disabled = pictureMode;
  activity.querySelector('option[value="picture"]').disabled = kind !== "words";
  activity.querySelector('option[value="build"]').disabled = kind !== "words";
}

function tachyStart() {
  clearTimeout(TACHY.timer);
  const kind = $("#tachyKind").value;
  const activity = $("#tachyActivity").value;
  TACHY.config = {
    kind, activity, timing: $("#tachyTiming").value,
    prompt: $("#tachyPrompt").value,
    cue: $("#tachyCue").value,
    count: Number($("#tachyCount").value),
    audio: $("#tachyAudio").checked
  };
  const allItems = tachyDataset(kind).filter(item =>
    activity !== "build" || (kind === "words" && WORDS.find(w => w.word.toLowerCase() === item.target)?.stage === "syllables"));
  TACHY.items = shuffleArr(allItems).slice(0, Number($("#tachyCount").value));
  if (!TACHY.items.length) return;
  TACHY.index = 0;
  TACHY.correct = 0;
  $("#tachySetup").hidden = true;
  $("#tachySummary").hidden = true;
  $("#tachySession").hidden = false;
  showScreen("tachy");
  tachyRenderTrial();
}

function tachyRenderTrial() {
  clearTimeout(TACHY.timer);
  TACHY.answered = false;
  TACHY.exposed = false;
  TACHY.mistakes = 0;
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
  response.hidden = true;
  response.innerHTML = "";
  feedback.textContent = "";
  $("#tachyListenBtn").hidden = !config.audio;
  continueBtn.hidden = false;
  continueBtn.textContent = config.activity === "picture" ? "Mostra le scelte" : "Mostra lo stimolo";

  if (config.activity === "picture" || config.prompt === "before") {
    promptImage.src = `illustrations/${String(item.img).padStart(2, "0")}.png`;
    promptImage.alt = `Immagine associata alla parola ${item.anchor}`;
    promptImage.hidden = false;
  }
  if (config.prompt === "always" && config.activity !== "picture") tachyIllustration(item);
  prompt.hidden = config.prompt === "off" && config.activity !== "picture";
  if (config.activity === "picture") {
    stimulus.textContent = "";
    $("#tachyPromptText").textContent = "Che parola rappresenta questa immagine?";
  }
}

function tachyExpose() {
  const item = TACHY.items[TACHY.index];
  if (!item) return;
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
  if (TACHY.config.timing === "manual") {
    return;
  }
  const ms = Number(TACHY.config.timing);
  TACHY.timer = setTimeout(tachyShowResponse, ms);
}

function tachyDistractors(item) {
  const candidates = TACHY.items.map(entry => entry.target).filter(target => target !== item.target);
  const unique = Array.from(new Set(candidates));
  return shuffleArr([item.target, ...shuffleArr(unique).slice(0, 3)]);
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

  if (TACHY.config.activity === "recall") {
    const form = document.createElement("form");
    form.className = "tachy-recall-form";
    const input = document.createElement("input");
    input.id = "tachyAnswer";
    input.type = "text";
    input.autocomplete = "off";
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
    input.focus();
    return;
  }
  if (TACHY.config.activity === "build") {
    tachyRenderBuild(item, response);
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
      if (TACHY.selected.length === expected.length) tachyCheck(TACHY.selected.map(entry => entry.part).join(""));
    });
    choices.appendChild(button);
  });
  const undo = document.createElement("button");
  undo.type = "button";
  undo.className = "btn ghost";
  undo.textContent = "Cancella l’ultima parte";
  undo.addEventListener("click", () => {
    if (!TACHY.selected.length) return;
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
  if (tachyNormalize(value) !== tachyNormalize(item.target)) {
    TACHY.mistakes++;
    $("#tachyFeedback").textContent = "Non è questa. Puoi riprovare, rivedere lo stimolo o chiedere aiuto.";
    const retry = $("#tachyResponse").querySelector("input");
    if (retry) retry.focus();
    return;
  }
  TACHY.answered = true;
  if (TACHY.mistakes === 0) TACHY.correct++;
  $("#tachyFeedback").textContent = `Sì, ${item.target}. ${item.anchor !== item.target ? `La parola-immagine è ${item.anchor}.` : "Ben riconosciuta."}`;
  $("#tachyContinueBtn").hidden = false;
  $("#tachyContinueBtn").textContent = TACHY.index + 1 >= TACHY.items.length
    ? "Vedi il riepilogo" : "Prossima prova";
  $("#tachyListenBtn").hidden = !TACHY.config.audio;
  if (TACHY.config.audio) tachySpeak();
}

function tachySpeak() {
  const item = TACHY.items[TACHY.index];
  if (!item) return;
  if (item.type === "letter") {
    speak(item.target, { group: "syl", parola: item.anchor, posizione: 0 });
  } else {
    speak(item.target, { group: item.type === "word" ? "parole" : "syl" });
  }
}

function tachyAdvance() {
  if (TACHY.answered) {
    TACHY.index++;
    if (TACHY.index >= TACHY.items.length) {
      tachyFinish();
      return;
    }
    tachyRenderTrial();
    return;
  }
  if (TACHY.exposed) tachyShowResponse();
  else tachyExpose();
}

function tachyFinish() {
  clearTimeout(TACHY.timer);
  $("#tachySession").hidden = true;
  $("#tachySummary").hidden = false;
  const pct = Math.round(TACHY.correct / Math.max(1, TACHY.items.length) * 100);
  $("#tachySummaryText").textContent =
    `Hai completato ${TACHY.items.length} prove e riconosciuto ${TACHY.correct} stimoli al primo tentativo. Ogni ripetizione è un’occasione per imparare: puoi provare un’attività diversa o scegliere un tempo più lungo.`;
  const saved = loadJSON(TACHY_PROGRESS_KEY, { sessions: 0, trials: 0, firstTryCorrect: 0, best: 0 });
  saved.sessions++;
  saved.trials += TACHY.items.length;
  saved.firstTryCorrect += TACHY.correct;
  saved.best = Math.max(saved.best, pct);
  saveJSON(TACHY_PROGRESS_KEY, saved);
}

function tachyResetToSetup() {
  clearTimeout(TACHY.timer);
  $("#tachySession").hidden = true;
  $("#tachySummary").hidden = true;
  $("#tachySetup").hidden = false;
}

function initTachitoscopio() {
  $("#tachyOpenBtn").addEventListener("click", () => {
    tachyResetToSetup();
    showScreen("tachy");
  });
  ["tachyHomeBtn", "tachyCloseBtn", "tachyFooterHomeBtn"].forEach(id =>
    $("#" + id).addEventListener("click", () => { clearTimeout(TACHY.timer); showScreen("home"); }));
  $("#tachyKind").addEventListener("change", tachyActivityChanged);
  $("#tachyActivity").addEventListener("change", tachyActivityChanged);
  $("#tachyStartBtn").addEventListener("click", tachyStart);
  $("#tachyContinueBtn").addEventListener("click", tachyAdvance);
  $("#tachyListenBtn").addEventListener("click", tachySpeak);
  $("#tachyRepeatBtn").addEventListener("click", () => {
    if (TACHY.config.timing === "manual") {
      TACHY.exposed = true;
      $("#tachyStimulus").textContent = TACHY.items[TACHY.index].target;
      $("#tachyPromptCard").hidden = true;
      $("#tachyContinueBtn").hidden = false;
      $("#tachyContinueBtn").textContent = "Nascondi e rispondi";
    } else {
      tachyExpose();
    }
  });
  $("#tachyExitBtn").addEventListener("click", () => {
    tachyResetToSetup();
    showScreen("home");
  });
  $("#tachyAgainBtn").addEventListener("click", tachyResetToSetup);
  tachyActivityChanged();
}

initTachitoscopio();
