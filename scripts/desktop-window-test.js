"use strict";
/**
 * Verifica il comportamento della finestra desktop:
 * - lo stato salvato viene riusato solo se è ancora visibile;
 * - al primo avvio Windows si apre massimizzata, macOS no;
 * - lo zoom salvato da Chromium (es. 0.8) non resta attivo: la pagina torna
 *   sempre al fattore 1, così i caratteri non sono più piccoli della versione web.
 *
 * Uso: npx electron scripts/desktop-window-test.js
 */
const { app, BrowserWindow } = require("electron");
const path = require("path");
const fs = require("fs");
const os = require("os");

const ROOT = path.join(__dirname, "..");
const TEMP = fs.mkdtempSync(path.join(os.tmpdir(), "sillabe-window-"));
app.setPath("userData", TEMP);
app.disableHardwareAcceleration();
app.commandLine.appendSwitch("mute-audio");
app.on("window-all-closed", () => { /* il test crea più finestre */ });

let failed = 0;
function check(ok, label, detail) {
  console.log(`${ok ? "✔" : "✖"} ${label}${detail === undefined ? "" : " — " + detail}`);
  if (!ok) failed++;
}

const { loadWindowState, saveWindowState, resolveWindowState, lockZoom } = require("../desktop/window");

function pureChecks() {
  console.log("— STATO DELLA FINESTRA —");
  const file = path.join(TEMP, "window-state.json");
  check(loadWindowState(file) === null, "senza file lo stato è vuoto");

  saveWindowState(file, { bounds: { x: 100, y: 80, width: 1200, height: 800 }, maximized: false });
  const saved = loadWindowState(file);
  check(saved && saved.bounds.width === 1200 && saved.maximized === false, "lo stato salvato viene riletto", JSON.stringify(saved));

  fs.writeFileSync(file, "{ rotto");
  check(loadWindowState(file) === null, "un file corrotto non blocca l'avvio");

  const displays = [{ workArea: { x: 0, y: 0, width: 1920, height: 1040 } }];
  const visible = resolveWindowState({
    saved: { bounds: { x: 120, y: 90, width: 1200, height: 800 }, maximized: true },
    displays, primaryWorkArea: displays[0].workArea, firstRunMaximized: true
  });
  check(visible.maximized === true && visible.bounds.width === 1200,
    "una finestra ancora visibile riapre dov'era", JSON.stringify(visible));

  const offscreen = resolveWindowState({
    saved: { bounds: { x: 5000, y: 4000, width: 1200, height: 800 }, maximized: false },
    displays, primaryWorkArea: displays[0].workArea, firstRunMaximized: true
  });
  check(offscreen.maximized === true,
    "una finestra fuori schermo viene sostituita e massimizzata", JSON.stringify(offscreen));

  const firstWin = resolveWindowState({ saved: null, displays, primaryWorkArea: displays[0].workArea, firstRunMaximized: true });
  check(firstWin.maximized === true, "primo avvio Windows: massimizzata");

  const firstMac = resolveWindowState({ saved: null, displays, primaryWorkArea: displays[0].workArea, firstRunMaximized: false });
  check(firstMac.maximized === false && firstMac.bounds.width === 1180,
    "primo avvio macOS: finestra 1180×840", JSON.stringify(firstMac));

  const tooTall = resolveWindowState({
    saved: { bounds: { x: 130, y: -24, width: 1180, height: 840 }, maximized: false },
    displays: [{ workArea: { x: 0, y: 25, width: 1440, height: 790 } }],
    primaryWorkArea: { x: 0, y: 25, width: 1440, height: 790 }, firstRunMaximized: false
  });
  check(tooTall.bounds.y === 25 && tooTall.bounds.height === 790,
    "una finestra più alta dello schermo viene riportata dentro l'area utile", JSON.stringify(tooTall.bounds));
}

async function zoomChecks() {
  console.log("\n— ZOOM SALVATO DA CHROMIUM —");
  /* Una finestra senza blocco porta l'origine file:// a 0.8, come farebbe
     il vecchio comando «Riduci» del menu. Misura contenuta: i runner CI
     hanno schermi piccoli e ridimensionano la finestra. */
  const first = new BrowserWindow({
    width: 900, height: 640, show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  await first.loadFile(path.join(ROOT, "index.html"));
  await new Promise(r => setTimeout(r, 400));
  first.webContents.setZoomFactor(0.8);
  await new Promise(r => setTimeout(r, 300));
  check(Math.abs(first.webContents.getZoomFactor() - 0.8) < 0.001, "il fattore 0.8 viene applicato");
  first.destroy();
  await new Promise(r => setTimeout(r, 300));

  /* La finestra dell'app usa il blocco: anche ereditando 0.8, dopo il
     caricamento deve tornare a 1. Qui NON si passa `zoomFactor` fra le
     preferenze, così si verifica il blocco e non solo il valore iniziale. */
  const appWindow = new BrowserWindow({
    width: 900, height: 640, show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  lockZoom(appWindow.webContents);
  await appWindow.loadFile(path.join(ROOT, "index.html"));
  await new Promise(r => setTimeout(r, 900));
  const factor = appWindow.webContents.getZoomFactor();
  check(Math.abs(factor - 1) < 0.001, "lo zoom torna a 1 dopo il caricamento", factor);

  const content = appWindow.getContentBounds();
  const inner = await appWindow.webContents.executeJavaScript("[innerWidth, innerHeight, devicePixelRatio]");
  /* Il runner CI può avere uno schermo più piccolo della finestra richiesta:
     il confronto è con la larghezza che Electron ha davvero concesso. */
  check(Math.abs(inner[0] - content.width) <= 1,
    "la larghezza CSS corrisponde alla finestra", inner[0] + " vs " + content.width);

  /* Il menu «Vista» cambia `settings.fontScale` dentro la pagina: le funzioni
     globali devono essere raggiungibili da executeJavaScript. */
  const api = await appWindow.webContents.executeJavaScript(
    "[typeof settings, typeof saveJSON, typeof applySettings, typeof syncBottomBarHeight, typeof scheduleFit]");
  check(api.every(t => t !== "undefined"), "le funzioni per il testo sono raggiungibili dal menu", api.join(","));

  appWindow.destroy();
  await new Promise(r => setTimeout(r, 200));
}

app.whenReady().then(async () => {
  try {
    pureChecks();
    await zoomChecks();
  } catch (err) {
    console.error("Errore nel test:", err);
    failed++;
  }
  fs.rmSync(TEMP, { recursive: true, force: true });
  console.log(`\n${failed === 0 ? "✔ FINESTRA DESKTOP VERIFICATA" : "✖ CONTROLLI FALLITI: " + failed}`);
  app.exit(failed === 0 ? 0 : 1);
});
