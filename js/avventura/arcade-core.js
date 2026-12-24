"use strict";

/* ==========================================================================
   AVVENTURA · ARCADE CORE
   Motore comune ai giochi: round, difficoltà gentile, pausa, input,
   registrazione degli esiti. Ogni gioco fornisce solo il proprio renderRound.
   ========================================================================== */
(function () {
  const GIOCHI = {};
  const ORDINE = [];
  let S = null;

  function shuffle(a) {
    const arr = a.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function uniq(a) {
    const out = [];
    const seen = new Set();
    a.forEach(x => { const k = String(x); if (!seen.has(k)) { seen.add(k); out.push(x); } });
    return out;
  }

  function sample(arr, n, exclude) {
    const ex = new Set((exclude || []).map(String));
    return shuffle(arr.filter(x => !ex.has(String(x)))).slice(0, n);
  }

  function pic(unit) {
    try {
      if (typeof unitaSillabe === "function") {
        const arr = unitaSillabe(unit).map(s => String(s || "").trim().toUpperCase()).filter(Boolean);
        if (arr.length) return arr;
      }
    } catch (e) { /* fallback */ }
    try {
      if (typeof unitaParole === "function") {
        const arr = [];
        unitaParole(unit).forEach(p => (p.sillabe || []).forEach(s => arr.push(String(s).toUpperCase())));
        if (arr.length) return uniq(arr);
      }
    } catch (e) { /* fallback */ }
    try {
      if (typeof tutteLeSillabe === "function") { const arr = tutteLeSillabe(); if (arr.length) return arr.slice(0, 10); }
      if (window.ViaggioDati) return window.ViaggioDati.UNITA.filter(u => u.tipo === "sillaba").slice(0, 12).map(u => u.testo);
    } catch (e) { /* fallback */ }
    return ["MA", "ME", "MI", "MO", "MU", "PA", "PE", "PI", "PO", "PU"];
  }

  function contenuti(unit) {
    let u = null;
    try { if (window.UnitaApprendimento) u = window.UnitaApprendimento.unita(unit); } catch (e) { /* nessuna unità */ }
    let sillabe = pic(unit);
    if (sillabe.length < 4) {
      const extra = (typeof tutteLeSillabe === "function" ? tutteLeSillabe() : ["MA", "ME", "MI", "MO", "PA", "PE"]).map(s => String(s).toUpperCase());
      sillabe = uniq(sillabe.concat(extra)).slice(0, 12);
    }
    let parole = [];
    try { if (typeof unitaParole === "function") parole = unitaParole(unit).filter(p => p && p.testo); } catch (e) { /* nessuna parola */ }
    if (!parole.length) {
      try {
        const D = window.ViaggioDati;
        if (D && D.PAROLE) {
          parole = D.PAROLE.slice(0, 8).map(p => ({ testo: p.testo, sillabe: p.sillabe.slice(), img: p.immagine && p.immagine.src || null, audioKey: p.audioKey }));
        }
      } catch (e) { /* nessun fallback */ }
    }
    if (!parole.length) {
      parole = sillabe.slice(0, 6).map(s => ({ testo: s, sillabe: [s], img: null }));
    }
    let frasi = [];
    try { if (typeof unitaFrasi === "function") frasi = unitaFrasi(unit); } catch (e) { /* nessuna frase */ }
    if (!frasi.length) {
      try {
        const D = window.ViaggioDati;
        if (D && D.FRASI) frasi = D.FRASI.slice(0, 4).map(f => ({ testo: f.testo, id: f.id, group: "frasiViaggio", parole: f.parole.map(p => p.testo) }));
      } catch (e) { /* nessun fallback */ }
    }
    if (!frasi.length && typeof LEVELS !== "undefined") {
      frasi = LEVELS.slice(0, 4).map(l => ({ testo: l.sentence.toUpperCase(), id: String(l.id), group: "frasi", parole: l.sentence.split(/\s+/) }));
    }
    let suoni = [];
    try {
      const schede = u && u.contenuti && u.contenuti.schedeSuono || [];
      const all = (typeof SOUND_ITEMS !== "undefined") ? SOUND_ITEMS : [];
      const scelti = schede.length ? all.filter(x => schede.includes(x.sound)) : [];
      suoni = (scelti.length >= 3 ? scelti : all).map(x => ({ sound: x.sound, word: x.word, wrong: (x.wrong || []).slice(), schedaId: x.schedaId || null }));
    } catch (e) { suoni = []; }
    if (!suoni.length) suoni = [{ sound: "che", word: "formiche", wrong: ["ce", "cie", "ge"] }, { sound: "chi", word: "chitarra", wrong: ["ci", "ghi", "gi"] }, { sound: "ghe", word: "alghe", wrong: ["ge", "ghi", "gue"] }];
    // contesto parola per le sillabe
    const contesto = {};
    parole.forEach(p => (p.sillabe || []).forEach((s, i) => {
      const k = String(s).toUpperCase();
      if (!contesto[k]) contesto[k] = { text: k, parola: String(p.testo).toLowerCase(), posizione: i };
    }));
    return {
      unit, u, sillabe, parole, frasi, suoni,
      sillaba: s => contesto[String(s).toUpperCase()] || { text: String(s).toUpperCase() },
      suoniParola: (suoni && suoni.length) ? suoni : [],
      paroleDaLab: parole.filter(p => p.sillabe && p.sillabe.length >= 2)
    };
  }

  function registra(def) {
    if (!def || !def.id) return;
    if (!GIOCHI[def.id]) ORDINE.push(def.id);
    GIOCHI[def.id] = def;
  }

  function unitCorrente() {
    try {
      const p = window.AvventuraStore && AvventuraStore.profilo();
      if (p && p.unitaCorrente) return p.unitaCorrente;
    } catch (e) { /* continua */ }
    try { if (typeof unitaCorrenteCalcolata === "function") return unitaCorrenteCalcolata(); } catch (e) { /* continua */ }
    return "U01";
  }

  function giochiPer(unit, momento, soloCompatibili) {
    const uid = unit || unitCorrente();
    const u = (function () { try { return window.UnitaApprendimento && UnitaApprendimento.unita(uid); } catch (e) { return null; } })();
    const fase = u ? u.fase : "A";
    const mom = momento || (u && u.momenti && u.momenti[0]) || "riconosco";
    const out = [];
    ORDINE.forEach(id => {
      const g = GIOCHI[id];
      if (!g) return;
      const okMom = !g.momenti || g.momenti.includes(mom) || g.sempre;
      const okMondo = !g.mondi || g.mondi.includes(fase);
      if (soloCompatibili && !(okMom && okMondo)) return;
      out.push(Object.assign({}, g, { priorita: (okMom ? 0 : 4) + (okMondo ? 0 : 2) + (g.momenti && g.momenti[0] === mom ? -1 : 0) }));
    });
    out.sort((a, b) => a.priorita - b.priorita);
    return out;
  }

  function sayTarget(api, t) {
    if (!t) return;
    if (t.kind === "syllable") {
      const c = api.content.sillaba(t.text);
      if (typeof speak === "function") speak(String(t.text).toLowerCase(), { group: "syl", parola: c.parola, posizione: c.posizione });
    } else if (t.kind === "word") {
      if (typeof speak === "function") speak(String(t.word || t.text).toLowerCase(), { group: "parole" });
    } else if (t.kind === "sound") {
      if (typeof speak === "function") speak(String(t.word || "").toLowerCase(), { group: "parole" });
    } else if (t.kind === "phrase") {
      if (!t.frase) return;
      const f = t.frase;
      if (typeof parlaFrase === "function") { parlaFrase(f); return; }
      if (typeof speak === "function") {
        if (f.id && (f.group === "frasi" || f.group === "frasiViaggio")) speak(f.id, { group: f.group, fallbackText: f.testo });
        else speak(f.testo, { group: "frasiViaggio", fallbackText: f.testo });
      }
    }
  }

  function hud() {
    if (!S) return;
    const el = S.overlay.querySelector("#avHudRound");
    if (el) el.textContent = `Round ${Math.min(S.total, S.index + 1)}/${S.total}`;
    const semi = S.overlay.querySelector("#avHudSemi");
    if (semi) semi.textContent = "🌱 " + ((S.storeP ? S.storeP.semi : 0) || 0);
  }

  function setFeedback(text, gentle) {
    if (!S) return;
    const el = S.overlay.querySelector("#avFeedback");
    if (!el) return;
    el.textContent = text || "";
    el.className = "av-feedback" + (gentle ? " av-gentle" : text ? " av-good" : "");
    if (text && typeof announce === "function") announce(text);
  }

  function clearTimers() {
    if (!S) return;
    S.timers.forEach(t => clearTimeout(t));
    S.timers = [];
  }

  function setTimer(fn, ms) {
    if (!S) return null;
    const t = setTimeout(() => { if (S) { S.timers = S.timers.filter(x => x !== t); fn(); } }, ms);
    S.timers.push(t);
    return t;
  }

  function renderRound() {
    if (!S || S.finished) return;
    clearTimers();
    S.triesRound = 0;
    S.locked = false;
    S.target = null;
    const host = S.host;
    host.innerHTML = "";
    setFeedback("");
    hud();
    try {
      S.def.renderRound(S.api);
    } catch (e) {
      host.innerHTML = `<div class="av-results"><h2>Ops!</h2><p>Questo gioco non è disponibile adesso.</p><button class="btn primary" data-av-close>Chiudi</button></div>`;
      const b = host.querySelector("[data-av-close]"); if (b) b.onclick = chiudi;
    }
    const first = host.querySelector("[data-av-choice]:not([disabled])");
    if (first && first.focus) { try { first.focus({ preventScroll: true }); } catch (e) { /* niente focus */ } }
  }

  function answer(ok, opts) {
    if (!S || S.locked) return "busy";
    const o = opts || {};
    if (ok) {
      if (S.triesRound === 0) S.corrette++; else S.aiuti++;
      if (o.fiore) { try { AvventuraStore.aggiungiFiore(o.fiore); } catch (e) { /* niente fiore */ } }
      S.triesRound++;
      S.locked = true;
      setFeedback(o.messaggio || "Bravo!", false);
      if (S.triesRound === 1) AvventuraAudio.play("av-bloom");
      else AvventuraAudio.play("av-pick");
      const idx = S.index;
      setTimer(() => {
        if (!S) return;
        S.index = idx + 1;
        if (S.index >= S.total) return fine();
        renderRound();
      }, 700);
      return "done";
    }
    if (S.triesRound === 0 && S.def.riprova !== false) {
      S.triesRound = 1;
      S.aiuti++;
      setFeedback(o.messaggio || "Quasi! Riprova con calma.", true);
      AvventuraAudio.play("av-softno");
      return "retry";
    }
    S.aiuti++;
    S.triesRound++;
    S.locked = true;
    setFeedback(o.messaggio || "Va bene, si impara sbagliando.", true);
    AvventuraAudio.play("av-softno");
    const idx = S.index;
    setTimer(() => {
      if (!S) return;
      S.index = idx + 1;
      if (S.index >= S.total) return fine();
      renderRound();
    }, 950);
    return "done";
  }

  function A_capsula(sess) {
    const pool = (sess.content && sess.content.sillabe && sess.content.sillabe.length ? sess.content.sillabe : ["MA", "ME", "MI"]);
    return sample(pool, Math.min(3, pool.length));
  }

  function fine() {
    if (!S) return;
    S.finished = true;
    clearTimers();
    const total = S.total;
    const pct = total ? S.corrette / total : 0;
    const stelle = pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : 1;
    const semi = (S.def.premi && S.def.premi.semi ? S.def.premi.semi : 1) + (stelle >= 3 ? 2 : stelle === 2 ? 1 : 0);
    const p = AvventuraStore.profilo();
    AvventuraStore.aggiungiSemi(semi);
    AvventuraStore.aggiungiAdesivo("primo-gioco");
    AvventuraStore.aggiungiAdesivo("gioco-" + S.def.id);
    if (stelle >= 2 && S.world && S.world.compagno) AvventuraStore.aggiungiCompagno(S.world.compagno);
    if (S.world && S.world.id === "A") {
      try {
        const ok = ["U01", "U02"].every(id => typeof unitaMastery === "function" && unitaMastery(id).solida);
        if (ok) AvventuraStore.aggiungiAdesivo("radura-completa");
      } catch (e) { /* adesivo facoltativo */ }
    }
    // missione del giorno: giocare un gioco la completa
    if (p.missione && p.missione.testo && !p.missione.fatta) p.missione.fatta = true;
    // capsula del ripasso: nasce quando servono aiuti o il gioco non è perfetto
    if (S.review) {
      if (p.capsula) p.capsula.fatta = true;
    } else if (S.aiuti > 0 || stelle < 3) {
      p.capsula = { generata: Date.now(), contenuti: A_capsula(S), fatta: false };
    }
    AvventuraStore.salva();
    AvventuraStore.aggiungiDiario({ tipo: "gioco", id: S.def.id, unita: S.unit, momento: S.momento, round: total, corretti: S.corrette, aiuti: S.aiuti, ripasso: !!S.review });
    if (!S.review) AvventuraStore.impostaUnita(S.unit);
    const esito = { corrette: S.corrette, tentativi: total, aiuti: S.aiuti, durata: Date.now() - S.started };
    try {
      if (typeof onGiocoFine === "function") onGiocoFine(S.unit, S.momento, esito);
      if (typeof Avventura !== "undefined" && Avventura.aggiornaDiario) Avventura.aggiornaDiario();
      if (typeof Avventura !== "undefined" && Avventura.renderNido) Avventura.renderNido();
    } catch (e) { /* registrazione non blocca la festa */ }
    if (window.AvventuraFeedback) AvventuraFeedback.festa({ stelle });
    const world = S.world;
    S.host.innerHTML = `<div class="av-results" role="status" aria-live="polite">
      <div style="font-size:3rem;line-height:1">🎉</div>
      <h2>${stelle === 3 ? "Che festa!" : stelle === 2 ? "Bel gioco!" : "Abbiamo giocato insieme"}</h2>
      <div class="av-stars-big" aria-label="${stelle} stelle su 3">${"⭐".repeat(stelle)}${"☆".repeat(3 - stelle)}</div>
      <p>${S.corrette}/${total} al primo colpo${S.aiuti ? " · " + S.aiuti + " aiuti" : ""}</p>
      <div class="av-reward"><span>🌱 +${semi} semi</span><span>${world.icona} ${world.breve}</span><span>🏅 nuovo adesivo</span></div>
      <div class="row" style="margin-top:12px;justify-content:center">
        <button class="btn primary" type="button" id="avAgainBtn">🔁 Rigioca</button>
        <button class="btn ghost" type="button" id="avBackUnitBtn">Torna all’unità</button>
        <button class="btn ghost small" type="button" id="avCloseBtn">Chiudi</button>
      </div>
    </div>`;
    const again = S.host.querySelector("#avAgainBtn");
    const back = S.host.querySelector("#avBackUnitBtn");
    const close = S.host.querySelector("#avCloseBtn");
    const unit = S.unit, mom = S.momento, id = S.def.id;
    if (again) again.onclick = () => { chiudi(true); avvia(id, { unit, momento: mom }); };
    if (back) back.onclick = () => { chiudi(true); if (typeof apriUnita === "function") apriUnita(unit); else { if (typeof showScreen === "function") showScreen("unita"); } };
    if (close) close.onclick = () => chiudi();
    if (again && again.focus) { try { again.focus({ preventScroll: true }); } catch (e) { /* niente */ } }
  }

  function apriPausa() {
    if (!S) return;
    try { if (typeof stopAudio === "function") stopAudio(); } catch (e) { /* niente */ }
    if (typeof openSheet === "function") {
      openSheet("Pausa", `<div class="av-pause-box">
        <p style="font-size:.9rem">Il gioco è in pausa. Nessuno ti mette fretta.</p>
        <button class="btn primary" id="avResumeBtn" type="button">▶ Riprendi</button>
        <button class="btn ghost" id="avPauseSay" type="button">🔊 Ripeti la consegna</button>
        <button class="btn ghost" id="avPauseEnd" type="button">Esci dal gioco</button>
      </div>`);
      const r = document.querySelector("#avResumeBtn"), s = document.querySelector("#avPauseSay"), e = document.querySelector("#avPauseEnd");
      if (r) r.onclick = () => { if (typeof closeSheet === "function") closeSheet(); if (S && S.target) sayTarget(S.api, S.target); };
      if (s) s.onclick = () => { if (S && S.target) sayTarget(S.api, S.target); };
      if (e) e.onclick = () => { if (typeof closeSheet === "function") closeSheet(); chiudi(); };
      if (r) r.focus();
      return;
    }
    // senza overlay: pausa semplice nel contenitore del gioco
    const host = S.host;
    host.innerHTML = `<div class="av-results"><h2>In pausa</h2><div class="row"><button class="btn primary" id="avResume2" type="button">Riprendi</button><button class="btn ghost" id="avEnd2" type="button">Esci</button></div></div>`;
    const r2 = host.querySelector("#avResume2"), e2 = host.querySelector("#avEnd2");
    if (r2) r2.onclick = () => { renderRound(); };
    if (e2) e2.onclick = () => chiudi();
  }

  function onKey(e) {
    if (!S) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); apriPausa(); return; }
    if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "ArrowUp") {
      const list = Array.from(S.host.querySelectorAll("[data-av-choice]:not([disabled])"));
      if (!list.length) return;
      e.preventDefault(); e.stopPropagation();
      const dir = (e.key === "ArrowRight" || e.key === "ArrowDown") ? 1 : -1;
      const i = list.indexOf(document.activeElement);
      const next = list[(i + dir + list.length) % list.length];
      if (next && next.focus) next.focus();
      return;
    }
    if (e.key.toLowerCase() === "r" && S.target) { e.preventDefault(); sayTarget(S.api, S.target); }
  }

  function avvia(id, opts) {
    const def = GIOCHI[id];
    if (!def) { if (typeof toast === "function") toast("Gioco non disponibile."); return; }
    chiudi(true);
    const o = opts || {};
    const unit = o.unit || unitCorrente();
    const u = (function () { try { return window.UnitaApprendimento && UnitaApprendimento.unita(unit); } catch (e) { return null; } })();
    const momento = o.momento || (u && u.momenti && u.momenti[0]) || "riconosco";
    const world = window.MondiAvventura ? MondiAvventura.perUnita(unit) : { id: "A", nome: "Radura", breve: "Radura", icona: "🌼", compagno: "gufo" };
    const arcadeSettings = (AvventuraStore.profilo().impostazioniArcade || {});
    const content = contenuti(unit);
    if (o.review) {
      const cap = AvventuraStore.profilo().capsula || {};
      if (cap.contenuti && cap.contenuti.length) content.sillabe = cap.contenuti.slice();
      content.parole = content.parole.slice(0, Math.max(3, content.sillabe.length * 2));
    }
    S = {
      def, unit, momento, world, index: 0, total: def.rounds || 6,
      corrette: 0, tentativi: 0, aiuti: 0, triesRound: 0, locked: false, finished: false, review: !!o.review,
      started: Date.now(), timers: [], target: null, storeP: AvventuraStore.profilo(),
      settings: Object.assign({ senzaTempo: true, particelle: true }, arcadeSettings, (typeof settings !== "undefined" ? { reduceMotion: settings.reduceMotion, focusMode: settings.focusMode, soundOn: settings.soundOn } : {})),
      content
    };
    const overlay = document.createElement("div");
    overlay.className = "av-arcade";
    overlay.id = "av-arcade";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", def.nome);
    overlay.setAttribute("data-av-world", world.id);
    overlay.innerHTML = `<div class="av-world-host" data-av-world="${world.id}">
      <div class="av-arcade-bg" aria-hidden="true">${AvventuraAmbient.html(world.id)}</div>
      <header class="av-hud">
        <button class="av-hud-btn" type="button" id="avPauseBtn" aria-label="Pausa">⏸</button>
        <span class="av-hud-title">${def.icona || "🎮"} ${def.nome}</span>
        <span class="av-hud-chip" id="avHudRound">Round 1/${S.total}</span>
        <span class="av-hud-chip" id="avHudSemi" aria-label="Semi">🌱 ${S.storeP.semi || 0}</span>
        <button class="av-hud-btn" type="button" id="avExitBtn" aria-label="Esci dal gioco">✕</button>
      </header>
      <div class="av-arcade-body">
        <div class="av-game-stage" id="avGameHost"></div>
        <div class="av-feedback" id="avFeedback" role="status" aria-live="polite"></div>
      </div>
    </div>`;
    document.body.appendChild(overlay);
    S.overlay = overlay;
    S.host = overlay.querySelector("#avGameHost");
    const btnPause = overlay.querySelector("#avPauseBtn");
    const btnExit = overlay.querySelector("#avExitBtn");
    if (btnPause) btnPause.onclick = apriPausa;
    if (btnExit) btnExit.onclick = () => chiudi();
    S.api = {
      def, unit, momento, world, total: S.total, host: S.host, content: S.content,
      settings: S.settings,
      get round() { return S ? S.index : 0; },
      get overlays() { return overlay; },
      say(text, opts) { if (typeof speak === "function") speak(text, opts || {}); },
      sayTarget(t) { S.target = t; sayTarget(S.api, t); },
      setTarget(t) { S.target = t; },
      play(name) { if (window.AvventuraAudio) AvventuraAudio.play(name); },
      answer(ok, opts) { return answer(ok, opts); },
      feedback(text, gentle) { setFeedback(text, gentle); },
      timer(fn, ms) { return setTimer(fn, ms); },
      clearTimer(t) { if (t) clearTimeout(t); if (S) S.timers = S.timers.filter(x => x !== t); },
      shuffle, sample, uniq,
      fill(container, html) { if (container) container.innerHTML = html; },
      prompt(html) { const host = S.host; if (host) host.innerHTML = html; },
      close: chiudi,
      reopenRound() { renderRound(); }
    };
    window.addEventListener("keydown", onKey, true);
    S.keyHandler = onKey;
    if (window.AvventuraAudio) {
      if (S.settings.musica) AvventuraAudio.startMusic(world.id); else AvventuraAudio.stopMusic();
    }
    renderRound();
    if (typeof announce === "function") announce(def.nome + " aperto. Round 1 di " + S.total);
  }

  function chiudi(silenzioso) {
    if (!S) return;
    clearTimers();
    window.removeEventListener("keydown", S.keyHandler, true);
    try { if (typeof stopAudio === "function") stopAudio(); } catch (e) { /* niente */ }
    if (window.AvventuraAudio) AvventuraAudio.stopMusic();
    const overlay = S.overlay;
    S = null;
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    if (!silenzioso) {
      try { if (window.Avventura && Avventura.aggiornaDiario) Avventura.aggiornaDiario(); } catch (e) { /* niente */ }
    }
  }

  function apriHub(opts) {
    const o = opts || {};
    const unit = o.unit || unitCorrente();
    const mondo = window.MondiAvventura ? MondiAvventura.perUnita(unit) : { id: "A", nome: "Radura", icona: "🌼" };
    const giochi = giochiPer(unit, null, false);
    const overlay = document.createElement("div");
    overlay.className = "av-arcade";
    overlay.id = "av-arcade";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Giochi arcade");
    overlay.setAttribute("data-av-world", mondo.id);
    overlay.innerHTML = `<div class="av-world-host" data-av-world="${mondo.id}">
      <div class="av-arcade-bg" aria-hidden="true">${AvventuraAmbient.html(mondo.id)}</div>
      <header class="av-hud">
        <button class="av-hud-btn" type="button" id="avHubBack" aria-label="Chiudi">←</button>
        <span class="av-hud-title">🎮 Giochi arcade · ${mondo.nome}</span>
      </header>
      <div class="av-arcade-body">
        <div class="av-prompt"><h2>Scegli un gioco</h2><p>Ogni gioco usa le sillabe, le parole e le frasi della tua unità.</p></div>
        <div class="av-games-arcade" id="avHubList"></div>
      </div>
    </div>`;
    document.body.appendChild(overlay);
    const list = overlay.querySelector("#avHubList");
    const back = overlay.querySelector("#avHubBack");
    if (back) back.onclick = () => overlay.remove();
    giochi.forEach(g => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "av-game-card";
      b.innerHTML = `<span class="av-game-emoji" aria-hidden="true">${g.icona || "🎮"}</span><span><span class="av-game-name">${g.nome}</span><span class="av-game-desc">${g.desc || ""}</span></span>`;
      b.onclick = () => { overlay.remove(); avvia(g.id, { unit, momento: g.momenti && g.momenti[0] }); };
      list.appendChild(b);
    });
  }

  window.AvventuraArcade = {
    GIOCHI, ORDINE, registra, contenuti, giochiPer, avvia, chiudi, apriHub,
    unitCorrente, shuffle, sample, uniq, sayTarget
  };
})();
