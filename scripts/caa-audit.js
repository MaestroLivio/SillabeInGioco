"use strict";
// Audit senza rete in un profilo temporaneo. Per i fondi uniformi misura
// i colori calcolati dal browser; canvas e gradienti richiedono anche esame visivo.
const { app, BrowserWindow } = require("electron");
const path = require("path");
const fs = require("fs");
app.disableHardwareAcceleration();
app.commandLine.appendSwitch("mute-audio");

async function verifica() {
  const errori = new Set(), immagini = new Map(), modelli = new Set();
  const pausa = ms => new Promise(resolve => setTimeout(resolve, ms));
  const assert = (ok, nota) => { if (!ok) errori.add(nota); };
  const d = ViaggioDati;
  const testi = new Set([
    ...d.PAROLE.map(p => p.testo), ...d.FRASI.map(f => f.testo),
    ...d.FRASI.flatMap(f => f.parole.map(p => p.testo)),
    ...LEVELS.map(l => l.sentence), ...LEVELS.flatMap(l => l.sentence.split(/\s+/)),
    ...WORDS.map(w => w.word), ...SOUNDS.map(s => s.word),
    ...SYLL_ITEMS.filter(i => i.kind === "word").map(i => i.say),
    ...UnitaApprendimento.UNITA_APP.flatMap(u => u.contenuti.parole),
    ...UnitaApprendimento.SCHEDE_SUONO.map(s => fraseScheda(s).testo),
    ...paroleQuiz().map(s => s.join(""))
  ]);
  for (const t of testi) {
    const figure = FigureCAA.cerca(t);
    assert(figure.length > 0, "Figura assente: " + t);
    for (const f of figure) immagini.set(f.src, t);
  }
  await Promise.all([...immagini].map(async ([src, t]) => {
    const img = new Image();
    img.src = src;
    try { await img.decode(); } catch { errori.add("Immagine non decodificabile: " + t); }
  }));
  const lum = s => s.match(/\d+/g).slice(0,3).reduce((sum,c,i) => {
    const v = Number(c)/255;
    return sum + [0.2126,0.7152,0.0722][i]*(v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
  },0);
  let misure = 0;
  function contrasto(radice) {
    for (const e of radice.querySelectorAll("button,span,p,h1,h2,h3,small,div,label,strong,li,b")) {
      if (!e.getClientRects().length || ![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) continue;
      if (e.closest(".sr-only,[aria-hidden=true]") || getComputedStyle(e).visibility !== "visible") continue;
      const fg = getComputedStyle(e).color;
      for (let a = e; a; a = a.parentElement) {
        const s = getComputedStyle(a);
        const fonds = s.backgroundImage.match(/rgb\([^)]+\)/g) || [s.backgroundColor];
        if (fonds[0] === "rgba(0, 0, 0, 0)") continue;
        for (const bg of fonds.filter(c => c.startsWith("rgb("))) {
          const x = lum(fg), y = lum(bg);
          const r = (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
          misure++;
          assert(r >= 4.5, `${e.id || e.className}: ${fg} / ${bg} = ${r.toFixed(2)}`);
        }
        break;
      }
    }
  }
  function controlla(box) {
    assert(box.getClientRects().length, "Schermata nascosta: " + box.id);
    for (const notte of [false,true]) {
      document.body.classList.toggle("theme-night", notte);
      contrasto(box);
    }
  }
  settings.autoRead = false;
  const style = document.createElement("style");
  style.textContent = "*{transition:none!important;animation:none!important}";
  document.head.append(style);
  buildSoundQuiz(null);
  for (let i=0; i<SOUNDS.length; i++) {
    quiz.i = i;
    renderQuestion();
    assert(document.querySelector("#quizFocus img"), SOUNDS[i].word);
    controlla(document.querySelector("#screen-exercises"));
  }
  buildQuiz();
  for (let i=0; i<quiz.items.length; i++) {
    quiz.i = i;
    renderQuestion();
    assert(document.querySelector("#quizFocus img"), "Quiz misto: " + quiz.items[i].speak);
    controlla(document.querySelector("#screen-exercises"));
  }
  showScreen("tachy");
  tachyStart();
  tachyShowResponse();
  assert(!document.querySelector(".tachy-choice img"), "Tachistoscopio: la scelta deve richiedere la lettura");
  controlla(document.querySelector("#screen-tachy"));
  tachyCheck(TACHY.items[0].target);
  assert(!document.querySelector("#tachyImage").hidden, "Tachistoscopio senza figura");
  controlla(document.querySelector("#screen-tachy"));
  for (const l of LEVELS) {
    startLevel(l.index);
    controlla(document.querySelector("#screen-level"));
  }
  startWord(0);
  controlla(document.querySelector("#screen-words"));
  startSyll(0);
  controlla(document.querySelector("#screen-syll"));
  let momenti = 0;
  for (const u of UnitaApprendimento.UNITA_APP) {
    for (const m of u.momenti) {
      UnitaDebug.apriMomento(u.id,m);
      const box = document.querySelector("#screen-unita");
      controlla(box);
      box.querySelector("#uRiconOpts button")?.click();
      controlla(box);
      momenti++;
    }
  }
  ViaggioDebug.openViaggio();
  for (const u of d.UNITA) {
    ViaggioDebug.openUnit(u.id);
    const esercizi = ViaggioDebug.V.exercises;
    for (const [i, ex] of esercizi.entries()) {
      for (const o of ex.opzioni || []) {
        if (o.immagine || ex.modello === "inventa") assert(FigureCAA.html(o.testo), "Opzione senza figura: " + o.testo);
      }
      if (modelli.has(ex.modello)) continue;
      ViaggioDebug.startExercise(i);
      await pausa(30);
      const box = document.querySelector("#screen-viaggio");
      assert(box.querySelector("#vStimulus"), "Stimolo mancante: " + ex.modello);
      if (["frase-completa","frase-ordina","mod-doppia","mod-cqu"].includes(ex.modello)) {
        assert(!box.querySelector(".v-option img,.v-tile img"), "Suggerimento nella risposta: " + ex.modello);
      }
      if (ex.modello === "inventa") assert(box.querySelector(".v-tile img"), "Inventa senza tessere illustrate");
      if (ex.modello === "trova-iniziale") assert(box.querySelector(".image-option img,.image-option .v-emoji-big"), "Scelta visiva senza immagini");
      if (ex.stimolo.parola || ex.stimolo.fraseId || ex.stimolo.audio?.gruppo === "parole") {
        assert(box.querySelector("#vStimulus img,#vStimulus .v-emoji-big"), "Stimolo senza figura: " + ex.modello);
      }
      controlla(box);
      modelli.add(ex.modello);
    }
  }
  showScreen("home");
  const arcade = AvventuraArcade.ORDINE;
  const scene = [...new Set([...AvventuraScene.ORDINE,...arcade])];
  for (const id of scene) {
    const motore = arcade.includes(id) ? AvventuraArcade : AvventuraScene;
    motore.avvia(id, {unit:id === "teatro" ? "U18" : "U03"});
    await pausa(90);
    const box = document.querySelector("#av-arcade");
    if (!box) { errori.add("Non montato: " + id); continue; }
    box.querySelector("[data-mostra]")?.click();
    if (["teatro","astronave","ponte","proiettore","fotogramma"].includes(id)) {
      assert(!box.querySelector(".av-choice img"), "Scelta testuale illustrata: " + id);
    }
    if (id === "mercato") assert(box.querySelector(".av-choice img"), "Mercato senza ceste illustrate");
    controlla(box);
    box.querySelector("[data-nascondi]")?.click();
    if (["bolle","officina","mercato","robot","labirinto","astronave","treno","tamburo","ponte","teatro","telaio","proiettore","fotogramma"].includes(id)) {
      assert(box.querySelector(".caa-figure img"), "Scena senza figura: " + id);
    }
    controlla(box);
    box.querySelector("#avExitBtn")?.click();
    await pausa(40);
  }
  assert(scene.length >= 20 && modelli.size >= 30 && misure > 500, "Copertura insufficiente");
  return { testi:testi.size, immagini:immagini.size, momenti, scene:scene.length, modelli:modelli.size, misure, errori:[...errori] };
}
app.whenReady().then(async () => {
  const win = new BrowserWindow({width:Number(process.env.CAA_WIDTH)||1280,height:860,show:false,webPreferences:{partition:"audit-caa"}});
  win.webContents.on("console-message", (_,level,msg) => { if (level >= 3) console.error(msg); });
  await win.loadFile(path.resolve(__dirname,"../index.html"));
  const result = await win.webContents.executeJavaScript(`(${verifica.toString()})().catch(e=>({errori:[e.stack]}))`);
  console.log(result);
  if (process.env.CAA_SCREEN) {
    await win.webContents.executeJavaScript(`AvventuraScene.avvia("teatro",{unit:"U18"});void 0`);
    await new Promise(resolve => setTimeout(resolve,500));
    fs.writeFileSync(process.env.CAA_SCREEN,(await win.webContents.capturePage()).toPNG());
  }
  app.exit(result.errori.length ? 1 : 0);
}).catch(e => { console.error(e); app.exit(1); });
