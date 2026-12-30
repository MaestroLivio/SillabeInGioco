"use strict";

/* ------------------------------------------------------------------
   16. EVENTI GLOBALI
   ------------------------------------------------------------------ */
function switchScreenCleanup() {
  stopAudio();
}

$("#homeSettingsBtn").onclick = openSettings;
$("#homeCloseBtn").onclick = () => {
  switchScreenCleanup();
  if (window.desktopAPI && window.desktopAPI.close) window.desktopAPI.close();
  else if (window.close) { window.close(); toast("Puoi chiudere la scheda del browser 🙂"); }
};
/* I vecchi pulsanti della home ora vivono dentro «Percorsi» (js/app/19-percorsi.js),
   che li costruisce dopo questo file: qui si collegano solo se esistono già. */
const bindHomeTool = (sel, fn) => { const b = $(sel); if (b) b.onclick = fn; };
bindHomeTool("#toolExercises", startChosenExercise);
/* laboratorio parole: apre la prima parola non ancora completata */
bindHomeTool("#toolWords", () => {
  fx("click");
  progress.words = progress.words || {};
  const next = WORDS.find(w => !progress.words[w.id]) || WORDS[0];
  startWord(next.index);
});
bindHomeTool("#toolSounds", () => { fx("click"); buildSoundQuiz(null); });
bindHomeTool("#toolPrint", () => { buildPrintSheet(LEVELS[Math.max(0, (progress.lastLevel || 1) - 1)]); setTimeout(() => window.print(), 120); });
bindHomeTool("#toolTrophies", () => showScreen("trophies"));
bindHomeTool("#toolHelp", openHelp);

$("#levelHomeBtn").onclick = () => { switchScreenCleanup(); showScreen("home"); };
$("#levelCloseBtn").onclick = () => { switchScreenCleanup(); showScreen("home"); };
$("#radioBtn").onclick = () => {
  const btn = $("#radioBtn");
  btn.classList.add("playing");
  setTimeout(() => btn.classList.remove("playing"), 1600);
  speakSentence(currentLevel());
  announce("Ascolto della frase.");
};
$("#radioBtn").addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("#radioBtn").click(); }
});

$("#resetBtn").onclick = resetLevel;
$("#printBtn").onclick = printCurrent;
$("#finishBtn").onclick = finishLevel;
$("#exercisesBtn").onclick = startChosenExercise;
$("#shuffleBtn").onclick = () => {
  L.tiles = shuffleArr(L.tiles);
  renderTiles();
  toast("Tessere mescolate");
};
$("#mascotBtn").onclick = () => {
  giveHint();
};
$("#prevBtn").onclick = () => { if (L.levelIndex > 0) startLevel(L.levelIndex - 1); };
$("#nextBtn").onclick = () => { if (L.levelIndex < LEVELS.length - 1) startLevel(L.levelIndex + 1); };

$("#resultsNext").onclick = () => {
  if ($("#resultsBadge").textContent === "Esercizi") { startChosenExercise(); return; }
  if (L.levelIndex < LEVELS.length - 1) startLevel(L.levelIndex + 1);
  else showScreen("home");
};
/* Dalla schermata dei risultati si ricomincia in uno dei due modi:
   con le tessere da trascinare oppure con la tastiera (modalità «Scrivi»). */
$("#resultsRetryDrag").onclick = () => {
  stopTyping(true);
  WRITE.on = false;
  syncWriteButton();
  buildLevel();
  showScreen("level");
  if (settings.autoRead) setTimeout(() => speakSentence(currentLevel()), 420);
};
$("#resultsRetryType").onclick = () => {
  stopTyping(true);
  WRITE.on = false;
  syncWriteButton();
  buildLevel();
  showScreen("level");
  enterWriteMode();
};
$("#resultsHome").onclick = () => showScreen("home");
$("#resultsCloseBtn").onclick = () => showScreen("home");

$("#quizHomeBtn").onclick = () => showScreen("home");
$("#quizCloseBtn").onclick = () => showScreen("home");

/* --- laboratorio «Formazione di parole» --- */
$("#wordsHomeBtn").onclick = () => { switchScreenCleanup(); showScreen("home"); };
$("#wordsCloseBtn").onclick = () => { switchScreenCleanup(); showScreen("home"); };
$("#wordsRadioBtn").onclick = () => {
  const btn = $("#wordsRadioBtn");
  btn.classList.add("playing");
  setTimeout(() => btn.classList.remove("playing"), 1400);
  // la radio legge sempre, anche se la lettura automatica delle parole è spenta
  const w = currentWord();
  if (w) speak(w.word, { group: "parole", rate: Math.max(0.6, settings.rate - 0.1) });
  announce("Ascolto della parola.");
};
$("#wordsReadBtn").onclick = () => {
  const w = currentWord();
  if (!w) return;
  if (!settings.readWords) {
    // lettura disattivata: lo diciamo, senza contraddire l'impostazione
    toast("La lettura delle parole è disattivata nelle impostazioni");
    return;
  }
  speak(w.word, { group: "parole", rate: Math.max(0.6, settings.rate - 0.1) });
};
$("#wordsShuffleBtn").onclick = () => {
  W.tiles = shuffleArr(W.tiles);
  renderWordTiles();
  toast("Pezzi mescolati");
};
$("#wordsMascotBtn").onclick = wordHint;
$("#wordsHintBtn").onclick = wordHint;
$("#wordsSoundsBtn").onclick = wordSounds;
$("#wordsResetBtn").onclick = wordReset;
$("#wordsPrevBtn").onclick = () => { if (W.index > 0) startWord(W.index - 1); };
$("#wordsNextBtn").onclick = () => { if (W.index < WORDS.length - 1) startWord(W.index + 1); };

/* --- percorso «La prima parola» (fonemi → sillabe → parola) --- */
$("#syllHomeBtn").onclick = () => { switchScreenCleanup(); showScreen("home"); };
$("#syllCloseBtn").onclick = () => { switchScreenCleanup(); showScreen("home"); };
$("#syllRadioBtn").onclick = () => {
  const btn = $("#syllRadioBtn");
  btn.classList.add("playing");
  setTimeout(() => btn.classList.remove("playing"), 1400);
  speakSyllTarget();
  announce("Ascolto del suono da comporre.");
};
$("#syllReadBtn").onclick = () => {
  // il pulsante di ascolto legge sempre: è un gesto esplicito del bambino,
  // non una lettura automatica che le impostazioni possono spegnere
  speakSyllTarget();
};
$("#syllShuffleBtn").onclick = () => {
  SY.tiles = shuffleArr(SY.tiles);
  renderSyllTiles();
  toast("Tessere mescolate");
};
$("#syllMascotBtn").onclick = syllHint;
$("#syllHintBtn").onclick = syllHint;
$("#syllResetBtn").onclick = syllReset;
$("#syllListBtn").onclick = openSyllSteps;
$("#syllPrevBtn").onclick = () => syllNext(-1);
$("#syllNextBtn").onclick = () => syllNext(1);

$("#quizRepeatBtn").onclick = () => {
  const item = quiz.items[quiz.i];
  if (item) speak(item.speak, { group: ["parole", "syl"], parola: item.parola, posizione: item.posizione, rate: Math.max(0.65, settings.rate - 0.1) });
};
$("#quizSkipBtn").onclick = () => { quiz.i++; if (quiz.i < quiz.items.length) renderQuestion(); else finishQuiz(); };

$("#trophyHomeBtn").onclick = () => showScreen("home");
$("#trophyCloseBtn").onclick = () => showScreen("home");
$("#resetProgressBtn").onclick = () => {
  if (confirm("Azzerare il laboratorio condiviso su questo dispositivo? Restano Viaggio, unità, dita e premi della Valle.")) {
    const vuoto = { levels: {}, exercises: { sessions: 0, best: 0 }, listens: 0, lastLevel: 1, words: {}, syll: {} };
    if (!saveJSON(STORE_KEY, vuoto)) return;
    progress = vuoto;
    renderTrophies();
    toast("Progressi azzerati");
  }
};
$("#overlayClose").onclick = closeSheet;
$("#overlay").addEventListener("click", e => { if (e.target.id === "overlay") closeSheet(); });
$("#storiesHomeBtn").onclick = () => { fx("click"); showScreen("home"); };
$("#storiesCloseBtn").onclick = () => { fx("click"); showScreen("home"); };
document.addEventListener("pointerdown", e => {
  const button = e.target.closest("button.btn, button.tool, button.group-card, button.story-link, button.story-word, button.nav-btn, button.icon-btn, button.btn-close");
  if (!button || button.disabled) return;
  button.classList.remove("tap-bounce");
  void button.offsetWidth;
  button.classList.add("tap-bounce");
  setTimeout(() => button.classList.remove("tap-bounce"), 260);
});

document.addEventListener("keydown", e => {
  if (document.querySelector("#av-arcade, .vd[open]")) return;
  if ($("#overlay").classList.contains("open")) {
    if (e.key === "Escape") { e.preventDefault(); closeSheet(); }
    if (e.key === "Tab") {
      const controls = $$("#overlay button, #overlay input, #overlay select, #overlay textarea, #overlay a[href]")
        .filter(control => !control.disabled && control.tabIndex >= 0 && control.getClientRects().length);
      const first = controls[0];
      const last = controls.at(-1);
      if (first && (e.shiftKey ? document.activeElement === first : document.activeElement === last)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    }
    return;
  }
  /* durante l'esercizio di scrittura la tastiera fisica scrive la parola */
  if (TYPE.active) {
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input,textarea,select,[contenteditable=true]")) return;
    if (e.repeat && (e.key.length === 1 || e.key === "Enter")) { e.preventDefault(); return; }
    if ((e.key === " " || e.key === "Enter") && e.target.matches?.("button:focus-visible")) return;
    if (e.key === "Escape") {
      if (typeof WRITE !== "undefined" && WRITE.on && L.screen === "level") exitWriteMode();
      else stopTyping(true);
      return;
    }
    if (e.key === "Backspace") { e.preventDefault(); typeBackspace(); return; }
    if (e.key === "Enter") { e.preventDefault(); if (TYPE.done) advanceTyping(); return; }
    if (!e.ctrlKey && !e.metaKey && !e.altKey && /^[a-zA-ZàèéìòùÀÈÉÌÒÙ’‘' .,!?]$/.test(e.key)) {
      e.preventDefault();
      typeChar(e.key);
      return;
    }
    return;
  }
  if (e.key === "Escape") {
    if (L.screen === "tachy") { tachyGoHome(); return; }
    if (L.screen === "level" || L.screen === "words" || L.screen === "syll") { switchScreenCleanup(); showScreen("home"); }
    return;
  }
  if (e.target.matches("input, select, textarea")) return;
  // percorso sillabico: stesso schema del laboratorio parole
  if (L.screen === "syll") {
    if (e.key === "ArrowRight") syllNext(1);
    if (e.key === "ArrowLeft") syllNext(-1);
    if (e.key.toLowerCase() === "h") syllHint();
    if (e.key.toLowerCase() === "r") syllReset();
    return;
  }
  // laboratorio parole: frecce per cambiare parola, H e R come nei livelli
  if (L.screen === "words") {
    if (e.key === "ArrowRight") { if (W.index < WORDS.length - 1) startWord(W.index + 1); }
    if (e.key === "ArrowLeft") { if (W.index > 0) startWord(W.index - 1); }
    if (e.key.toLowerCase() === "h") wordHint();
    if (e.key.toLowerCase() === "r") wordReset();
    return;
  }
  if (L.screen !== "level" || $("#overlay").classList.contains("open")) return;
  if (e.key === "ArrowRight") { if (L.levelIndex < LEVELS.length - 1) startLevel(L.levelIndex + 1); }
  if (e.key === "ArrowLeft") { if (L.levelIndex > 0) startLevel(L.levelIndex - 1); }
  if (e.key.toLowerCase() === "r") resetLevel();
});

/* avvio */
applySettings();
paintMascots();
initHomeMenu();
initSlotZoom();
initTypingControls();
applySlotScale(settings.slotScale || 1, false);
renderHome();
$$(".screen").forEach(s => s.classList.remove("active"));
$("#screen-home").classList.add("active");
fitScreen();

/* Preferenza aggiornamenti: si legge una volta sola all'avvio (solo desktop).
   Il controllo vero e proprio lo fa il processo principale. */
if (window.desktopAPI && window.desktopAPI.updaterPrefs) {
  window.desktopAPI.updaterPrefs().then(p => {
    UPDATE_PREF.checkOnStartup = !!p.checkOnStartup;
  }).catch(() => { /* si resta sul valore predefinito */ });
}

/* Registrazione del service worker (PWA: ChromeOS, desktop, tablet) */
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js")
      .then(() => navigator.serviceWorker.ready)
      .then(() => { document.body.dataset.offline = "pronto"; })
      .catch(() => { document.body.dataset.offline = "assente"; });
  });
}
