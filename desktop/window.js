"use strict";
/**
 * Stato e zoom della finestra desktop.
 *
 * Chromium ricorda il fattore di zoom per origine dentro il profilo: se una
 * volta è stato ridotto (menu Vista, Ctrl+−), l'app desktop riapre con il
 * contenuto più stretto e i caratteri più piccoli, mentre la PWA — che ha un
 * profilo diverso — resta a zoom 1. Queste funzioni riportano sempre lo zoom
 * a 1 e tengono il comportamento verificabile senza aprire l'app intera.
 */
const fs = require("fs");
const path = require("path");

const DEFAULT_WIDTH = 1180;
const DEFAULT_HEIGHT = 840;
const MIN_WIDTH = 760;
const MIN_HEIGHT = 620;

/** Legge lo stato salvato; restituisce null se manca o non è utilizzabile. */
function loadWindowState(file) {
  try {
    const raw = JSON.parse(fs.readFileSync(file, "utf8"));
    const b = raw && raw.bounds;
    if (!b) return null;
    const numbers = [b.x, b.y, b.width, b.height].map(Number);
    if (!numbers.every(Number.isFinite)) return null;
    if (numbers[2] < MIN_WIDTH || numbers[3] < MIN_HEIGHT) return null;
    return {
      bounds: { x: Math.round(numbers[0]), y: Math.round(numbers[1]), width: Math.round(numbers[2]), height: Math.round(numbers[3]) },
      maximized: !!raw.maximized
    };
  } catch (e) {
    return null;
  }
}

/** Salva lo stato senza mai bloccare la chiusura dell'app. */
function saveWindowState(file, state) {
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(state));
  } catch (e) { /* la finestra si chiude lo stesso */ }
}

/** Vero se almeno un pezzo della finestra cade in uno schermo collegato. */
function visibleOnSomeDisplay(bounds, displays) {
  return (displays || []).some(display => {
    const area = display.workArea || display.bounds;
    if (!area) return false;
    const overlapX = Math.min(bounds.x + bounds.width, area.x + area.width) - Math.max(bounds.x, area.x);
    const overlapY = Math.min(bounds.y + bounds.height, area.y + area.height) - Math.max(bounds.y, area.y);
    return overlapX >= 80 && overlapY >= 60;
  });
}

/** Riduce e sposta i limiti dentro lo schermo in cui la finestra cade di più.
    Evita che una finestra più alta dell'area utile riapra sotto la barra dei
    menu o fuori dallo schermo. */
function clampToDisplay(bounds, displays) {
  let best = null;
  let bestArea = 0;
  (displays || []).forEach(display => {
    const area = display.workArea || display.bounds;
    if (!area) return;
    const width = Math.min(bounds.x + bounds.width, area.x + area.width) - Math.max(bounds.x, area.x);
    const height = Math.min(bounds.y + bounds.height, area.y + area.height) - Math.max(bounds.y, area.y);
    const overlap = Math.max(0, width) * Math.max(0, height);
    if (overlap > bestArea) { bestArea = overlap; best = area; }
  });
  if (!best) return bounds;
  const width = Math.min(bounds.width, best.width);
  const height = Math.min(bounds.height, best.height);
  return {
    x: Math.max(best.x, Math.min(bounds.x, best.x + best.width - width)),
    y: Math.max(best.y, Math.min(bounds.y, best.y + best.height - height)),
    width,
    height
  };
}

/**
 * Sceglie posizione e dimensione della finestra.
 * - se c'è uno stato salvato ed è ancora visibile, lo riusa;
 * - al primo avvio su Windows si apre massimizzata, per usare lo schermo
 *   come farebbe il browser;
 * - sulle altre piattaforme si parte dalla misura storica 1180×840.
 */
function resolveWindowState({ saved, displays, primaryWorkArea, firstRunMaximized }) {
  if (saved && visibleOnSomeDisplay(saved.bounds, displays)) {
    return { bounds: clampToDisplay(saved.bounds, displays), maximized: !!saved.maximized };
  }
  if (firstRunMaximized && primaryWorkArea) {
    return {
      bounds: {
        width: Math.min(DEFAULT_WIDTH, primaryWorkArea.width),
        height: Math.min(DEFAULT_HEIGHT, primaryWorkArea.height)
      },
      maximized: true
    };
  }
  return {
    bounds: primaryWorkArea
      ? { width: Math.min(DEFAULT_WIDTH, primaryWorkArea.width), height: Math.min(DEFAULT_HEIGHT, primaryWorkArea.height) }
      : { width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT },
    maximized: false
  };
}

/**
 * Tiene lo zoom a 1: i comandi del menu non possono più rimpicciolire
 * l'interfaccia, il valore salvato da Chromium viene annullato all'avvio e
 * il pizzico/zoom visivo è disattivato.
 */
function lockZoom(webContents) {
  const normal = () => {
    try {
      if (webContents.getZoomFactor() !== 1) webContents.setZoomFactor(1);
    } catch (e) { /* finestra già chiusa */ }
  };
  normal();
  if (typeof webContents.setVisualZoomLevelLimits === "function") {
    const limited = webContents.setVisualZoomLevelLimits(1, 1);
    if (limited && typeof limited.catch === "function") limited.catch(() => {});
  }
  webContents.on("dom-ready", normal);
  webContents.on("did-finish-load", normal);
  webContents.on("zoom-changed", event => {
    if (event && typeof event.preventDefault === "function") event.preventDefault();
    normal();
  });
  return normal;
}

module.exports = {
  DEFAULT_WIDTH,
  DEFAULT_HEIGHT,
  MIN_WIDTH,
  MIN_HEIGHT,
  loadWindowState,
  saveWindowState,
  visibleOnSomeDisplay,
  resolveWindowState,
  lockZoom
};
