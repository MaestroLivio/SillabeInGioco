"use strict";

/* ==========================================================================
   AVVENTURA · ATTIVITÀ (Fase 3)
   Ponte tra le attività storiche del percorso (Prima parola, Formazione di
   parole, Le frasi, Viaggio, Esercizi, Suoni difficili, Storie, Tachitoscopio,
   Scrittura) e gli archetipi di scena del motore.
   Le scene non scrivono mai direttamente negli store didattici: gli esiti
   passano da ctx.evidenzia e, tramite il callback onEvidenza qui sotto,
   aggiornano gli stessi store storici (progress.syll/words/levels,
   sillabe.viaggio.v1, sillabe.tachitoscopio.v1).
   ========================================================================== */
(function () {
  const S = window.AvventuraScene;

  function shuffle(a) {
    const arr = a.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  function uniq(a) {
    const out = [], visti = new Set();
    a.forEach(x => { const k = String(x); if (!visti.has(k)) { visti.add(k); out.push(x); } });
    return out;
  }
  function maiusc(s) { return String(s == null ? "" : s).toUpperCase(); }
  function norm(s) { return String(s == null ? "" : s).trim().toLocaleLowerCase("it").normalize("NFC").replace(/[’‘]/g, "'"); }
  function UA() { return window.UnitaApprendimento || null; }
  function unitaCorrente() {
    try { if (typeof unitaCorrenteCalcolata === "function") return unitaCorrenteCalcolata(); } catch (e) { /* niente */ }
    try { if (window.AvventuraStore && AvventuraStore.profilo().unitaCorrente) return AvventuraStore.profilo().unitaCorrente; } catch (e) { /* niente */ }
    return "U01";
  }
  function rifresca() {
    try { if (window.AvventuraPercorso && AvventuraPercorso.rifresca) AvventuraPercorso.rifresca(); } catch (e) { /* niente */ }
  }
  function okEsito(ev) { return !!(ev && (ev.esito === "corretto" || ev.esito === "corretto-con-aiuto" || ev.ok)); }
  function stelleDa(tentativi) { const n = Math.max(1, Number(tentativi) || 1); return n === 1 ? 3 : n === 2 ? 2 : 1; }

  function salvaProgresso() {
    try { if (typeof progress !== "undefined" && typeof saveJSON === "function" && typeof STORE_KEY !== "undefined") saveJSON(STORE_KEY, progress); } catch (e) { /* niente */ }
  }

  /* Riferimenti ai contenuti da mappare sulle prove delle scene. */
  const mapPrimaParola = {};   /* chiave item → item */
  const mapParole = {};        /* chiave → word */
  const mapFrasi = {};         /* chiave → level */
  const mapViaggio = {};       /* chiave → esercizio */
  const mapTelaio = {};        /* chiave → {area, id} */
  const mapStorie = {};        /* chiave → storia */

  /* ======================================================================
     PRIMA PAROLA → Lanterna / Treno
     ====================================================================== */
  const SYLL_UNITA = ["U01", "U03", "U03", "U04", "U04", "U05", "U03", "U06", "U06", "U08", "U10", "U11"];

  function provaPrimaParola(item, step) {
    const uid = SYLL_UNITA[item.step] || unitaCorrente();
    if (item.kind === "discrimina") {
      return {
        scena: "lanterna", unit: uid, momento: "riconosco",
        prova: {
          tipo: "ascolta", target: item.say, say: item.say, gruppo: item.group || "syl",
          opzioni: (item.options || []).map(x => x.text),
          abilita: ["AS", "GR"], chiave: "syll:" + item.key,
          consegna: "Ascolta e accendi la lanterna con la sillaba che hai sentito."
        }
      };
    }
    if (item.kind === "vowel") {
      const vocali = ["A", "E", "I", "O", "U"];
      return {
        scena: "lanterna", unit: uid, momento: "riconosco",
        prova: {
          tipo: "ascolta", target: maiusc(item.say), say: maiusc(item.say), gruppo: "syl",
          opzioni: shuffle(vocali), abilita: ["AS", "GR"], chiave: "syll:" + item.key,
          consegna: "Ascolta la vocale e accendi la lanterna giusta."
        }
      };
    }
    if (item.kind === "syl1") {
      const fratelli = (step.items || []).filter(x => x.kind === "syl1" && x.say !== item.say).map(x => maiusc(x.say));
      const extra = ["CHE", "CHI", "CE", "CI", "GHE", "GHI", "GE", "GI", "GN", "GLI", "SCE", "SCI"];
      const finti = shuffle(extra.filter(x => x !== maiusc(item.say) && !fratelli.includes(x))).slice(0, 3);
      const opzioni = shuffle([maiusc(item.say)].concat((fratelli.length ? fratelli : finti).slice(0, 3)));
      while (opzioni.length < 4) {
        const r = ["CHE", "CHI", "CE", "CI", "GHE", "GHI", "GLI", "GN"].find(x => !opzioni.includes(x));
        if (!r) break;
        opzioni.push(r);
      }
      return {
        scena: "lanterna", unit: uid, momento: "riconosco",
        prova: {
          tipo: "ascolta", target: maiusc(item.say), say: maiusc(item.say), gruppo: "syl",
          opzioni, abilita: ["AS", "GR"], chiave: "syll:" + item.key,
          consegna: "Ascolta il gruppo e accendi la lanterna giusta."
        }
      };
    }
    if (item.kind === "syl") {
      const [cons, voc] = item.units;
      const finti = [];
      (step.items || []).forEach(x => {
        if (x.kind !== "syl" || x.say === item.say) return;
        const c = x.units[0];
        if (c !== cons && !finti.includes(c)) finti.push(c);
      });
      while (finti.length < 2) {
        const r = ["B", "C", "D", "F", "G", "L", "M", "N", "P", "R", "S", "T", "V", "Z"].find(x => x !== cons && !finti.includes(x));
        if (!r) break;
        finti.push(r);
      }
      return {
        scena: "treno", unit: uid, momento: "costruisco",
        prova: {
          target: item.say, parti: [cons, voc], say: item.say, gruppo: "syl",
          distrattori: shuffle(finti).slice(0, 2).concat(shuffle(["A", "E", "I", "O", "U"].filter(v => v !== voc)).slice(0, 1)),
          abilita: ["SI", "GR"], chiave: "syll:" + item.key,
          consegna: "Aggancia prima la consonante e poi la vocale: nasce la sillaba."
        }
      };
    }
    /* word (anche mix) */
    const emo = item.emoji || (typeof SYLL_WORD_EMO !== "undefined" && SYLL_WORD_EMO[item.say]) || null;
    const imgNum = item.img || (typeof SYLL_WORD_IMG !== "undefined" && SYLL_WORD_IMG[item.say]);
    return {
      scena: "treno", unit: uid, momento: "costruisco",
      prova: {
        target: item.say, parti: item.units.slice(), say: item.say, gruppo: "parole",
        emoji: emo, img: imgNum ? `illustrations/${String(imgNum).padStart(2, "0")}.png` : null,
        distrattori: (item.distractors || []).slice(0, 3),
        abilita: ["SI", "PA"], chiave: "syll:" + item.key,
        consegna: "Aggancia i vagoni-sillaba nell'ordine giusto e leggi la parola."
      }
    };
  }

  /**
   * Apre «La prima parola» come scena. opts: { flatIndex, tappa, onChiudi }
   * Sceglie un blocco di esercizi consecutivi che usano lo stesso archetipo.
   */
  function apriPrimaParola(opts) {
    if (!S || typeof SYLL_ITEMS === "undefined") return false;
    const o = opts || {};
    let inizio = 0;
    if (Number.isFinite(o.flatIndex)) inizio = Math.max(0, Math.min(SYLL_ITEMS.length - 1, o.flatIndex | 0));
    else if (Number.isFinite(o.tappa)) {
      const step = SYLL_STEPS[Math.max(0, Math.min(SYLL_STEPS.length - 1, o.tappa | 0))];
      inizio = step ? Math.max(0, SYLL_ITEMS.indexOf(step.items[0])) : 0;
    } else {
      try { progress.syll = progress.syll || {}; } catch (e) { /* niente */ }
      let next = -1;
      try { next = SYLL_ITEMS.findIndex(it => !(progress.syll && progress.syll[it.key])); } catch (e) { next = -1; }
      inizio = next >= 0 ? next : 0;
    }
    const primo = SYLL_ITEMS[inizio];
    if (!primo) return false;
    const step = SYLL_STEPS[primo.step];
    const primaScena = provaPrimaParola(primo, step).scena;
    const prove = [], mappa = [];
    for (let i = inizio; i < SYLL_ITEMS.length && prove.length < 5; i++) {
      const it = SYLL_ITEMS[i];
      const st = SYLL_STEPS[it.step];
      const m = provaPrimaParola(it, st);
      if (m.scena !== primaScena) break;
      mapPrimaParola[m.prova.chiave] = { item: it, step: it.step };
      prove.push(m.prova);
      mappa.push(m);
    }
    const unit = mappa[0].unit;
    const momento = mappa[0].momento;
    const scenaId = primaScena;
    if (!S.get(scenaId)) return false;
    S.avvia(scenaId, {
      unit, momento,
      titolo: "La prima parola",
      sottotitolo: scenaId === "treno"
        ? "Aggancia i pezzi nell'ordine giusto: dal suono alla sillaba, dalla sillaba alla parola."
        : "Ascolta il suono e accendi la lanterna che gli risponde.",
      prove,
      onEvidenza(ev) {
        const chiave = ev && ev.contenuto && ev.contenuto.chiave;
        const rec = mapPrimaParola[chiave];
        if (!rec) return;
        try {
          progress.syll = progress.syll || {};
          const prev = progress.syll[rec.item.key];
          const stelle = stelleDa(ev.tentativi);
          progress.syll[rec.item.key] = { stars: Math.max(stelle, prev ? prev.stars : 0), mistakes: Math.max(0, (Number(ev.tentativi) || 1) - 1) };
          salvaProgresso();
        } catch (e) { /* niente */ }
      },
      onFine() {
        try { progress.lastStep = { percorso: "primaParola", quando: Date.now() }; salvaProgresso(); } catch (e) { /* niente */ }
        rifresca();
      },
      onChiudi: o.onChiudi || rifresca
    });
    return true;
  }

  /* ======================================================================
     FORMAZIONE DI PAROLE → Treno
     ====================================================================== */
  function provaParola(w) {
    const uid = (UA() && UA().unitaDiParolaLab) ? UA().unitaDiParolaLab(w.word) : "U19";
    const img = `illustrations/${String(w.img).padStart(2, "0")}.png`;
    return {
      unit: uid, momento: "costruisco",
      prova: {
        target: w.word, parti: w.units.slice(), say: w.word,
        gruppo: "parole",
        img, emoji: w.emo && w.emo[0] ? w.emo[0] : null,
        distrattori: (w.distractors || []).slice(0, 3),
        abilita: ["SI", "SC", "PA"], chiave: "word:" + w.id,
        consegna: w.stage === "letters"
          ? "Metti in ordine le lettere e fai partire il treno della parola."
          : "Aggancia le sillabe nell'ordine giusto e leggi la parola."
      }
    };
  }
  function apriParola(index, opts) {
    if (!S || typeof WORDS === "undefined") return false;
    const o = opts || {};
    let inizio = 0;
    if (Number.isFinite(o.index)) inizio = Math.max(0, Math.min(WORDS.length - 1, o.index | 0));
    else if (Number.isFinite(index)) inizio = Math.max(0, Math.min(WORDS.length - 1, index | 0));
    else {
      try { progress.words = progress.words || {}; } catch (e) { /* niente */ }
      let next = -1;
      try { next = WORDS.findIndex(w => !(progress.words && progress.words[w.id])); } catch (e) { next = -1; }
      inizio = next >= 0 ? next : 0;
    }
    const prove = [];
    const stage = WORDS[inizio].stage;
    for (let i = inizio; i < WORDS.length && prove.length < 4; i++) {
      if (WORDS[i].stage !== stage) break;
      const m = provaParola(WORDS[i]);
      mapParole[m.prova.chiave] = WORDS[i];
      prove.push(m.prova);
    }
    const unit = (UA() && UA().unitaDiParolaLab) ? UA().unitaDiParolaLab(WORDS[inizio].word) : "U19";
    if (!S.get("treno")) return false;
    S.avvia("treno", {
      unit, momento: "costruisco", titolo: "Formazione di parole",
      sottotitolo: "Le parole sono ordini da montare: aggancia i pezzi e il treno dice la parola.",
      prove,
      onEvidenza(ev) {
        const chiave = ev && ev.contenuto && ev.contenuto.chiave;
        const w = mapParole[chiave];
        if (!w) return;
        try {
          progress.words = progress.words || {};
          const prev = progress.words[w.id];
          const stelle = stelleDa(ev.tentativi);
          progress.words[w.id] = { stars: Math.max(stelle, prev ? prev.stars : 0), mistakes: Math.max(0, (Number(ev.tentativi) || 1) - 1) };
          salvaProgresso();
        } catch (e) { /* niente */ }
      },
      onFine() {
        try { progress.lastStep = { percorso: "parola", id: inizio, quando: Date.now() }; salvaProgresso(); } catch (e) { /* niente */ }
        rifresca();
      },
      onChiudi: o.onChiudi || rifresca
    });
    return true;
  }

  /* ======================================================================
     LE FRASI (40 livelli) → Treno (Sentiero delle Frasi)
     ====================================================================== */
  function provaFrase(l) {
    const uid = (UA() && UA().unitaDiLivello) ? UA().unitaDiLivello(l.id) : "U14";
    const parole = l.sentence.replace(/[.!?]$/, "").split(/\s+/);
    return {
      unit: uid, momento: "leggo",
      prova: {
        target: l.sentence, frase: l.sentence, parole, parti: l.syllables.slice(), say: l.sentence,
        gruppo: "frasi", distrattori: (l.distractors || []).slice(0, 2),
        abilita: ["FR", "PA", "PR"], chiave: "level:" + l.id,
        consegna: "Rimetti in ordine le pietre-sillaba del sentiero: la frase prende vita."
      }
    };
  }
  function apriFrasi(index, opts) {
    if (!S || typeof LEVELS === "undefined") return false;
    const o = opts || {};
    let inizio = 0;
    if (Number.isFinite(o.index)) inizio = Math.max(0, Math.min(LEVELS.length - 1, o.index | 0));
    else if (Number.isFinite(index)) inizio = Math.max(0, Math.min(LEVELS.length - 1, index | 0));
    else {
      let next = -1;
      try { next = LEVELS.findIndex(l => !(progress.levels && progress.levels[l.id])); } catch (e) { next = -1; }
      inizio = next >= 0 ? next : 0;
    }
    const prove = [];
    for (let i = inizio; i < LEVELS.length && prove.length < 4; i++) {
      const m = provaFrase(LEVELS[i]);
      mapFrasi[m.prova.chiave] = LEVELS[i];
      prove.push(m.prova);
    }
    const unit = (UA() && UA().unitaDiLivello) ? UA().unitaDiLivello(LEVELS[inizio].id) : "U14";
    if (!S.get("treno")) return false;
    S.avvia("treno", {
      unit, momento: "leggo", titolo: "Il Sentiero delle Frasi",
      sottotitolo: "Le caselle sono pietre del sentiero: rimettile in ordine e Lino cammina leggendo.",
      prove,
      onEvidenza(ev) {
        const chiave = ev && ev.contenuto && ev.contenuto.chiave;
        const l = mapFrasi[chiave];
        if (!l) return;
        try {
          progress.levels = progress.levels || {};
          const prev = progress.levels[l.id];
          const stelle = stelleDa(ev.tentativi);
          if (!prev || stelle > (prev.stars || 0)) {
            progress.levels[l.id] = { stars: stelle, mistakes: Math.max(0, (Number(ev.tentativi) || 1) - 1), seconds: Math.round((Number(ev.durataMs) || 0) / 1000), date: new Date().toISOString() };
          } else {
            prev.mistakes = Math.min(prev.mistakes == null ? 99 : prev.mistakes, Math.max(0, (Number(ev.tentativi) || 1) - 1));
          }
          progress.lastLevel = l.id;
          salvaProgresso();
        } catch (e) { /* niente */ }
      },
      onFine() {
        try { progress.lastStep = { percorso: "lab", id: LEVELS[inizio].id - 1, quando: Date.now() }; salvaProgresso(); } catch (e) { /* niente */ }
        rifresca();
      },
      onChiudi: o.onChiudi || rifresca
    });
    return true;
  }

  /* ======================================================================
     SCRITTURA → Telaio (tastiera fisica + tastiera sullo schermo)
     ====================================================================== */
  function apriScrittura(area, opts) {
    if (!S || !S.get("telaio")) return false;
    const o = opts || {};
    const prove = [];
    let unit = unitaCorrente(), momento = "scrivo", titolo = "Il Telaio delle Lettere";
    if (area === "words" && typeof WORDS !== "undefined") {
      let inizio = Number.isFinite(o.index) ? Math.max(0, Math.min(WORDS.length - 1, o.index | 0)) : 0;
      if (!Number.isFinite(o.index)) {
        try { progress.words = progress.words || {}; const n = WORDS.findIndex(w => !progress.words[w.id]); if (n >= 0) inizio = n; } catch (e) { /* niente */ }
      }
      for (let i = inizio; i < WORDS.length && prove.length < 3; i++) {
        const w = WORDS[i];
        const chiave = "write:word:" + w.id;
        mapTelaio[chiave] = { area: "words", id: w.id };
        prove.push({ testo: w.word, say: w.word, emo: w.emo && w.emo[0] ? w.emo[0] : null, img: `illustrations/${String(w.img).padStart(2, "0")}.png`, chiave, abilita: ["SC", "GR"] });
      }
      unit = (UA() && UA().unitaDiParolaLab && WORDS[inizio]) ? UA().unitaDiParolaLab(WORDS[inizio].word) : "U19";
    } else if (area === "syll" && typeof SYLL_ITEMS !== "undefined") {
      let inizio = Number.isFinite(o.index) ? Math.max(0, Math.min(SYLL_ITEMS.length - 1, o.index | 0)) : 0;
      if (!Number.isFinite(o.index)) {
        let n = -1;
        try { progress.syll = progress.syll || {}; n = SYLL_ITEMS.findIndex(it => !progress.syll[it.key]); } catch (e) { n = -1; }
        if (n < 0) n = 0;
        inizio = Math.max(0, n);
      }
      for (let i = inizio; i < SYLL_ITEMS.length && prove.length < 3; i++) {
        const it = SYLL_ITEMS[i];
        if (it.step !== SYLL_ITEMS[inizio].step) break;
        const chiave = "write:syll:" + it.key;
        mapTelaio[chiave] = { area: "syll", key: it.key };
        const emo = it.emoji || (typeof SYLL_WORD_EMO !== "undefined" && SYLL_WORD_EMO[it.say]) || null;
        prove.push({ testo: it.say, say: it.say, gruppo: it.group, emo, chiave, abilita: ["SC", "GR"] });
      }
      unit = SYLL_UNITA[(SYLL_ITEMS[inizio] || {}).step || 0] || unitaCorrente();
    } else if (typeof LEVELS !== "undefined") {
      let inizio = Number.isFinite(o.index) ? Math.max(0, Math.min(LEVELS.length - 1, o.index | 0)) : 0;
      if (!Number.isFinite(o.index)) {
        inizio = Math.max(0, Math.min(LEVELS.length - 1, ((typeof progress !== "undefined" && progress.lastLevel) || 1) - 1));
      }
      for (let i = inizio; i < LEVELS.length && prove.length < 2; i++) {
        const l = LEVELS[i];
        const chiave = "write:level:" + l.id;
        mapTelaio[chiave] = { area: "levels", id: l.id };
        prove.push({ testo: l.sentence, frase: true, say: l.sentence, chiave, abilita: ["SC", "FR"] });
      }
      unit = (UA() && UA().unitaDiLivello) ? UA().unitaDiLivello(LEVELS[inizio].id) : "U14";
      momento = "scrivo";
      titolo = "Il Telaio delle Lettere · Scrivo";
    }
    if (!prove.length) return false;
    const start = area === "syll" ? SYLL_ITEMS.findIndex(it=>"write:syll:"+it.key===prove[0].chiave)
      : area === "words" ? WORDS.findIndex(w=>"write:word:"+w.id===prove[0].chiave)
      : LEVELS.findIndex(l=>"write:level:"+l.id===prove[0].chiave);
    let offset=0;
    AvventuraStore.pratica(area,start);
    S.avvia("telaio", {
      unit, momento, titolo,
      sottotitolo: "Volpe Fiamma cuce le parole sul telaio: scrivi con la tastiera o con i tasti di legno.",
      prove,
      onEvidenza(ev) {
        const chiave = ev && ev.contenuto && ev.contenuto.chiave;
        const rec = mapTelaio[chiave];
        if (rec && okEsito(ev)) {
          offset++;
          AvventuraStore.pratica(offset<prove.length ? area : null,start+offset);
        }
        if (!rec) return;
        try {
          const stelle = stelleDa(ev.tentativi);
          if (rec.area === "words") {
            progress.words = progress.words || {};
            const prev = progress.words[rec.id];
            progress.words[rec.id] = { stars: Math.max(stelle, prev ? prev.stars : 0), mistakes: Math.max(0, (Number(ev.tentativi) || 1) - 1) };
          } else if (rec.area === "syll") {
            progress.syll = progress.syll || {};
            const prev = progress.syll[rec.key];
            progress.syll[rec.key] = { stars: Math.max(stelle, prev ? prev.stars : 0), mistakes: Math.max(0, (Number(ev.tentativi) || 1) - 1) };
          } else if (rec.area === "levels") {
            progress.levels = progress.levels || {};
            const prev = progress.levels[rec.id];
            progress.levels[rec.id] = { stars: Math.max(stelle, prev ? prev.stars : 0), mistakes: Math.max(0, (Number(ev.tentativi) || 1) - 1), seconds: Math.round((Number(ev.durataMs) || 0) / 1000), date: new Date().toISOString() };
            progress.lastLevel = rec.id;
          }
          salvaProgresso();
        } catch (e) { /* niente */ }
      },
      onFine() { rifresca(); },
      onChiudi: o.onChiudi || rifresca
    });
    return true;
  }

  /* ======================================================================
     VIAGGIO DELLE SILLABE → Sfida (prove dello stesso luogo)
     ====================================================================== */
  const COMP_ABILITA = {
    uditivo: "AS", grafico: "GR", iniziale: "SI", finale: "SI", interna: "SI",
    segmentazione: "ME", composizione: "SI", posizione: "ME", frase: "FR", lettura: "FR"
  };
  const MODELLI_LEGACY = { "frase-nascondi": true, "inventa": true, "memory": true, "memory-parola": true };

  function provaViaggio(ex) {
    if (!ex || !ex.interazione) return null;
    if (MODELLI_LEGACY[ex.modello]) return null;
    const st = ex.stimolo || {};
    const audio = ex.audio || st.audio || {};
    const abilita = [COMP_ABILITA[ex.competenza] || "PA"];
    const base = {
      chiave: "viaggio:" + ex.id, consegna: ex.consegna || "Scegli la risposta giusta.",
      abilita, modello: ex.modello
    };
    if (ex.interazione==="multipla" && ex.modello==="caccia-finale") {
      const soluzioni=ex.opzioni.filter(o=>o.corretta).map(o=>o.testo);
      return {...base,tipo:"multipla",opzioni:ex.opzioni.map(o=>o.testo),soluzioni,
        scelteIllustrate:true,gruppo:"syl",say:st.testo,target:st.testo};
    }
    if (ex.interazione === "scelta") {
      if (ex.modello === "segmenta") {
        const sill = (st.sillabe || []).map(String);
        return Object.assign({}, base, {
          tipo: "conta", parola: String(st.parola || "").toLowerCase(), sillabe: sill,
          say: String(st.parola || "").toLowerCase(), img: st.immagine && st.immagine.src || null,
          emo: st.immagine && st.immagine.emoji || null, abilita
        });
      }
      if (st.tipo === "parola-incompleta") {
        return Object.assign({}, base, {
          tipo: "lacuna", lacunaFrase: false, target: String(st.parola || ""), targetPezzo: ex.soluzione,
          parti: (st.sillabe || []).map(String), mancanteIndice: Number(st.posizione) || 0,
          opzioni: (ex.opzioni || []).map(o => o.testo), say: String(st.parola || ""),
          img: st.immagine && st.immagine.src || null, emo: st.immagine && st.immagine.emoji || null, abilita
        });
      }
      if (st.tipo === "frase-buco") {
        return Object.assign({}, base, {
          tipo: "lacuna", lacunaFrase: true,
          frase: String(st.testo || ""), parole: (st.parole || []).map(p => typeof p === "string" ? p : p.testo),
          mancanteIndice: Number(st.buco) || 0, target: ex.soluzione,
          opzioni: (ex.opzioni || []).map(o => o.testo), say: String(st.testo || ""), abilita: ["FR", "PR"]
        });
      }
      const opzioni = (ex.opzioni || []).map(o => o.testo);
      const img = st.immagine && st.immagine.src ? st.immagine.src : null;
      const emo = st.immagine && st.immagine.emoji ? st.immagine.emoji : null;
      const say = st.testo || (st.parola ? String(st.parola).toLowerCase() : (audio.testo || ""));
      return Object.assign({}, base, {
        tipo: "scelta", target: ex.opzioni.find(o=>o.corretta)?.testo || ex.soluzione, opzioni,
        famiglia:st.tipo==="famiglia"?st.mostra:null,
        scelteIllustrate: !!ex.opzioni?.length && ex.opzioni.every(o => o.tipo === "parola" && o.immagine),
        say: String(say).toLowerCase(), gruppo: audio.gruppo || "syl",
        parola: st.parola ? String(st.parola).toLowerCase() : null,
        img, emo, abilita
      });
    }
    if (ex.interazione === "ordina") {
      if (st.tipo === "frase") {
        const parole = (st.parole && st.parole.length ? st.parole : (ex.opzioni || []).map(o => o.testo)).map(String);
        return Object.assign({}, base, {
          tipo: "frase", parole, frase: String(st.testo || parole.join(" ")), target: String(st.testo || parole.join(" ")),
          say: String(st.testo || parole.join(" ")), abilita
        });
      }
      const parti = (st.sillabe || []).map(String);
      const tessere = (st.tessere || (ex.opzioni || []).map(o => o.testo)).map(String);
      return Object.assign({}, base, {
        tipo: "componi", target: String(st.parola || parti.join("")), parti,
        distrattori: tessere.filter(t => !parti.includes(t)).slice(0, 3),
        say: String(st.parola || "").toLowerCase(), gruppo: "parole",
        img: st.immagine && st.immagine.src || null, emo: st.immagine && st.immagine.emoji || null, abilita
      });
    }
    return null;
  }

  function registraViaggio(esercizio, ev) {
    const V = window.ViaggioDebug;
    if (!V || !esercizio) return;
    try {
      const p = V.progressOf(esercizio.unitId);
      const ok = okEsito(ev);
      const aiuto = !!ev.aiuto;
      p.tentativi = (p.tentativi || 0) + 1;
      if (ok) p.corrette = (p.corrette || 0) + 1;
      if (aiuto) p.aiuti = (p.aiuti || 0) + 1;
      p.ultimo = Date.now(); p.ultimoRipasso = Date.now();
      const comp = esercizio.competenza || "uditivo";
      p.competenze[comp] = p.competenze[comp] || { corrette: 0, tentativi: 0, aiuti: 0, ultimo: 0 };
      p.competenze[comp].tentativi++;
      if (ok) p.competenze[comp].corrette++;
      if (aiuto) p.competenze[comp].aiuti++;
      p.competenze[comp].ultimo = Date.now();
      const mod = esercizio.modello || "esercizio";
      p.esercizi[mod] = p.esercizi[mod] || { corrette: 0, tentativi: 0 };
      p.esercizi[mod].tentativi++;
      if (ok) p.esercizi[mod].corrette++;
      if (UA() && UA().unitaDiFamiglia) {
        const du = V.D.unita(esercizio.unitId);
        const uid = du ? UA().unitaDiFamiglia(du.famiglia) : null;
        if (uid) p.acquisita = false;
      }
      V.saveStore();
    } catch (e) { /* niente */ }
  }

  /**
   * Apre le attività di un'unità del Viaggio come scena «Sfida».
   * opts: { quanti, modelli, onChiudi }
   */
  function apriViaggioUnita(unitId, opts) {
    if (!S || !window.ViaggioDati || !window.ViaggioDebug) return false;
    const D = window.ViaggioDati;
    const o = opts || {};
    const id = unitId || (D.UNITA[0] && D.UNITA[0].id);
    if (!id) return false;
    let esercizi = [];
    if(Array.isArray(o.esercizi)) esercizi=o.esercizi.filter(ex=>ex.unitId===id);
    else try { esercizi = D.generaEsercizi(id, { alternative: 3 }) || []; } catch (e) { esercizi = []; }
    if (o.modelli && o.modelli.length) {
      const set = new Set(o.modelli);
      esercizi = esercizi.filter(ex => set.has(String(ex.modello || "").replace(/-\d+$/, "")) || o.modelli.some(m => String(ex.modello || "").startsWith(m)));
    }
    esercizi = esercizi.filter(ex => !MODELLI_LEGACY[ex.modello]);
    const prove = [];
    for (let i = 0; i < esercizi.length && prove.length < Math.max(4, Math.min(8, Number(o.quanti) || 8)); i++) {
      const ex = esercizi[i];
      const pr = provaViaggio(ex);
      if (!pr) continue;
      mapViaggio[pr.chiave] = ex;
      prove.push(pr);
    }
    if (!prove.length) {
      try { if (typeof toast === "function") toast("Nessuna attività scenica per questo filtro: apri l'indice del Viaggio."); } catch (e) { /* niente */ }
      return false;
    }
    let unit = unitaCorrente();
    try {
      const du = D.unita(id);
      if (du && UA() && UA().unitaDiFamiglia) unit = UA().unitaDiFamiglia(du.famiglia) || unit;
    } catch (e) { /* niente */ }
    if (!S.get("sfida")) return false;
    const unitViaggio = id;
    S.avvia("sfida", {
      unit, variante:o.variante, momento: "verifica", titolo: "Il Viaggio delle Sillabe",
      sottotitolo: `Le attività di ${id} diventano una sfida: ascolta, conta, completa e componi.`,
      prove,
      onEvidenza(ev) {
        const chiave = ev && ev.contenuto && ev.contenuto.chiave;
        registraViaggio(mapViaggio[chiave], ev);
      },
      onFine() {
        try {
          if (window.ViaggioDebug && window.ViaggioDebug.store) {
            const V = window.ViaggioDebug;
            const p = V.progressOf(unitViaggio);
            p.sessioni = (p.sessioni || 0) + 1;
            V.saveStore();
          }
        } catch (e) { /* niente */ }
        rifresca();
      },
      onChiudi: o.onChiudi || rifresca
    });
    return true;
  }

  /* ======================================================================
     ESERCIZI (8 domande, 4 tipi) → Sfida dei 4 Giochi
     ====================================================================== */
  function proveDaQuiz() {
    if (typeof allSyllables !== "function" || typeof contestoSillaba !== "function") return [];
    const syls = allSyllables();
    if (!syls.length) return [];
    const words = paroleQuiz();
    const out = [];
    const len = (typeof QUIZ_LEN === "number" ? QUIZ_LEN : 8);
    const tipi = ["ascolta", "inizio", "conta", "lacuna"];
    for (let i = 0; i < len; i++) {
      const tipo = tipi[i % 4];
      const seq = words.length ? words[Math.floor(Math.random() * words.length)] : ["MA", "RE"];
      const word = seq.join("");
      if (tipo === "ascolta") {
        const answer = syls[Math.floor(Math.random() * syls.length)];
        const ctx = contestoSillaba(answer);
        out.push({
          tipo: "scelta", target: answer, say: answer.toLowerCase(), gruppo: "syl", parola: ctx.parola || null,
          opzioni: shuffle([answer].concat(shuffle(syls.filter(x => x !== answer)).slice(0, 3))),
          consegna: "Ascolta e scegli la sillaba giusta.", abilita: ["AS", "GR"], chiave: "quiz:" + i
        });
      } else if (tipo === "inizio") {
        const answer = seq[0];
        out.push({
          tipo: "scelta", target: answer, say: word.toLowerCase(), gruppo: "parole", parola: word.toLowerCase(),
          opzioni: shuffle([answer].concat(shuffle(syls.filter(x => x !== answer)).slice(0, 3))),
          consegna: "Con quale sillaba inizia la parola che ascolti?", abilita: ["AS", "SI"], chiave: "quiz:" + i
        });
      } else if (tipo === "conta") {
        out.push({
          tipo: "conta", parola: word.toLowerCase(), sillabe: seq.slice(), say: word.toLowerCase(),
          consegna: "Quante sillabe ha la parola che ascolti? Battele sul tamburo.", abilita: ["ME", "SI"], chiave: "quiz:" + i
        });
      } else {
        const pos = Math.floor(Math.random() * seq.length);
        const answer = seq[pos];
        const bucata = seq.map((s, k) => k === pos ? "?" : s).join("-");
        out.push({
          tipo: "lacuna", lacunaFrase: false, target: word.toLowerCase(), targetPezzo: answer,
          parti: seq.slice(), mancanteIndice: pos, say: word.toLowerCase(),
          opzioni: shuffle([answer].concat(shuffle(syls.filter(x => x !== answer)).slice(0, 3))),
          consegna: `Quale sillaba manca in «${bucata}»?`, abilita: ["SI", "PA"], chiave: "quiz:" + i
        });
      }
    }
    return out;
  }
  function proveDaSuoni(onlyId) {
    if (typeof SOUND_ITEMS === "undefined") return [];
    const pool = onlyId ? SOUND_ITEMS.filter((s, i) => (i + 1) === Number(onlyId) || s.sound === onlyId) : SOUND_ITEMS;
    const list = pool.length ? pool : SOUND_ITEMS;
    return list.slice(0, 8).map((s, i) => ({
      tipo: "suono", target: maiusc(s.sound), parola: s.word, say: s.word,
      opzioni: shuffle([s.sound].concat(s.wrong || [])).map(maiusc),
      consegna: "Ascolta la parola e scegli la grafia giusta.", abilita: ["GR"], chiave: "sound:" + (i + 1)
    }));
  }
  function apriEsercizi(opts) {
    if (!S || !S.get("sfida")) return false;
    const o = opts || {};
    const ex = (typeof settings !== "undefined" && settings.exercise) || "all";
    if (ex === "sounds") return apriSuoni(null, o);
    if (typeof ex === "string" && ex.startsWith("sound:")) {
      const only = Number(ex.slice(6));
      const prove = proveDaSuoni(only);
      let unit = unitaCorrente();
      try {
        const scheda = (typeof SOUND_ITEMS !== "undefined") ? SOUND_ITEMS[only - 1] : null;
        if (scheda && UA() && UA().SCHEDE_SUONO) {
          const sc = UA().SCHEDE_SUONO.find(x => x.sound === scheda.sound);
          if (sc && sc.unita) unit = sc.unita;
        }
      } catch (e) { /* niente */ }
      S.avvia("sfida", {
        unit, momento: "scrivo", titolo: "Officina dei Suoni Difficili",
        sottotitolo: "Ascolta la parola e scegli la grafia giusta: la macchina dei suoni riparte.",
        prove, onChiudi: o.onChiudi || rifresca
      });
      return true;
    }
    const prove = proveDaQuiz();
    if (!prove.length) return false;
    S.avvia("sfida", {
      unit: unitaCorrente(), momento: "verifica", titolo: "La Sfida dei 4 Giochi",
      sottotitolo: "Otto prove in un unico luogo: ascolta, conta, completa e componi.",
      prove, onChiudi: o.onChiudi || rifresca
    });
    return true;
  }

  /* ======================================================================
     SUONI DIFFICILI → Officina (gioco arcade con motore di scena)
     ====================================================================== */
  function unitPerSuono(sound) {
    try {
      if (typeof SOUND_ITEMS !== "undefined" && UA() && UA().SCHEDE_SUONO) {
        const it = SOUND_ITEMS.find(x => x.sound === sound);
        if (it) {
          const sc = UA().SCHEDE_SUONO.find(x => x.sound === it.sound);
          if (sc && sc.unita) return sc.unita;
        }
      }
    } catch (e) { /* niente */ }
    return unitaCorrente();
  }
  function apriSuoni(onlyId, opts) {
    const o = opts || {};
    if (onlyId != null && Number(onlyId) > 0) {
      /* Una sola scheda: stessa scena, una prova mirata. */
      if (!S || !S.get("sfida")) return false;
      const prove = proveDaSuoni(Number(onlyId));
      if (!prove.length) return false;
      let suono = prove[0].target;
      try { if (typeof SOUND_ITEMS !== "undefined" && SOUND_ITEMS[Number(onlyId) - 1]) suono = SOUND_ITEMS[Number(onlyId) - 1].sound; } catch (e) { /* niente */ }
      const unit = unitPerSuono(String(suono).toLowerCase());
      S.avvia("sfida", {
        unit, momento: "scrivo", titolo: "Officina dei Suoni Difficili",
        sottotitolo: "La macchina è inceppata: ascolta la parola e incastra il pezzo con la grafia giusta.",
        prove, onChiudi: o.onChiudi || rifresca
      });
      return true;
    }
    if (window.AvventuraArcade) {
      let unit = unitaCorrente();
      try {
        if (typeof SOUND_ITEMS !== "undefined" && UA() && UA().SCHEDE_SUONO) {
          const sc = UA().SCHEDE_SUONO[0];
          if (sc && sc.unita) unit = unitaCorrente();
        }
      } catch (e) { /* niente */ }
      /* L'unità corrente porta le sue schede suono: se ne ha meno di 3,
         contenuti(unit) pesca tutte le 20 schede. Per «tutti i suoni»
         usiamo un'unità con schede sufficienti o il fallback generale. */
      let uSuoni = null;
      try {
        if (UA() && UA().UNITA_APP) {
          const conSchede = UA().UNITA_APP.find(u => u.contenuti && u.contenuti.schedeSuono && u.contenuti.schedeSuono.length >= 3);
          if (conSchede) uSuoni = conSchede.id;
        }
      } catch (e) { /* niente */ }
      try {
        AvventuraArcade.avvia("officina", { unit: uSuoni || unit, momento: "scrivo", onChiudi: o.onChiudi || rifresca });
        return true;
      } catch (e) { /* fallback sotto */ }
    }
    if (!S || !S.get("sfida")) return false;
    const prove = proveDaSuoni(null);
    if (!prove.length) return false;
    S.avvia("sfida", {
      unit: unitaCorrente(), momento: "scrivo", titolo: "Officina dei Suoni Difficili",
      sottotitolo: "La macchina dei suoni aspetta il pezzo giusto: ascolta la parola e scegli la grafia.",
      prove, onChiudi: o.onChiudi || rifresca
    });
    return true;
  }

  /* ======================================================================
     STORIE → Teatro
     ====================================================================== */
  function apriStoria(index, opts) {
    if (!S || !S.get("teatro")) return false;
    const o = opts || {};
    let idx = 0;
    if (Number.isFinite(index)) idx = Math.max(0, Math.min((typeof STORYBOOKS !== "undefined" ? STORYBOOKS.length : 4) - 1, index | 0));
    else if (typeof activeStory === "number") idx = activeStory;
    const story = (typeof STORYBOOKS !== "undefined") ? STORYBOOKS[idx] : null;
    const unit = (UA() && UA().unitaDiStoria) ? UA().unitaDiStoria(idx) : "U18";
    mapStorie["storia-" + idx] = idx;
    S.avvia("teatro", {
      unit, momento: "leggo", titolo: story ? story.title : "Il Teatro delle Storie",
      sottotitolo: story ? story.intro : "Sul palcoscenico del Castello la storia aspetta il regista.",
      storia: idx,
      onEvidenza(ev) { /* le storie non hanno uno store storico di risposte: restano le evidenze del curricolo */ },
      onFine() { rifresca(); },
      onChiudi: o.onChiudi || rifresca
    });
    return true;
  }

  /* ======================================================================
     TACHITOSCOPIO → Proiettore (4 attività, 3 configurazioni, preset)
     ====================================================================== */
  function configTachy(extra) {
    let cfg = null;
    try { if (typeof tachyReadSettings === "function") cfg = tachyReadSettings(); } catch (e) { cfg = null; }
    if (!cfg) {
      try { cfg = Object.assign({}, TACHY_DEFAULTS); } catch (e) { cfg = { kind: "words", activity: "recognize", count: "5", audio: true, wordSet: "all", timing: "manual", prompt: "after", cue: "focus", preset: "" }; }
    }
    return Object.assign({}, cfg, extra || {});
  }
  function apriTachitoscopio(extra, opts) {
    if (!S || !S.get("proiettore")) return false;
    const o = opts || {};
    const cfg = configTachy(extra);
    const kind = ["words", "syllables", "letters"].includes(cfg.kind) ? cfg.kind : "words";
    const attivita = ["recognize", "recall", "build", "picture"].includes(cfg.activity) ? cfg.activity : "recognize";
    const count = Math.max(1, Math.min(20, Number(cfg.count) || 5));
    let pool = [];
    try { if (cfg.unitId && window.UnitaDebug && typeof UnitaDebug.itemsTachisto === "function") pool = UnitaDebug.itemsTachisto(cfg.unitId) || []; } catch (e) { pool = []; }
    if (!pool.length && typeof tachyDataset === "function") pool = tachyDataset(kind) || [];
    if (kind === "words" && cfg.wordSet && cfg.wordSet !== "all") {
      const filtrato = pool.filter(it => it.wordSet === cfg.wordSet);
      if (filtrato.length) pool = filtrato;
    }
    if (!pool.length) pool = [{ target: "MA", anchor: "mela", units: ["ma"], type: "syllable" }];
    const scelti = shuffle(pool).slice(0, Math.min(count, pool.length));
    const prove = scelti.map(it => ({
      target: String(it.target || ""),
      units: (it.units && it.units.length ? it.units : Array.from(String(it.target || ""))).map(x => String(x)),
      anchor: it.anchor || it.target, img: it.img == null ? null : it.img,
      type: it.type || "word", wordSet: it.wordSet || null
    }));
    const unit = cfg.unitId || unitaCorrente();
    let esitoFinale = null;
    S.avvia("proiettore", {
      unit, momento: "occhio",
      titolo: "Il Proiettore del Castello",
      sottotitolo: "Guarda il fotogramma, poi ritrovalo nella luce. Il tempo lo decidi tu.",
      tachy: { ...cfg, kind, activity: attivita, audio: cfg.audio !== false && settings.soundOn !== false },
      prove,
      onFine(esito) { esitoFinale = esito; },
      onEvidenza(ev) { /* le VE vengono già registrate dal curricolo con ctx.evidenzia */ },
      onChiudi() {
        try {
          if (esitoFinale?.total && typeof saveJSON === "function" && typeof TACHY_PROGRESS_KEY !== "undefined") {
            const saved = loadJSONSafe(TACHY_PROGRESS_KEY, { sessions: 0, trials: 0, firstTryCorrect: 0, best: 0 });
            const trials = esitoFinale.total;
            const firstTry = esitoFinale && esitoFinale.corrette != null ? Number(esitoFinale.corrette) : 0;
            saved.sessions = (saved.sessions || 0) + 1;
            saved.trials = (saved.trials || 0) + trials;
            saved.firstTryCorrect = (saved.firstTryCorrect || 0) + firstTry;
            saved.best = Math.max(saved.best || 0, trials ? Math.round(firstTry / trials * 100) : 0);
            saveJSON(TACHY_PROGRESS_KEY, saved);
          }
        } catch (e) { /* niente */ }
        if (o.onChiudi) o.onChiudi(); else rifresca();
      }
    });
    return true;
  }
  function loadJSONSafe(key, def) {
    try { if (typeof loadJSON === "function") return loadJSON(key, def); } catch (e) { /* niente */ }
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : def; } catch (e) { return def; }
  }

  /* ======================================================================
     LA PROVA DEL CAPITOLO (momento Verifica) → Sfida
     Un'unica scena che attraversa i momenti obbligatori dell'unità:
     ascolto, riconoscimento, costruzione, lettura, occhio, scrittura.
     ====================================================================== */
  function abilitaDi(u, lista) {
    if (!u || !u.abilita || !u.abilita.length) return lista;
    const filtrate = (lista || []).filter(a => u.abilita.includes(a));
    return filtrate.length ? filtrate : u.abilita.slice(0, 2);
  }
  function proveCapitolo(unit) {
    let c = null;
    try { c = window.AvventuraArcade && AvventuraArcade.contenuti ? AvventuraArcade.contenuti(unit) : null; } catch (e) { c = null; }
    if (!c) c = { sillabe: ["MA", "ME", "MI", "MO"], parole: [], frasi: [], suoni: [] };
    const u = UA() && UA().unita ? UA().unita(unit) : null;
    const sillabe = (c.sillabe && c.sillabe.length ? c.sillabe : ["MA", "ME", "MI", "MO"]).map(maiusc);
    let parole = (c.parole && c.parole.length ? c.parole : []).filter(w => w && (w.testo || w.parola)).map(w => ({
      testo: String(w.testo || w.parola),
      sillabe: (w.sillabe && w.sillabe.length ? w.sillabe : [String(w.testo || w.parola)]).map(String),
      img: w.img || null, emo: w.emo || null
    }));
    if (!parole.length) parole = [{ testo: "GATTO", sillabe: ["GAT", "TO"], emo: "🐱" }, { testo: "CASA", sillabe: ["CA", "SA"], emo: "🏠" }, { testo: "SOLE", sillabe: ["SO", "LE"], emo: "☀️" }];
    const out = [];
    const s0 = sillabe[0];
    const altreS = shuffle(uniq(sillabe).filter(x => maiusc(x) !== maiusc(s0))).slice(0, 3);
    out.push({ tipo: "scelta", target: s0, say: s0, gruppo: "syl", opzioni: shuffle([s0].concat(altreS)), abilita: abilitaDi(u, ["AS", "GR"]), consegna: "Ascolta la sillaba e scegli quella giusta.", chiave: "capitolo-" + unit + "-1" });
    const p0 = parole[0];
    out.push({ tipo: "conta", parola: p0.testo, sillabe: p0.sillabe, say: p0.testo, img: p0.img, emo: p0.emo, abilita: abilitaDi(u, ["ME", "SI"]), consegna: "Quante sillabe ha la parola? Battele sul tamburo.", chiave: "capitolo-" + unit + "-2" });
    const p1 = parole[1] || p0;
    const idx = Math.max(0, p1.sillabe.length - 1);
    const altreP = shuffle(uniq(sillabe).filter(x => maiusc(x) !== maiusc(p1.sillabe[idx]))).slice(0, 3);
    out.push({ tipo: "lacuna", lacunaFrase: false, target: p1.testo, targetPezzo: p1.sillabe[idx], parti: p1.sillabe, mancanteIndice: idx, say: p1.testo, opzioni: shuffle([p1.sillabe[idx]].concat(altreP)), img: p1.img, emo: p1.emo, abilita: abilitaDi(u, ["SI", "PA"]), consegna: "Quale sillaba manca? Scegli il pezzo giusto.", chiave: "capitolo-" + unit + "-3" });
    out.push({ tipo: "componi", target: p1.testo, parti: p1.sillabe, distrattori: altreP.slice(0, 2), say: p1.testo, gruppo: "parole", abilita: abilitaDi(u, ["SI", "PA"]), consegna: "Metti in ordine le sillabe e componi la parola.", chiave: "capitolo-" + unit + "-4" });
    if (c.frasi && c.frasi.length) {
      const f = c.frasi[0];
      const testo = String(f.testo || "");
      const paroleF = (f.parole && f.parole.length ? f.parole : testo.replace(/[.!?]$/, "").split(/\s+/)).map(x => typeof x === "string" ? x : String(x.testo || x));
      const iM = Math.max(0, paroleF.length - 1);
      out.push({
        tipo: "lacuna", lacunaFrase: true, frase: testo, parole: paroleF, mancanteIndice: iM,
        target: paroleF[iM], opzioni: shuffle([paroleF[iM]].concat(["gatto", "sole", "casa"].filter(x => norm(x) !== norm(paroleF[iM])))), say: testo,
        abilita: abilitaDi(u, ["FR", "PR"]), consegna: "Quale parola manca nella frase?", chiave: "capitolo-" + unit + "-5"
      });
    } else if (c.parole && c.parole[2]) {
      const p2 = parole[2] || p0;
      const altreI = shuffle(parole.filter(w => norm(w.testo) !== norm(p2.testo)).map(w => maiusc(w.testo))).slice(0, 3);
      out.push({ tipo: "immagine", parola: p2.testo, target: maiusc(p2.testo), img: p2.img, emo: p2.emo, opzioni: shuffle([maiusc(p2.testo)].concat(altreI)), abilita: abilitaDi(u, ["PA", "VE"]), consegna: "Guarda l'immagine e scegli la parola.", chiave: "capitolo-" + unit + "-5" });
    }
    if (c.suoni && c.suoni.length) {
      const s = c.suoni[0];
      out.push({ tipo: "suono", target: maiusc(s.sound), parola: s.word, say: s.word, opzioni: shuffle(uniq([maiusc(s.sound)].concat((s.wrong || []).map(maiusc)))).slice(0, 4), abilita: abilitaDi(u, ["GR"]), consegna: "Ascolta la parola e scegli la grafia giusta.", chiave: "capitolo-" + unit + "-6" });
    } else {
      const s2 = sillabe[1] || sillabe[0];
      const altre2 = shuffle(uniq(sillabe).filter(x => maiusc(x) !== maiusc(s2))).slice(0, 3);
      out.push({ tipo: "scelta", target: s2, say: s2, gruppo: "syl", opzioni: shuffle([s2].concat(altre2)), abilita: abilitaDi(u, ["AS", "ME"]), consegna: "Ascolta e scegli la sillaba giusta.", chiave: "capitolo-" + unit + "-6" });
    }
    const fraseTesto = c.frasi?.[0]?.testo || "Il gatto beve il latte";
    const paroleFrase = fraseTesto.replace(/[.!?]$/, "").split(/\s+/);
    out.push({ tipo: "frase", parole: paroleFrase, frase: fraseTesto, target: fraseTesto, say: fraseTesto, abilita: abilitaDi(u, ["FR", "PA"]), consegna: "Rimetti in ordine le parole della frase.", chiave: "capitolo-" + unit + "-7" });
    if (parole[3]) {
      const p3 = parole[3];
      out.push({ tipo: "lacuna", lacunaFrase: false, target: p3.testo, targetPezzo: p3.sillabe[0], parti: p3.sillabe, mancanteIndice: 0, say: p3.testo, opzioni: shuffle([p3.sillabe[0]].concat(shuffle(uniq(sillabe).filter(x => maiusc(x) !== maiusc(p3.sillabe[0]))).slice(0, 3))), img: p3.img, emo: p3.emo, abilita: abilitaDi(u, ["SI", "PA"]), consegna: "Quale sillaba manca? Scegli il pezzo giusto.", chiave: "capitolo-" + unit + "-8" });
    }
    return out.slice(0, 8);
  }
  function apriProvaCapitolo(unit, opts) {
    if (!S || !S.get("sfida")) return false;
    const o = opts || {};
    const uid = unit || unitaCorrente();
    const cond = proveCapitolo(uid);
    if (!cond.length) return false;
    S.avvia("sfida", {
      unit: uid, standard:true, momento: "verifica", titolo: "La Prova del Capitolo",
      sottotitolo: "Un'unica avventura attraverso i momenti del capitolo: ascolta, conta, completa, componi. Con calma.",
      prove: cond,
      onFine() { rifresca(); },
      onChiudi: o.onChiudi || rifresca
    });
    return true;
  }

  /* ======================================================================
     API PUBBLICA + banner «Gioca nella Valle» delle schermate storiche
     ====================================================================== */
  function apriScena(id, opts) {
    if (!S || !S.get(id)) return false;
    S.avvia(id, opts || {});
    return true;
  }

  function primaParolaDaLeggere() {
    if (typeof SYLL_ITEMS === "undefined") return 0;
    try { progress.syll = progress.syll || {}; const n = SYLL_ITEMS.findIndex(it => !progress.syll[it.key]); return n >= 0 ? n : 0; } catch (e) { return 0; }
  }
  function primoLivelloDaLeggere() {
    if (typeof LEVELS === "undefined") return 0;
    try { const n = LEVELS.findIndex(l => !(progress.levels && progress.levels[l.id])); return n >= 0 ? n : 0; } catch (e) { return 0; }
  }

  function gestisciAzione(azione) {
    switch (azione) {
      case "frasi": return apriFrasi(primoLivelloDaLeggere());
      case "prima-parola": return apriPrimaParola({});
      case "parole": return apriParola();
      case "esercizi": return apriEsercizi();
      case "suoni": return apriSuoni(null);
      case "storie": return apriStoria(typeof activeStory === "number" ? activeStory : 0);
      case "tachy": return apriTachitoscopio();
      case "viaggio": {
        try {
          const D = window.ViaggioDati;
          const V = window.ViaggioDebug;
          if (D && V) {
            const u = D.UNITA.find(x => !V.mastery(x.id).ok) || D.UNITA[0];
            if (u) return apriViaggioUnita(u.id);
          }
        } catch (e) { /* niente */ }
        return false;
      }
      case "scrittura": return apriScrittura("frasi");
      default: return false;
    }
  }

  function init() {
    if (typeof document === "undefined") return;
    document.addEventListener("click", e => {
      const b = e.target && e.target.closest ? e.target.closest("[data-gioca-valle]") : null;
      if (!b) return;
      e.preventDefault();
      const azione = b.dataset.giocaValle;
      try { if (typeof fx === "function") fx("click"); } catch (err) { /* niente */ }
      if (!gestisciAzione(azione)) {
        try { if (typeof toast === "function") toast("La scena non è disponibile adesso."); } catch (err) { /* niente */ }
      }
    });
  }
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
  }

  window.AvventuraAttivita = {
    apriPrimaParola, apriParola, apriFrasi, apriScrittura,
    apriViaggioUnita, apriEsercizi, apriSuoni, apriStoria, apriTachitoscopio,
    apriProvaCapitolo, apriScena, gestisciAzione, primaParolaDaLeggere, primoLivelloDaLeggere,
    provaPrimaParola, provaParola, provaFrase, provaViaggio, proveCapitolo
  };
})();
