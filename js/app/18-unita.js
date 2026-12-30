"use strict";

/* ------------------------------------------------------------------
   18. UNITÀ DI APPRENDIMENTO — percorso unico
   ------------------------------------------------------------------
   Mappa delle 6 fasi e 20 unità, scheda dell'unità, sessione con i sette
   momenti, padronanza per abilità, migrazione dei progressi esistenti e
   cruscotto delle nove abilità. I contenuti vengono dai moduli già
   presenti: js/unita-apprendimento.js è solo la mappa.
   ------------------------------------------------------------------ */

const UNIT_KEY = "sillabe.units.v1";
const UA = window.UnitaApprendimento;

function unitaStoreDefault() {
  return {
    v: 1, profili: {}, migrato: false,
    insegnante: { soglia: 0.8, senzaScrittura: false, senzaOcchio: false, dettato: false, forzate: [] }
  };
}
function unitaStoreLoad() {
  try {
    const raw = localStorage.getItem(UNIT_KEY);
    if (!raw) return unitaStoreDefault();
    const base = unitaStoreDefault();
    const parsed = JSON.parse(raw);
    const out = Object.assign(base, parsed);
    out.profili = out.profili || {};
    out.insegnante = Object.assign(base.insegnante, parsed.insegnante || {});
    out.insegnante.forzate = Array.isArray(out.insegnante.forzate) ? out.insegnante.forzate : [];
    return out;
  } catch (e) { return unitaStoreDefault(); }
}
let UNITA_STORE = unitaStoreLoad();
function unitaStoreSave() { saveJSON(UNIT_KEY, UNITA_STORE); }
function unitaImpostazioni() { return UNITA_STORE.insegnante; }
function unitaProfiloId() {
  try {
    if (window.ViaggioDebug && window.ViaggioDebug.store && window.ViaggioDebug.store.attivo) {
      return window.ViaggioDebug.store.attivo;
    }
  } catch (e) { /* profilo predefinito */ }
  return "p1";
}
function unitaProfiloRecord() {
  const id = unitaProfiloId();
  if (!UNITA_STORE.profili[id]) UNITA_STORE.profili[id] = { unita: {} };
  if (!UNITA_STORE.profili[id].unita) UNITA_STORE.profili[id].unita = {};
  return UNITA_STORE.profili[id];
}
function unitaRec(uid) {
  const p = unitaProfiloRecord();
  if (!p.unita[uid]) {
    p.unita[uid] = {
      abilita: {}, momenti: {}, sessioni: [], frasiLette: 0,
      ultima: 0, solida: false, prossimaRevisione: 0, revisioni: 0
    };
  }
  const r = p.unita[uid];
  r.abilita = r.abilita || {};
  r.momenti = r.momenti || {};
  r.sessioni = r.sessioni || [];
  return r;
}

function viaggioDati() { return window.ViaggioDati || null; }
function nomeMomento(id) {
  const m = UA.MOMENTI.find(x => x.id === id);
  return m ? m.nome : id;
}
function nomeAbilita(id) {
  const a = UA.ABILITA.find(x => x.id === id);
  return a ? a.nome : id;
}

/* ------------------------------------------------------------------
   CONTENUTI DELL'UNITÀ (dagli archivi esistenti)
   ------------------------------------------------------------------ */
function unitaSillabe(uid) {
  const u = UA.unita(uid);
  const D = viaggioDati();
  if (!u) return [];
  if (uid === "U01") return ["A", "E", "I", "O", "U"];
  const out = [];
  u.contenuti.famiglie.forEach(fid => {
    const fam = D && D.FAMIGLIE.find(f => f.id === fid);
    if (!fam) return;
    fam.unita.forEach(raw => {
      const t = typeof raw === "string" ? raw : raw.testo;
      if (t && !out.includes(t)) out.push(t);
    });
  });
  return out;
}
function tutteLeSillabe() {
  const D = viaggioDati();
  if (!D) return [];
  return D.UNITA.filter(x => x.tipo === "sillaba").map(x => x.testo);
}
function unitaParole(uid) {
  const u = UA.unita(uid);
  const D = viaggioDati();
  if (!u) return [];
  const out = [];
  const seen = new Set();
  u.contenuti.parole.forEach(w => {
    const key = String(w).toLowerCase();
    if (seen.has(key)) return;
    const p = D && D.parola(w);
    if (p) {
      seen.add(key);
      out.push({
        testo: p.testo, audioKey: p.audioKey, sillabe: p.sillabe.slice(),
        img: p.immagine && p.immagine.src || null
      });
    } else {
      seen.add(key);
      out.push({
        testo: String(w).toUpperCase(), audioKey: key,
        sillabe: null, img: null, soundOnly: true
      });
    }
  });
  return out;
}
function parolaConSillabe(uid) {
  const out = unitaParole(uid).filter(p => p.sillabe && p.sillabe.length >= 2);
  if (!out.length) {
    const D = viaggioDati();
    if (D) D.PAROLE.filter(p => p.sillabe.length >= 2).slice(0, 6).forEach(p => out.push({
      testo: p.testo, audioKey: p.audioKey, sillabe: p.sillabe.slice(),
      img: p.immagine && p.immagine.src || null
    }));
  }
  return out;
}
function unitaFrasi(uid,soloUnita=false) {
  const u = UA.unita(uid);
  const D = viaggioDati();
  if (!u || !D) return [];
  const out = [];
  const visti = new Set();
  const add = f => {
    if (!f || !f.testo || visti.has(f.testo)) return;
    visti.add(f.testo);
    out.push(f);
  };
  const sillabe = new Set(unitaSillabe(uid));
  if (sillabe.size) {
    D.FRASI.filter(f => sillabe.has(f.sillabaBersaglio)).slice(0, 6).forEach(f => add({
      testo: f.testo, id: f.id, group: "frasiViaggio",
      parole: f.parole.map(p => p.testo)
    }));
  }
  if (u.contenuti.livelli.length && typeof LEVELS !== "undefined") {
    const [da, a] = u.contenuti.livelli;
    for (let n = da; n <= a; n++) {
      const lvl = LEVELS[n - 1];
      if (lvl) add({ testo: lvl.sentence.toUpperCase(), id: String(lvl.id), group: "frasi", parole: lvl.sentence.split(/\s+/) });
    }
  }
  if (u.contenuti.storie.length && typeof STORYBOOKS !== "undefined" && typeof LEVELS !== "undefined") {
    u.contenuti.storie.forEach(i => {
      const st = STORYBOOKS[i];
      if (!st) return;
      st.levels.forEach(id => {
        const lvl = LEVELS[id - 1];
        if (lvl) add({ testo: lvl.sentence.toUpperCase(), id: String(lvl.id), group: "frasi", parole: lvl.sentence.split(/\s+/) });
      });
    });
  }
  if (!out.length && !soloUnita) {
    const nomi = new Set(unitaParole(uid).map(p=>p.testo.toUpperCase()));
    const collegate = D.FRASI.filter(f=>f.parole.some(p=>nomi.has(p.testo.toUpperCase())));
    (collegate.length ? collegate : D.FRASI).slice(0, 3).forEach(f => add({
      testo: f.testo, id: f.id, group: "frasiViaggio",
      parole: f.parole.map(p => p.testo)
    }));
  }
  return out;
}
function schedaSuono(sound) {
  const list = (typeof SOUNDS !== "undefined" ? SOUNDS : []);
  return list.find(s => s.sound === sound) || null;
}
function fraseScheda(scheda) {
  const D = viaggioDati();
  if (scheda.fraseId && D && D.frase(scheda.fraseId)) {
    const f = D.frase(scheda.fraseId);
    return { testo: f.testo, id: f.id, group: "frasiViaggio", parole: f.parole.map(p => p.testo) };
  }
  const parole = (scheda.frase || []).slice();
  return { testo: parole.join(" "), parole, group: "parole", custom: true };
}
function parlaFrase(frase, onend) {
  if (!frase) { if (onend) onend(); return; }
  stopAudio();
  if (frase.custom || !frase.id) {
    const parts = (frase.parole || frase.testo.split(/\s+/)).map(w => ({ text: w, group: "parole" }));
    if (!parts.length) { if (onend) onend(); return; }
    speakSequence(parts, { rate: Math.max(0.65, settings.rate - 0.05) });
    if (onend) setTimeout(onend, Math.min(4000, 550 * parts.length));
    return;
  }
  speak(frase.id, {
    group: frase.group || "frasiViaggio",
    fallbackText: frase.testo,
    rate: Math.max(0.65, settings.rate - 0.05),
    onend
  });
}

/* ------------------------------------------------------------------
   PADRONANZA, SBLOCCO, RIPASSO
   ------------------------------------------------------------------ */
function statoParola(dett, soglia) {
  if (!dett || !dett.tentativi) return "da fare";
  if (dett.tentativi >= 2 && dett.autonome >= 1 && dett.pct >= soglia * 100) return "solido";
  return "in allenamento";
}
function unitaMastery(uid) {
  const u = UA.unita(uid);
  if (!u) return { pct: 0, solida: false, abilita: {}, ok: false, solide: 0, tot: 0, cor: 0, helpRate: 0 };
  const rec = unitaRec(uid);
  const soglia = unitaImpostazioni().soglia || 0.8;
  let tot = 0, cor = 0, aiuti = 0, solide = 0;
  const dettaglio = {};
  u.abilita.forEach(a => {
    const r = rec.abilita[a] || {};
    const t = r.tentativi || 0, c = r.corrette || 0, ai = r.aiuti || 0;
    const d = {
      tentativi: t, corrette: c, aiuti: ai, autonome: r.autonome || 0,
      pct: t ? Math.round(c / t * 100) : 0
    };
    d.stato = statoParola(d, soglia);
    if (d.stato === "solido") solide++;
    dettaglio[a] = d;
    tot += t; cor += c; aiuti += ai;
  });
  const ratio = tot ? cor / tot : 0;
  const helpRate = tot ? aiuti / tot : 0;
  const giorni = new Set(rec.sessioni.map(t => {
    const d = new Date(t);
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  })).size;
  const abilitaOk = u.abilita.every(a => {
    const d = dettaglio[a];
    return d.tentativi >= 2 && d.autonome >= 1;
  });
  const leggoOk = !u.momenti.includes("leggo") || rec.frasiLette >= 1;
  const ok = tot >= 8 && abilitaOk && ratio >= soglia && helpRate <= 0.35 && giorni >= 2 && leggoOk;
  return {
    pct: Math.round(ratio * 100), ok, solida: ok, ratio, helpRate, tot, cor,
    solide, giorni, abilita: dettaglio, leggoOk,
    soglia
  };
}
function unitaAggiornaStato(uid) {
  const rec = unitaRec(uid);
  const m = unitaMastery(uid);
  const era = !!rec.solida;
  rec.solida = m.ok;
  if (m.ok && !era) {
    rec.revisioni = rec.revisioni || 0;
    const giorni = rec.revisioni === 0 ? 7 : rec.revisioni === 1 ? 14 : 30;
    rec.prossimaRevisione = Date.now() + giorni * 86400000;
  }
  if (!m.ok) rec.prossimaRevisione = 0;
  return { era, ora: rec.solida };
}
function unitaRecord(uid, abilita, corretta, aiuto) {
  const u = UA.unita(uid);
  if (!u) return;
  const rec = unitaRec(uid);
  const a = u.abilita.includes(abilita) ? abilita : (u.abilita.includes("PA") ? "PA" : u.abilita[0]);
  if (!a) return;
  if (!rec.abilita[a]) rec.abilita[a] = { corrette: 0, tentativi: 0, aiuti: 0, autonome: 0, ultimo: 0 };
  const r = rec.abilita[a];
  r.tentativi++;
  if (corretta) r.corrette++;
  if (corretta && !aiuto) r.autonome++;
  if (aiuto) r.aiuti++;
  r.ultimo = Date.now();
  rec.ultima = Date.now();
  const stato = unitaAggiornaStato(uid);
  unitaStoreSave();
  if (stato.ora && !stato.era) {
    const idx = UA.UNITA_APP.findIndex(x => x.id === uid);
    const next = UA.UNITA_APP[idx + 1];
    toast(next ? `Unità ${uid} solida! Si apre ${next.id}.` : `Unità ${uid} solida!`, 3200);
  }
}
function unitaSegnaSessione(uid) {
  const rec = unitaRec(uid);
  const oggi = new Date();
  const key = `${oggi.getFullYear()}-${oggi.getMonth()}-${oggi.getDate()}`;
  const ultima = rec.sessioni.length ? new Date(rec.sessioni[rec.sessioni.length - 1]) : null;
  const keyUltima = ultima ? `${ultima.getFullYear()}-${ultima.getMonth()}-${ultima.getDate()}` : "";
  if (key !== keyUltima) {
    rec.sessioni.push(Date.now());
    if (rec.sessioni.length > 60) rec.sessioni = rec.sessioni.slice(-60);
    unitaStoreSave();
  }
}
function unitaMomentoFatto(uid, mom) {
  const rec = unitaRec(uid);
  rec.momenti[mom] = Object.assign({ fatto: true }, rec.momenti[mom] || {}, { fatto: true, ultimo: Date.now() });
  unitaStoreSave();
}
function unitaForzate() { return unitaImpostazioni().forzate || []; }
function unitaSbloccata(uid) {
  const idx = UA.UNITA_APP.findIndex(u => u.id === uid);
  if (idx <= 0 || uid === "U20") return true;
  if (unitaForzate().includes(uid)) return true;
  const u = UA.UNITA_APP[idx];
  return u.prerequisiti.every(p => unitaMastery(p).solida || unitaForzate().includes(p));
}
function unitaCorrenteCalcolata() {
  const libera = UA.UNITA_APP.find(u => unitaSbloccata(u.id) && !unitaMastery(u.id).solida);
  return libera ? libera.id : "U20";
}
function unitaProssimoMomento(uid) {
  const u = UA.unita(uid);
  if (!u) return null;
  const rec = unitaRec(uid);
  return u.momenti.find(m => !(rec.momenti[m] && rec.momenti[m].fatto)) || u.momenti[u.momenti.length - 1];
}
function unitaDaRivedere(uid) {
  const rec = unitaRec(uid);
  return rec.solida && rec.prossimaRevisione && rec.prossimaRevisione <= Date.now();
}

/* ------------------------------------------------------------------
   MIGRAZIONE DEI TRE ARCHIVI ESISTENTI (solo lettura e copia)
   ------------------------------------------------------------------ */
function unitaMigraAggiungi(uid, voci) {
  if (!uid || !UA.unita(uid)) return;
  const rec = unitaRec(uid);
  Object.entries(voci).forEach(([a, v]) => {
    if (!rec.abilita[a]) rec.abilita[a] = { corrette: 0, tentativi: 0, aiuti: 0, autonome: 0, ultimo: 0 };
    const r = rec.abilita[a];
    r.tentativi += v.tentativi || 0;
    r.corrette += v.corrette || 0;
    r.autonome += v.autonome || 0;
    r.aiuti += v.aiuti || 0;
    r.ultimo = Date.now();
  });
  const oggi = new Date();
  const key = `${oggi.getFullYear()}-${oggi.getMonth()}-${oggi.getDate()}`;
  const ultima = rec.sessioni.length ? new Date(rec.sessioni[rec.sessioni.length - 1]) : null;
  const keyUltima = ultima ? `${ultima.getFullYear()}-${ultima.getMonth()}-${ultima.getDate()}` : "";
  if (key !== keyUltima) rec.sessioni.push(Date.now());
  rec.ultima = Date.now();
  unitaAggiornaStato(uid);
}
function migraUnita() {
  if (UNITA_STORE.migrato) return;
  try {
    const p = (typeof progress !== "undefined" ? progress : {}) || {};
    /* 1. frasi: livelli 1–40 -> U14–U17 */
    Object.entries(p.levels || {}).forEach(([id, r]) => {
      const uid = UA.unitaDiLivello(Number(id));
      if (!uid) return;
      const stelle = Math.max(1, Math.min(3, (r && r.stars) || 0));
      unitaMigraAggiungi(uid, {
        FR: { tentativi: 3, corrette: stelle, autonome: stelle, aiuti: 0 },
        PA: { tentativi: 3, corrette: stelle, autonome: stelle, aiuti: 0 }
      });
    });
    /* 2. percorso «La prima parola» -> U01–U11 */
    const mappaStep = ["U01", "U03", "U03", "U04", "U04", "U05", "U05", "U05", "U06", "U07", "U09", "U11"];
    Object.entries(p.syll || {}).forEach(([key, r]) => {
      const step = Number(String(key).split("-")[0]);
      const uid = mappaStep[step];
      if (!uid) return;
      const stelle = Math.max(1, Math.min(3, (r && r.stars) || 0));
      unitaMigraAggiungi(uid, {
        GR: { tentativi: 2, corrette: stelle >= 1 ? 2 : 0, autonome: stelle >= 1 ? 2 : 0, aiuti: 0 },
        SI: { tentativi: 2, corrette: stelle >= 1 ? 2 : 0, autonome: stelle >= 1 ? 2 : 0, aiuti: 0 }
      });
    });
    /* 3. laboratorio parole -> U19 e unità collegate */
    Object.keys(p.words || {}).forEach(id => {
      const w = (typeof WORDS !== "undefined" ? WORDS[Number(id) - 1] : null);
      if (!w) return;
      const uid = UA.unitaDiParolaLab(w.word);
      unitaMigraAggiungi("U19", { PA: { tentativi: 2, corrette: 2, autonome: 2, aiuti: 0 }, SC: { tentativi: 2, corrette: 2, autonome: 2, aiuti: 0 } });
      if (uid && uid !== "U19") unitaMigraAggiungi(uid, { PA: { tentativi: 2, corrette: 2, autonome: 2, aiuti: 0 } });
    });
    /* 4. store del Viaggio -> mappa famiglia -> unità */
    const vs = window.ViaggioDebug && window.ViaggioDebug.store;
    const D = viaggioDati();
    if (vs && D) {
      const pr = (vs.progressi || {})[vs.attivo] || {};
      Object.entries(pr).forEach(([vid, r]) => {
        const du = D.unita(vid);
        if (!du) return;
        const uid = UA.unitaDiFamiglia(du.famiglia);
        if (!uid) return;
        const t = Math.max(0, r.tentativi || 0), c = Math.min(t, r.corrette || 0);
        if (!t) return;
        unitaMigraAggiungi(uid, {
          AS: { tentativi: Math.floor(t / 2), corrette: Math.floor(c / 2), autonome: Math.floor(c / 2), aiuti: 0 },
          PA: { tentativi: Math.ceil(t / 2), corrette: Math.ceil(c / 2), autonome: Math.ceil(c / 2), aiuti: 0 }
        });
      });
    }
    /* 5. tachistoscopio -> VE su U20, senza toccare le sessioni libere */
    try {
      const ts = loadJSON("sillabe.tachitoscopio.v1", null);
      if (ts && ts.trials) {
        const okT = Math.max(0, ts.firstTryCorrect || 0);
        unitaMigraAggiungi("U20", { VE: { tentativi: ts.trials, corrette: okT, autonome: okT, aiuti: 0 } });
      }
    } catch (e) { /* nessun dato tachisto */ }
  } catch (e) { /* se la lettura fallisce si parte vuoti, senza errori */ }
  UNITA_STORE.migrato = true;
  unitaStoreSave();
}

/* ------------------------------------------------------------------
   TACHISTOSCOPIO DELL'UNITÀ
   ------------------------------------------------------------------ */
function itemsTachisto(uid) {
  const u = UA.unita(uid);
  const D = viaggioDati();
  if (!u) return [];
  const preset = u.tachisto;
  const out = [];
  const seen = new Set();
  const add = item => {
    if (!item || !item.target || seen.has(item.target)) return;
    seen.add(item.target);
    out.push(item);
  };
  if (preset.kind === "letters") {
    if (uid === "U01" && D) {
      ["a", "e", "i", "o", "u"].forEach(v => {
        const w = D.PAROLE.find(x => x.testo.toLowerCase().startsWith(v) && x.immagine && x.immagine.src);
        if (w) add({ target: v, anchor: w.testo.toLowerCase(), img: w.immagine.src, units: [v], type: "letter" });
      });
    } else {
      unitaParole(uid).forEach(p => {
        if (!p.img) return;
        const ch = Array.from(p.testo.toLowerCase())[0];
        add({ target: ch, anchor: p.testo.toLowerCase(), img: p.img, units: [ch], type: "letter" });
      });
    }
  }
  if (preset.kind === "syllables") {
    unitaSillabe(uid).forEach(s => {
      const syl = s.toLowerCase();
      let anchor = null;
      if (D) {
        anchor = D.PAROLE.find(w => w.sillabe.includes(s.toUpperCase()) && w.immagine && w.immagine.src) ||
          D.PAROLE.find(w => w.testo.toLowerCase().startsWith(syl) && w.immagine && w.immagine.src);
      }
      if (anchor) add({ target: syl, anchor: anchor.testo.toLowerCase(), img: anchor.immagine.src, units: [syl], type: "syllable" });
      else if (D) {
        const w = D.PAROLE.find(x => x.immagine && x.immagine.src);
        if (w) add({ target: syl, anchor: w.testo.toLowerCase(), img: w.immagine.src, units: [syl], type: "syllable" });
      }
    });
  }
  if (preset.kind === "words") {
    unitaParole(uid).forEach(p => {
      const w = D && D.parola(p.testo);
      if (w && w.immagine && w.immagine.src) {
        add({ target: w.testo.toLowerCase(), anchor: w.testo.toLowerCase(), img: w.immagine.src, units: w.sillabe.map(x => x.toLowerCase()), type: "word" });
      } else if (p.img && p.sillabe) {
        add({ target: p.testo.toLowerCase(), anchor: p.testo.toLowerCase(), img: p.img, units: p.sillabe.map(x => x.toLowerCase()), type: "word" });
      }
    });
  }
  if (!out.length) {
    const ds = (typeof tachyDataset === "function" ? tachyDataset(preset.kind) : []);
    if (uid === "U01" && preset.kind === "letters") return ds.filter(it => ["a", "e", "i", "o", "u"].includes(it.target));
    return ds;
  }
  return out;
}
function onTachistoDone(uid, stats) {
  const trials = Math.max(1, stats.trials || 0);
  const ok = Math.max(0, Math.min(trials, stats.firstTry || 0));
  for (let i = 0; i < trials; i++) {
    unitaRecord(uid, "VE", i < ok, i >= ok);
  }
  unitaMomentoFatto(uid, "occhio");
}
function tornaDaTachisto() {
  US.view = "sessione";
  US.momento = "occhio";
  showScreen("unita");
  renderUnita();
}

/* ------------------------------------------------------------------
   INTERFACCIA
   ------------------------------------------------------------------ */
const US = { view: "map", unitId: null, momento: null };
let unitaFocusDopo = null;

function unitaFocus(id) {
  unitaFocusDopo = id || null;
}
function applyUnitaFocus() {
  if (!unitaFocusDopo) return;
  const node = document.querySelector(unitaFocusDopo);
  unitaFocusDopo = null;
  if (node && typeof node.focus === "function") node.focus();
}

function apriPercorso() {
  US.view = "map";
  US.unitId = null;
  US.momento = null;
  showScreen("unita");
  renderUnita();
}
function apriUnita(uid, momento) {
  if (!UA.unita(uid)) return;
  US.unitId = uid;
  if (momento) { apriMomento(uid, momento); return; }
  US.view = "card";
  US.momento = null;
  showScreen("unita");
  renderUnita();
}
function apriMomento(uid, momento) {
  const u = UA.unita(uid);
  if (!u) return;
  if (!u.momenti.includes(momento)) momento = u.momenti[0];
  US.unitId = uid;
  US.view = "sessione";
  US.momento = momento;
  unitaSegnaSessione(uid);
  if (typeof window.__setLastStep === "function") {
    window.__setLastStep({ percorso: "unita", id: uid, momento });
  }
  showScreen("unita");
  renderUnita();
}

function renderUnita() {
  const box = $("#unitaView");
  if (!box || !UA) return;
  const u = US.unitId ? UA.unita(US.unitId) : null;
  box.innerHTML = "";
  if (US.view === "sessione" && u) return renderSessione(box, u);
  if (US.view === "card" && u) return renderScheda(box, u);
  return renderMappa(box);
}

function renderMappa(box) {
  $("#unitaBadge").textContent = "Il mio percorso";
  $("#unitaTitle").textContent = "Unità di apprendimento";
  $("#unitaSubtitle").textContent = "Sei fasi · venti unità · sette momenti · nove abilità";
  const uid = unitaCorrenteCalcolata();
  const u = UA.unita(uid);
  const m = unitaMastery(uid);
  const mom = unitaProssimoMomento(uid);
  const solide = UA.UNITA_APP.filter(x => unitaMastery(x.id).solida).length;

  const top = el("div", "card u-top");
  top.innerHTML = `<div class="u-top-head"><div>
      <span class="badge">Fase ${u.fase} · ${UA.fase(u.fase).nome}</span>
      <h2>${u.id} · ${u.titolo}</h2>
      <p>${u.obiettivo}</p>
    </div></div>
    <div class="u-progress"><div class="mini-bar"><i style="width:${Math.round(solide / UA.UNITA_APP.length * 100)}%"></i></div>
      <span>${solide}/${UA.UNITA_APP.length} unità solide</span></div>
    <div class="row">
      <button class="btn primary" id="uContinueBtn" type="button">▶ ${m.solida ? "Rivedi" : "Continua"}: ${nomeMomento(mom)}</button>
      <button class="btn ghost small" id="uMapWorldBtn" type="button">🗺 Mappa dei mondi</button>
      <button class="btn ghost small" id="uMapSkillsBtn" type="button">📊 Le mie abilità</button>
      <button class="btn ghost small" id="uTeacherBtn" type="button">🎓 Per l'insegnante</button>
    </div>`;
  box.appendChild(top);
  $("#uContinueBtn").onclick = () => {
    fx("click");
    if (window.AvventuraPercorso && AvventuraPercorso.apriMissione(uid, mom)) return;
    apriMomento(uid, mom);
  };
  const mapBtn = $("#uMapWorldBtn");
  if (mapBtn) mapBtn.onclick = () => { fx("click"); if (window.Avventura) Avventura.openMap(); };
  $("#uMapSkillsBtn").onclick = mostraAbilita;
  $("#uTeacherBtn").onclick = mostraDocenteUnita;

  UA.FASI.forEach(f => {
    const sec = el("section", "u-fase");
    sec.setAttribute("aria-label", `Fase ${f.id}: ${f.nome}`);
    const head = el("div", "u-fase-head");
    head.innerHTML = `<span class="u-fase-id">${f.id}</span><div><h3>${f.nome}</h3><p>${f.focus}</p></div>`;
    sec.appendChild(head);
    const grid = el("div", "u-grid");
    f.unita.forEach(id => {
      const unit = UA.unita(id);
      const rec = unitaRec(id);
      const mm = unitaMastery(id);
      const aperta = unitaSbloccata(id);
      const rivedere = unitaDaRivedere(id);
      const inCorso = !mm.solida && (rec.ultima > 0 || id === uid);
      const b = el("button", "u-unit" + (mm.solida ? " solid" : "") + (inCorso ? " current" : "") + (!aperta ? " locked" : "") + (rivedere ? " review" : ""));
      b.type = "button";
      const stato = mm.solida ? (rivedere ? "da rivedere ❀" : "solida ✓") : inCorso ? "in corso" : aperta ? "da fare" : "si apre dopo " + unit.prerequisiti.join(", ");
      const sigilli = window.AvventuraPercorso ? AvventuraPercorso.htmlSigilli(id) : "";
      b.innerHTML = `<span class="u-unit-code">${id}</span>
        <span class="u-unit-title">${unit.titolo}</span>
        <span class="u-unit-state">${stato}</span>
        <span class="u-unit-seals">${sigilli}</span>
        <span class="u-unit-bar"><i style="width:${mm.pct}%"></i></span>`;
      b.setAttribute("aria-label", `${id} ${unit.titolo}. ${stato}. Abilità: ${unit.abilita.map(nomeAbilita).join(", ")}`);
      b.dataset.scheda=id; b.onclick = () => { fx("click"); apriUnita(id); };
      grid.appendChild(b);
    });
    sec.appendChild(grid);
    box.appendChild(sec);
  });
  const legend = el("p", "u-legend", "Le stelle e i numeri sono regole di gioco, non una valutazione clinica. Ogni unità si apre quando la precedente è solida; l'insegnante può aprirla prima.");
  box.appendChild(legend);
  scheduleFit();
}

function renderScheda(box, u) {
  const rec = unitaRec(u.id);
  const m = unitaMastery(u.id);
  const mom = unitaProssimoMomento(u.id);
  const idx = UA.UNITA_APP.findIndex(x => x.id === u.id);
  const next = UA.UNITA_APP[idx + 1];
  const fasi = UA.fase(u.fase);
  const bloccata = !unitaSbloccata(u.id);
  const schede = UA.schedeDiUnita(u.id);
  const frasi = unitaFrasi(u.id).slice(0, 3);
  const contenuti = [];
  if (u.contenuti.famiglie.length) {
    u.contenuti.famiglie.forEach(fid => {
      const fam = viaggioDati() && viaggioDati().FAMIGLIE.find(f => f.id === fid);
      if (fam) contenuti.push(`${fam.nome} (${fam.unita.map(x => typeof x === "string" ? x : x.testo).join(" ")})`);
    });
  }
  if (schede.length) contenuti.push("Suoni: " + schede.map(s => s.sound.toUpperCase()).join(", "));
  if (u.contenuti.livelli.length) contenuti.push(`Frasi livelli ${u.contenuti.livelli[0]}–${u.contenuti.livelli[1]}`);
  if (u.contenuti.storie.length) contenuti.push(`Storie: ${u.contenuti.storie.length}`);
  contenuti.push("Parole: " + u.contenuti.parole.join(", "));
  if (frasi.length) contenuti.push(`Frasi bersaglio: ${frasi.map(f => f.testo).join(" · ")}`);

  $("#unitaBadge").textContent = `${u.id} · Fase ${u.fase} · ${fasi.nome}`;
  $("#unitaTitle").textContent = u.titolo;
  $("#unitaSubtitle").textContent = u.obiettivo;

  const card = el("div", "card u-card");
  const field = (label, value) => `<div class="u-field"><dt>${label}</dt><dd>${value}</dd></div>`;
  const abilitaHtml = u.abilita.map(a => {
    const d = m.abilita[a] || { pct: 0, stato: "da fare", tentativi: 0 };
    return `<span class="u-ab u-ab-${d.stato.replace(/\s/g, "-")}" title="${d.pct}%">${a} <em>${d.stato}</em></span>`;
  }).join("");
  const momentiHtml = u.momenti.map(id => {
    const info = UA.MOMENTI.find(x => x.id === id);
    const fatto = rec.momenti[id] && rec.momenti[id].fatto;
    return `<li class="u-moment-row${fatto ? " done" : ""}">
      <span class="u-m-num">${info.numero}</span>
      <span class="u-m-name">${info.nome}${info.obbligatorio ? " ★" : ""}</span>
      <span class="u-m-state">${fatto ? "fatto ✓" : "da fare"}</span>
      <button class="btn ghost small" type="button" data-momento="${id}">${fatto ? "Riapri" : "Apri"}</button>
    </li>`;
  }).join("");

  const capInfo = (window.AvventuraPercorso && AvventuraPercorso.capitolo) ? AvventuraPercorso.capitolo(u.id) : null;
  const prossima = (window.AvventuraPercorso && AvventuraPercorso.prossimaMissione) ? AvventuraPercorso.prossimaMissione(u.id) : null;
  const statoTesto = m.solida
    ? "Unità solida. Puoi rivederla quando vuoi."
    : `${m.pct}% corrette · ${m.giorni} session${m.giorni === 1 ? "e" : "i"} · ${m.solide}/${u.abilita.length} abilità solide`;
  card.innerHTML = `<div class="u-card-head">
      <button class="btn ghost small" id="uCardBack" type="button">← Mappa</button>
      <span class="u-pill">${m.solida ? "🎯 solida" : m.tot ? "📊 " + m.pct + "%" : "🌱 da iniziare"}</span>
      ${bloccata ? `<span class="u-pill">🔒 si apre dopo ${u.prerequisiti.join(", ")}</span>` : ""}
    </div>
    <p>${u.obiettivo}</p><details class="u-legacy-details"><summary>Contenuti, abilità e criteri</summary><dl class="u-fields">
      ${field("So che cosa?", u.obiettivo)}
      ${field("Prima serve", u.prerequisiti.length ? u.prerequisiti.map(p => { const x = UA.unita(p); return `${p} ${x ? x.titolo : ""}`; }).join(" · ") : "Nessun prerequisito")}
      ${field("Contenuti", contenuti.join("<br>"))}
      ${field("Abilità", `<div class="u-ablist">${abilitaHtml}</div>`)}
      ${field("Padronanza", `≥ ${Math.round((unitaImpostazioni().soglia || 0.8) * 100)}% di risposte corrette senza aiuto, in 2 sessioni diverse, con almeno una prova riuscita per ogni abilità e una frase letta correttamente.<br><b>${statoTesto}</b>`)}
      ${field("Prossima", next ? `${next.id} ${next.titolo}${unitaMastery(u.id).solida ? "" : " (dopo questa)"}` : "Fine del percorso: U20 si riapre sempre.")}
    </dl></details>
    ${capInfo ? `<h3 class="u-subtitle">Il Capitolo · ${capInfo.luogo} ${capInfo.icona}</h3>
    <div id="uCapitolo" class="u-capitolo"></div>` : ""}
    <div class="row u-card-actions">
      <button class="btn primary" id="uCardStart" type="button">▶ ${m.solida ? "Rivedi" : "Continua"}: ${prossima ? prossima.nome : nomeMomento(mom)}${prossima && prossima.scena ? " · " + prossima.scena.icona + " " + prossima.scena.nome : ""}</button>
      ${window.ViaggioDebug && u.contenuti.famiglie.length ? `<button class="btn ghost small" id="uCardViaggio" type="button">🧭 Apri nel Viaggio</button>` : ""}
      <button class="btn ghost small" id="uCardSkills" type="button">📊 Le mie abilità</button>
    </div>
    <details class="u-legacy-details">
      <summary>Altri modi di giocare <small class="u-legacy-note">(attività classiche e giochi extra)</small></summary>
      <h3 class="u-subtitle">Momenti dell'unità</h3>
      <ol class="u-moments">${momentiHtml}</ol>
      <h3 class="u-subtitle">Altri giochi dell'unità</h3>
      <div class="av-games-arcade" id="uArcadeGames"></div>
      ${giochiDiUnita(u.id).length ? `<h3 class="u-subtitle">Giochi del Viaggio</h3><div class="u-games-list" id="uCardGames"></div>` : ""}
    </details>`;
  box.appendChild(card);
  $("#uCardBack").onclick = () => { US.view = "map"; US.unitId = null; renderUnita(); box.querySelector(`[data-scheda="${u.id}"]`)?.focus(); };
  $("#uCardStart").onclick = () => {
    fx("click");
    if (window.AvventuraPercorso && AvventuraPercorso.apriMissione(u.id, mom)) return;
    apriMomento(u.id, mom);
  };
  $("#uCardSkills").onclick = mostraAbilita;
  const capBox = $("#uCapitolo");
  if (capBox && window.AvventuraPercorso) AvventuraPercorso.renderCapitolo(capBox, u.id);
  card.querySelectorAll("[data-momento]").forEach(b => {
    b.onclick = () => {
      fx("click");
      if (window.AvventuraPercorso && AvventuraPercorso.apriMissione(u.id, b.dataset.momento)) return;
      apriMomento(u.id, b.dataset.momento);
    };
  });
  const momGioco = u.momenti.includes("riconosco") ? "riconosco" : u.momenti.includes("costruisco") ? "costruisco" : u.momenti[0];
  const arcadeBox = $("#uArcadeGames");
  if (arcadeBox && window.Avventura && typeof Avventura.fillGames === "function") {
    Avventura.fillGames(arcadeBox, u.id, momGioco);
  }
  const gamesBox = $("#uCardGames");
  if (gamesBox) {
    giochiDiUnita(u.id).forEach(g => {
      const b = el("button", "btn ghost small", `${g.emoji} ${g.nome}`);
      b.type = "button";
      b.setAttribute("aria-label", `${g.nome}: ${g.desc}. Apre il gioco con i contenuti dell'unità ${u.id}.`);
      b.onclick = () => apriGiocoUnita(u.id, g.id, momGioco);
      gamesBox.appendChild(b);
    });
  }
  const vbtn = $("#uCardViaggio");
  if (vbtn) vbtn.onclick = () => {
    try {
      const D = viaggioDati();
      const fam = D && D.FAMIGLIE.find(f => f.id === u.contenuti.famiglie[0]);
      const first = fam && fam.unita[0];
      const id = first ? (typeof first === "string" ? first : first.id || first.testo) : null;
      window.ViaggioDebug.openViaggio();
      if (id) setTimeout(() => window.ViaggioDebug.openUnit(id), 40);
    } catch (e) { toast("Il Viaggio non è disponibile."); }
  };
  scheduleFit();
}

/* --- sessione --- */
function renderSessione(box, u) {
  const momento = US.momento && u.momenti.includes(US.momento) ? US.momento : u.momenti[0];
  const info = UA.MOMENTI.find(x => x.id === momento) || { nome: momento, numero: 0 };
  const idx = u.momenti.indexOf(momento);
  const rec = unitaRec(u.id);
  $("#unitaBadge").textContent = `${u.id} · ${info.nome} · momento ${idx + 1} di ${u.momenti.length}`;
  $("#unitaTitle").textContent = `${info.nome} · ${u.titolo}`;
  $("#unitaSubtitle").textContent = u.obiettivo;

  const wrap = el("div", "card u-session");
  wrap.innerHTML = `<div class="u-session-head">
      <button class="btn ghost small" id="uSessBack" type="button">← Scheda unità</button>
      <ol class="u-steps">${u.momenti.map(m => {
        const i = UA.MOMENTI.find(x => x.id === m);
        const fatto = rec.momenti[m] && rec.momenti[m].fatto;
        return `<li class="${m === momento ? "now" : fatto ? "done" : ""}"><span>${i.numero}</span>${i.nome}</li>`;
      }).join("")}</ol>
    </div>
    <div id="uMomentBody" class="u-moment"></div>`;
  box.appendChild(wrap);
  $("#uSessBack").onclick = () => { stopAudio(); US.view = "card"; renderUnita(); };
  const body = $("#uMomentBody");
  const builders = {
    ascolto: buildAscolto, riconosco: buildRiconosco, costruisco: buildCostruisco,
    leggo: buildLeggo, occhio: buildOcchio, scrivo: buildScrivo, verifica: buildVerifica
  };
  const b = builders[momento];
  if (b) b(body, u, momento);
  else body.textContent = "Questo momento non è ancora disponibile.";
  if (window.Avventura && typeof Avventura.fillGames === "function") {
    const wrapGames = el("div", "u-arcade-moment");
    wrapGames.innerHTML = `<h3 class="u-subtitle">Giochi arcade per questo momento</h3><div class="av-games-arcade" id="avUnitGames"></div>`;
    body.appendChild(wrapGames);
    Avventura.fillGames($("#avUnitGames"), u.id, momento);
  }
  scheduleFit();
}
function aggiungiAvanti(body, u, mom) {
  const idx = u.momenti.indexOf(mom);
  const next = u.momenti[idx + 1];
  const row = el("div", "row u-nav");
  const back = el("button", "btn ghost small", "← Scheda unità");
  back.type = "button";
  back.onclick = () => { stopAudio(); US.view = "card"; renderUnita(); };
  row.appendChild(back);
  if (next) {
    const b = el("button", "btn primary", `Avanti: ${nomeMomento(next)} →`);
    b.type = "button";
    b.onclick = () => { stopAudio(); apriMomento(u.id, next); };
    row.appendChild(b);
  } else {
    const b = el("button", "btn primary", "Torna alla scheda ✓");
    b.type = "button";
    b.onclick = () => { stopAudio(); US.view = "card"; renderUnita(); };
    row.appendChild(b);
  }
  body.appendChild(row);
  const first = row.querySelector("button");
  if (first) first.focus();
}

function scegliOpzioni(target, pool, n = 4) {
  const others = shuffleArr(Array.from(new Set(pool.filter(x => x !== target))));
  return shuffleArr([target, ...others.slice(0, n - 1)]);
}
function poolSillabeUnita(u) {
  const proprie = unitaSillabe(u.id);
  if (proprie.length >= 4) return proprie;
  return proprie.concat(tutteLeSillabe().filter(x => !proprie.includes(x)).slice(0, 14));
}

/* ------------------------------------------------------------------
   GIOCHI DEL VIAGGIO COLLEGATI ALL'UNITÀ
   ------------------------------------------------------------------ */
const COMPETENZA_ABILITA = {
  uditivo: "AS", grafico: "GR", lettura: "PA", frase: "PR",
  composizione: "SI", segmentazione: "SI",
  iniziale: "ME", finale: "ME", interna: "ME", posizione: "ME"
};
function giochiDiUnita(uid) {
  const u = UA.unita(uid);
  const all = (window.ViaggioDebug && window.ViaggioDebug.GIOCHI) || [];
  if (!u) return [];
  return all.filter(g => (u.giochi || []).includes(g.id));
}
function apriGiocoUnita(uid, giocoId, momento) {
  if (!window.ViaggioDebug || typeof window.ViaggioDebug.startGame !== "function") {
    toast("I giochi non sono disponibili.");
    return;
  }
  fx("click");
  window.ViaggioDebug.startGame(giocoId, { unit: uid, momento });
}
function aggiungiGiochi(body, u, mom) {
  const giochi = giochiDiUnita(u.id);
  if (!giochi.length) return;
  const row = el("div", "u-games-row");
  row.appendChild(el("span", "u-games-label", "Gioca:"));
  giochi.forEach(g => {
    const b = el("button", "btn ghost small", `${g.emoji} ${g.nome}`);
    b.type = "button";
    b.setAttribute("aria-label", `${g.nome}: ${g.desc}. Apre il gioco con i contenuti dell'unità ${u.id}.`);
    b.onclick = () => apriGiocoUnita(u.id, g.id, mom);
    row.appendChild(b);
  });
  body.appendChild(row);
}
/* Un gioco aperto dall'unità registra l'abilità del momento. */
function recordDaGioco(uid, competenza, corretta, aiuto, momento) {
  const u = UA.unita(uid);
  if (!u) return;
  const mom = UA.MOMENTI.find(m => m.id === momento);
  const candidati = [COMPETENZA_ABILITA[competenza]].concat(mom ? mom.abilita : [], u.abilita);
  const abilita = candidati.find(a => a && u.abilita.includes(a)) || u.abilita[0];
  unitaRecord(uid, abilita, corretta, aiuto);
}
function onGiocoFine(uid, momento, s) {
  if (!UA.unita(uid)) return;
  unitaSegnaSessione(uid);
  if (momento) unitaMomentoFatto(uid, momento);
  aggiornaHome();
  toast(`Gioco concluso: ${(s && s.corrette) || 0}/${(s && s.tentativi) || 0} risposte. L'unità ha nuovi dati.`, 2800);
}

/* 1. Ascolto */
function buildAscolto(body, u, mom) {
  const sillabe = unitaSillabe(u.id);
  const parole = unitaParole(u.id).slice(0, 3);
  const ascoltati = new Set();
  body.innerHTML = `<h2>1 · Ascolto</h2>
    <p>Ascolta i suoni e le parole dell'unità. Puoi riascoltare ogni bottone.</p>
    <div class="u-listen" id="uListenSyl"></div>
    <div class="u-listen" id="uListenWords"></div>
    <p class="u-feedback" id="uAscFeedback" role="status"></p>`;
  const sylBox = $("#uListenSyl");
  sillabe.forEach(s => {
    const b = el("button", "u-sound", s);
    b.type = "button";
    b.setAttribute("aria-label", `Ascolta ${s}`);
    b.onclick = () => {
      fx("click");
      ascoltati.add(s);
      speak(s.toLowerCase(), { group: "syl" });
      update();
    };
    sylBox.appendChild(b);
  });
  const wordBox = $("#uListenWords");
  parole.forEach(p => {
    const b = el("button", "u-sound word", "🔊 " + p.testo);
    FigureCAA.scelta(b, p.testo);
    b.type = "button";
    b.setAttribute("aria-label", `Ascolta la parola ${p.testo}`);
    b.onclick = () => {
      fx("click");
      ascoltati.add(p.testo);
      speak(p.audioKey || p.testo.toLowerCase(), { group: "parole" });
      update();
    };
    wordBox.appendChild(b);
  });
  const doneRow = el("div", "row u-nav");
  const done = el("button", "btn primary", "Ho ascoltato tutto ✓");
  done.type = "button";
  done.disabled = true;
  const fb = $("#uAscFeedback");
  function update() {
    done.disabled = ascoltati.size === 0;
    fb.textContent = ascoltati.size ? `${ascoltati.size} ascolti fatti.` : "Tocca almeno un suono per ascoltarlo.";
  }
  done.onclick = () => {
    if (done.disabled) return;
    unitaRecord(u.id, "AS", true, false);
    unitaMomentoFatto(u.id, mom);
    done.disabled = true;
    done.textContent = "Ascolto completato ✓";
    fb.textContent = "Bene! Ora puoi andare avanti.";
    if (!body.querySelector(".u-nav.after")) {
      const nav = el("div", "u-nav after");
      body.appendChild(nav);
      aggiungiAvanti(nav, u, mom);
    }
  };
  doneRow.appendChild(done);
  body.appendChild(doneRow);
  done.focus();
}

/* 2. Riconosco */
function buildRiconosco(body, u, mom) {
  const sillabe = poolSillabeUnita(u);
  const target = shuffleArr(unitaSillabe(u.id).length ? unitaSillabe(u.id) : sillabe)[0];
  const opts = scegliOpzioni(target, sillabe, 4);
  let answered = false;
  body.innerHTML = `<h2>2 · Riconosco</h2>
    <p>Ascolta e scegli la sillaba giusta.</p>
    <div class="row"><button class="btn ghost" id="uRiconListen" type="button">🔊 Ascolta</button></div>
    <div class="u-options" id="uRiconOpts"></div>
    <p class="u-feedback" id="uRiconFb" role="status"></p>`;
  const grid = $("#uRiconOpts");
  const fb = $("#uRiconFb");
  aggiungiGiochi(body, u, mom);
  $("#uRiconListen").onclick = () => speak(target.toLowerCase(), { group: "syl" });
  opts.forEach(o => {
    const b = el("button", "u-opt", o);
    b.type = "button";
    b.onclick = () => {
      if (answered) return;
      answered = true;
      const ok = o === target;
      fx(ok ? "place" : "wrong");
      unitaRecord(u.id, "AS", ok, false);
      unitaMomentoFatto(u.id, mom);
      grid.querySelectorAll("button").forEach(x => { x.disabled = true; if (x.textContent === target) x.classList.add("correct"); });
      if (!ok) b.classList.add("wrong");
      fb.textContent = ok ? "Giusto! ✓" : `Quasi: era ${target}.`;
      if (ok) speak("Giusto!", { group: "ui", rate: 1.05 });
      aggiungiAvanti(body, u, mom);
    };
    grid.appendChild(b);
  });
  const listen = $("#uRiconListen");
  listen.onclick = () => { fx("click"); speak(target.toLowerCase(), { group: "syl" }); };
  listen.focus();
}

/* 3. Costruisco */
function buildCostruisco(body, u, mom) {
  const parole = parolaConSillabe(u.id);
  const parola = shuffleArr(parole)[0];
  if (!parola) return buildRiconosco(body, u, mom);
  let pos = 0, mistakes = 0, done = false;
  const shuffled = shuffleArr(parola.sillabe.map((s, i) => ({ s, i })));
  body.innerHTML = `<h2>3 · Costruisco</h2>
    <p>Metti le sillabe in ordine e forma la parola. Puoi ascoltarla.</p>
    ${FigureCAA.html(parola.testo)}
    <div class="row">
      <button class="btn ghost small" id="uCostrListen" type="button">🔊 Ascolta la parola</button>
    </div>
    <div class="u-wordbuild" id="uBuildSlots" aria-label="Parola da costruire"></div>
    <div class="u-options" id="uBuildTiles"></div>
    <p class="u-feedback" id="uBuildFb" role="status"></p>`;
  const slots = $("#uBuildSlots");
  const fb = $("#uBuildFb");
  aggiungiGiochi(body, u, mom);
  $("#uCostrListen").onclick = () => { fx("click"); speak(parola.audioKey || parola.testo.toLowerCase(), { group: "parole" }); };
  slots.innerHTML = parola.sillabe.map(() => `<span class="u-bslot"></span>`).join("");
  const tiles = $("#uBuildTiles");
  shuffled.forEach(item => {
    const b = el("button", "u-opt", item.s);
    b.type = "button";
    b.onclick = () => {
      if (done || b.disabled) return;
      if (item.i === pos) {
        fx("place");
        const slot = slots.querySelectorAll(".u-bslot")[pos];
        if (slot) { slot.textContent = item.s; slot.classList.add("filled"); }
        b.disabled = true;
        pos++;
        if (pos === parola.sillabe.length) {
          done = true;
          unitaRecord(u.id, "PA", true, mistakes > 0);
          unitaMomentoFatto(u.id, mom);
          fb.textContent = `Parola formata: ${parola.testo}! ✓`;
          speak(parola.audioKey || parola.testo.toLowerCase(), { group: "parole" });
          aggiungiAvanti(body, u, mom);
        }
      } else {
        mistakes++;
        fx("wrong");
        fb.textContent = "Non ora: guarda la casella vuota e prova di nuovo.";
      }
    };
    tiles.appendChild(b);
  });
  const listen = $("#uCostrListen");
  if (listen) listen.focus();
}

/* 4. Leggo */
function buildLeggo(body, u, mom) {
  if (u.id === "U18" && typeof STORYBOOKS !== "undefined") return buildStoria(body, u, mom);
  const frasi = unitaFrasi(u.id);
  const rec = unitaRec(u.id);
  const frase = frasi[(rec.frasiLette + rec.sessioni.length) % frasi.length] || frasi[0];
  let ascoltata = false, letto = false;
  body.innerHTML = `<h2>4 · Leggo</h2>
    <p>Leggi la frase. Prima puoi ascoltarla.</p>
    ${FigureCAA.html(frase.testo)}
    <div class="u-phrase" id="uPhraseText"></div>
    <div class="row">
      <button class="btn ghost" id="uPhraseListen" type="button">🔊 Ascolta la frase</button>
      <button class="btn primary" id="uPhraseDone" type="button" disabled>Ho letto la frase ✓</button>
    </div>
    <p class="u-feedback" id="uPhraseFb" role="status">Tocca «Ascolta la frase», poi «Ho letto».</p>`;
  $("#uPhraseText").textContent = frase.testo + ".";
  const done = $("#uPhraseDone");
  const fb = $("#uPhraseFb");
  $("#uPhraseListen").onclick = () => {
    fx("click");
    ascoltata = true;
    done.disabled = false;
    fb.textContent = "Ascolta tutta la frase, poi premi «Ho letto».";
    parlaFrase(frase, () => {
      if (!letto) { done.disabled = false; fb.textContent = "La lettura è finita: ora premi «Ho letto la frase»."; }
    });
  };
  done.onclick = () => {
    if (letto || !ascoltata) return;
    letto = true;
    done.disabled = true;
    unitaRecord(u.id, "FR", true, false);
    const r = unitaRec(u.id);
    r.frasiLette = (r.frasiLette || 0) + 1;
    unitaStoreSave();
    unitaMomentoFatto(u.id, mom);
    fb.textContent = "Frase letta! ✓";
    aggiungiAvanti(body, u, mom);
  };
  $("#uPhraseListen").focus();
}

/* 4b. U18 · Storie illustrate: scene, completa, riordina, racconta. */
function buildStoria(body, u, mom) {
  const rec = unitaRec(u.id);
  const scelte = u.contenuti.storie.map(i=>STORYBOOKS[i]).filter(Boolean);
  const storie = scelte.length ? scelte : STORYBOOKS;
  const st = storie[(rec.sessioni.length + (rec.frasiLette || 0)) % storie.length];
  const base = LEVELS[st.fillLevel - 1];
  const order = LEVELS[st.orderLevel - 1];
  let fillDone = false, ordinata = false, raccontata = false;
  let scelta = [];
  body.innerHTML = `<h2>4 · Leggo · ${st.title}</h2>
    <p class="u-story-intro">${st.intro}</p>
    <div class="u-story-scenes" id="uStoryScenes"></div>
    <div class="row"><button class="btn ghost small" id="uStoryAll" type="button">🔊 Ascolta tutte le frasi</button></div>
    <section class="u-target-phrase">
      <h3 class="u-subtitle">Completa la frase</h3>
      <p id="uStoryFill"></p>
      <div class="u-options" id="uStoryOpts"></div>
      <p class="u-feedback" id="uStoryFillFb" role="status"></p>
    </section>
    <section class="u-target-phrase">
      <h3 class="u-subtitle">Riordina la frase</h3>
      <p id="uStoryOrderLine"></p>
      <div class="u-options" id="uStoryWords"></div>
      <div class="u-phrase" id="uStoryAnswer"></div>
      <div class="row"><button class="btn ghost small" id="uStoryReset" type="button">↺ Riprova</button></div>
      <p class="u-feedback" id="uStoryOrderFb" role="status"></p>
    </section>
    <section class="u-target-phrase">
      <h3 class="u-subtitle">Racconto con le mie parole</h3>
      <p>Racconta la storia a voce. Nessuno trascrive: premi il pulsante quando hai finito.</p>
      <button class="btn primary" id="uStoryTell" type="button" disabled>Ho raccontato la storia ✓</button>
    </section>`;
  const scenes = $("#uStoryScenes");
  st.levels.forEach((id, i) => {
    const lvl = LEVELS[id - 1];
    const fig = el("figure", "u-story-scene");
    const img = el("img");
    img.src = illustrationFile(lvl);
    img.alt = `Scena ${i + 1}: ${lvl.sentence}`;
    const btn = el("button", "btn ghost small", "🔊");
    btn.type = "button";
    btn.setAttribute("aria-label", `Ascolta la scena ${i + 1}`);
    btn.onclick = () => speak(String(lvl.id), { group: "frasi", fallbackText: lvl.sentence });
    fig.append(img, el("figcaption", "", lvl.sentence + "."), btn);
    scenes.appendChild(fig);
  });
  $("#uStoryAll").onclick = () => {
    fx("click");
    speakSequence(st.levels.map(id => ({ text: String(id), group: "frasi" })));
  };
  const tell = $("#uStoryTell");
  function aggiornaRacconto() { tell.disabled = !(fillDone && ordinata) || raccontata; }
  /* completa */
  const parole = base.sentence.replace(/[.!?]$/, "").split(/\s+/);
  const missingAt = parole.findIndex(w => w.toLowerCase().replace(/[.,!?;:]/g, "") === st.missing);
  const blank = parole.slice();
  if (missingAt >= 0) blank[missingAt] = "______";
  $("#uStoryFill").textContent = blank.join(" ") + ".";
  const opts = $("#uStoryOpts");
  const alternative = [...new Set([...unitaParole(u.id).map(w=>w.testo), ...storie.map(s=>s.missing),
    ...STORYBOOKS.map(s=>s.missing)].map(w=>w.toLowerCase()))].filter(w=>!parole.some(p=>p.toLowerCase()===w) && w!==st.missing);
  const distract = shuffleArr(alternative).slice(0, 3);
  const fillFb = $("#uStoryFillFb");
  shuffleArr([st.missing, ...distract]).forEach(w => {
    const b = el("button", "u-opt", w);
    b.type = "button";
    b.onclick = () => {
      if (fillDone) return;
      const ok = w === st.missing;
      fx(ok ? "place" : "wrong");
      unitaRecord(u.id, "FR", ok, false);
      if (!ok) { fillFb.textContent = "Quasi: rileggi la frase e riprova."; return; }
      fillDone = true;
      fillFb.textContent = "Frase completa! ✓";
      opts.querySelectorAll("button").forEach(x => {
        x.disabled = true;
        if (x.textContent === st.missing) x.classList.add("correct");
      });
      speak(String(base.id), { group: "frasi", fallbackText: base.sentence });
      aggiornaRacconto();
    };
    opts.appendChild(b);
  });
  /* riordina */
  const target = order.sentence.replace(/[.!?]$/, "").split(/\s+/);
  $("#uStoryOrderLine").textContent = `La frase della scena: «${order.sentence}.»`;
  const wordsBox = $("#uStoryWords");
  const answer = $("#uStoryAnswer");
  const orderFb = $("#uStoryOrderFb");
  function renderParole() {
    wordsBox.innerHTML = "";
    answer.textContent = scelta.map(x => x.word).join(" ");
    shuffleArr(target.map((word, i) => ({ word, i }))).forEach(item => {
      const b = el("button", "u-opt", item.word);
      b.type = "button";
      b.disabled = scelta.some(x => x.i === item.i);
      b.onclick = () => {
        if (ordinata || scelta.some(x => x.i === item.i)) return;
        fx("click");
        scelta.push(item);
        renderParole();
        if (scelta.length !== target.length) return;
        const ok = scelta.every((x, i) => x.i === i);
        unitaRecord(u.id, "FR", ok, false);
        if (ok) {
          ordinata = true;
          orderFb.textContent = "Frase riordinata! 🎉";
          speak(String(order.id), { group: "frasi", fallbackText: order.sentence });
          aggiornaRacconto();
        } else {
          orderFb.textContent = "Le parole non sono in ordine: premi «Riprova».";
        }
      };
      wordsBox.appendChild(b);
    });
  }
  $("#uStoryReset").onclick = () => {
    if (ordinata) return;
    fx("click");
    scelta = [];
    orderFb.textContent = "";
    renderParole();
  };
  renderParole();
  /* racconto: nessuna trascrizione, solo conferma */
  tell.onclick = () => {
    if (raccontata || tell.disabled) return;
    raccontata = true;
    tell.disabled = true;
    unitaRecord(u.id, "PR", true, false);
    const r = unitaRec(u.id);
    r.frasiLette = (r.frasiLette || 0) + 1;
    unitaStoreSave();
    unitaMomentoFatto(u.id, mom);
    aggiungiAvanti(body, u, mom);
  };
}

/* 5. Occhio veloce */
function descriviPreset(t) {
  const kind = { words: "parole", syllables: "sillabe", letters: "lettere o suoni iniziali" }[t.kind] || t.kind;
  const activity = { recognize: "guarda e riconosci", picture: "immagine → parola", recall: "guarda e ricorda", build: "ricostruisci con le sillabe" }[t.activity] || t.activity;
  const prompt = { before: "immagine prima", after: "immagine dopo", always: "immagine sempre visibile", off: "figura nella risposta" }[t.prompt] || t.prompt;
  const timing = t.timing === "manual" ? "decidi tu quando continuare" : `${t.timing} millisecondi`;
  return `${kind} · ${activity} · ${t.count} prove · ${timing} · ${prompt}`;
}
function buildOcchio(body, u, mom) {
  const t = u.tachisto;
  const fatto = unitaRec(u.id).momenti.occhio && unitaRec(u.id).momenti.occhio.fatto;
  body.innerHTML = `<h2>5 · Occhio veloce</h2>
    <p>Una sessione breve di tachistoscopio con le parole e le sillabe di questa unità.</p>
    <div class="u-preset"><b>Impostazioni dell'unità:</b> ${descriviPreset(t)}</div>
    <p class="u-safety">Nessun lampeggio. L'esposizione parte da manuale: guardi lo stimolo e decidi tu quando continuare. Per rispondere non c'è un limite di tempo.</p>
    <div class="row">
      <button class="btn primary" id="uOcchioOpen" type="button">👁️ Apri Occhio veloce</button>
    </div>
    <p class="u-feedback" id="uOcchioFb" role="status">${fatto ? "Momento già fatto: puoi ripeterlo." : "La prova alimenta l'abilità VE dell'unità."}</p>`;
  $("#uOcchioOpen").onclick = () => {
    fx("click");
    if (typeof window.tachyAvviaDaUnita !== "function") { toast("Occhio veloce non è disponibile."); return; }
    const ok = window.tachyAvviaDaUnita(u.id);
    if (!ok) toast("Occhio veloce non è partito.");
  };
  /* se il momento è già fatto, si può andare avanti senza rifarlo */
  if (fatto) {
    const row = el("div", "row u-nav");
    const b = el("button", "btn ghost", "Salta: l'ho già fatto →");
    b.type = "button";
    b.onclick = () => { stopAudio(); apriMomento(u.id, u.momenti[u.momenti.indexOf(mom) + 1] || mom); };
    row.appendChild(b);
    body.appendChild(row);
  }
  $("#uOcchioOpen").focus();
}

/* 6. Scrivo */
function normalizzaTesto(t) {
  return String(t || "").toUpperCase().replace(/[’']/g, "'")
    .replace(/[.,!?;:"«»]/g, " ").replace(/\s+/g, " ").trim();
}
/* Esercizio di scrittura con la tastiera: parola, copia o dettato. */
function buildTastiera(body, u, mom, opts) {
  let tentativi = 0, fatto = false;
  body.innerHTML = `<h2>${opts.titolo}</h2>
    <p>${opts.istruzione}</p>
    ${FigureCAA.html(opts.risposta, opts.img)}
    ${opts.mostra ? `<div class="u-phrase">${opts.mostra}</div>` : ""}
    <div class="row">${opts.ascolta ? `<button class="btn ghost" id="uTypeListen" type="button">🔊 Ascolta</button>` : ""}</div>
    <div class="u-type-row">
      <input id="uTypeInput" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Scrivi qui" placeholder="Scrivi qui…">
      <button class="btn primary" id="uTypeCheck" type="button">Controlla ✓</button>
    </div>
    <p class="u-feedback" id="uTypeFb" role="status"></p>`;
  const input = $("#uTypeInput");
  const fb = $("#uTypeFb");
  const btn = $("#uTypeCheck");
  if (opts.ascolta) $("#uTypeListen").onclick = () => { fx("click"); opts.ascolta(); };
  function controlla() {
    if (fatto) return;
    const scritto = normalizzaTesto(input.value);
    if (scritto && scritto === normalizzaTesto(opts.risposta)) {
      fatto = true;
      fx("place");
      unitaRecord(u.id, "SC", true, tentativi > 0);
      unitaMomentoFatto(u.id, mom);
      fb.textContent = "Giusto! ✓";
      btn.disabled = true;
      input.disabled = true;
      if (opts.ascolta) opts.ascolta();
      aggiungiAvanti(body, u, mom);
      return;
    }
    tentativi++;
    fx("wrong");
    fb.textContent = tentativi >= 2
      ? `Quasi. La risposta è: ${opts.risposta}. Copiala e premi di nuovo «Controlla».`
      : "Non è ancora giusto: rileggi con calma e prova di nuovo.";
  }
  btn.onclick = controlla;
  input.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); controlla(); } });
  if (opts.ascolta) $("#uTypeListen").focus();
  else input.focus();
}
/* U18 · copio la didascalia di una scena della storia. */
function buildCopiaDidascalia(body, u, mom) {
  const st = STORYBOOKS[unitaRec(u.id).frasiLette % STORYBOOKS.length] || STORYBOOKS[0];
  const lvl = LEVELS[st.fillLevel - 1];
  buildTastiera(body, u, mom, {
    titolo: "6 · Scrivo · copio la didascalia",
    istruzione: "Copia la didascalia della storia, senza errori.",
    img: illustrationFile(lvl),
    alt: `Scena della storia: ${lvl.sentence}`,
    mostra: lvl.sentence + ".",
    risposta: lvl.sentence,
    ascolta: () => speak(String(lvl.id), { group: "frasi", fallbackText: lvl.sentence })
  });
}
/* U19 · Scrivo la parola, copio una frase, dettato (solo se attivato). */
function buildScrivoU19(body, u, mom) {
  const dettatoOn = !!unitaImpostazioni().dettato;
  const frasi = unitaFrasi(u.id);
  const parole = unitaParole(u.id);
  const tabs = [["parola", "Scrivo la parola"], ["copia", "Copio una frase"]];
  if (dettatoOn) tabs.push(["dettato", "Dettato"]);
  let modo = "parola";
  body.innerHTML = `<h2>6 · Scrivo</h2>
    <div class="u-tabs" id="uTypeTabs" role="tablist"></div>
    <div id="uTypeBody"></div>
    ${dettatoOn ? "" : `<p class="u-dict-note">Il dettato è spento. L'insegnante può attivarlo dal pannello.</p>`}`;
  const tabsBox = $("#uTypeTabs");
  function mostra() {
    $$("#uTypeTabs .u-tab").forEach(b => {
      const attivo = b.dataset.modo === modo;
      b.classList.toggle("active", attivo);
      b.setAttribute("aria-selected", attivo ? "true" : "false");
    });
    const box = $("#uTypeBody");
    box.innerHTML = "";
    if (modo === "parola" && parole.length) {
      const p = shuffleArr(parole)[0];
      buildTastiera(box, u, mom, {
        titolo: "Scrivo la parola",
        istruzione: "Ascolta la parola e scrivila. Puoi ascoltarla quante volte vuoi.",
        img: p.img, alt: "Figura della parola da scrivere",
        mostra: p.sillabe ? p.sillabe.join("-") : "",
        risposta: p.testo,
        ascolta: () => speak(p.audioKey || p.testo.toLowerCase(), { group: "parole" })
      });
    } else if (modo === "copia" && frasi.length) {
      const f = shuffleArr(frasi)[0];
      buildTastiera(box, u, mom, {
        titolo: "Copio una frase",
        istruzione: "Copia la frase senza errori. Puoi ascoltarla.",
        mostra: f.testo + ".",
        risposta: f.testo,
        ascolta: () => parlaFrase(f)
      });
    } else if (modo === "dettato" && frasi.length) {
      const f = shuffleArr(frasi)[0];
      buildTastiera(box, u, mom, {
        titolo: "Dettato",
        istruzione: "Ascolta la frase e scrivila. Puoi riascoltare tutte le volte che vuoi.",
        risposta: f.testo,
        ascolta: () => parlaFrase(f)
      });
    } else {
      box.textContent = "Nessun contenuto per questo momento.";
    }
  }
  tabs.forEach(([id, label]) => {
    const b = el("button", "u-tab", label);
    b.type = "button";
    b.dataset.modo = id;
    b.setAttribute("role", "tab");
    b.onclick = () => { fx("click"); modo = id; mostra(); };
    tabsBox.appendChild(b);
  });
  mostra();
}
function buildScrivo(body, u, mom) {
  if (u.id === "U19") return buildScrivoU19(body, u, mom);
  if (u.id === "U18" && typeof STORYBOOKS !== "undefined") return buildCopiaDidascalia(body, u, mom);
  const schede = UA.schedeDiUnita(u.id);
  const scheda = schede.length ? shuffleArr(schede)[0] : null;
  if (scheda) {
    const item = schedaSuono(scheda.sound);
    if (item) return buildScrivoSuono(body, u, mom, scheda, item);
  }
  const parole = parolaConSillabe(u.id);
  const parola = shuffleArr(parole)[0];
  if (!parola) return buildRiconosco(body, u, mom);
  const pos = Math.floor(Math.random() * parola.sillabe.length);
  const target = parola.sillabe[pos];
  const opts = scegliOpzioni(target, poolSillabeUnita(u), 4);
  let answered = false;
  const mostrata = parola.sillabe.map((s, i) => i === pos ? "____" : s).join("");
  body.innerHTML = `<h2>6 · Scrivo</h2>
    <p>Ascolta la parola e scegli la sillaba che manca.</p>
    ${FigureCAA.html(parola.testo)}
    <div class="row"><button class="btn ghost" id="uScriviListen" type="button">🔊 Ascolta la parola</button></div>
    <div class="u-wordbuild"><span>${mostrata}</span></div>
    <div class="u-options" id="uScriviOpts"></div>
    <p class="u-feedback" id="uScriviFb" role="status"></p>`;
  const grid = $("#uScriviOpts");
  const fb = $("#uScriviFb");
  $("#uScriviListen").onclick = () => speak(parola.audioKey || parola.testo.toLowerCase(), { group: "parole" });
  opts.forEach(o => {
    const b = el("button", "u-opt", o);
    b.type = "button";
    b.onclick = () => {
      if (answered) return;
      answered = true;
      const ok = o === target;
      fx(ok ? "place" : "wrong");
      unitaRecord(u.id, "SC", ok, false);
      unitaMomentoFatto(u.id, mom);
      grid.querySelectorAll("button").forEach(x => { x.disabled = true; if (x.textContent === target) x.classList.add("correct"); });
      if (!ok) b.classList.add("wrong");
      fb.textContent = ok ? `Giusto: ${parola.testo}! ✓` : `Quasi: la sillaba era ${target} (${parola.testo}).`;
      if (ok) speak(parola.audioKey || parola.testo.toLowerCase(), { group: "parole" });
      aggiungiAvanti(body, u, mom);
    };
    grid.appendChild(b);
  });
  $("#uScriviListen").focus();
}
function buildScrivoSuono(body, u, mom, scheda, item) {
  let answered = false;
  const opts = shuffleArr(item.options.slice());
  const frase = fraseScheda(scheda);
  body.innerHTML = `<h2>6 · Scrivo · scheda del suono</h2>
    <p>Ascolta la parola e scegli il gruppo di lettere giusto. Poi leggi la frase con il suono.</p>
    ${FigureCAA.html(item.word)}
    <div class="row"><button class="btn ghost" id="uSuonoListen" type="button">🔊 Ascolta la parola</button></div>
    <div class="u-options" id="uSuonoOpts"></div>
    <p class="u-feedback" id="uSuonoFb" role="status"></p>
    <div id="uSuonoAfter" hidden>
      <div class="u-target-phrase">
        <span class="badge">Frase con il suono</span>
        ${FigureCAA.html(frase.testo)}<p id="uSuonoPhrase"></p>
        <button class="btn ghost small" id="uSuonoPhraseListen" type="button">🔊 Ascolta la frase</button>
      </div>
    </div>`;
  const grid = $("#uSuonoOpts");
  const fb = $("#uSuonoFb");
  $("#uSuonoListen").onclick = () => speak(item.word.toLowerCase(), { group: "parole" });
  opts.forEach(o => {
    const b = el("button", "u-opt", o.toUpperCase());
    b.type = "button";
    b.onclick = () => {
      if (answered) return;
      answered = true;
      const ok = o === item.sound;
      fx(ok ? "place" : "wrong");
      unitaRecord(u.id, "GR", ok, false);
      unitaMomentoFatto(u.id, mom);
      grid.querySelectorAll("button").forEach(x => { x.disabled = true; if (x.textContent.toLowerCase() === item.sound.toLowerCase()) x.classList.add("correct"); });
      if (!ok) b.classList.add("wrong");
      fb.textContent = ok
        ? `Giusto! ${item.word.toUpperCase()}: il suono si scrive ${item.sound.toUpperCase()}.`
        : `Quasi: in ${item.word.toUpperCase()} il suono si scrive ${item.sound.toUpperCase()}.`;
      const after = $("#uSuonoAfter");
      after.hidden = false;
      $("#uSuonoPhrase").textContent = frase.testo + ".";
      $("#uSuonoPhraseListen").onclick = () => { fx("click"); parlaFrase(frase); };
      if (ok) speak(item.word.toLowerCase(), { group: "parole" });
      aggiungiAvanti(body, u, mom);
    };
    grid.appendChild(b);
  });
  $("#uSuonoListen").focus();
}

/* 7. Verifica */
function buildVerifica(body, u, mom) {
  const domande = [];
  const sillabe = poolSillabeUnita(u);
  const proprie = unitaSillabe(u.id);
  /* una domanda di ascolto */
  const tSyl = shuffleArr(proprie.length ? proprie : sillabe)[0];
  domande.push({
    tipo: "listen", skill: "AS",
    prompt: "Ascolta e scegli la sillaba giusta.",
    target: tSyl, options: scegliOpzioni(tSyl, sillabe, 4),
    speak: () => speak(tSyl.toLowerCase(), { group: "syl" }),
    key: tSyl,
    spiega: `Era ${tSyl}.`
  });
  /* una domanda di parola */
  const parole = parolaConSillabe(u.id);
  if (parole.length) {
    const p = shuffleArr(parole)[0];
    const pos = Math.floor(Math.random() * p.sillabe.length);
    const target = p.sillabe[pos];
    domande.push({
      tipo: "missing", skill: "PA", figura: p.testo,
      prompt: "Quale sillaba manca nella parola?",
      target, options: scegliOpzioni(target, poolSillabeUnita(u), 4),
      speak: () => speak(p.audioKey || p.testo.toLowerCase(), { group: "parole" }),
      mostra: p.sillabe.map((s, i) => i === pos ? "____" : s).join(""),
      key: target,
      spiega: `La parola è ${p.testo}.`
    });
  }
  /* una domanda di suono difficile, se l'unità ha le schede */
  const schede = UA.schedeDiUnita(u.id);
  if (schede.length) {
    const scheda = shuffleArr(schede)[0];
    const item = schedaSuono(scheda.sound);
    if (item) {
      domande.push({
        tipo: "sound", skill: "GR", figura: item.word,
        prompt: "Ascolta e scegli il gruppo di lettere giusto.",
        target: item.sound, options: shuffleArr(item.options.slice()).map(x => x.toUpperCase()),
        speak: () => speak(item.word.toLowerCase(), { group: "parole" }),
        key: item.sound.toUpperCase(),
        spiega: `${item.word.toUpperCase()}: ${item.sound.toUpperCase()}.`
      });
    }
  }
  /* completa con una domanda di frase se c'è una frase */
  if (domande.length < 3) {
    const frasi = unitaFrasi(u.id);
    const f = frasi[0];
    if (f) {
      const paroleTesto = (f.parole || f.testo.split(/\s+/)).map(w => w.toUpperCase());
      const target = paroleTesto[paroleTesto.length - 1];
      const others = (viaggioDati() ? viaggioDati().PAROLE.map(p => p.testo) : []).filter(w => w !== target);
      domande.push({
        tipo: "frase", skill: "FR", figura: f.testo,
        prompt: `Quale parola completa la frase: «${paroleTesto.slice(0, -1).join(" ")} ____»?`,
        target, options: shuffleArr([target, ...shuffleArr(others).slice(0, 3)]),
        speak: () => parlaFrase(f),
        key: target,
        spiega: `La frase è: ${f.testo}.`
      });
    }
  }
  let i = 0, corrette = 0;
  const totale = domande.length;
  function render() {
    const q = domande[i];
    if (!q) return fine();
    let answered = false;
    body.innerHTML = `<h2>7 · Verifica</h2>
      <p class="u-qcount">Domanda ${i + 1} di ${totale}</p>
      <p class="u-q">${q.prompt}</p>
      ${FigureCAA.html(q.figura)}
      ${q.mostra ? `<div class="u-wordbuild"><span>${q.mostra}</span></div>` : ""}
      <div class="row"><button class="btn ghost small" id="uVerListen" type="button">🔊 Ascolta</button></div>
      <div class="u-options" id="uVerOpts"></div>
      <p class="u-feedback" id="uVerFb" role="status"></p>`;
    const grid = $("#uVerOpts");
    const fb = $("#uVerFb");
    $("#uVerListen").onclick = () => { fx("click"); if (q.speak) q.speak(); };
    q.options.forEach(o => {
      const shown = String(o).toUpperCase();
      const b = el("button", "u-opt", shown);
      b.type = "button";
      b.onclick = () => {
        if (answered) return;
        answered = true;
        const ok = shown === String(q.key).toUpperCase();
        if (ok) corrette++;
        fx(ok ? "place" : "wrong");
        unitaRecord(u.id, q.skill, ok, false);
        grid.querySelectorAll("button").forEach(x => {
          x.disabled = true;
          if (x.textContent === String(q.key).toUpperCase()) x.classList.add("correct");
        });
        if (!ok) b.classList.add("wrong");
        fb.textContent = (ok ? "Giusto! ✓ " : "Quasi. ") + (q.spiega || "");
        const next = el("div", "row u-nav");
        const nb = el("button", "btn primary", i + 1 >= totale ? "Vedi il risultato →" : "Prossima domanda →");
        nb.type = "button";
        nb.onclick = () => { i++; if (i < totale) render(); else fine(); };
        next.appendChild(nb);
        body.appendChild(next);
        nb.focus();
      };
      grid.appendChild(b);
    });
    const listen = $("#uVerListen");
    if (listen) listen.focus();
    if (settings.autoRead && q.speak) setTimeout(() => q.speak(), 350);
  }
  function fine() {
    unitaMomentoFatto(u.id, mom);
    const m = unitaMastery(u.id);
    const righe = u.abilita.map(a => {
      const d = m.abilita[a] || { pct: 0, stato: "da fare" };
      return `<li><b>${a}</b> ${nomeAbilita(a)}: <em>${d.stato}</em>${d.tentativi ? ` (${d.pct}%)` : ""}</li>`;
    }).join("");
    body.innerHTML = `<h2>Verifica completata</h2>
      <p>Risposte corrette: <b>${corrette} su ${totale}</b>.</p>
      <div class="u-result">
        <h3>Come sta l'unità ${u.id}</h3>
        <ul class="u-abresult">${righe}</ul>
        <p><b>${m.solida ? "Unità solida! Puoi passare alla successiva." : m.tot ? `${m.pct}% corrette finora · ${m.solide}/${u.abilita.length} abilità solide.` : "Continua ad allenarti."}</b></p>
        <p class="u-legend">Regola di gioco, non valutazione clinica.</p>
      </div>`;
    if (m.solida) { fx("win"); confetti(2); }
    aggiungiAvanti(body, u, mom);
  }
  render();
}

/* ------------------------------------------------------------------
   CRUSCOTTO DELLE ABILITÀ
   ------------------------------------------------------------------ */
function datiAbilita() {
  const per = {};
  UA.ABILITA.forEach(a => { per[a.id] = { tentativi: 0, corrette: 0, unita: {} }; });
  UA.UNITA_APP.forEach(u => {
    const rec = unitaRec(u.id);
    u.abilita.forEach(a => {
      const r = rec.abilita[a];
      if (!r || !r.tentativi) return;
      per[a].tentativi += r.tentativi;
      per[a].corrette += r.corrette;
      per[a].unita[u.id] = r.tentativi;
    });
  });
  return per;
}
function csvAbilita() {
  const per = datiAbilita();
  const righe = [["Abilita", "Tentativi", "Corrette", "Percentuale", "Unita"]];
  UA.ABILITA.forEach(a => {
    const d = per[a.id];
    const pct = d.tentativi ? Math.round(d.corrette / d.tentativi * 100) : 0;
    righe.push([a.id, d.tentativi, d.corrette, pct, Object.keys(d.unita).join(" ")]);
  });
  return righe.map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(";")).join("\n");
}
function mostraAbilita() {
  const per = datiAbilita();
  const html = `<p class="muted">Somma di tutte le unità per profilo. Le barre dicono in quali abilità hai esperienza e da quali unità arriva.</p>
    <div class="u-skills-dash">
      ${UA.ABILITA.map(a => {
        const d = per[a.id];
        const pct = d.tentativi ? Math.round(d.corrette / d.tentativi * 100) : 0;
        const origini = Object.keys(d.unita).join(", ");
        return `<div class="u-skill-row">
          <div class="u-skill-head"><b>${a.id}</b> ${a.nome}<span>${d.tentativi ? pct + "%" : "da fare"}</span></div>
          <div class="mini-bar"><i style="width:${pct}%"></i></div>
          <div class="u-skill-orig">${origini ? "Unità: " + origini : "Nessuna evidenza per ora"}</div>
        </div>`;
      }).join("")}
    </div>
    <p class="u-legend">Regola di gioco, non valutazione clinica.</p>
    <div class="row">
      <button class="btn primary small" id="uSkillsPrint" type="button">🖨️ Stampa</button>
      <button class="btn ghost small" id="uSkillsCsv" type="button">⬇️ Esporta CSV</button>
    </div>`;
  openSheet("Le mie abilità", html);
  const print = $("#uSkillsPrint");
  if (print) print.onclick = () => {
    const sheet = $("#printSheet");
    if (!sheet) { window.print(); return; }
    sheet.innerHTML = `<div class="ps-head"><h1>Le mie abilità — ${new Date().toLocaleDateString("it-IT")}</h1></div>
      <table style="width:100%;border-collapse:collapse;font-size:10pt">
        <thead><tr><th style="text-align:left">Abilità</th><th>Tentativi</th><th>Corrette</th><th>%</th><th>Unità</th></tr></thead>
        <tbody>${UA.ABILITA.map(a => {
          const d = per[a.id];
          const pct = d.tentativi ? Math.round(d.corrette / d.tentativi * 100) : 0;
          return `<tr><td style="border-bottom:1px solid #ccc">${a.id} · ${a.nome}</td><td style="text-align:center;border-bottom:1px solid #ccc">${d.tentativi}</td><td style="text-align:center;border-bottom:1px solid #ccc">${d.corrette}</td><td style="text-align:center;border-bottom:1px solid #ccc">${pct}%</td><td style="text-align:center;border-bottom:1px solid #ccc">${Object.keys(d.unita).join(", ")}</td></tr>`;
        }).join("")}</tbody>
      </table>
      <div class="ps-foot">Regola di gioco, non valutazione clinica. Sillabe in Gioco.</div>`;
    setTimeout(() => window.print(), 120);
  };
  const csv = $("#uSkillsCsv");
  if (csv) csv.onclick = esportaCsvAbilita;
}
function esportaCsvAbilita() {
  try {
    const blob = new Blob([csvAbilita()], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "abilita-sillabe-in-gioco.csv";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    toast("CSV pronto.");
  } catch (e) { toast("Esportazione non disponibile."); }
}

/* ------------------------------------------------------------------
   PANNELLO INSEGNANTE (soglia, apertura libera, dettato, mappa, CSV)
   ------------------------------------------------------------------ */
function docenteUnitaHtml(inPanel) {
  const ins = unitaImpostazioni();
  const mappa = inPanel
    ? `<div class="u-games-list">${UA.UNITA_APP.map(u => {
        const m = unitaMastery(u.id);
        return `<span class="u-pill" title="${u.titolo}">${u.id} · ${m.solida ? "solida" : m.tot ? m.pct + "%" : "da fare"}</span>`;
      }).join("")}</div>`
    : "";
  let diarioAv = "";
  try {
    const av = window.AvventuraStore && AvventuraStore.profilo();
    if (av) {
      const giochi = (window.AvventuraArcade && AvventuraArcade.GIOCHI) || {};
      const ultimi = (av.diario || []).slice(-6).reverse().map(x => `<li><span>${x.tipo === "gioco" ? "🎮 " + ((giochi[x.id] && giochi[x.id].nome) || x.id) : "⭐ " + String(x.tipo || "")}${x.unita ? " · " + x.unita : ""}</span><span>${x.corretti != null ? x.corretti + "/" + x.round + (x.aiuti ? " · " + x.aiuti + " aiuti" : "") : ""}</span></li>`).join("");
      const capsula = (av.capsula && !av.capsula.fatta && av.capsula.contenuti && av.capsula.contenuti.length)
        ? `<p class="av-focus-note"><b>Ripasso suggerito:</b> ${av.capsula.contenuti.join(" · ")} — apri la Capsula del ripasso dal Nido.</p>` : "";
      diarioAv = `<div class="av-diary-card" style="margin-bottom:10px">
        <h3>Diario di Lino · Avventura</h3>
        <div class="av-map-tools" style="margin-bottom:6px"><span class="av-chip">🌱 ${av.semi || 0} semi</span><span class="av-chip">🌼 ${Object.keys(av.fiori || {}).length} fiori</span><span class="av-chip">🏅 ${(av.adesivi || []).length} adesivi</span></div>
        ${ultimi ? `<ul class="av-diary-list">${ultimi}</ul>` : `<p class="muted" style="font-size:.8rem">Nessun gioco dell’Avventura ancora. I giochi sono palestre sui contenuti dell’unità, senza voti né classifiche.</p>`}
        ${capsula}
      </div>`;
    }
  } catch (e) { /* diario facoltativo */ }
  return `${diarioAv}${mappa}<p class="muted">Le stesse regole valgono per tutte le unità. Le soglie sono regole di gioco, non diagnosi.</p>
    <label class="field">Soglia di padronanza
      <select id="uDocSoglia">
        ${[0.5, 0.6, 0.7, 0.8, 0.9, 1].map(v => `<option value="${v}" ${Math.abs(v - (ins.soglia || 0.8)) < 0.01 ? "selected" : ""}>${Math.round(v * 100)}%</option>`).join("")}
      </select>
    </label>
    <label class="tachy-check"><input id="uDocForza" type="checkbox" ${ins.forzate && ins.forzate.includes("tutte") ? "checked" : ""}> <span>Apri tutte le unità senza aspettare la padronanza</span></label>
    <label class="tachy-check"><input id="uDocSenzaOcchio" type="checkbox" ${ins.senzaOcchio ? "checked" : ""}> <span>Salta «Occhio veloce» nelle sessioni guidate</span></label>
    <label class="tachy-check"><input id="uDocDettato" type="checkbox" ${ins.dettato ? "checked" : ""}> <span>Abilita il dettato in U19 (facoltativo)</span></label>
    <div class="row">
      <button class="btn primary small" id="uDocSave" type="button">Salva</button>
      <button class="btn ghost small" id="uDocPrint" type="button">🖨️ Stampa la mappa</button>
      <button class="btn ghost small" id="uDocCsv" type="button">⬇️ CSV abilità</button>
    </div>`;
}
function collegaDocenteUnita(root, onSaved) {
  const ins = unitaImpostazioni();
  const q = sel => root.querySelector(sel);
  const save = q("#uDocSave");
  if (!save) return;
  save.onclick = () => {
    ins.soglia = Number(q("#uDocSoglia").value) || 0.8;
    ins.forzate = q("#uDocForza").checked ? ["tutte", ...UA.UNITA_APP.map(u => u.id)] : [];
    ins.senzaOcchio = q("#uDocSenzaOcchio").checked;
    ins.dettato = q("#uDocDettato").checked;
    unitaStoreSave();
    toast("Impostazioni delle unità salvate.");
    if (onSaved) onSaved();
  };
  q("#uDocPrint").onclick = () => stampaMappaUnita(ins);
  q("#uDocCsv").onclick = esportaCsvAbilita;
}
function stampaMappaUnita(ins) {
  const sheet = $("#printSheet");
  if (!sheet) { window.print(); return; }
  sheet.innerHTML = `<div class="ps-head"><h1>Unità di apprendimento — mappa</h1>
    <p>${new Date().toLocaleDateString("it-IT")} · soglia ${Math.round((ins.soglia || 0.8) * 100)}%</p></div>
    <table style="width:100%;border-collapse:collapse;font-size:10pt">
      <thead><tr><th style="text-align:left">Fase</th><th style="text-align:left">Unità</th><th style="text-align:left">Obiettivo</th><th>Stato</th></tr></thead>
      <tbody>${UA.UNITA_APP.map(u => {
        const m = unitaMastery(u.id);
        return `<tr><td style="border-bottom:1px solid #ccc">${u.fase}</td><td style="border-bottom:1px solid #ccc">${u.id} ${u.titolo}</td><td style="border-bottom:1px solid #ccc">${u.obiettivo}</td><td style="text-align:center;border-bottom:1px solid #ccc">${m.solida ? "solida" : m.tot ? m.pct + "%" : "da fare"}</td></tr>`;
      }).join("")}</tbody>
    </table>
    <div class="ps-foot">Regola di gioco, non valutazione clinica. Sillabe in Gioco.</div>`;
  setTimeout(() => window.print(), 120);
}
function mostraDocenteUnita() {
  openSheet("Per l'insegnante · Unità", docenteUnitaHtml(false));
  collegaDocenteUnita($("#overlayBody"), () => { closeSheet(); renderUnita(); });
}
/* Linguetta «Unità» del pannello insegnante del Viaggio. */
function pannelloInsegnante(body) {
  body.innerHTML = `<div class="v-panel">${docenteUnitaHtml(true)}</div>`;
  collegaDocenteUnita(body, () => {
    if (window.ViaggioDebug && typeof window.ViaggioDebug.renderViaggio === "function") window.ViaggioDebug.renderViaggio();
  });
}

/* ------------------------------------------------------------------
   HOME: «Il mio percorso» e striscia delle abilità
   ------------------------------------------------------------------ */
function aggiornaHome() {
  const card = $("#percorsoCard");
  if (!card || !UA) return;
  const uid = unitaCorrenteCalcolata();
  const u = UA.unita(uid);
  const m = unitaMastery(uid);
  const mom = unitaProssimoMomento(uid);
  const solide = UA.UNITA_APP.filter(x => unitaMastery(x.id).solida).length;
  const fase = UA.fase(u.fase);
  const elFase = $("#percorsoFase");
  if (elFase) elFase.textContent = `Fase ${u.fase} · ${fase.nome}`;
  const elUnita = $("#percorsoUnita");
  if (elUnita) elUnita.textContent = `${u.id} · ${u.titolo}`;
  const elMom = $("#percorsoMomento");
  if (elMom) elMom.textContent = m.solida
    ? "Unità solida: rivedila o vai avanti nel percorso."
    : `Prossimo momento: ${mom ? nomeMomento(mom) : "scheda"}. ${u.obiettivo}`;
  const bar = $("#percorsoBar");
  if (bar) bar.style.width = Math.round(solide / UA.UNITA_APP.length * 100) + "%";
  const btn = $("#percorsoOpenBtn");
  if (btn) btn.textContent = m.solida ? "Apri il percorso" : `▶ Continua: ${nomeMomento(mom)}`;
  const strip = $("#skillsStrip");
  if (strip) {
    const per = datiAbilita();
    strip.innerHTML = UA.ABILITA.map(a => {
      const d = per[a.id];
      const pct = d.tentativi ? Math.round(d.corrette / d.tentativi * 100) : 0;
      return `<span class="u-skill-chip" title="${a.nome}"><b>${a.id}</b><span class="mini-bar"><i style="width:${pct}%"></i></span></span>`;
    }).join("");
  }
}

/* ------------------------------------------------------------------
   AVVIO
   ------------------------------------------------------------------ */
function initUnita() {
  if (!UA) return;
  migraUnita();
  const open = $("#percorsoOpenBtn");
  if (open) open.onclick = () => { fx("click"); apriPercorso(); };
  const skills = $("#skillsBtn");
  if (skills) skills.onclick = () => { fx("click"); mostraAbilita(); };
  const hb = $("#unitaHomeBtn");
  if (hb) hb.onclick = () => { stopAudio(); showScreen("home"); };
  const cb = $("#unitaCloseBtn");
  if (cb) cb.onclick = () => { stopAudio(); showScreen("home"); };
  aggiornaHome();
}
initUnita();

window.UnitaDebug = {
  US, get store() { return UNITA_STORE; }, get dati() { return UA; },
  apriUnita, apriMomento, apriPercorso, renderUnita, aggiornaHome, mostraAbilita,
  mostraDocenteUnita, migraUnita, unitaCorrenteCalcolata, unitaSbloccata,
  unitaProssimoMomento, unitaDaRivedere, mastery: unitaMastery,
  record: unitaRecord, segnaSessione: unitaSegnaSessione, unitaRec,
  itemsTachisto, onTachistoDone, tornaDaTachisto, unitaSillabe, unitaParole, unitaFrasi,
  giochiDiUnita, apriGiocoUnita, recordDaGioco, onGiocoFine, pannelloInsegnante
};
