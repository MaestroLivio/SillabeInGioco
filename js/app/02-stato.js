"use strict";

/* ------------------------------------------------------------------
   2. STATO E PERSISTENZA
   ------------------------------------------------------------------ */
const STORE_KEY = "sillabe.progress.v2";
const SETTINGS_KEY = "sillabe.settings.v2";

const DEFAULT_SETTINGS = {
  fontScale: 1,
  theme: "day",
  focusMode: false,
  rate: 0.9,
  volume: 0.9,
  soundOn: true,
  autoRead: true,
  reduceMotion: false,
  allCaps: false,
  readWords: true,
  /* pausa fra un fonema e il successivo nell'ascolto «a suoni» (s):
     un fonema dietro l'altro senza pausa non si distingue */
  fonemeGap: 0.28,
  exercise: "all",
  /* dimensione di caselle e tessere negli esercizi (slider in fondo) */
  slotScale: 1
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return Object.assign({}, fallback, JSON.parse(raw));
  } catch (e) { return fallback; }
}
function saveJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch (e) { avvisaArchivio(); return false; }
}
function avvisaArchivio() {
  const box = document.getElementById("toast");
  if (box) toast("Spazio locale non disponibile. La sessione continua senza salvataggio.",6000);
}

let settings = loadJSON(SETTINGS_KEY, DEFAULT_SETTINGS);
let progress = loadJSON(STORE_KEY, { levels: {}, exercises: { sessions: 0, best: 0 }, listens: 0, lastLevel: 1 });
if (!progress.levels) progress.levels = {};

/* Preferenza sul controllo aggiornamenti (solo desktop). Vive nel processo
   principale, non in localStorage: la decide l'app, non la pagina. */
const UPDATE_PREF = { checkOnStartup: true };

const L = {
  screen: "home",
  levelIndex: 0,
  slots: [],
  tiles: [],
  startedAt: 0,
  mistakes: 0,
  hints: 0,
  selectedTile: null,
  completed: false,
  listenCount: 0
};

/* Stato del laboratorio di formazione parole (schermata «Parole»). */
const W = {
  index: 0,
  slots: [],
  tiles: [],
  selectedTile: null,
  completed: false,
  mistakes: 0,
  hints: 0
};

const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}
function toast(msg, ms = 2200) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove("show"), ms);
}
function announce(msg) { $("#live").textContent = msg; }
