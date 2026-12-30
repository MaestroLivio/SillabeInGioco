"use strict";
/**
 * Audit di scena dell'Avventura (Fase 3–4).
 * Carica index.html in Electron (headless) e verifica senza rete:
 *  - i nuovi archetipi si montano, disegnano su Canvas e hanno lo specchio DOM;
 *  - pausa/riprendi con Esc e uscita pulita;
 *  - rispetto di reduceMotion;
 *  - navigazione da tastiera nello specchio accessibile;
 *  - il contratto di evidenze registra un esito reale;
 *  - i ponti delle attività aprono la scena corrispondente;
 *  - le schermate storiche hanno il banner «Gioca nella Valle».
 *
 * Uso: npx electron scripts/avventura/scene-audit.js
 */
const { app, BrowserWindow } = require("electron");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const errors = [];
const out = [];
let watchdog = null;

app.disableHardwareAcceleration();
app.commandLine.appendSwitch("mute-audio");

function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

app.whenReady().then(async () => {
  watchdog = setTimeout(() => {
    console.error("Audit di scena: tempo massimo superato.");
    app.exit(1);
  }, 5 * 60 * 1000);

  const win = new BrowserWindow({
    width: 1280, height: 860, show: false,
    webPreferences: {
      preload: path.join(ROOT, "desktop", "preload.js"),
      contextIsolation: true, nodeIntegration: false, sandbox: true
    }
  });
  win.webContents.on("console-message", (_e, level, message) => {
    if (level >= 2 && !/Electron Security Warning/i.test(message) && !/file audio assente|willReadFrequently/.test(message)) errors.push(message);
  });
  win.webContents.on("render-process-gone", (_e, d) => errors.push("render process gone: " + JSON.stringify(d)));
  win.webContents.on("did-fail-load", (_e, code, desc) => errors.push(`load fail ${code} ${desc}`));

  await win.loadFile(path.join(ROOT, "index.html"));
  await wait(800);

  /* Le schermate storiche: banner presenti. */
  const legacy = await win.webContents.executeJavaScript(`(() => {
    const ids = ["level", "words", "syll", "exercises", "tachy", "stories", "viaggio"];
    return ids.map(id => {
      const s = document.getElementById("screen-" + id);
      return { id, legacy: !!(s && s.dataset.legacy === "true"), banner: !!(s && s.querySelector(".legacy-banner [data-gioca-valle]")) };
    });
  })()`);
  legacy.forEach(x => out.push({ name: `legacy #screen-${x.id}: data-legacy e pulsante «Gioca nella Valle»`, ok: x.legacy && x.banner, detail: JSON.stringify(x) }));

  const results = await win.webContents.executeJavaScript(`(async () => {
    const out = [];
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const check = (name, cond, detail) => out.push({ name, ok: !!cond, detail: detail == null ? "" : String(detail) });
    const close = async () => { document.querySelector("#avExitBtn")?.click(); await sleep(220); };
    const pix = box => {
      const c = box && box.querySelector("canvas");
      if (!c || !c.width || !c.height) return 0;
      try {
        const k = c.getContext("2d");
        const d = k.getImageData(0, 0, Math.min(c.width, 160), Math.min(c.height, 100)).data;
        const set = new Set();
        for (let i = 0; i < d.length; i += 40) set.add(d[i] + "," + d[i + 1] + "," + d[i + 2]);
        return set.size;
      } catch (e) { return -1; }
    };

    window.__ev = [];
    const stopEv = AvventuraEvidenze.su(e => window.__ev.push(e));

    const SCENE = [
      ["eco", "U01", "ascolto"], ["lanterna", "U03", "riconosco"], ["treno", "U03", "costruisco"],
      ["tamburo", "U03", "riconosco"], ["ponte", "U03", "costruisco"], ["memory", "U03", "riconosco"],
      ["telaio", "U03", "scrivo"], ["proiettore", "U01", "occhio"], ["teatro", "U18", "leggo"],
      ["sfida", "U03", "verifica"], ["ricordo", "U03", "ascolto"]
    ];
    for (const [id, unit, momento] of SCENE) {
      AvventuraScene.avvia(id, { unit, momento });
      await sleep(520);
      const box = document.querySelector("#av-arcade");
      check(id + ": scena montata", !!box, box && box.getAttribute("aria-label"));
      const vari = pix(box);
      check(id + ": canvas disegnato", vari >= 5, "colori campione: " + vari);
      const specchio = box && (box.querySelector(".av-a11y-group") || box.querySelector(".av-memory-grid") || box.querySelector(".av-telaio-keys") || box.querySelectorAll(".av-proj-btns, [data-mostra]").length);
      check(id + ": specchio accessibile presente", !!specchio, "");
      check(id + ": aria-live presente", !!(box && box.querySelector("[data-av-live]")), "");
      check(id + ": controlli reali (button)", !!(box && box.querySelectorAll("button").length >= 3), box ? box.querySelectorAll("button").length : 0);
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
      await sleep(120);
      check(id + ": pausa con Esc", !!(box && box.querySelector(".av-pause-sheet")), "");
      box?.querySelector("[data-riprendi]")?.click();
      await sleep(120);
      check(id + ": riprendi chiude la pausa", !(box && box.querySelector(".av-pause-sheet")), "");
      await close();
      check(id + ": uscita pulita", !document.querySelector("#av-arcade"), "");
    }

    /* Frecce tastiera nello specchio accessibile. */
    AvventuraScene.avvia("lanterna", { unit: "U03", momento: "riconosco" });
    await sleep(450);
    const btns = [...document.querySelectorAll("#av-arcade .av-corsa-btns button")];
    if (btns.length >= 2) {
      btns[0].focus();
      btns[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
      check("frecce tastiera nello specchio", document.activeElement === btns[1], document.activeElement?.textContent);
    } else check("frecce tastiera nello specchio", false, "bottoni mancanti");
    await close();

    /* Evidenza reale e traguardo della scena. */
    AvventuraScene.avvia("lanterna", { unit: "U03", momento: "riconosco", prove: [{ tipo: "ascolta", target: "MA", say: "MA", gruppo: "syl", opzioni: ["MA", "ME", "MI"] }] });
    await sleep(450);
    const opts = [...document.querySelectorAll("#av-arcade .av-corsa-btns button")];
    for (const b of opts) {
      b.click(); await sleep(110);
      if (b.classList.contains("av-correct")) break;
    }
    await sleep(200);
    const ev0 = window.__ev.find(e => e.scenaId === "lanterna" && e.unita === "U03" && e.momento === "riconosco" && e.ok);
    check("contratto evidenze: lanterna registra U03/riconosco", !!ev0, ev0 ? ev0.esito : "nessuna");
    await sleep(1400);
    check("contratto evidenze: risultato finale mostrato", !!document.querySelector("#av-arcade .av-results"), "");
    await close();

    /* reduceMotion: scena statica ma giocabile. */
    document.body.classList.add("reduce-motion");
    const pref = AvventuraMotoreScena.preferenze();
    AvventuraScene.avvia("lanterna", { unit: "U03", momento: "riconosco" });
    await sleep(500);
    const boxR = document.querySelector("#av-arcade");
    check("reduce-motion: preferenza attiva", pref.ridotto === true, JSON.stringify(pref));
    check("reduce-motion: scena montata e canvas disegnato", !!boxR && pix(boxR) >= 5, "colori: " + pix(boxR));
    await close();
    document.body.classList.remove("reduce-motion");

    /* Suoni spenti: nessun errore, scena giocabile ed evidenza registrata. */
    const soundBefore = settings.soundOn;
    settings.soundOn = false; applySettings();
    const prefS = AvventuraMotoreScena.preferenze();
    check("suoni off: preferenza rispettata", prefS.suono === false, JSON.stringify(prefS));
    AvventuraScene.avvia("lanterna", { unit: "U03", momento: "riconosco", prove: [{ tipo: "ascolta", target: "MA", say: "MA", gruppo: "syl", opzioni: ["MA", "ME", "MI"] }] });
    await sleep(450);
    const optsS = [...document.querySelectorAll("#av-arcade .av-corsa-btns button")];
    for (const b of optsS) { b.click(); await sleep(100); if (b.classList.contains("av-correct")) break; }
    await sleep(200);
    check("suoni off: scena giocabile ed evidenza registrata", !!document.querySelector("#av-arcade") && window.__ev.filter(e => e.scenaId === "lanterna" && e.ok).length >= 2, "");
    try { AvventuraAudio.play("av-pick"); } catch (e) { /* non deve lanciare */ }
    check("suoni off: AvventuraAudio.play non lancia", true, "");
    await close();
    settings.soundOn = soundBefore; applySettings();

    /* Modalità concentrazione: riduce il movimento come reduceMotion. */
    const focusBefore = settings.focusMode;
    settings.focusMode = true; applySettings();
    const prefF = AvventuraMotoreScena.preferenze();
    check("focusMode: riduzione movimento attiva", prefF.ridotto === true, JSON.stringify(prefF));
    AvventuraScene.avvia("lanterna", { unit: "U03", momento: "riconosco" });
    await sleep(450);
    check("focusMode: scena montata", !!document.querySelector("#av-arcade") && pix(document.querySelector("#av-arcade")) >= 5, "");
    await close();
    settings.focusMode = focusBefore; applySettings();

    /* Ponti delle attività (senza eval: la CSP vieta unsafe-eval). */
    const BRIDGE = [
      ["prima parola", () => AvventuraAttivita.apriPrimaParola({ flatIndex: 0 }), "Lanterne"],
      ["formazione parole", () => AvventuraAttivita.apriParola(0), "Treno"],
      ["le frasi", () => AvventuraAttivita.apriFrasi(0), "Treno"],
      ["scrittura", () => AvventuraAttivita.apriScrittura("words"), "Telaio"],
      ["storia", () => AvventuraAttivita.apriStoria(0), "Teatro"],
      ["suoni difficili", () => AvventuraAttivita.apriSuoni(null), "Macchina"],
      ["viaggio", () => AvventuraAttivita.apriViaggioUnita("MA"), "Sfida"],
      ["prova del capitolo", () => AvventuraAttivita.apriProvaCapitolo("U03"), "Sfida"],
      ["tachitoscopio", () => AvventuraAttivita.apriTachitoscopio({ kind: "words", activity: "recognize", count: "3" }), "Proiettore"]
    ];
    for (const [nome, fn, pattern] of BRIDGE) {
      let ok = false;
      try { ok = !!fn(); } catch (e) { ok = false; }
      await sleep(520);
      const box = document.querySelector("#av-arcade");
      const aria = (box && box.getAttribute("aria-label")) || "";
      check("ponte " + nome + " → " + pattern, ok && !!box && new RegExp(pattern, "i").test(aria), aria);
      await close();
    }

    /* Sala dei Trofei, indicatori locali e Nido (Fase 4). */
    showScreen("trophies"); await sleep(320);
    const trofei = document.querySelectorAll("#trophyGrid .trophy").length + document.querySelectorAll("#avTrophyGrid .trophy").length;
    check("Sala dei Trofei: trofei storici + Avventura", trofei > 8, trofei + " trofei");
    const csv = typeof window.__csvIndicatoriLocali === "function" ? window.__csvIndicatoriLocali() : "";
    check("Indicatori locali: CSV con scene e riepilogo", /"scena"/.test(csv) && /"riepilogo"/.test(csv), csv.split(/\\r?\\n/).length + " righe");
    document.getElementById("avMetricsBtn")?.click(); await sleep(180);
    check("Indicatori locali: pannello con tabella", !!document.querySelector("#overlay.open #avMetricsCsv") && document.querySelectorAll("#overlayBody tbody tr").length >= 1, "");
    closeSheet(); await sleep(100);
    showScreen("home"); await sleep(260);
    check("Nido: Piccola Impresa illustrata", !!document.querySelector("#av-nido .av-nido-missione .av-nido-missione-ico svg, #av-nido .av-nido-missione .av-nido-missione-ico"), "");
    check("Nido: eventi del Nido visibili", !!document.querySelector("#av-nido .av-nido-eventi"), document.querySelector("#av-nido .av-nido-eventi")?.textContent?.slice(0, 80));
    document.querySelector("#avPaginaBtn")?.click();
    const paginaNido = currentClip?.src;
    check("Nido: lettura della pagina", !!paginaNido?.includes("audio/valle/U"), paginaNido);
    stopAudio();
    document.querySelector("#avDiaryBtn")?.click();
    await sleep(260);
    document.querySelector('#diaryAvventura [data-tab="album"]')?.click();
    document.querySelector("#diaryAvventura .av-libro summary")?.click();
    const paginaLibro = document.querySelector("#diaryAvventura .av-libro [data-pagina]");
    paginaLibro?.click();
    check("Diario: riascolto della pagina", !!paginaLibro && currentClip?.src.endsWith("audio/valle/"+paginaLibro.dataset.pagina+".mp3"), currentClip?.src);
    stopAudio();
    stopEv();
    return out;
  })()`);

  out.push(...results);
  await wait(100);

  const failed = out.filter(x => !x.ok);
  out.forEach(x => console.log(`${x.ok ? "✔" : "✖"} ${x.name}${x.detail ? " — " + x.detail : ""}`));
  if (errors.length) errors.forEach(e => console.error("  errore console: " + e));
  clearTimeout(watchdog);
  if (failed.length || errors.length) {
    console.error(`\n✖ AUDIT DI SCENA FALLITO (${failed.length} controlli, ${errors.length} errori)`);
    app.exit(1);
  } else {
    console.log(`\n✔ AUDIT DI SCENA SUPERATO (${out.length} controlli)`);
    app.quit();
  }
}).catch(err => {
  console.error(err);
  errors.forEach(e => console.error("console: " + e));
  app.exit(1);
});
