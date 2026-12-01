"use strict";
/**
 * Audit dell'esercizio di scrittura (parole, sillabe e frasi) e della tastiera flottante.
 *
 * Verifica, a dimensione desktop e tablet (orizzontale e verticale):
 *  · dopo la composizione compare il pannello di scrittura;
 *  · la tastiera si apre, sta dentro lo schermo e non copre le caselle;
 *  · i 28 tasti ci sono e sono grandi abbastanza;
 *  · una lettera sbagliata viene segnalata e si può correggere;
 *  · la parola giusta chiude l'esercizio e salva il progresso;
 *  · la tastiera si riduce, si trascina e resta dentro lo schermo.
 *
 * Uso: npx electron scripts/typing-audit.js
 */
const { app, BrowserWindow } = require("electron");
const path = require("path");

app.disableHardwareAcceleration();
app.commandLine.appendSwitch("mute-audio");

const ROOT = path.join(__dirname, "..");
const problems = [];
const check = (ok, msg) => {
  console.log((ok ? "✔ " : "✘ ") + msg);
  if (!ok) problems.push(msg);
};

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    width: 1024,
    height: 768,
    show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  await win.loadFile(path.join(ROOT, "index.html"));
  await new Promise(r => setTimeout(r, 900));
  /* si parte da una tastiera aperta, in posizione libera: le preferenze di
     una prova precedente non devono falsare le misure */
  await win.webContents.executeJavaScript(`
    localStorage.removeItem('sillabe.osk.v1');
    OSK.min = false; OSK.left = null; OSK.top = null;
    document.querySelector('#osk').classList.remove('min');
    document.querySelector('#osk').hidden = true;
    OSK.open = false;
  `);

  const js = code => win.webContents.executeJavaScript(`(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    ${code}
  })()`);

  const fit = async (w, h) => {
    win.setSize(w, h);
    await new Promise(r => setTimeout(r, 500));
  };

  /** Apre una parola, la completa e restituisce le misure della scrittura. */
  const composeWord = async (index) => js(`
    startWord(${index});
    await sleep(350);
    W.slots.forEach((s, i) => {
      const slotEl = document.querySelector('#wordsSlotsWrap .slot[data-index="' + i + '"]');
      const data = W.tiles.find(t => t.correct && t.text.toLowerCase() === s.unit.toLowerCase());
      placeWordUnit(slotEl, s, data);
    });
    await sleep(1600);
    /* La scrittura è una proposta: prima compare la domanda, poi si sceglie.
       Qui si prende la strada della tastiera sullo schermo. */
    const ask = document.querySelector('#tlAsk');
    const askVisible = !!(ask && !ask.hidden && ask.querySelectorAll('button').length === 3);
    if (askVisible) ask.querySelector('button[data-mode="osk"]').click();
    await sleep(650);
    const lab = document.querySelector('#typelab');
    const osk = document.querySelector('#osk');
    const disp = document.querySelector('#tlDisplay').getBoundingClientRect();
    const ore = osk.getBoundingClientRect();
    const keys = Array.from(document.querySelectorAll('#oskBody .osk-key'));
    const small = keys.filter(k => { const r = k.getBoundingClientRect(); return r.width < 34 || r.height < 38; });
    const app = document.querySelector('.app');
    return {
      askVisible,
      visible: !lab.hidden,
      typingMode: app.classList.contains('typing-mode'),
      target: TYPE.target,
      oskOpen: !osk.hidden,
      keys: keys.length,
      small: small.length,
      inside: ore.left >= -1 && ore.right <= innerWidth + 1 && ore.top >= -1 && ore.bottom <= innerHeight + 1,
      overlap: Math.round(ore.top - disp.bottom),
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      overflowY: Math.round(app.scrollHeight - app.clientHeight),
      reserve: document.documentElement.style.getPropertyValue('--osk-h'),
      cells: document.querySelectorAll('#tlDisplay .tl-cell').length
    };
  `);

  const measure = async (label) => {
    const r = await composeWord(0);
    console.log(`\n— ${label} —`);
    console.log(JSON.stringify(r));
    check(r.askVisible, `${label}: la scrittura viene proposta con tre scelte`);
    check(r.visible, `${label}: il pannello di scrittura compare`);
    check(r.typingMode, `${label}: modalità scrittura attiva`);
    check(r.oskOpen, `${label}: la tastiera si apre`);
    check(r.keys === 30, `${label}: lettere, spazio, apostrofo e comandi (${r.keys})`);
    check(r.small === 0, `${label}: nessun tasto sotto 34×38 px`);
    check(r.inside, `${label}: tastiera dentro lo schermo`);
    check(r.overlap >= -2, `${label}: la tastiera non copre le caselle (${r.overlap}px)`);
    check(r.overflowX === 0, `${label}: nessun overflow orizzontale`);
    check(r.cells === r.target.length, `${label}: una casella per lettera`);
    check(/px$/.test(r.reserve) && parseFloat(r.reserve) > 20, `${label}: spazio riservato alla tastiera (${r.reserve})`);

    // lettera sbagliata
    const wrong = await js(`
      const first = TYPE.target[0];
      const bad = first === 'z' ? 'x' : 'z';
      document.querySelector('.osk-key[data-key="' + bad + '"]').click();
      for (let i = 1; i < TYPE.target.length; i++) {
        document.querySelector('.osk-key[data-key="' + TYPE.target[i] + '"]').click();
      }
      await sleep(400);
      return { done: TYPE.done, mistakes: TYPE.mistakes,
        bad: document.querySelectorAll('#tlDisplay .tl-cell.bad').length,
        feedback: document.querySelector('#tlFeedback').classList.contains('bad') };
    `);
    check(!wrong.done, `${label}: la parola sbagliata non chiude l'esercizio`);
    check(wrong.mistakes === 1, `${label}: errore contato (${wrong.mistakes})`);
    check(wrong.bad > 0, `${label}: lettere sbagliate evidenziate (${wrong.bad})`);

    // pulisci e riscrivi giusto
    const right = await js(`
      document.querySelectorAll('#oskBody .osk-key.wide')[2].click();
      await sleep(100);
      for (const ch of TYPE.target.split('')) {
        document.querySelector('.osk-key[data-key="' + ch + '"]').click();
        await sleep(40);
      }
      await sleep(450);
      return { done: TYPE.done, typed: TYPE.typed,
        good: document.querySelectorAll('#tlDisplay .tl-cell.good').length,
        next: !document.querySelector('#tlNext').hidden,
        words: (JSON.parse(localStorage.getItem('sillabe.progress.v2') || '{}').words || {})[1] || null };
    `);
    check(right.done && right.typed === r.target, `${label}: la parola giusta chiude l'esercizio`);
    check(right.good === r.target.length, `${label}: tutte le lettere verdi`);
    check(right.next, `${label}: compare il pulsante Avanti`);
    check(right.words && right.words.typed, `${label}: scrittura salvata nei progressi`);
  };

  await measure("DESKTOP 1024×768");
  await fit(820, 1180);
  await measure("TABLET verticale 820×1180");
  await fit(1024, 768);
  await measure("TABLET orizzontale 1024×768");

  /* --- tastiera: riduzione, trascinamento, limite dello schermo --- */
  console.log("\n— TASTIERA —");
  const kbd = await js(`
    const osk = document.querySelector('#osk');
    const fullH = Math.round(osk.getBoundingClientRect().height);
    document.querySelector('#oskMinBtn').click();
    await sleep(350);
    const minH = Math.round(osk.getBoundingClientRect().height);
    const min = osk.classList.contains('min');
    document.querySelector('#oskMinBtn').click();
    await sleep(350);

    const head = document.querySelector('#oskHead');
    const r0 = osk.getBoundingClientRect();
    startOskDrag({ pointerType: 'mouse', button: 0, clientX: r0.left + 30, clientY: r0.top + 12,
      currentTarget: head, pointerId: 1, preventDefault() {} });
    moveOskDrag({ clientX: r0.left - 200, clientY: r0.top - 40 });
    endOskDrag();
    await sleep(300);
    const r1 = osk.getBoundingClientRect();

    // trascinamento oltre il bordo: deve restare dentro
    startOskDrag({ pointerType: 'mouse', button: 0, clientX: r1.left + 30, clientY: r1.top + 12,
      currentTarget: head, pointerId: 2, preventDefault() {} });
    moveOskDrag({ clientX: 5000, clientY: 5000 });
    endOskDrag();
    await sleep(300);
    const r2 = osk.getBoundingClientRect();
    return {
      min, minH, fullH,
      moved: Math.abs(r1.left - r0.left) + Math.abs(r1.top - r0.top),
      clamped: r2.right <= innerWidth + 1 && r2.bottom <= innerHeight + 1 && r2.left >= 0 && r2.top >= 0,
      saved: JSON.parse(localStorage.getItem('sillabe.osk.v1') || 'null')
    };
  `);
  console.log(JSON.stringify(kbd));
  check(kbd.min && kbd.minH < kbd.fullH, "la tastiera si riduce");
  check(kbd.moved > 50, "la tastiera si trascina");
  check(kbd.clamped, "la tastiera trascinata resta dentro lo schermo");
  check(kbd.saved && Number.isFinite(kbd.saved.left), "posizione della tastiera salvata");

  /* --- percorso sillabico: dopo la composizione si scrive --- */
  console.log("\n— PERCORSO SILLABICO —");
  const syll = await js(`
    startSyll(0);
    await sleep(400);
    SY.slots.forEach((s, i) => {
      const slotEl = document.querySelector('#syllSlotsWrap .slot[data-index="' + i + '"]');
      const data = SY.tiles.find(t => t.correct && t.text.toLowerCase() === s.unit.toLowerCase());
      placeSyllUnit(slotEl, s, data);
    });
    await sleep(1600);
    const target = TYPE.target;
    for (const ch of target.split('')) {
      document.querySelector('.osk-key[data-key="' + ch + '"]').click();
      await sleep(50);
    }
    await sleep(450);
    return { visible: !document.querySelector('#typelab').hidden, target, area: TYPE.area,
      done: TYPE.done, overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  `);
  console.log(JSON.stringify(syll));
  check(syll.visible && syll.area === "syll", "percorso: il pannello di scrittura compare");
  check(syll.done, "percorso: la sillaba scritta chiude l'esercizio");
  check(syll.overflowX === 0, "percorso: nessun overflow orizzontale");

  /* --- in modalità scrittura le sillabe si digitano direttamente negli slot --- */
  console.log("\n— SCRITTURA DELLE FRASI —");
  const phrase = await js(`
    stopTyping(true);
    startLevel(0);
    await sleep(250);
    const level = currentLevel();
    const opts = typingOptionsForCurrent();
    typingPrepare(opts);
    const before = !!L.completed;
    const first = L.slots.find(s => !s.filled);
    const exposure = document.querySelector('#slotsWrap .slot[data-index="' + first.index + '"]');
    const tachyDuration = document.querySelector('#tachyDuration');
    tachyDuration.value = '300';
    document.querySelector('#tachyBtn').click();
    const tachyShown = exposure.textContent === first.syllable && exposure.classList.contains('tachy-exposure');
    await sleep(360);
    const tachyHidden = exposure.textContent === '';
    for (const slot of L.slots.filter(s => !s.filled)) {
      for (const ch of slot.syllable) typeChar(ch);
    }
    await sleep(450);
    return {
      area: TYPE.area, target: TYPE.target, done: TYPE.done,
      tachyVisible: !document.querySelector('#tachyBtn').hidden,
      tachyShown, tachyHidden,
      allSlotsFilled: L.slots.every(s => s.filled),
      tilesRemoved: L.tiles.filter(t => t.part >= 0 && !t.used).length === 0,
      levelCompletedAfterTyping: before === false && L.completed,
      saved: (JSON.parse(localStorage.getItem('sillabe.progress.v2') || '{}').sentenceWriting || {})[level.id]
    };
  `);
  console.log(JSON.stringify(phrase));
  check(phrase.area === "level", "frasi: la tastiera si apre direttamente dal livello");
  check(phrase.tachyVisible && phrase.tachyShown && phrase.tachyHidden,
    "tachitoscopio: sillaba mostrata e nascosta dopo la durata scelta");
  check(phrase.done && phrase.allSlotsFilled, "frasi: le sillabe corrette si scrivono direttamente nelle caselle");
  check(phrase.tilesRemoved, "frasi: le tessere scritte spariscono dal vassoio");
  check(phrase.levelCompletedAfterTyping, "frasi: il livello si completa dopo l'ultima sillaba corretta");
  check(phrase.saved && phrase.saved.typed, "frasi: la digitazione viene registrata nei progressi");
  const phraseApostrophe = await js(`
    stopTyping(true);
    startLevel(2);
    typingPrepare(typingOptionsForCurrent());
    const target = TYPE.target;
    for (const slot of L.slots.filter(s => !s.filled)) {
      for (const ch of slot.syllable) {
        if (ch === "'") document.querySelector('#oskBody [aria-label="Inserisci apostrofo"]').click();
        else document.querySelector('#oskBody .osk-key[data-key="' + ch.toLowerCase() + '"]').click();
      }
    }
    await sleep(350);
    return { target, done: TYPE.done, area: TYPE.area, complete: L.completed };
  `);
  check(phraseApostrophe.area === "level" && phraseApostrophe.done && phraseApostrophe.complete,
    "frasi: tastiera sullo schermo inserisce le sillabe e l'apostrofo");

  /* --- una storia illustrata e due esercizi in ciascun percorso --- */
  console.log("\n— STORIE ILLUSTRATE —");
  const stories = await js(`
    const results = [];
    for (let i = 0; i < STORYBOOKS.length; i++) {
      openStory(i);
      await sleep(180);
      const story = STORYBOOKS[i];
      const imgs = Array.from(document.querySelectorAll('.story-frame img'));
      await Promise.all(imgs.map(img => img.decode().catch(() => null)));
      const frames = imgs.length;
      const fill = Array.from(document.querySelectorAll('#storyFillOptions button'))
        .find(b => b.textContent === story.missing);
      if (fill) fill.click();
      const words = Array.from(document.querySelectorAll('#storyWordOptions button'));
      const ordered = words.sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));
      ordered.forEach(b => b.click());
      results.push({
        frames,
        loaded: imgs.filter(img => img.complete && img.naturalWidth > 0).length,
        prompt: document.querySelector('#storyFillSentence').textContent,
        fill: document.querySelector('#storyFillFeedback').textContent,
        order: document.querySelector('#storyWordFeedback').textContent,
        zoom: Number(document.querySelector('.app').style.zoom || 1),
        overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth
      });
    }
    return results;
  `);
  stories.forEach((s, i) => {
    check(s.frames === 3, `storia ${i + 1}: tre scene illustrate`);
    check(s.loaded === 3, `storia ${i + 1}: illustrazioni caricate (${s.loaded}/3)`);
    check(s.prompt.includes("______"), `storia ${i + 1}: la parola mancante è visibile`);
    check(s.fill.includes("Esatto"), `storia ${i + 1}: completamento della frase`);
    check(s.order.includes("riordinata"), `storia ${i + 1}: riordino di parole intere`);
    check(s.overflowX === 0, `storia ${i + 1}: nessun overflow orizzontale`);
  });

  console.log("\n" + (problems.length ? `✘ ${problems.length} PROBLEMI` : "✔ AUDIT SCRITTURA SUPERATO"));
  app.quit();
  setTimeout(() => process.exit(problems.length ? 1 : 0), 100);
}).catch(e => {
  console.error("FATAL", e);
  app.exit(1);
});
