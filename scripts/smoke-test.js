"use strict";
/**
 * Smoke test headless: carica index.html in Electron, verifica che le schermate
 * principali si costruiscano senza errori JavaScript e simula alcune azioni.
 *
 * Uso: npx electron scripts/smoke-test.js
 */
const { app, BrowserWindow } = require("electron");
const path = require("path");

const errors = [];
const logs = [];
let watchdog = null;

app.disableHardwareAcceleration();
app.commandLine.appendSwitch("mute-audio");

app.whenReady().then(async () => {
  /* Se il renderer si blocca, il test non deve restare appeso fino al
     timeout del job CI: si chiude con un errore esplicito. */
  watchdog = setTimeout(() => {
    console.error("Smoke test: tempo massimo superato (8 minuti).");
    app.exit(1);
  }, 8 * 60 * 1000);
  const win = new BrowserWindow({
    width: 1200,
    height: 900,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "..", "desktop", "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  win.webContents.on("console-message", (_e, level, message, line, source) => {
    logs.push(`[${level}] ${message}`);
    // gli avvisi di sicurezza di Electron in modalità non pacchettizzata non sono errori dell'app
    const isElectronSecurityWarning = /Electron Security Warning/i.test(message);
    if (level >= 2 && !isElectronSecurityWarning) errors.push(message);
  });
  win.webContents.on("render-process-gone", (_e, d) => errors.push("render process gone: " + JSON.stringify(d)));
  win.webContents.on("did-fail-load", (_e, code, desc) => errors.push(`load fail ${code} ${desc}`));

  await win.loadFile(path.join(__dirname, "..", "index.html"));
  await new Promise(r => setTimeout(r, 700));

  const results = await win.webContents.executeJavaScript(`(async () => {
    const out = {};
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    /* Attesa vera su una condizione: i tempi fissi non bastano perché in CI
       il renderer è più lento e un timer dell'app può scattare in mezzo.
       Con la condizione si aspetta quanto serve, non un numero indovinato. */
    const waitFor = async (cond, ms = 2000, step = 40) => {
      const end = Date.now() + ms;
      while (Date.now() < end) {
        if (cond()) return true;
        await sleep(step);
      }
      return !!cond();
    };
    const waitForSlotState = async condition => {
      const settled = await waitFor(() => {
        const height = firstSlot ? Math.round(firstSlot.getBoundingClientRect().height) : 0;
        const app = document.querySelector('.app');
        const stage = document.querySelector('#screen-level .stage');
        return condition(height, app?.dataset.slots, stage);
      }, 15000, 40);
      await new Promise(resolve => requestAnimationFrame(() =>
        requestAnimationFrame(resolve)));
      return settled;
    };
    const waitForStableSlotSize = async () => {
      let previous = -1;
      let stableSamples = 0;
      return waitFor(() => {
        const height = Math.round(firstSlot.getBoundingClientRect().height);
        if (window.__fitPending || height !== previous) {
          stableSamples = 0;
          previous = height;
          return false;
        }
        stableSamples++;
        return stableSamples >= 8;
      }, 15000, 100);
    };

    const openTachy = async () => {
      PercorsiDebug.apri('allenamento');
      await sleep(70);
      document.getElementById('tachyOpenBtn').click();
      await sleep(90);
    };

    out.levels = typeof LEVELS !== 'undefined' ? LEVELS.length : -1;
    out.uniqueSentences = new Set(LEVELS.map(l => l.sentence)).size;
    out.levelsWithZeroSyllables = LEVELS.filter(l => !l.syllables.length).length;

    // HOME / NIDO + PERCORSI
    out.homeActive = document.getElementById('screen-home').classList.contains('active');
    out.nido = !!document.querySelector('#av-nido #avContinueBtn');
    out.nidoPercorsi = !!document.querySelector('#av-nido #avPercorsiBtn');
    out.nidoChips = document.querySelectorAll('#av-nido .av-chip').length;
    out.legacyHome = !!document.querySelector('#screen-home .home-grid');
    PercorsiDebug.apri('frasi');
    await sleep(120);
    out.percorsiActive = document.getElementById('screen-percorsi').classList.contains('active');
    out.tabCount = document.querySelectorAll('#percorsiView [role="tab"]').length;
    out.groupCards = document.querySelectorAll('#groupList .group-card').length;
    out.groupVisible = document.getElementById('groupList').offsetParent !== null;
    PercorsiDebug.apri('parole');
    await sleep(80);
    out.tabSwitch = !document.getElementById('p-panel-parole').hidden && document.getElementById('p-panel-frasi').hidden;
    out.wordListChips = document.querySelectorAll('#wordList .wordchip').length;
    out.syllCard = !!document.querySelector('#syllPathCard .group-card');
    PercorsiDebug.apri('viaggio');
    await sleep(60);
    out.viaggioHomeCard = !!document.querySelector('#viaggioHomeCard #vHomeEntra');
    PercorsiDebug.apri('allenamento');
    await sleep(70);

    // Tachitoscopio: percorso autonomo, non collegato alla tastiera «Scrivi».
    out.tachyHomeCard = !!document.getElementById('tachyOpenBtn');
    out.tachyOwnScreen = SCREENS.includes('tachy') && !!document.getElementById('screen-tachy');
    document.getElementById('tachyOpenBtn').click();
    await sleep(100);
    out.tachyOpenedFromHome = document.getElementById('screen-tachy').classList.contains('active');
    /* Il Tachitoscopio non deve mai chiedere di trascinare: le sue schermate
       si adattano come gli esercizi, non scorrono come home e viaggio. */
    out.tachyNoPageScroll = !schermataCheScorre() &&
      !/(auto|scroll)/.test(getComputedStyle(document.getElementById('screen-tachy')).overflowY);
    const preset = document.getElementById('tachyPreset');
    preset.value = 'plain';
    preset.dispatchEvent(new Event('change', { bubbles: true }));
    out.tachyPresetSaved = JSON.parse(localStorage.getItem('sillabe.tachitoscopio.settings.v1')).preset === 'plain' &&
      document.getElementById('tachyPrompt').value === 'off' &&
      document.getElementById('tachyTiming').value === 'manual';
    document.getElementById('tachyKind').value = 'words';
    document.getElementById('tachyActivity').value = 'recognize';
    document.getElementById('tachyTiming').value = 'manual';
    document.getElementById('tachyCount').value = '5';
    document.getElementById('tachyStartBtn').click();
    await sleep(100);
    out.tachySessionStarted = !document.getElementById('tachySession').hidden;
    document.getElementById('tachyContinueBtn').click();
    const tachyTarget = document.getElementById('tachyStimulus').textContent;
    out.tachyManualExposure = !!tachyTarget;
    document.getElementById('tachyContinueBtn').click();
    document.getElementById('tachyRepeatBtn').click();
    out.tachyRepeat = document.getElementById('tachyStimulus').textContent === tachyTarget &&
      document.getElementById('tachyResponse').hidden;
    document.getElementById('tachyContinueBtn').click();
    const tachyChoice = Array.from(document.querySelectorAll('#tachyResponse .tachy-choice'))
      .find(button => button.textContent === tachyTarget);
    if (tachyChoice) tachyChoice.click();
    await sleep(50);
    out.tachyAnswered = document.getElementById('tachyFeedback').textContent.startsWith('Sì,');
    out.tachyNotInKeyboard = !document.getElementById('tachyBtn');
    document.getElementById('tachyContinueBtn').click();
    document.getElementById('tachySkipBtn').click();
    document.getElementById('tachyExitBtn').click();
    out.tachySummary = document.getElementById('tachySummaryText').textContent.includes('Con aiuto: 1. Prove saltate: 1.');
    document.getElementById('tachyHomeBtn').click();
    out.tachyFocusRestored = document.activeElement.id === 'tachyOpenBtn';
    await sleep(80);

    // L'attività immagine-parola e il richiamo libero sono autonomi dalla scrittura del livello.
    await openTachy();
    document.getElementById('tachyActivity').value = 'picture';
    document.getElementById('tachyStartBtn').click();
    await sleep(80);
    document.getElementById('tachyContinueBtn').click();
    const pictureTarget = TACHY.items[TACHY.index].target;
    const pictureChoice = Array.from(document.querySelectorAll('#tachyResponse .tachy-choice'))
      .find(button => button.textContent === pictureTarget);
    if (pictureChoice) pictureChoice.click();
    out.tachyPictureTask = !!pictureChoice && document.getElementById('tachyImage').getAttribute('src').includes('illustrations/') &&
      document.getElementById('tachyImage').alt.length > 10;
    document.getElementById('tachyHomeBtn').click();
    await sleep(60);

    await openTachy();
    document.getElementById('tachyActivity').value = 'recall';
    document.getElementById('tachyTiming').value = '300';
    document.getElementById('tachyStartBtn').click();
    await sleep(60);
    document.getElementById('tachyContinueBtn').click();
    out.tachyTimed = await waitFor(() => !!document.getElementById('tachyAnswer')) &&
      document.getElementById('tachyStimulus').textContent === '';
    const recallInput = document.getElementById('tachyAnswer');
    if (recallInput) {
      recallInput.value = TACHY.items[TACHY.index].target;
      recallInput.closest('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    }
    out.tachyFreeRecall = document.getElementById('tachyFeedback').textContent.startsWith('Sì,');
    document.getElementById('tachyHomeBtn').click();
    await sleep(60);

    await openTachy();
    document.getElementById('tachyActivity').value = 'build';
    document.getElementById('tachyTiming').value = 'manual';
    document.getElementById('tachyStartBtn').click();
    await sleep(60);
    document.getElementById('tachyContinueBtn').click();
    document.getElementById('tachyContinueBtn').click();
    const buildUnits = TACHY.items[TACHY.index].units;
    for (const unit of buildUnits) {
      const piece = Array.from(document.querySelectorAll('#tachyResponse .tachy-choice'))
        .find(button => !button.disabled && button.textContent === unit);
      if (piece) piece.click();
    }
    out.tachyBuild = document.getElementById('tachyFeedback').textContent.startsWith('Sì,');
    document.getElementById('tachyHomeBtn').click();
    await sleep(60);

    // Lettere e sillabe usano parole-ancora illustrate, senza cambiare percorso.
    document.getElementById('tachyKind').value = 'syllables';
    document.getElementById('tachyActivity').value = 'recognize';
    tachyActivityChanged();
    out.tachySyllablesHaveVisualAnchors = tachyDataset('syllables').every(item => item.img &&
      tachyDataset('words').some(word => word.anchor === item.anchor && word.units.includes(item.target))) &&
      !tachyDataset('syllables').some(item => item.target === 'p');
    document.getElementById('tachyKind').value = 'letters';
    tachyActivityChanged();
    out.tachyLettersHaveVisualAnchors = tachyDataset('letters').some(item => item.img && item.anchor);
    /* Dopo il Tachitoscopio aperto da Percorsi si torna a Percorsi: per
       provare il focus delle impostazioni bisogna prima passare dalla home. */
    showScreen('home');
    await sleep(40);
    document.getElementById('homeSettingsBtn').focus();
    document.getElementById('homeSettingsBtn').click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    out.settingsFocusRestored = document.activeElement.id === 'homeSettingsBtn';
    await sleep(60);

    // apri livello 1
    startLevel(0);
    await sleep(150);
    out.levelActive = document.getElementById('screen-level').classList.contains('active');
    out.hintLineRemoved = !document.querySelector('#hintLine') && !document.querySelector('#hintBtn');
    out.slotsL1 = document.querySelectorAll('#slotsWrap .slot').length;
    out.prefilledL1 = document.querySelectorAll('#slotsWrap .slot.prefilled').length;
    out.tilesL1 = document.querySelectorAll('#tilePool .tile').length;
    out.tvSvg = !!document.querySelector('#tvImage img');
    out.tvSvgLength = (document.querySelector('#tvImage img') || {}).src?.length || 0;
    out.tvIllustration = (document.querySelector('#tvImage img') || {}).getAttribute('src') || '';

    /* slider della dimensione: ingrandisce caselle e tessere, e la scena cede
       il posto (priorità alle caselle) */
    out.slotSliders = document.querySelectorAll('input[data-slotzoom]').length;
    const firstSlot = document.querySelector('#slotsWrap .slot');
    out.slotBaselineSettled = await waitForStableSlotSize();
    out.slotH0 = firstSlot ? Math.round(firstSlot.getBoundingClientRect().height) : 0;
    const stagePrima = document.querySelector('#screen-level .stage');
    out.stageH0 = Math.round(stagePrima.getBoundingClientRect().height);
    const slotSlider = document.querySelector('#screen-level input[data-slotzoom]');
    if (slotSlider) {
      slotSlider.value = '1.9';
      slotSlider.dispatchEvent(new Event('input', { bubbles: true }));
    }
    out.slotGrowSettled = await waitForSlotState((height, level, stage) =>
      height > out.slotH0 + 4 &&
      (level !== "0" || getComputedStyle(stage).display === "none"));
    out.slotH1 = firstSlot ? Math.round(firstSlot.getBoundingClientRect().height) : 0;
    out.slotLevel = document.querySelector('.app').dataset.slots;
    const stageEl = document.querySelector('#screen-level .stage');
    out.stageHidden = getComputedStyle(stageEl).display === 'none';
    out.stageH = Math.round(stageEl.getBoundingClientRect().height);
    if (slotSlider) {
      slotSlider.value = '1';
      slotSlider.dispatchEvent(new Event('input', { bubbles: true }));
    }
    out.slotRestoreSettled = await waitForSlotState((height, level) =>
      height <= out.slotH0 + 2 && level === "0");
    out.slotBack = firstSlot ? Math.round(firstSlot.getBoundingClientRect().height) : 0;

    const zoomBeforeTyping = document.querySelector('.app').style.zoom;
    document.getElementById('levelKbdBtn').click();
    out.writeModeOn = document.getElementById('levelKbdBtn').getAttribute('aria-pressed') === 'true' &&
      document.querySelector('.app').classList.contains('typing-level') &&
      getComputedStyle(document.getElementById('tilesWrap')).display === 'none';
    out.typingSliderVisible = !!document.querySelector('#screen-level .slotzoom input[data-slotzoom]');
    out.typingKeepsSlotSize = Math.round(firstSlot.getBoundingClientRect().height) === out.slotBack;
    out.typingKeepsAppZoom = document.querySelector('.app').style.zoom === zoomBeforeTyping;

    // La mascotte pronuncia la prossima sillaba e la mostra nella casella vuota.
    const writeNextSlot = L.slots.find(s => !s.filled);
    document.getElementById('mascotBtn').click();
    const writeNextEl = document.querySelector('.slot[data-index="' + writeNextSlot.index + '"]');
    out.writeHintCopy = writeNextEl.classList.contains('show-copy') &&
      writeNextEl.dataset.copy === writeNextSlot.syllable;

    // In «Scrivi» ogni sillaba si digita direttamente nella casella attiva.
    out.levelWaitsForTyping = !L.completed;
    L.slots.filter(s => !s.filled).forEach(slot => {
      Array.from(slot.syllable).forEach(ch => typeChar(ch));
    });
    await waitFor(() => L.completed, 3000);
    out.completedL1 = L.completed;
    out.filledSlots = document.querySelectorAll('.slot.filled').length;
    out.placedSlots = document.querySelectorAll('.slot.filled, .slot.prefilled').length;

    /* Prima la voce legge tutte le sillabe inserite, poi compare la schermata
       dei risultati: si aspetta la condizione vera, non un tempo fisso. */
    out.resultsAfterReading = await waitFor(() => document.getElementById('screen-results').classList.contains('active'), 15000);

    // livello coordinato 21: «Scrivi» resta acceso passando all'esercizio dopo
    startLevel(20);
    await sleep(150);
    out.writeModePersists = document.getElementById('levelKbdBtn').getAttribute('aria-pressed') === 'true' &&
      document.querySelector('.app').classList.contains('typing-level') &&
      getComputedStyle(document.getElementById('tilesWrap')).display === 'none' &&
      !L.completed;
    document.getElementById('levelKbdBtn').click();
    out.writeModeOff = document.getElementById('levelKbdBtn').getAttribute('aria-pressed') === 'false' &&
      !document.querySelector('.app').classList.contains('typing-level') &&
      getComputedStyle(document.getElementById('tilesWrap')).display !== 'none';
    out.connectors = document.querySelectorAll('#slotsWrap .connector').length;
    out.connectorLabelL21 = document.querySelector('#slotsWrap .connector .badge-c')?.textContent || '';
    out.expectedConnectorL21 = LEVELS[20].connector;
    out.slotRowsL21 = document.querySelectorAll('#slotsWrap .slotrow').length;
    out.tilesL21 = document.querySelectorAll('#tilePool .tile').length;

    // livello complesso 40
    startLevel(39);
    await sleep(150);
    out.slotsL40 = document.querySelectorAll('#slotsWrap .slot').length;
    out.expectedL40 = LEVELS[39].syllables.length;
    out.rowsL40 = document.querySelectorAll('#slotsWrap .slotrow').length;
    out.connectorsL40 = document.querySelectorAll('#slotsWrap .connector').length;
    out.subordinateInSlots = LEVELS[39].parts[0].syllables.slice(0, 2).join('').toLowerCase() ===
      LEVELS[39].connector.toLowerCase();

    // suggerimento
    startLevel(10);
    await sleep(120);
    document.getElementById('mascotBtn').click();
    await sleep(80);
    out.hintTarget = document.querySelectorAll('.slot.target, .tile.blink').length;
    out.hintOneSlot = document.querySelectorAll('.slot.target').length <= 1;
    out.hintMatchesNext = document.getElementById('mascotText').textContent.includes(L.slots.find(s => !s.filled).syllable);

    // rifai
    document.getElementById('resetBtn').click();
    await sleep(120);
    out.afterResetFilled = document.querySelectorAll('.slot.filled').length;

    // esercizi
    buildQuiz();
    await sleep(120);
    out.quizActive = document.getElementById('screen-exercises').classList.contains('active');
    out.quizOptions = document.querySelectorAll('#quizOptions .opt').length;
    const firstOpt = document.querySelector('#quizOptions .opt');
    if (firstOpt) firstOpt.click();
    await sleep(120);
    out.quizAnswered = quiz.answered;

    // trofei
    showScreen('trophies');
    await sleep(80);
    out.trophyCards = document.querySelectorAll('#trophyGrid .trophy').length;

    // LABORATORIO PAROLE: prima parola (tappa lettere)
    // la lettura automatica resta spenta durante il test, così i conteggi
    // dei suoni non catturano i timer di apertura della parola
    const autoReadBefore = settings.autoRead;
    settings.autoRead = false;
    startWord(0);
    await waitFor(() => document.getElementById('screen-words').classList.contains('active'), 2000);
    out.wordsActive = document.getElementById('screen-words').classList.contains('active');
    out.wordsTitle = document.getElementById('wordsTitle').textContent;
    out.wordsWord = WORDS[0].word;
    out.wordsSlots = document.querySelectorAll('#wordsSlotsWrap .slot').length;
    out.wordsUnits = WORDS[0].units.length;
    out.wordsTiles = document.querySelectorAll('#wordsTilePool .tile').length;
    out.wordsImg = (document.querySelector('#wordsImage img') || {}).getAttribute('src') || '';
    out.wordsStage = document.getElementById('wordsStageBadge').textContent;
    out.wordListChips = document.querySelectorAll('#wordList .wordchip').length;

    // risolvi la parola programmaticamente
    const wSlots = W.slots.filter(s => !s.filled);
    wSlots.forEach(s => {
      const node = document.querySelector('#wordsSlotsWrap .slot[data-index="' + s.index + '"]');
      const tile = Array.from(document.querySelectorAll('#wordsTilePool .tile')).find(t => t.textContent === s.unit);
      if (tile && node) { W.selectedTile = { tile, data: W.tiles[Number(tile.dataset.tile)] }; onWordSlotClick(node); }
    });
    await sleep(200);
    out.wordsCompleted = W.completed;
    out.wordsFilled = document.querySelectorAll('#wordsSlotsWrap .slot.filled').length;
    out.wordsBig = document.getElementById('wordsWordBig').textContent;

    // parola della tappa sillabe
    startWord(12);
    await sleep(150);
    out.wordsStage2 = document.getElementById('wordsStageBadge').textContent;
    out.wordsSlots2 = document.querySelectorAll('#wordsSlotsWrap .slot').length;
    out.wordsUnits2 = WORDS[12].units.length;

    // UNA SOLA LETTURA PER TAP: il pointerdown non deve parlare
    startWord(0);
    await sleep(150);
    let spoken = 0;
    const realSpeak = window.speak;
    window.speak = function () { spoken++; return realSpeak.apply(this, arguments); };
    const tapTile = document.querySelector('#wordsTilePool .tile');
    if (tapTile) {
      tapTile.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 }));
      document.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1 }));
      tapTile.click();
    }
    await sleep(120);
    window.speak = realSpeak;
    out.tapSpeaks = spoken;
    settings.autoRead = autoReadBefore;

    /* PERCORSO «LA PRIMA PAROLA»: una tappa di sillabe (M) e una di parole */
    out.syllSteps = typeof SYLL_STEPS !== 'undefined' ? SYLL_STEPS.length : -1;
    out.syllItems = typeof SYLL_ITEMS !== 'undefined' ? SYLL_ITEMS.length : -1;
    out.syllCard = !!document.querySelector('#syllPathCard .group-card');

    settings.autoRead = false;
    startSyll(0); // tappa 1: le vocali, una casella
    await waitFor(() => document.getElementById('screen-syll').classList.contains('active'), 2000);
    out.syllActive = document.getElementById('screen-syll').classList.contains('active');
    out.syllVowelSlots = document.querySelectorAll('#syllSlotsWrap .slot').length;
    out.syllVowelUnits = SYLL_ITEMS[0].units.length;
    out.syllVowelTiles = document.querySelectorAll('#syllTilePool .tile').length;
    out.syllCounter = document.getElementById('syllCounter').textContent;

    // completa la vocale programmaticamente
    const vSlots = SY.slots.filter(s => !s.filled);
    vSlots.forEach(s => {
      const node = document.querySelector('#syllSlotsWrap .slot[data-index="' + s.index + '"]');
      const tile = Array.from(document.querySelectorAll('#syllTilePool .tile')).find(t => t.textContent === s.unit);
      if (tile && node) { SY.selectedTile = { tile, data: SY.tiles[Number(tile.dataset.tile)] }; onSyllSlotClick(node); }
    });
    await sleep(200);
    out.syllCompleted = SY.completed;
    out.syllSaved = !!(progress.syll && progress.syll[SYLL_ITEMS[0].key]);

    // tappa di sillabe: due caselle, consonante + vocale
    const sylStep = SYLL_STEPS.findIndex(s => s.kind === 'syl');
    startSyll(SYLL_ITEMS.indexOf(SYLL_STEPS[sylStep].items[0]));
    await sleep(150);
    out.syllConsSlots = document.querySelectorAll('#syllSlotsWrap .slot').length;
    out.syllConsTiles = Array.from(document.querySelectorAll('#syllTilePool .tile')).map(t => t.textContent);
    out.syllConsHasVowels = ['a','e','i','o','u'].every(v => out.syllConsTiles.includes(v));

    // tappa di parole: una casella per sillaba, con la figura grande
    const wordStep = SYLL_STEPS.findIndex(s => s.kind === 'word');
    startSyll(SYLL_ITEMS.indexOf(SYLL_STEPS[wordStep].items[0]));
    await sleep(150);
    out.syllWordSlots = document.querySelectorAll('#syllSlotsWrap .slot').length;
    out.syllWordUnits = SYLL_STEPS[wordStep].items[0].units.length;
    // La figura della parola è la scena disegnata; l'emoji resta come
    // riserva se il disegno non c'è. Il test accetta entrambe, ma vuole
    // una figura vera dentro il riquadro.
    const figImg = document.querySelector('#syllImage .syllfigure .fimg');
    const figEmo = document.querySelector('#syllImage .syllfigure .fem');
    out.syllFigure = !!(figImg || figEmo);
    out.syllFigureIsScene = !!figImg && figImg.getAttribute("src").startsWith("illustrations/") && figImg.getAttribute("src").endsWith(".png");
    out.syllFigureSrc = figImg ? figImg.getAttribute('src') : '';
    out.syllWordTiles = document.querySelectorAll('#syllTilePool .tile').length;

    // risolvi la parola: la figura e il contatore devono reggere
    const wSlots2 = SY.slots.filter(s => !s.filled);
    wSlots2.forEach(s => {
      const node = document.querySelector('#syllSlotsWrap .slot[data-index="' + s.index + '"]');
      const tile = Array.from(document.querySelectorAll('#syllTilePool .tile')).find(t => t.textContent === s.unit);
      if (tile && node) { SY.selectedTile = { tile, data: SY.tiles[Number(tile.dataset.tile)] }; onSyllSlotClick(node); }
    });
    await sleep(200);
    out.syllWordCompleted = SY.completed;
    out.syllWordBig = document.getElementById('syllWordBig').textContent;

    // ogni sillaba e ogni parola del percorso devono avere un clip.
    // Una lettera isolata (le vocali A, E, I, O, U del percorso) non è più un
    // clip del gruppo syl: il suo suono è un fonema di audio/fonemi/, scelto
    // da js/fonemi.js. Il controllo di copertura deve cercarlo lì.
    const hasClip = s => !!audioFileFor(s, 'syl') ||
      !!(window.Fonemi && window.Fonemi.fonemaPerLettera(s, '').file);
    await loadAudioManifest();
    out.syllAudioSyl = SYLL_ITEMS.every(it => {
      if (it.kind === 'word') return it.units.every(hasClip);
      if (it.kind === 'discrimina') {
        return it.group === 'parole' ? !!audioFileFor(it.say, 'parole') : hasClip(it.say);
      }
      return hasClip(it.say);
    });
    out.syllAudioWords = SYLL_ITEMS.filter(it => it.kind === 'word')
      .every(it => audioFileFor(it.say, 'parole'));

    /* VERIFICA DEI SUONI e PAROLA DI RACCOPPIO: le due attività nuove in
       fondo alla tappa. La verifica deve mischiare un suono vecchio con
       quelli nuovi; la parola di raccordo deve comporsi con le sillabe. */
    settings.autoRead = false;
    const discStep = SYLL_STEPS[2];
    const disc = discStep.items.find(it => it.kind === 'discrimina');
    startSyll(SYLL_ITEMS.indexOf(disc));
    await sleep(220);
    out.discOptions = document.querySelectorAll('#syllSlotsWrap .disc-opt').length;
    out.discTilesHidden = document.querySelector('#syllTilesWrap').hidden;
    const stepSays = new Set(discStep.items.filter(it => !it.check).map(it => it.say));
    out.discHasOld = disc.options.some(o => !stepSays.has(o.text));
    const discWrong = [...document.querySelectorAll('#syllSlotsWrap .disc-opt')]
      .find(b => b.textContent !== disc.say);
    if (discWrong) discWrong.click();
    await sleep(80);
    out.discMistake = SY.mistakes === 1;
    const discRight = [...document.querySelectorAll('#syllSlotsWrap .disc-opt')]
      .find(b => b.textContent === disc.say);
    if (discRight) discRight.click();
    await sleep(140);
    out.discCompleted = SY.completed;
    out.discSaved = !!(progress.syll && progress.syll[disc.key]);

    const mix = SYLL_STEPS[2].items.find(it => it.mix);
    startSyll(SYLL_ITEMS.indexOf(mix));
    await sleep(220);
    out.mixSay = mix.say;
    out.mixUnits = mix.units.length;
    out.mixSlots = document.querySelectorAll('#syllSlotsWrap .slot').length;
    out.mixTiles = document.querySelectorAll('#syllTilePool .tile').length;
    out.mixTilesVisible = !document.querySelector('#syllTilesWrap').hidden;
    SY.slots.filter(s => !s.filled).forEach(s => {
      const node = document.querySelector('#syllSlotsWrap .slot[data-index="' + s.index + '"]');
      const tile = Array.from(document.querySelectorAll('#syllTilePool .tile')).find(t => t.textContent === s.unit);
      if (tile && node) { SY.selectedTile = { tile, data: SY.tiles[Number(tile.dataset.tile)] }; onSyllSlotClick(node); }
    });
    await sleep(220);
    out.mixCompleted = SY.completed;
    out.mixSaved = !!(progress.syll && progress.syll[mix.key]);

    /* TUTTO MAIUSCOLO: non basta il corpo pagina: i <button> hanno
       text-transform:none di loro, quindi si controllano menu, tessere,
       tastiera e caselle di scrittura uno per uno. */
    settings.allCaps = true; applySettings();
    out.capsBody = getComputedStyle(document.body).textTransform === 'uppercase';
    out.capsMenu = getComputedStyle(document.querySelector('.p-tab')).textTransform === 'uppercase';
    out.capsTool = getComputedStyle(document.querySelector('.tool .tl')).textTransform === 'uppercase';
    out.capsTile = getComputedStyle(document.querySelector('#syllTilePool .tile')).textTransform === 'uppercase';
    out.capsOsk = getComputedStyle(document.querySelector('#oskBody .osk-key')).textTransform === 'uppercase';
    typingPrepare({ target: 'mela', area: 'syll', img: 0, emoji: '🍎', label: 'parola', group: 'parole' });
    await sleep(120);
    typeChar('m');
    out.capsDisplay = getComputedStyle(document.querySelector('#tlDisplay .tl-cell')).textTransform === 'uppercase';
    stopTyping(true);
    settings.allCaps = false; applySettings();
    settings.autoRead = autoReadBefore;


    // SUONI DIFFICILI: quiz con la scheda del gruppo
    settings.exercise = 'sounds';
    startChosenExercise();
    await sleep(150);
    out.soundItems = quiz.items.length;
    /* niente risposta scritta: né il gruppo («CHI») né la parola */
    out.soundBox = (document.getElementById('quizFocus').textContent || '').trim();
    out.soundQuestion = document.getElementById('quizQuestion').textContent;
    out.soundTitle = document.getElementById('quizTitle').textContent;
    out.soundWord = quiz.items[0] ? quiz.items[0].word : '';
    out.soundAnswer = quiz.items[0] ? quiz.items[0].answer : '';
    out.soundOptions = document.querySelectorAll('#quizOptions .opt').length;
    out.soundAllType = quiz.items.every(i => i.type === 'sound');
    // singolo esercizio scelto dal docente
    settings.exercise = 'sound:5';
    startChosenExercise();
    await sleep(120);
    out.singleItems = quiz.items.length;
    out.singleAnswer = quiz.items[0] ? quiz.items[0].answer : '';
    settings.exercise = 'all';

    // impostazioni
    showScreen('home');
    openSettings();
    await sleep(100);
    out.settingsFields = document.querySelectorAll('#overlayBody .field').length;
    out.settingsCaps = !!document.getElementById('setCaps');
    out.settingsReadWords = !!document.getElementById('setReadWords');
    out.settingsExerciseOpts = document.querySelectorAll('#setExercise option').length;
    /* l'interruttore degli aggiornamenti esiste solo su desktop: qui gira in
       Electron, quindi deve esserci */
    out.settingsUpdateCheck = !!document.getElementById('setUpdateCheck');
    out.settingsUpdateBtn = !!document.getElementById('checkUpdatesNow');
    closeSheet();
    await sleep(60);

    // scheda di stampa
    buildPrintSheet(LEVELS[0]);
    out.printSlots = document.querySelectorAll('#printSheet .ps-slot').length;
    out.printTiles = document.querySelectorAll('#printSheet .ps-tile').length;

    // stato persistenza
    out.savedProgress = Object.keys(JSON.parse(localStorage.getItem('sillabe.progress.v2') || '{}').levels || {}).length;

    // accessibilità di base
    out.slotsFocusable = Array.from(document.querySelectorAll('#slotsWrap .slot')).every(s => s.tagName === 'BUTTON');
    out.imagesWithAlt = Array.from(document.querySelectorAll('img')).every(i => i.alt !== undefined);

    // AUDIO: l'indice dei clip preregistrati deve essere caricato e coprire
    // le sillabe del livello e la frase (i file sono la voce neurale offline)
    await loadAudioManifest();
    out.audioGroups = audioIndex ? Object.keys(audioIndex).sort() : [];
    out.audioSyl = audioIndex && audioIndex.syl ? audioIndex.syl.size : 0;
    out.audioFrasi = audioIndex && audioIndex.frasi ? audioIndex.frasi.size : 0;
    out.audioParole = audioIndex && audioIndex.parole ? audioIndex.parole.size : 0;
    out.audioUi = audioIndex && audioIndex.ui ? audioIndex.ui.size : 0;
    out.audioFrasiViaggio = audioIndex && audioIndex.frasiViaggio ? audioIndex.frasiViaggio.size : 0;
    out.viaggioHomeCard = !!document.querySelector('#viaggioHomeCard #vHomeEntra');
    out.viaggioScreen = !!document.querySelector('#screen-viaggio');
    // ogni sillaba del livello 1 e la frase 1 devono avere un clip
    out.audioSylL1 = LEVELS[0].syllables.every(hasClip);
    out.audioFraseL1 = audioFileFor('1', 'frasi');
    // i file dichiarati devono essere raggiungibili: uno dal manifest delle
    // sillabe, uno dalla libreria dei fonemi (le lettere non sono più nel syl)
    const leggibile = file => new Promise(res => {
      const a = new Audio(file);
      a.oncanplaythrough = () => res(true);
      a.onerror = () => res(false);
      setTimeout(() => res(false), 3000);
      a.load();
    });
    const probe = audioFileFor('ma', 'syl');
    const probeFonema = window.Fonemi ? window.Fonemi.fonemaPerLettera('m', '').file : null;
    out.audioFileOk = probe ? await leggibile(probe) : false;
    out.audioFonemaOk = probeFonema ? await leggibile(probeFonema) : false;

    return out;
  })()`);

  let failed = 0;
  const expect = (name, cond, detail) => {
    const ok = !!cond;
    if (!ok) failed++;
    console.log(`${ok ? "✔" : "✖"} ${name}${detail !== undefined ? " = " + detail : ""}`);
  };

  console.log("— DATI —");
  expect("40 livelli", results.levels === 40, results.levels);
  expect("40 frasi uniche", results.uniqueSentences === 40, results.uniqueSentences);
  expect("nessun livello senza sillabe", results.levelsWithZeroSyllables === 0, results.levelsWithZeroSyllables);

  console.log("\n— HOME —");
  expect("home visibile", results.homeActive);
  expect("Nido con «Continua»", results.nido);
  expect("Nido con un solo ingresso «Percorsi»", results.nidoPercorsi);
  expect("chip del Nido presenti", results.nidoChips >= 4, results.nidoChips);
  expect("niente vecchia griglia nella home", !results.legacyHome);
  expect("Percorsi si apre dalla home", results.percorsiActive);
  expect("6 tab in Percorsi", results.tabCount === 6, results.tabCount);
  expect("4 card percorso nella tab Frasi", results.groupCards === 4, results.groupCards);
  expect("la tab Frasi è visibile", results.groupVisible);
  expect("il cambio tab funziona", results.tabSwitch);
  expect("card «La prima parola» nella tab Parole", results.syllCard);
  expect("20 parole nel laboratorio", results.wordListChips === 20, results.wordListChips);
  expect("il tachitoscopio è nella tab Allenamento", results.tachyHomeCard);
  expect("il tachitoscopio ha una schermata indipendente", results.tachyOwnScreen);
  expect("il tachitoscopio si apre da Percorsi", results.tachyOpenedFromHome);
  expect("il tachitoscopio non richiede di scorrere la pagina", results.tachyNoPageScroll);
  expect("si può avviare una sessione autonoma", results.tachySessionStarted);
  expect("l'esposizione manuale resta sotto controllo dell'utente", results.tachyManualExposure);
  expect("l'esposizione temporizzata lascia la risposta aperta", results.tachyTimed);
  expect("le configurazioni si salvano localmente", results.tachyPresetSaved);
  expect("rivedi ripete la prova senza mostrare le scelte", results.tachyRepeat);
  expect("il riepilogo distingue aiuto e prove saltate", results.tachySummary);
  expect("ritorno a Percorsi ripristina il focus", results.tachyFocusRestored);
  expect("chiusura impostazioni ripristina il focus", results.settingsFocusRestored);
  expect("la modalità di riconoscimento registra la risposta", results.tachyAnswered);
  expect("il tachitoscopio non è incorporato nella tastiera", results.tachyNotInKeyboard);
  expect("l'immagine-parola è una modalità di esercizio autonoma", results.tachyPictureTask);
  expect("il richiamo libero è una modalità disponibile", results.tachyFreeRecall);
  expect("la ricostruzione con sillabe funziona", results.tachyBuild);
  expect("le sillabe hanno immagini-parola guida", results.tachySyllablesHaveVisualAnchors);
  expect("le lettere sono associate a parole illustrate", results.tachyLettersHaveVisualAnchors);

  console.log("\n— LIVELLO 1 (guidato) —");
  expect("schermata livello attiva", results.levelActive);
  expect("nessuna frase-guida o pulsante suggerimento separato", results.hintLineRemoved, results.hintLineRemoved);
  expect("8 caselle", results.slotsL1 === 8, results.slotsL1);
  expect("4 precompilate", results.prefilledL1 === 4, results.prefilledL1);
  expect("7 tessere (4 libere + 3 distrattori)", results.tilesL1 === 7, results.tilesL1);
  expect("illustrazione del livello presente", results.tvSvg && results.tvSvgLength > 0, results.tvSvgLength);
  expect("illustrazione riferita al file del livello 1", /illustrations\/01\.png$/.test(results.tvIllustration), results.tvIllustration);
  expect("livello completabile senza errori", results.completedL1);
  expect("tutte le caselle riempite", results.placedSlots === 8, results.placedSlots);
  expect("slider in ogni esercizio", results.slotSliders === 3, results.slotSliders);
  expect("fit completato dopo lo slider",
    results.slotBaselineSettled && results.slotGrowSettled && results.slotRestoreSettled,
    `${results.slotBaselineSettled}/${results.slotGrowSettled}/${results.slotRestoreSettled}`);
  expect("slider disponibile in modalità scrittura", results.typingSliderVisible, results.typingSliderVisible);
  expect("«Scrivi» resta premuto e nasconde le tessere", results.writeModeOn, results.writeModeOn);
  expect("la mascotte mostra la sillaba da ricopiare", results.writeHintCopy, results.writeHintCopy);
  expect("«Scrivi» resta acceso al livello successivo", results.writeModePersists, results.writeModePersists);
  expect("«Scrivi» si spegne e riporta le tessere", results.writeModeOff, results.writeModeOff);
  expect("modalità scrittura non ridimensiona caselle e interfaccia",
    results.typingKeepsSlotSize && results.typingKeepsAppZoom,
    `${results.typingKeepsSlotSize}/${results.typingKeepsAppZoom}`);
  expect("composizione non completa finché la frase non è scritta", results.levelWaitsForTyping,
    results.levelWaitsForTyping);
  expect("lo slider ingrandisce le caselle", results.slotH1 > results.slotH0 + 4, `${results.slotH0}→${results.slotH1}`);
  /* La scena cede spazio alle caselle, ma non deve sparire per soglia fissa:
     il livello scelto dipende dall'ingombro reale (Windows compreso). */
  expect("priorità alle caselle: la scena cede il posto",
    results.slotLevel !== "0" && (results.stageHidden || results.stageH < results.stageH0),
    `${results.slotLevel}/${results.stageHidden ? "nascosta" : results.stageH0 + "→" + results.stageH + "px"}`);
  /* Il ripristino riparte dall'altezza iniziale più il minimo spazio delle
     preferenze dell'updater: qualche pixel di differenza è fisiologico. */
  expect("riportando lo slider la casella torna piccola", results.slotBack <= results.slotH0 + 12 && results.slotBack < results.slotH1, `${results.slotH0}/${results.slotBack}/${results.slotH1}`);

  console.log("\n— LIVELLO 21 (coordinate) —");
  expect("connettore centrale", results.connectors === 1, results.connectors);
  expect("testo del connettore coerente", results.connectorLabelL21 === results.expectedConnectorL21, results.connectorLabelL21);
  expect("due righe di caselle", results.slotRowsL21 === 2, results.slotRowsL21);
  expect("tessere 11 + 3 distrattori", results.tilesL21 === 14, results.tilesL21);

  console.log("\n— LIVELLO 40 (complessa) —");
  expect("caselle coerenti con i dati", results.slotsL40 === results.expectedL40, `${results.slotsL40}/${results.expectedL40}`);
  expect("due righe", results.rowsL40 === 2, results.rowsL40);
  expect("subordinata senza connettore duplicato", results.connectorsL40 === 0 && results.subordinateInSlots,
    `${results.connectorsL40} badge; connettore nelle caselle=${results.subordinateInSlots}`);

  console.log("\n— STRUMENTI —");
  expect("mascotte suggerisce la sola sillaba successiva",
    results.hintTarget >= 1 && results.hintOneSlot && results.hintMatchesNext,
    `${results.hintTarget}/${results.hintOneSlot}/${results.hintMatchesNext}`);
  expect("rifai azzera le caselle", results.afterResetFilled === 0, results.afterResetFilled);
  expect("quiz attivo", results.quizActive);
  expect("4 opzioni per domanda", results.quizOptions === 4, results.quizOptions);
  expect("risposta registrata", results.quizAnswered);
  expect("8 trofei", results.trophyCards === 8, results.trophyCards);

  console.log("\n— LABORATORIO PAROLE —");
  expect("schermata parole attiva", results.wordsActive);
  expect("titolo senza la parola scritta", /^1\./.test(results.wordsTitle) &&
    results.wordsTitle.toLowerCase().indexOf(results.wordsWord) < 0, results.wordsTitle);
  expect("caselle = pezzi della parola", results.wordsSlots === results.wordsUnits, `${results.wordsSlots}/${results.wordsUnits}`);
  expect("tessere = pezzi + 3 distrattori", results.wordsTiles === results.wordsUnits + 3, results.wordsTiles);
  expect("illustrazione della parola", /illustrations\/41\.png$/.test(results.wordsImg), results.wordsImg);
  expect("tappa lettere dichiarata", /lettere/i.test(results.wordsStage), results.wordsStage);
  expect("parola completabile", results.wordsCompleted);
  expect("la parola cresce sotto le caselle", results.wordsBig === "ape", results.wordsBig);
  expect("tappa sillabe per la parola 13", /sillabe/i.test(results.wordsStage2), results.wordsStage2);
  expect("caselle della tappa sillabe", results.wordsSlots2 === results.wordsUnits2, `${results.wordsSlots2}/${results.wordsUnits2}`);
  expect("un solo suono per tap (niente doppioni)", results.tapSpeaks === 1, results.tapSpeaks);

  console.log("\n— PERCORSO «LA PRIMA PAROLA» —");
  expect("12 tappe", results.syllSteps === 12, results.syllSteps);
  expect("120 esercizi", results.syllItems === 120, results.syllItems);
  expect("schermata sillabica attiva", results.syllActive);
  expect("vocale: una casella", results.syllVowelSlots === results.syllVowelUnits, `${results.syllVowelSlots}/${results.syllVowelUnits}`);
  expect("vocale: cinque vocali fra le tessere", results.syllVowelTiles === 5, results.syllVowelTiles);
  expect("contatore sul totale degli esercizi", /^1 \/ 120$/.test(results.syllCounter), results.syllCounter);
  expect("vocale completabile", results.syllCompleted);
  expect("progresso della vocale salvato", results.syllSaved);
  expect("sillaba: due caselle", results.syllConsSlots === 2, results.syllConsSlots);
  expect("sillaba: le vocali sono scegliibili", results.syllConsHasVowels, results.syllConsTiles.join(","));
  expect("parola: una casella per sillaba", results.syllWordSlots === results.syllWordUnits, `${results.syllWordSlots}/${results.syllWordUnits}`);
  expect("parola: figura grande sulla TV", results.syllFigure);
  expect("parola: la figura è la scena disegnata", results.syllFigureIsScene, results.syllFigureSrc);
  expect("parola: tessere con distrattori", results.syllWordTiles > results.syllWordUnits, results.syllWordTiles);
  expect("parola completabile", results.syllWordCompleted);
  expect("la parola cresce sotto le caselle", results.syllWordBig.length > 0, results.syllWordBig);
  expect("ogni sillaba del percorso ha il clip", results.syllAudioSyl);
  expect("ogni parola del percorso ha il clip", results.syllAudioWords);

  console.log("\n— VERIFICHE E PAROLE DI RACCORDO —");
  expect("verifica: quattro opzioni", results.discOptions === 4, results.discOptions);
  expect("verifica: c'è un suono delle tappe precedenti", results.discHasOld);
  expect("verifica: niente tessere da trascinare", results.discTilesHidden);
  expect("verifica: l'errore viene contato", results.discMistake);
  expect("verifica: si chiude con la risposta giusta", results.discCompleted);
  expect("verifica: progresso salvato", results.discSaved);
  expect("parola di raccordo: una casella per sillaba", results.mixSlots === results.mixUnits, `${results.mixSlots}/${results.mixUnits}`);
  expect("parola di raccordo: tessere con distrattori", results.mixTiles > results.mixUnits, results.mixTiles);
  expect("parola di raccordo: si compone", results.mixCompleted);
  expect("parola di raccordo: progresso salvato", results.mixSaved);

  console.log("\n— TUTTO MAIUSCOLO —");
  expect("pagina in maiuscolo", results.capsBody);
  expect("menu in maiuscolo", results.capsMenu);
  expect("pulsanti degli strumenti in maiuscolo", results.capsTool);
  expect("tessere in maiuscolo", results.capsTile);
  expect("tastiera in maiuscolo", results.capsOsk);
  expect("lettere digitate in maiuscolo", results.capsDisplay);

  console.log("\n— SUONI DIFFICILI —");
  expect("20 schede", results.soundItems === 20, results.soundItems);
  expect("nessun gruppo scritto sulla TV", results.soundBox === "", results.soundBox);
  expect("la domanda non mostra la parola", results.soundWord &&
    !results.soundQuestion.toLowerCase().includes(results.soundWord.toLowerCase()), results.soundQuestion);
  expect("il titolo non dice il gruppo cercato", results.soundAnswer &&
    !results.soundTitle.toLowerCase().includes(results.soundAnswer.toLowerCase()), results.soundTitle);
  expect("4 opzioni", results.soundOptions === 4, results.soundOptions);
  expect("tutte le domande sono di tipo suono", results.soundAllType);
  expect("esercizio singolo scelto dal docente", results.singleItems === 1 && results.singleAnswer === "cia", `${results.singleItems}/${results.singleAnswer}`);

  console.log("\n— IMPOSTAZIONI —");
  expect("campi impostazioni (incluso volume)", results.settingsFields >= 12, results.settingsFields);
  expect("interruttore tutto maiuscolo", results.settingsCaps);
  expect("interruttore lettura parole", results.settingsReadWords);
  expect("interruttore aggiornamenti presente su desktop", results.settingsUpdateCheck);
  expect("pulsante «Controlla adesso»", results.settingsUpdateBtn);
  expect("scelta esercizio con 22 voci", results.settingsExerciseOpts === 22, results.settingsExerciseOpts);

  console.log("\n— STAMPA E PROGRESSI —");
  expect("scheda di stampa con caselle", results.printSlots === 8, results.printSlots);
  expect("scheda di stampa con tessere", results.printTiles > 0, results.printTiles);
  expect("progressi salvati", results.savedProgress >= 1, results.savedProgress);

  console.log("\n— AUDIO PREREGISTRATO —");
  expect("manifest audio con i gruppi storici e del viaggio", results.audioGroups.length >= 5, results.audioGroups.join(","));
  expect("clip delle sillabe presenti", results.audioSyl >= 160, results.audioSyl);
  expect("clip delle 40 frasi", results.audioFrasi === 40, results.audioFrasi);
  expect("clip delle frasi del viaggio", results.audioFrasiViaggio >= 105, results.audioFrasiViaggio);
  expect("clip delle parole degli esercizi", results.audioParole >= 130, results.audioParole);
  expect("clip delle battute interfaccia", results.audioUi >= 5, results.audioUi);
  expect("ogni sillaba del livello 1 ha il clip", results.audioSylL1);
  expect("la frase 1 ha il clip", !!results.audioFraseL1, results.audioFraseL1);
  expect("il file audio è leggibile", results.audioFileOk);
  expect("il file del fonema è leggibile", results.audioFonemaOk);

  console.log("\n— VIAGGIO DELLE SILLABE —");
  expect("card del viaggio nella home", results.viaggioHomeCard);
  expect("schermata del viaggio presente", results.viaggioScreen);

  console.log("\n— ACCESSIBILITÀ —");
  expect("le caselle sono <button>", results.slotsFocusable);

  if (errors.length) {
    console.log("\nErrori in console:");
    errors.forEach(e => console.log("  ✖ " + e));
  }

  const ok = failed === 0 && errors.length === 0;
  console.log(`\n${ok ? "✔ SMOKE TEST SUPERATO" : "✖ SMOKE TEST FALLITO"} (${failed} controlli falliti, ${errors.length} errori console)`);
  clearTimeout(watchdog);
  app.exit(ok ? 0 : 1);
}).catch(err => {
  console.error("Errore nel test:", err);
  clearTimeout(watchdog);
  app.exit(1);
});
