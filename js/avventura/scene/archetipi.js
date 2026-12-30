"use strict";

/* ==========================================================================
   AVVENTURA · SCENE · ARCHETIPI GENERICI (Fase 3)
   Lanterna, Treno, Ponte, Tamburo, Memory, Telaio, Teatro, Sfida.
   Ogni archetipo è una scena calma, senza tempo, con:
   - contenuto standard (sillaba / parola / frase / suono / immagine);
   - specchio DOM accessibile (bottoni reali, annunci aria-live, focus);
   - evidenze registrate solo tramite ctx.evidenzia → AvventuraEvidenze;
   - pausa e riprendi gestiti dal registro scene;
   - rispetto di reduceMotion (niente particelle né animazioni quando attivo).
   ========================================================================== */
(function () {
  const S = window.AvventuraScene;
  if (!S) return;

  const A11Y_TOUCH = { specchio: true, tastiera: true, touch: true, annunci: true, riduciAnimazioni: true, senzaTempo: true };

  function mescola(a) {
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
  function norm(s) {
    return String(s == null ? "" : s).trim().toLocaleLowerCase("it").normalize("NFC").replace(/[’‘]/g, "'");
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
  }
  function prefsDi() {
    try { return window.AvventuraMotoreScena ? AvventuraMotoreScena.preferenze() : { ridotto: false }; }
    catch (e) { return { ridotto: false }; }
  }
  function dopoLista(host) {
    const ids = [];
    return {
      push(fn, ms) {
        const id = host.orologio.dopo(() => {
          const i = ids.indexOf(id); if (i >= 0) ids.splice(i, 1);
          try { fn(); } catch (e) { /* niente */ }
        }, ms);
        ids.push(id);
        return id;
      },
      clear() { ids.forEach(host.orologio.annulla); ids.length = 0; }
    };
  }

  /* Sillabazione di riserva, solo per contenuti senza `sillabe` esplicite. */
  function sillabeDi(testo) {
    const t = String(testo || "").trim();
    if (!t) return [];
    try {
      if (typeof ViaggioDati !== "undefined" && ViaggioDati.PAROLE) {
        const w = ViaggioDati.PAROLE.find(x => norm(x.testo) === norm(t));
        if (w && w.sillabe && w.sillabe.length) return w.sillabe.map(String);
      }
    } catch (e) { /* niente */ }
    try {
      if (typeof WORDS !== "undefined") {
        const w = WORDS.find(x => norm(x.word) === norm(t));
        if (w && w.units && w.units.length) return w.units.map(String);
      }
    } catch (e) { /* niente */ }
    const gruppi = t.match(/[aeiouàèéìòù]+/gi);
    const n = gruppi ? Math.max(1, gruppi.length) : 1;
    if (n <= 1) return [t];
    const parti = [];
    let resto = t, rimasti = n;
    const re = /^([^aeiouàèéìòù]*[aeiouàèéìòù]+)/i;
    while (rimasti > 1 && resto) {
      const m = resto.match(re);
      if (!m) break;
      parti.push(m[1]); resto = resto.slice(m[1].length); rimasti--;
    }
    if (resto) parti.push(resto);
    return parti.length ? parti : [t];
  }

  function contenutoDi(p, extra) {
    let testo = String(p.targetPezzo || p.target || p.say || p.testo || p.parola || "");
    /* Per le frasi la capsula del ripasso riprende una parola, non l'intera frase. */
    if (!p.targetPezzo && (p.frase || p.gruppo === "frasi" || p.tipo === "frase") && Array.isArray(p.parole) && p.parole.length) {
      testo = String(p.parole[p.parole.length - 1]);
    }
    return Object.assign({
      testo,
      parola: p.parola || p.say || p.target || null,
      chiave: p.chiave || null, modello:p.modello||null,
      tipo: p.tipo || null
    }, extra || {});
  }

  function sfondo(g, W, H, D, worldId, prefs, tempo) {
    if (!D) return;
    D.cielo(g, W, H, worldId, prefs.ridotto ? 0 : tempo);
    D.colline(g, W, H, worldId, 0);
    for (let i = 0; i < 5; i++) {
      const p = D.palette(worldId);
      D.albero(g, 60 + i * 210, 300, 110 + (i % 3) * 28, p.albero, p.albero2, prefs.ridotto ? 0 : tempo);
    }
    D.prato(g, W, H, worldId, 0);
  }

  function posizioniX(n) {
    if (n <= 1) return [0.5];
    const out = [];
    const margine = n >= 5 ? 0.13 : 0.18;
    const passo = (1 - margine * 2) / (n - 1);
    for (let i = 0; i < n; i++) out.push(margine + passo * i);
    return out;
  }

  function parlaProva(ctx, p) {
    if (p.audioTesto) { ctx.parla(String(p.audioTesto).toLowerCase(), { group: p.audioGruppo || p.gruppo || "parole" }); return; }
    if (p.frase || p.gruppo === "frasi") { ctx.parlaFrase(p.frase || p.say || p.target, p.parole); return; }
    const g = p.gruppo || (p.tipo === "parola" || p.tipo === "immagine" ? "parole" : p.tipo === "suono" ? "suono" : "syl");
    if (g === "parole" || p.tipo === "parola") ctx.sayTarget({ kind: "word", word: p.say || p.target || p.parola });
    else if (g === "suono" || p.tipo === "suono") ctx.sayTarget({ kind: "sound", word: p.parola || p.word || p.say });
    else ctx.sayTarget({ kind: "syllable", text: p.say || p.target });
  }

  function annuncia(ctx, testo) {
    try { if (window.AvventuraMotoreA11y) AvventuraMotoreA11y.annuncia(ctx.host, testo); } catch (e) { /* niente */ }
  }

  function baseBottoni(etichetta, voci, classe, onScelta) {
    const A11Y = window.AvventuraMotoreA11y;
    if (!A11Y) return null;
    return A11Y.creaGruppo({ etichetta, voci, classe, onScelta });
  }

  function shake(el) {
    if (!el || !el.classList) return;
    el.classList.remove("av-wrong");
    void el.offsetWidth;
    el.classList.add("av-wrong");
  }

  /* ======================================================================
     1. LANTERNA — «Le Lanterne del Bosco»
     Ascolta (o guarda l'immagine) e accendi la lanterna giusta.
     ====================================================================== */
  function proveLanterne(ctx) {
    if (ctx.prove && ctx.prove.length) {
      return ctx.prove.map(p => {
        const o = Object.assign({}, p);
        o.target = maiusc(o.target || o.say || o.testo || "");
        if (!o.say) o.say = o.target;
        if (o.say && o.gruppo !== "parole" && o.tipo !== "parola") o.say = maiusc(o.say);
        const c = ctx.content || {};
        const pool = ((c.sillabe && c.sillabe.length ? c.sillabe : ["MA", "ME", "MI", "MO"]).map(maiusc));
        if (!Array.isArray(o.opzioni) || !o.opzioni.length) {
          const altri = mescola(pool.filter(x => maiusc(x) !== o.target)).slice(0, 2);
          o.opzioni = mescola([o.target].concat(altri.length ? altri : ["MA", "ME"]));
        } else {
          o.opzioni = o.opzioni.map(x => typeof x === "object" ? String(x.testo || x.parola || x.target || "") : String(x));
          if (!o.opzioni.some(x => maiusc(x) === o.target)) o.opzioni.push(o.target);
          o.opzioni = mescola(uniq(o.opzioni));
        }
        return o;
      });
    }
    const total = Math.max(3, Number(ctx.opts && ctx.opts.rounds) || ctx.total || 5);
    const c = ctx.content || {};
    const pool = (c.sillabe && c.sillabe.length >= 3 ? c.sillabe : ["MA", "ME", "MI", "MO", "PA", "PE"]).map(maiusc);
    const out = [];
    for (let i = 0; i < total; i++) {
      const t = pool[i % pool.length];
      const altri = mescola(pool.filter(x => x !== t)).slice(0, 2);
      while (altri.length < 2) {
        const r = ["MA", "ME", "MI", "MO", "PA", "PE", "SO", "LA"].find(x => x !== t && !altri.includes(x));
        if (!r) break;
        altri.push(r);
      }
      out.push({ tipo: "ascolta", target: t, say: t, gruppo: "syl", opzioni: mescola([t].concat(altri)), abilita: ["AS", "GR"] });
    }
    return out;
  }

  function montaLanterna(ctx) {
    const D = window.AvventuraDisegno || null;
    const MS = window.AvventuraMotoreScena || null;
    const A11Y = window.AvventuraMotoreA11y || null;
    const FX = window.AvventuraMotoreFeedback || null;
    const prefs = prefsDi();
    const host = ctx.host;
    const worldId = (ctx.world && ctx.world.id) || "C";
    const pal = D ? D.palette(worldId) : { accento: "#FFB347" };
    const prove = proveLanterne(ctx);
    const total = prove.length;
    const W = 960, H = 380;
    let round = 0, p = null, opts = [], tries = 0, bloccato = false, finita = false, corrette = 0, aiuti = 0;
    let luce = -1, tempo = 0, particelle = [], bottoni = [], linoStato = "ascolta";
    let canvas = null, wrap = null, progEl = null, promptEl = null, lanesBox = null;
    let loop = null, distrutto = false;
    const timers = dopoLista(ctx.host);

    host.innerHTML = `<div class="av-scene-archetipo av-scene-lanterna">
      <div class="av-corsa-head">
        <p class="av-corsa-story">${esc(ctx.sottotitolo || "Ascolta il suono del bosco e accendi la lanterna che gli risponde.")}</p>
        <div class="av-corsa-tools">
          <button class="av-say-btn" type="button" data-riprova>🔊 Riascolta</button>
          <span class="av-chip" data-prog></span>
        </div>
      </div>
      <div class="av-corsa-wrap">
        <canvas class="av-arch-canvas av-lanterna-canvas" role="img" aria-label="Una radura del bosco con lanterne da accendere"></canvas>
        <div class="av-arch-prompt" data-prompt></div>
        <div class="av-corsa-lanes" data-lanes></div>
      </div>
    </div>`;
    wrap = host.querySelector(".av-corsa-wrap");
    canvas = host.querySelector(".av-lanterna-canvas");
    promptEl = host.querySelector("[data-prompt]");
    lanesBox = host.querySelector("[data-lanes]");
    progEl = host.querySelector("[data-prog]");
    const riprova = host.querySelector("[data-riprova]");
    if (riprova) riprova.onclick = () => { if (p && !bloccato) parlaProva(ctx, p); };

    function aggiornaProg() {
      if (progEl) progEl.textContent = `Lanterna ${Math.min(total, round + 1)}/${total} · ✨ ${corrette}`;
    }
    function disegnaPrompt() {
      if (!promptEl) return;
      const img = p.img || p.immagine || null;
      const corpo = p.gruppo === "syl" && !p.parola && !img ? "" : FigureCAA.prova(p);
      const testo = p.consegna || (p.tipo === "immagine" || img ? "Guarda l'immagine e accendi la lanterna giusta." : "Ascolta il suono e accendi la lanterna che lo ripete.");
      promptEl.innerHTML = `${corpo}<p class="av-arch-q">${esc(testo)}</p>`;
    }
    function disegnaBottoni() {
      lanesBox.innerHTML = "";
      bottoni = [];
      const classe = "av-corsa-btns av-lanterna-btns " + (opts.length >= 5 ? "av-five" : opts.length === 4 ? "av-four" : "av-three");
      const gruppo = baseBottoni("Scegli la lanterna", opts.map((o, i) => ({
        val: i, testo: maiusc(o), illustrata: p.scelteIllustrate, aria: `Lanterna ${i + 1}: ${o}`, classe: "av-lane-btn"
      })), classe, i => scegli(Number(i)));
      if (gruppo) {
        lanesBox.appendChild(gruppo);
        bottoni = Array.from(gruppo.querySelectorAll("button"));
        if (A11Y) A11Y.live(host);
      }
    }
    function nuovoRound() {
      tries = 0; bloccato = false; luce = -1; linoStato = "ascolta";
      p = prove[round];
      opts = p.opzioni.slice();
      ctx.setTarget({ kind: p.gruppo === "parole" ? "word" : "syllable", text: p.say || p.target });
      disegnaPrompt();
      disegnaBottoni();
      aggiornaProg();
      ctx.aggiornaHud(round, total);
      ctx.feedback("");
      parlaProva(ctx, p);
      annuncia(ctx, p.consegna || "Ascolta e scegli la lanterna giusta.");
    }
    function esplodi(indice) {
      if (prefs.ridotto) return;
      const cx = posizioniX(opts.length)[indice] * W, cy = 230;
      for (let i = 0; i < 16; i++) {
        const ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.4;
        const v = 40 + Math.random() * 80;
        particelle.push({ x: cx, y: cy, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 40, vita: 0.9 + Math.random() * 0.4, max: 1.3, r: 2.5 + Math.random() * 3, colore: i % 2 ? "#FFF6C9" : (pal.accento || "#FFB347") });
      }
    }
    function scegli(i) {
      if (bloccato || finita) return;
      const val = opts[i];
      if (val == null) return;
      if (maiusc(val) === maiusc(p.target)) {
        bloccato = true; luce = i; linoStato = "festa";
        ctx.evidenzia(AvventuraEvidenze.daTentativi(tries + 1, { abilita: p.abilita || ["AS", "GR"], contenuto: contenutoDi(p) }));
        if (tries === 0) corrette++; else aiuti++;
        ctx.riproduci("av-lantern");
        if (FX) FX.emetti(wrap, "medio", { x: posizioniX(opts.length)[i], y: 0.6, colore: pal.accento, suono: false });
        ctx.feedback(`Sì! La lanterna di ${maiusc(val)} si accende ✨`, false);
        esplodi(i);
        if (bottoni[i]) bottoni[i].classList.add("av-correct");
        bottoni.forEach(b => { b.disabled = true; });
        aggiornaProg();
        timers.push(avanza, 1150);
      } else {
        tries++;
        ctx.riproduci("av-softno");
        if (bottoni[i]) { bottoni[i].classList.add("av-wrong"); bottoni[i].disabled = true; }
        ctx.feedback(tries >= 2 ? "Quasi! La lanterna giusta è quella illuminata: tocca la sua luce." : "Quasi! Ascolta ancora e riprova.", true);
        if (tries >= 2) {
          const giusta = opts.findIndex(o => maiusc(o) === maiusc(p.target));
          if (bottoni[giusta]) bottoni[giusta].classList.add("av-hint");
        }
        annuncia(ctx, "Quasi! Ascolta di nuovo e riprova.");
      }
    }
    function avanza() {
      if (finita) return;
      if (round + 1 >= total) {
        finita = true;
        ctx.apriRisultato({ icona: "🏮", titolo: "Le lanterne brillano!", corrette, total, aiuti, unita: ctx.unit, momento: ctx.momento });
        return;
      }
      round++;
      nuovoRound();
    }
    function aggiorna(dt) {
      tempo += dt;
      particelle.forEach(pt => { pt.vita -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 220 * dt; });
      particelle = particelle.filter(pt => pt.vita > 0);
    }
    function disegna() {
      if (!canvas || !D) return;
      const cssW = canvas.clientWidth || (wrap && wrap.clientWidth) || W;
      const cssH = Math.max(170, Math.round(cssW * (H / W)));
      canvas.style.height = cssH + "px";
      const dim = MS ? MS.dimensiona(canvas, cssW, cssH) : null;
      if (!dim || !dim.ctx) return;
      const g = dim.ctx;
      const k = cssW / W;
      g.save(); g.scale(k, k);
      sfondo(g, W, H, D, worldId, prefs, tempo);
      D.macchiaLuce(g, W * 0.5, 248, 320, "rgba(255,220,140,.30)");
      D.gufo(g, 90, 190, 0.66, tempo);
      D.arrotonda(g, 58, 190, 66, 10, 5); g.fillStyle = "#7A4E28"; g.fill();
      const xs = posizioniX(opts.length);
      for (let i = 0; i < opts.length; i++) {
        const x = xs[i] * W;
        const accesa = luce === i;
        if (accesa) D.macchiaLuce(g, x, 250, 135, "rgba(255,220,120,.85)");
        D.lanterna(g, x, 298, 1.7, accesa, pal.accento, tempo);
        D.arrotonda(g, x - 62, 208, 124, 54, 16);
        g.fillStyle = accesa ? "#FFF6C9" : "rgba(255,255,255,.92)"; g.fill();
        g.lineWidth = 4; g.strokeStyle = accesa ? "#C98F12" : "#C98A4B"; g.stroke();
        D.testo(g, maiusc(opts[i]), x, 236, { size: opts.length >= 5 ? 28 : 34 });
      }
      D.lino(g, W * 0.5, 366, 1.05, { stato: linoStato, t: tempo, fase: prefs.ridotto ? 0 : tempo * 8 });
      if (!prefs.ridotto) {
        for (let i = 0; i < 8; i++) {
          const fx = ((i * 149 + tempo * (10 + i * 2)) % (W + 40)) - 20;
          const fy = 165 + Math.sin(tempo * 0.8 + i) * 28 + (i % 3) * 26;
          D.lucciola(g, fx, fy, 2.1, "#FFE9A0", 0.55);
        }
      }
      particelle.forEach(pt => {
        g.globalAlpha = Math.max(0, Math.min(1, pt.vita / pt.max));
        g.fillStyle = pt.colore; g.beginPath(); g.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); g.fill();
      });
      g.globalAlpha = 1;
      g.restore();
    }
    function onKey(e) {
      if (distrutto || bloccato || finita) return;
      if (ctx.inPausa && ctx.inPausa()) return;
      if (e.key === "r" || e.key === "R") { e.preventDefault(); if (p) parlaProva(ctx, p); return; }
      const n = Number(e.key) - 1;
      if (n >= 0 && n < opts.length) { e.preventDefault(); scegli(n); }
    }
    function smonta() {
      if (distrutto) return;
      distrutto = true;
      timers.clear();
      if (loop) loop.stop();
      document.removeEventListener("keydown", onKey, true);
    }
    document.addEventListener("keydown", onKey, true);
    if (MS) loop = MS.creaLoop({ aggiorna, disegna, autoAvvia: true });
    else { try { disegna(); } catch (e) { /* niente */ } }
    ctx.impostaControllo({
      pausa() { if (loop) loop.pausa(); },
      riprendi() { if (loop) loop.riprendi(); },
      ripeti() { if (p && !bloccato) parlaProva(ctx, p); },
      smonta
    });
    nuovoRound();
    return smonta;
  }

  S.registra({
    id: "lanterna", nome: "Le Lanterne del Bosco", icona: "🏮",
    desc: "Ascolta il suono e accendi la lanterna che lo ripete: la luce apre il passaggio.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["ascolto", "riconosco"],
    abilita: ["AS", "ME", "GR"], contenuti: ["sillaba", "parola", "immagine"], a11y: A11Y_TOUCH,
    rounds: 5, monta: montaLanterna
  });

  /* ======================================================================
     2. TRENO — «Il Treno dei Vagoni»
     Aggancia i pezzi nell'ordine giusto: il convoglio prende vita e
     pronuncia la parola (o la frase del sentiero).
     ====================================================================== */
  function normalizzaTreno(p, ctx) {
    const o = Object.assign({}, p);
    let parti = Array.isArray(o.parti) ? o.parti.map(String) : (Array.isArray(o.sillabe) ? o.sillabe.map(String) : []);
    if (!parti.length) {
      const t = String(o.target || o.testo || o.parola || o.frase || "");
      parti = o.parole && o.parole.length ? o.parole.map(String) : sillabeDi(t);
    }
    if (!parti.length) parti = ["MA"];
    o.parti = parti;
    o.target = String(o.target || o.testo || o.frase || parti.join(""));
    o.say = String(o.say || o.target);
    o.frase = !!(o.frase || o.modo === "frase" || (o.parole && o.parole.length > 1 && o.gruppo === "frasi") || /\s/.test(o.target));
    o.gruppo = o.gruppo || (o.frase ? "frasi" : "parole");
    if (!Array.isArray(o.distrattori) || !o.distrattori.length) {
      const c = (ctx && ctx.content) || {};
      const pool = o.frase
        ? ["MA", "NE", "SO", "LA", "TO", "PA", "RE", "SI", "TA"]
        : ((c.sillabe && c.sillabe.length ? c.sillabe : ["PA", "NE", "TO", "MA", "LA", "SO", "RE", "TI"]).map(x => String(x)));
      const vietati = new Set(parti.map(norm));
      o.distrattori = mescola(uniq(pool).filter(x => !vietati.has(norm(x)))).slice(0, o.frase ? 2 : 3);
    }
    o.abilita = o.abilita || (o.frase ? ["FR", "PA", "ME"] : ["SI", "PA"]);
    return o;
  }
  function proveTreno(ctx) {
    if (ctx.prove && ctx.prove.length) return ctx.prove.map(p => normalizzaTreno(p, ctx));
    const c = ctx.content || {};
    const out = [];
    if (ctx.opts && ctx.opts.modo === "frase" && c.frasi && c.frasi.length) {
      c.frasi.forEach(f => {
        const testo = String(f.testo || "");
        const parole = (f.parole && f.parole.length ? f.parole : testo.split(/\s+/)).map(x => typeof x === "string" ? x : String(x.testo || x));
        const sillabe = f.sillabe && f.sillabe.length ? f.sillabe.map(String) : parole.flatMap(w => sillabeDi(w));
        out.push(normalizzaTreno({ target: testo, frase: testo, parole, parti: sillabe, say: testo, gruppo: "frasi", abilita: ["FR", "PA"] }, ctx));
      });
    }
    if (!out.length) {
      const parole = (c.parole && c.parole.length ? c.parole : []).filter(w => w && w.testo);
      parole.forEach(w => {
        const t = String(w.testo);
        const parti = (w.sillabe && w.sillabe.length ? w.sillabe : sillabeDi(t)).map(String);
        out.push(normalizzaTreno({ target: t, parti, say: t, gruppo: "parole", img: w.img || null, emo: w.emo || null, sillabe: parti, abilita: ["SI", "PA"] }, ctx));
      });
    }
    if (!out.length) {
      out.push(normalizzaTreno({ target: "GATTO", parti: ["GAT", "TO"], say: "gatto", gruppo: "parole" }, ctx));
      out.push(normalizzaTreno({ target: "CASA", parti: ["CA", "SA"], say: "casa", gruppo: "parole" }, ctx));
    }
    const total = Math.max(2, Number(ctx.opts && ctx.opts.rounds) || ctx.total || 4);
    const scelte = mescola(out).slice(0, Math.min(total, out.length));
    while (scelte.length < 2) scelte.push(out[scelte.length % out.length]);
    return scelte;
  }

  function montaTreno(ctx) {
    const D = window.AvventuraDisegno || null;
    const MS = window.AvventuraMotoreScena || null;
    const A11Y = window.AvventuraMotoreA11y || null;
    const FX = window.AvventuraMotoreFeedback || null;
    const prefs = prefsDi();
    const host = ctx.host;
    const worldId = (ctx.world && ctx.world.id) || "B";
    const pal = D ? D.palette(worldId) : { accento: "#FF7AA2" };
    const prove = proveTreno(ctx);
    const total = prove.length;
    const W = 960, H = 400;
    let round = 0, p = null, tries = 0, bloccato = false, finita = false, corrette = 0, aiuti = 0;
    let bancarella = [], messi = [], tempo = 0, partenza = 0, particelle = [], linoStato = "ascolta";
    let canvas = null, wrap = null, progEl = null, promptEl = null, slotsBox = null, bankBox = null, bottoni = [];
    let loop = null, distrutto = false;
    const timers = dopoLista(ctx.host);

    host.innerHTML = `<div class="av-scene-archetipo av-scene-treno">
      <div class="av-corsa-head">
        <p class="av-corsa-story">${esc(ctx.sottotitolo || "Aggancia i vagoni nell'ordine giusto: quando il treno è completo, parte e dice la parola.")}</p>
        <div class="av-corsa-tools">
          <button class="av-say-btn" type="button" data-riprova>🔊 Riascolta</button>
          <span class="av-chip" data-prog></span>
        </div>
      </div>
      <div class="av-corsa-wrap">
        <canvas class="av-arch-canvas av-treno-canvas" role="img" aria-label="Un treno pronto a partire con i vagoni da riempire"></canvas>
        <div class="av-arch-prompt" data-prompt></div>
        <div class="av-treno-slots" data-slots aria-label="Vagoni agganciati"></div>
        <div class="av-corsa-lanes" data-bank></div>
        <div class="av-arch-row"><button class="btn ghost small" type="button" data-ricomincia>↺ Ricomincia il convoglio</button></div>
      </div>
    </div>`;
    wrap = host.querySelector(".av-corsa-wrap");
    canvas = host.querySelector(".av-treno-canvas");
    promptEl = host.querySelector("[data-prompt]");
    slotsBox = host.querySelector("[data-slots]");
    bankBox = host.querySelector("[data-bank]");
    progEl = host.querySelector("[data-prog]");
    const riprova = host.querySelector("[data-riprova]");
    const ricomincia = host.querySelector("[data-ricomincia]");
    if (riprova) riprova.onclick = () => { if (p && !bloccato) parlaProva(ctx, p); };
    if (ricomincia) ricomincia.onclick = () => { if (!bloccato && !finita) nuovoRound(true); };

    function aggiornaProg() {
      if (progEl) progEl.textContent = `Vagone ${Math.min(total, round + 1)}/${total} · ✨ ${corrette}`;
    }
    function disegnaPrompt() {
      if (!promptEl) return;
      const corpo = p.gruppo === "syl" ? "" : FigureCAA.prova(p);
      const testo = p.consegna || (p.frase ? "Rimetti in ordine i vagoni-sillaba della frase." : "Aggancia i vagoni-sillaba nell'ordine giusto.");
      promptEl.innerHTML = `${corpo}<p class="av-arch-q">${esc(testo)}</p>`;
    }
    function disegnaSlots() {
      slotsBox.innerHTML = "";
      for (let i = 0; i < p.parti.length; i++) {
        const b = document.createElement("span");
        b.className = "av-slot-box" + (i < messi.length ? " filled" : "") + (i === messi.length && !bloccato ? " current" : "");
        b.textContent = i < messi.length ? maiusc(messi[i]) : "?";
        b.setAttribute("aria-label", i < messi.length ? `Vagone ${i + 1}: ${messi[i]}` : `Vagone ${i + 1} vuoto`);
        slotsBox.appendChild(b);
      }
      slotsBox.querySelector(".current")?.scrollIntoView({block:"nearest",inline:"nearest"});
    }
    const ascoltaPezzi=document.createElement("button");
    ascoltaPezzi.className="btn ghost small";ascoltaPezzi.textContent="Riascolta i vagoni";
    ascoltaPezzi.onclick=()=>speakSequence(messi.map(t=>({text:t.toLowerCase(),group:"syl"})));
    slotsBox.after(ascoltaPezzi);
    function disegnaBanca() {
      bankBox.innerHTML = "";
      bottoni = [];
      const voci = bancarella.map((b, i) => ({ val: i, testo: maiusc(b.testo), aria: `Pezzo ${i + 1}: ${b.testo}`, classe: "av-lane-btn" }));
      const gruppo = baseBottoni("Scegli il pezzo da agganciare", voci, "av-corsa-btns av-bank av-three", i => scegli(Number(i)));
      if (gruppo) {
        bankBox.appendChild(gruppo);
        bottoni = Array.from(gruppo.querySelectorAll("button"));
        bancarella.forEach((b, i) => { if (b.usato && bottoni[i]) bottoni[i].disabled = true; });
        if (A11Y) A11Y.live(host);
      }
    }
    function nuovoRound(reset) {
      tries = 0; bloccato = false; messi = []; partenza = 0; linoStato = "ascolta";
      p = prove[round];
      if (wrap) wrap.classList.toggle("av-lungo", p.parti.length > 6);
      if (!reset || !bancarella.length) {
        const pezzi = p.parti.map(t => ({ testo: String(t), usato: false, giusto: true }));
        const finti = (p.distrattori || []).map(t => ({ testo: String(t), usato: false, giusto: false }));
        bancarella = mescola(pezzi.concat(finti));
      }
      disegnaPrompt();
      disegnaSlots();
      disegnaBanca();
      aggiornaProg();
      ctx.aggiornaHud(round, total);
      ctx.feedback("");
      parlaProva(ctx, p);
      annuncia(ctx, p.consegna || "Aggancia i pezzi nell'ordine giusto.");
    }
    function scegli(indice) {
      if (bloccato || finita) return;
      const b = bancarella[indice];
      if (!b || b.usato) return;
      const atteso = p.parti[messi.length];
      if (norm(b.testo) === norm(atteso)) {
        b.usato = true;
        messi.push(String(atteso));
        if(total===1)host.passoVariante?.(true,contenutoDi(p));
        ctx.riproduci("av-pick");
        ctx.parla(String(atteso).toLowerCase(), { group: "syl" });
        disegnaSlots();
        disegnaBanca();
        if (messi.length >= p.parti.length) completa();
      } else {
        tries++;
        ctx.riproduci("av-softno");
        if(total===1)host.passoVariante?.(false);
        if (bottoni[indice]) shake(bottoni[indice]);
        ctx.feedback("Quasi! Questo pezzo non sta qui: guarda il vagone vuoto e riprova.", true);
        annuncia(ctx, "Quasi! Prova con un altro pezzo.");
      }
    }
    function completa() {
      bloccato = true; linoStato = "festa"; partenza = 0.001;
      ctx.evidenzia(AvventuraEvidenze.daTentativi(tries + 1, { abilita: p.abilita || ["SI", "PA"], contenuto: contenutoDi(p) }));
      if (tries === 0) corrette++; else aiuti++;
      ctx.riproduci("av-chime");
      if (FX) FX.emetti(wrap, "medio", { x: 0.5, y: 0.55, colore: pal.accento, suono: false });
      ctx.feedback(p.frase ? `Frase completa: ${p.target}` : `Treno completo: ${p.target} ✨`, false);
      if (p.frase || p.gruppo === "frasi") ctx.parlaFrase(p.target, p.parole || p.parti);
      else if (p.gruppo === "syl") ctx.sayTarget({ kind: "syllable", text: p.say || p.target });
      else ctx.sayTarget({ kind: "word", word: p.say || p.target });
      bottoni.forEach(b => { b.disabled = true; });
      timers.push(avanza, 1500);
    }
    function avanza() {
      if (finita) return;
      if (round + 1 >= total) {
        finita = true;
        ctx.apriRisultato({ icona: "🚂", titolo: "Tutti a bordo!", corrette, total, aiuti, unita: ctx.unit, momento: ctx.momento });
        return;
      }
      round++;
      bancarella = [];
      nuovoRound();
    }
    function aggiorna(dt) {
      tempo += dt;
      if (partenza > 0) partenza = Math.min(1, partenza + dt * 0.8);
      particelle.forEach(pt => { pt.vita -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 200 * dt; });
      particelle = particelle.filter(pt => pt.vita > 0);
    }
    function disegna() {
      if (!canvas || !D) return;
      const cssW = canvas.clientWidth || (wrap && wrap.clientWidth) || W;
      const cssH = Math.max(180, Math.round(cssW * (H / W)));
      canvas.style.height = cssH + "px";
      const dim = MS ? MS.dimensiona(canvas, cssW, cssH) : null;
      if (!dim || !dim.ctx) return;
      const g = dim.ctx;
      const k = cssW / W;
      g.save(); g.scale(k, k);
      sfondo(g, W, H, D, worldId, prefs, tempo);
      // binario
      g.strokeStyle = "#7A5A3A"; g.lineWidth = 6;
      g.beginPath(); g.moveTo(30, 330); g.lineTo(W - 30, 330); g.stroke();
      g.lineWidth = 4;
      g.beginPath(); g.moveTo(30, 350); g.lineTo(W - 30, 350); g.stroke();
      g.strokeStyle = "#B08A5A"; g.lineWidth = 7;
      for (let x = 50; x < W - 40; x += 56) { g.beginPath(); g.moveTo(x, 324); g.lineTo(x, 356); g.stroke(); }
      // locomotive
      const shift = partenza > 0 ? partenza * 90 : 0;
      const lx = 120 + shift;
      g.fillStyle = "#3E6E9E"; D.arrotonda(g, lx - 70, 236, 140, 78, 14); g.fill();
      g.fillStyle = "#2F567E"; D.arrotonda(g, lx - 30, 206, 54, 36, 8); g.fill();
      g.fillStyle = "#FFD23F"; D.arrotonda(g, lx - 12, 252, 34, 26, 6); g.fill();
      g.fillStyle = "#5A4632"; D.arrotonda(g, lx + 20, 194, 22, 44, 4); g.fill();
      g.fillStyle = "#3A2A1C";
      for (const wx of [lx - 40, lx + 36]) { g.beginPath(); g.arc(wx, 322, 18, 0, Math.PI * 2); g.fill(); g.fillStyle = "#C9A15A"; g.beginPath(); g.arc(wx, 322, 8, 0, Math.PI * 2); g.fill(); g.fillStyle = "#3A2A1C"; }
      if (!prefs.ridotto) {
        for (let i = 0; i < 4; i++) {
          const t = (tempo * 0.6 + i * 0.25) % 1;
          g.globalAlpha = 0.5 * (1 - t);
          g.fillStyle = "#FFF";
          g.beginPath(); g.arc(lx + 30 + Math.sin(t * 3 + i) * 16, 190 - t * 80, 10 + t * 16, 0, Math.PI * 2); g.fill();
        }
        g.globalAlpha = 1;
      }
      // vagoni
      const n = p ? p.parti.length : 0;
      const largo = Math.max(70, Math.min(140, (W - 280) / Math.max(1, n) - 12));
      for (let i = 0; i < n; i++) {
        const x = 236 + shift + i * (largo + 14);
        g.fillStyle = i < messi.length ? "#FFE9C7" : "rgba(255,255,255,.72)";
        D.arrotonda(g, x, 244, largo, 78, 12); g.fill();
        g.lineWidth = 4; g.strokeStyle = i < messi.length ? "#C98F12" : "#7A5A3A"; g.stroke();
        g.fillStyle = "#3A2A1C";
        for (const wx of [x + 22, x + largo - 22]) { g.beginPath(); g.arc(wx, 326, 12, 0, Math.PI * 2); g.fill(); }
        const mostra = i < messi.length ? maiusc(messi[i]) : (i === messi.length ? "?" : "");
        if (mostra) D.testo(g, mostra, x + largo / 2, 282, { size: Math.min(34, Math.max(20, largo / Math.max(1, String(mostra).length * 0.7))), colore: i < messi.length ? "#3A2A1C" : "#8A7A66" });
      }
      D.lino(g, 60, 356, 0.8, { stato: linoStato, t: tempo, fase: prefs.ridotto ? 0 : tempo * 8 });
      particelle.forEach(pt => {
        g.globalAlpha = Math.max(0, Math.min(1, pt.vita / pt.max));
        g.fillStyle = pt.colore; g.beginPath(); g.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); g.fill();
      });
      g.globalAlpha = 1;
      g.restore();
    }
    function onKey(e) {
      if (distrutto || bloccato || finita) return;
      if (ctx.inPausa && ctx.inPausa()) return;
      if (e.key === "r" || e.key === "R") { e.preventDefault(); if (p) parlaProva(ctx, p); return; }
      const n = Number(e.key) - 1;
      if (n >= 0 && n < bancarella.length) { e.preventDefault(); scegli(n); }
    }
    function smonta() {
      if (distrutto) return;
      distrutto = true;
      timers.clear();
      if (loop) loop.stop();
      document.removeEventListener("keydown", onKey, true);
    }
    document.addEventListener("keydown", onKey, true);
    if (MS) loop = MS.creaLoop({ aggiorna, disegna, autoAvvia: true });
    else { try { disegna(); } catch (e) { /* niente */ } }
    ctx.impostaControllo({
      pausa() { if (loop) loop.pausa(); },
      riprendi() { if (loop) loop.riprendi(); },
      ripeti() { if (p && !bloccato) parlaProva(ctx, p); },
      smonta
    });
    nuovoRound();
    return smonta;
  }

  S.registra({
    id: "treno", nome: "Il Treno dei Vagoni", icona: "🚂",
    desc: "Aggancia i vagoni-sillaba nell'ordine giusto e fai partire il treno.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["costruisco", "leggo"],
    abilita: ["SI", "PA", "ME", "FR"], contenuti: ["sillaba", "lettera", "parola", "frase"], a11y: A11Y_TOUCH,
    rounds: 4, monta: montaTreno
  });

  /* ======================================================================
     3. PONTE — «Il Ponte Rotto»
     Manca un'asse (una sillaba o una parola della frase): scegli il pezzo
     giusto e ricomponi il ponte, Lino attraversa.
     ====================================================================== */
  function normalizzaPonte(p, ctx) {
    const o = Object.assign({}, p);
    const c = (ctx && ctx.content) || {};
    if (o.frase || (Array.isArray(o.parole) && o.parole.length)) {
      const parole = (Array.isArray(o.parole) && o.parole.length ? o.parole : String(o.frase || "").replace(/[.!?]$/, "").split(/\s+/)).map(String);
      let idx = Number.isInteger(o.mancanteIndice) ? o.mancanteIndice : -1;
      if (idx < 0) {
        const b = norm(o.mancante || "");
        idx = parole.findIndex(w => { const cw = norm(w).replace(/[.,!?;:]/g, ""); return b && (cw === b || cw.endsWith("'" + b)); });
        if (idx < 0) idx = Math.max(0, parole.findIndex(w => /[a-zàèéìòù]{2,}/i.test(w)));
      }
      if (idx < 0) idx = 0;
      const giusta = parole[idx];
      let opzioni = Array.isArray(o.opzioni) ? o.opzioni.map(String) : [];
      if (!opzioni.length) {
        const pool = uniq([...(c.parole||[]).map(x=>x.testo), ...parole].filter(x=>x && norm(x)!==norm(giusta)));
        opzioni = mescola([giusta].concat(mescola(pool).slice(0, 3)));
      } else if (!opzioni.some(x => norm(x) === norm(giusta))) opzioni.push(giusta);
      return {
        tipo: "frase", frase: String(o.frase || parole.join(" ")), parole, mancanteIndice: idx,
        target: giusta, opzioni: mescola(uniq(opzioni)), say: String(o.say || parole.join(" ")),
        abilita: o.abilita || ["FR", "PR"], chiave: o.chiave || null, gruppo: "frasi"
      };
    }
    let parti = Array.isArray(o.parti) ? o.parti.map(String) : (Array.isArray(o.sillabe) ? o.sillabe.map(String) : []);
    const target = String(o.target || o.parola || o.testo || parti.join(""));
    if (!parti.length) parti = sillabeDi(target);
    if (!parti.length) parti = [target || "MA"];
    let idx = Number.isInteger(o.mancanteIndice) ? o.mancanteIndice : (o.mancante != null && Number.isInteger(Number(o.mancante)) ? Number(o.mancante) : -1);
    if (idx < 0 || idx >= parti.length) idx = Math.max(0, Math.floor(Math.random() * parti.length));
    const giusta = parti[idx];
    let opzioni = Array.isArray(o.opzioni) ? o.opzioni.map(String) : [];
    if (!opzioni.length) {
      const pool = ((c.sillabe && c.sillabe.length ? c.sillabe : ["MA", "ME", "MI", "MO", "PA", "PE", "SO", "LA", "NE", "TO"]).map(String));
      const vietati = new Set(parti.map(norm));
      const finti = mescola(uniq(pool).filter(x => !vietati.has(norm(x)))).slice(0, 3);
      opzioni = mescola([giusta].concat(finti.length ? finti : ["PA", "NE", "TO"]));
    } else if (!opzioni.some(x => norm(x) === norm(giusta))) opzioni.push(giusta);
    return {
      tipo: "parola", target, parti, mancanteIndice: idx, targetPezzo: giusta,
      opzioni: mescola(uniq(opzioni)), say: String(o.say || target), img: o.img || null, emo: o.emo || null,
      abilita: o.abilita || ["GR", "PA"], chiave: o.chiave || null, gruppo: "parole"
    };
  }
  function provePonte(ctx) {
    if (ctx.prove && ctx.prove.length) return ctx.prove.map(p => normalizzaPonte(p, ctx));
    const c = ctx.content || {};
    const out = [];
    if (ctx.opts && ctx.opts.modo === "frase" && c.frasi && c.frasi.length) {
      c.frasi.forEach(f => out.push(normalizzaPonte({ frase: f.testo, parole: f.parole, abilita: ["FR", "PR"] }, ctx)));
    } else {
      (c.parole && c.parole.length ? c.parole : []).forEach(w => {
        const t = String(w.testo || "");
        const parti = (w.sillabe && w.sillabe.length ? w.sillabe : sillabeDi(t)).map(String);
        if (parti.length >= 2) out.push(normalizzaPonte({ target: t, parti, say: t, img: w.img || null, emo: w.emo || null }, ctx));
      });
      if (!out.length && c.frasi && c.frasi.length) c.frasi.slice(0, 4).forEach(f => out.push(normalizzaPonte({ frase: f.testo, parole: f.parole }, ctx)));
    }
    if (!out.length) {
      out.push(normalizzaPonte({ target: "GATTO", parti: ["GAT", "TO"], mancanteIndice: 1, say: "gatto" }, ctx));
      out.push(normalizzaPonte({ target: "CASA", parti: ["CA", "SA"], mancanteIndice: 0, say: "casa" }, ctx));
    }
    const total = Math.max(2, Number(ctx.opts && ctx.opts.rounds) || ctx.total || 4);
    const scelte = mescola(out).slice(0, Math.min(total, out.length));
    while (scelte.length < 2) scelte.push(out[scelte.length % out.length]);
    return scelte;
  }

  function montaPonte(ctx) {
    const D = window.AvventuraDisegno || null;
    const MS = window.AvventuraMotoreScena || null;
    const A11Y = window.AvventuraMotoreA11y || null;
    const FX = window.AvventuraMotoreFeedback || null;
    const prefs = prefsDi();
    const host = ctx.host;
    const worldId = (ctx.world && ctx.world.id) || "D";
    const pal = D ? D.palette(worldId) : { accento: "#FF8A00" };
    const prove = provePonte(ctx);
    const total = prove.length;
    const W = 960, H = 380;
    let round = 0, p = null, tries = 0, bloccato = false, finita = false, corrette = 0, aiuti = 0;
    let posata = false, attraversa = 0, tempo = 0, bottoni = [], particelle = [], linoX = 0.12;
    let canvas = null, wrap = null, progEl = null, promptEl = null, bankBox = null;
    let loop = null, distrutto = false;
    const timers = dopoLista(ctx.host);

    host.innerHTML = `<div class="av-scene-archetipo av-scene-ponte">
      <div class="av-corsa-head">
        <p class="av-corsa-story">${esc(ctx.sottotitolo || "Manca un pezzo del ponte: scegli quello giusto, ricomponilo e Lino attraversa.")}</p>
        <div class="av-corsa-tools">
          <button class="av-say-btn" type="button" data-riprova>🔊 Riascolta</button>
          <span class="av-chip" data-prog></span>
        </div>
      </div>
      <div class="av-corsa-wrap">
        <canvas class="av-arch-canvas av-ponte-canvas" role="img" aria-label="Un ponte di assi sul ruscello con un'asse mancante"></canvas>
        <div class="av-arch-prompt" data-prompt></div>
        <div class="av-corsa-lanes" data-bank></div>
      </div>
    </div>`;
    wrap = host.querySelector(".av-corsa-wrap");
    canvas = host.querySelector(".av-ponte-canvas");
    promptEl = host.querySelector("[data-prompt]");
    bankBox = host.querySelector("[data-bank]");
    progEl = host.querySelector("[data-prog]");
    const riprova = host.querySelector("[data-riprova]");
    if (riprova) riprova.onclick = () => { if (p && !bloccato) parlaProva(ctx, p); };

    function aggiornaProg() { if (progEl) progEl.textContent = `Asse ${Math.min(total, round + 1)}/${total} · ✨ ${corrette}`; }
    function disegnaPrompt() {
      if (!promptEl) return;
      if (p.tipo === "frase") {
        const parole = p.parole.map((w, i) => i === p.mancanteIndice ? `<span class="av-ponte-blank">______</span>` : esc(w));
        promptEl.innerHTML = `${FigureCAA.prova(p)}<p class="av-ponte-phrase">${parole.join(" ")}</p><p class="av-arch-q">Quale parola manca nella frase?</p>`;
      } else {
        const parti = p.parti.map((s, i) => i === p.mancanteIndice ? `<span class="av-ponte-blank">?</span>` : esc(maiusc(s)));
        const img = FigureCAA.prova(p);
        promptEl.innerHTML = `${img}<p class="av-ponte-phrase">${parti.join("-")}</p><p class="av-arch-q">Quale asse-sillaba manca per completare la parola?</p>`;
      }
    }
    function disegnaBanca() {
      bankBox.innerHTML = "";
      bottoni = [];
      const gruppo = baseBottoni("Scegli il pezzo che completa il ponte", p.opzioni.map((o, i) => ({
        val: i, testo: p.tipo === "frase" ? o : maiusc(o), aria: `Pezzo ${i + 1}: ${o}`, classe: "av-lane-btn"
      })), "av-corsa-btns av-bank av-" + (p.opzioni.length >= 4 ? "four" : "three"), i => scegli(Number(i)));
      if (gruppo) {
        bankBox.appendChild(gruppo);
        bottoni = Array.from(gruppo.querySelectorAll("button"));
        if (A11Y) A11Y.live(host);
      }
    }
    function nuovoRound() {
      tries = 0; bloccato = false; posata = false; attraversa = 0; linoX = 0.12;
      p = prove[round];
      disegnaPrompt();
      disegnaBanca();
      aggiornaProg();
      ctx.aggiornaHud(round, total);
      ctx.feedback("");
      parlaProva(ctx, p);
      annuncia(ctx, "Quale pezzo manca? Scegli quello giusto.");
    }
    function scegli(i,confermato=false) {
      if (bloccato || finita || bottoni[i]?.disabled) return;
      const val = p.opzioni[i];
      if (val == null) return;
      let conferma=host.querySelector("[data-posa]");
      if(host.manuale && !confermato){
        if(!conferma){
          conferma=document.createElement("button");
          conferma.className="btn primary small";
          conferma.dataset.posa="";
          bankBox.append(conferma);
        }
        conferma.textContent="Posa "+val;
        conferma.onclick=()=>scegli(i,true);
        conferma.focus();
        ctx.feedback("Puoi cambiare pezzo prima di posarlo.");
        return;
      }
      conferma?.remove();
      const giusta = p.tipo === "frase" ? p.target : p.targetPezzo;
      if (norm(val) === norm(giusta)) {
        bloccato = true; posata = true; attraversa = 0.001;
        ctx.evidenzia(AvventuraEvidenze.daTentativi(tries + 1, { abilita: p.abilita || ["GR", "PA"], contenuto: contenutoDi(p, { mancante: giusta }) }));
        if (tries === 0) corrette++; else aiuti++;
        ctx.riproduci("av-bell");
        if (FX) FX.emetti(wrap, "medio", { x: 0.5, y: 0.5, colore: pal.accento, suono: false });
        ctx.feedback(`Il ponte è completo: ${p.tipo === "frase" ? p.frase : p.target} ✨`, false);
        if (bottoni[i]) bottoni[i].classList.add("av-correct");
        bottoni.forEach(b => { b.disabled = true; });
        if (p.tipo === "frase") ctx.parlaFrase(p.frase, p.parole);
        else ctx.sayTarget({ kind: "word", word: p.say || p.target });
        aggiornaProg();
        timers.push(avanza, 1500);
      } else {
        tries++;
        ctx.riproduci("av-softno");
        if (bottoni[i]) { bottoni[i].classList.add("av-wrong"); bottoni[i].disabled = true; }
        ctx.feedback("Quasi! Quell'asse non entra: ascolta la parola e riprova.", true);
        annuncia(ctx, "Quasi! Prova con un altro pezzo.");
      }
    }
    function avanza() {
      if (finita) return;
      if (round + 1 >= total) {
        finita = true;
        ctx.apriRisultato({ icona: "🌉", titolo: "Ponte attraversato!", corrette, total, aiuti, unita: ctx.unit, momento: ctx.momento });
        return;
      }
      round++;
      nuovoRound();
    }
    function aggiorna(dt) {
      tempo += dt;
      if (attraversa > 0) { attraversa = Math.min(1, attraversa + dt * 0.6); linoX = 0.12 + attraversa * 0.78; }
      particelle.forEach(pt => { pt.vita -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 200 * dt; });
      particelle = particelle.filter(pt => pt.vita > 0);
    }
    function disegna() {
      if (!canvas || !D) return;
      const cssW = canvas.clientWidth || (wrap && wrap.clientWidth) || W;
      const cssH = Math.max(170, Math.round(cssW * (H / W)));
      canvas.style.height = cssH + "px";
      const dim = MS ? MS.dimensiona(canvas, cssW, cssH) : null;
      if (!dim || !dim.ctx) return;
      const g = dim.ctx;
      const k = cssW / W;
      g.save(); g.scale(k, k);
      sfondo(g, W, H, D, worldId, prefs, tempo);
      // ruscello
      g.fillStyle = "#6FC3E8"; D.arrotonda(g, 140, 262, 680, 96, 30); g.fill();
      if (!prefs.ridotto) {
        g.strokeStyle = "rgba(255,255,255,.65)"; g.lineWidth = 3;
        for (let i = 0; i < 4; i++) {
          const y = 284 + i * 18;
          g.beginPath();
          for (let x = 160; x < 810; x += 26) {
            const yy = y + Math.sin((x + tempo * 60 + i * 30) * 0.03) * 4;
            if (x === 160) g.moveTo(x, yy); else g.lineTo(x, yy);
          }
          g.stroke();
        }
      }
      // ponte: assi = parti della parola oppure parole della frase
      const pezzi = p ? (p.tipo === "frase" ? p.parole : p.parti) : [];
      const missing = p ? p.mancanteIndice : -1;
      const n = Math.max(1, pezzi.length);
      const margine = 190, largoZone = W - margine * 2;
      const passo = largoZone / n;
      for (let i = 0; i < n; i++) {
        const x = margine + i * passo + 4;
        const wAsse = passo - 10;
        const manca = i === missing && !posata;
        g.fillStyle = manca ? "rgba(255,255,255,.4)" : "#C98A4B";
        D.arrotonda(g, x, 226, wAsse, 56, 8); g.fill();
        g.lineWidth = 4; g.strokeStyle = manca ? "#B85E10" : "#7A4A26"; g.stroke();
        if (manca) {
          g.setLineDash([8, 6]); g.strokeStyle = "#B85E10"; g.strokeRect(x + 4, 230, wAsse - 8, 48); g.setLineDash([]);
          D.testo(g, "?", x + wAsse / 2, 254, { size: 30, colore: "#B85E10" });
        } else {
          const testo = p.tipo === "frase" ? pezzi[i] : maiusc(pezzi[i]);
          D.testo(g, testo, x + wAsse / 2, 254, { size: Math.min(30, Math.max(16, wAsse / Math.max(1, String(testo).length * 0.7))), colore: "#3A2A1C" });
        }
      }
      // pali del ponte
      g.strokeStyle = "#7A4A26"; g.lineWidth = 8;
      g.beginPath(); g.moveTo(170, 222); g.lineTo(170, 330); g.stroke();
      g.beginPath(); g.moveTo(W - 170, 222); g.lineTo(W - 170, 330); g.stroke();
      // Lino attraversa
      D.lino(g, linoX * W, 356, 0.92, { stato: attraversa > 0 && attraversa < 1 ? "corsa" : attraversa >= 1 ? "festa" : "ascolta", t: tempo, fase: prefs.ridotto ? 0 : tempo * 9 });
      // Gufo a sinistra
      D.gufo(g, 70, 196, 0.6, tempo);
      particelle.forEach(pt => {
        g.globalAlpha = Math.max(0, Math.min(1, pt.vita / pt.max));
        g.fillStyle = pt.colore; g.beginPath(); g.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); g.fill();
      });
      g.globalAlpha = 1;
      g.restore();
    }
    function onKey(e) {
      if (distrutto || bloccato || finita) return;
      if (ctx.inPausa && ctx.inPausa()) return;
      if (e.key === "r" || e.key === "R") { e.preventDefault(); if (p) parlaProva(ctx, p); return; }
      const n = Number(e.key) - 1;
      if (n >= 0 && n < (p ? p.opzioni.length : 0)) { e.preventDefault(); scegli(n); }
    }
    function smonta() {
      if (distrutto) return;
      distrutto = true;
      timers.clear();
      if (loop) loop.stop();
      document.removeEventListener("keydown", onKey, true);
    }
    document.addEventListener("keydown", onKey, true);
    if (MS) loop = MS.creaLoop({ aggiorna, disegna, autoAvvia: true });
    else { try { disegna(); } catch (e) { /* niente */ } }
    ctx.impostaControllo({
      pausa() { if (loop) loop.pausa(); },
      riprendi() { if (loop) loop.riprendi(); },
      ripeti() { if (p && !bloccato) parlaProva(ctx, p); },
      smonta
    });
    nuovoRound();
    return smonta;
  }

  S.registra({
    id: "ponte", nome: "Il Ponte Rotto", icona: "🌉",
    desc: "Scegli il pezzo che manca, ricomponi il ponte e attraversa con Lino.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["costruisco", "leggo"],
    abilita: ["GR", "PA", "FR", "PR"], contenuti: ["sillaba", "parola", "frase"], a11y: A11Y_TOUCH,
    rounds: 4, monta: montaPonte
  });

  /* ======================================================================
     4. TAMBURO — «Il Tamburo delle Sillabe»
     Ogni sillaba è un colpo di tamburo: batti quante sillabe senti.
     ====================================================================== */
  function proveTamburo(ctx) {
    if (ctx.prove && ctx.prove.length) {
      return ctx.prove.map(p => {
        const o = Object.assign({}, p);
        o.parola = String(o.parola || o.testo || o.target || "");
        o.sillabe = (Array.isArray(o.sillabe) && o.sillabe.length ? o.sillabe : sillabeDi(o.parola)).map(String);
        o.say = String(o.say || o.parola);
        o.abilita = o.abilita || ["ME", "SI"];
        return o;
      });
    }
    const c = ctx.content || {};
    const out = [];
    (c.parole && c.parole.length ? c.parole : []).forEach(w => {
      const t = String(w.testo || "");
      const s = (w.sillabe && w.sillabe.length ? w.sillabe : sillabeDi(t)).map(String);
      if (s.length >= 2 && s.length <= 5) out.push({ parola: t, sillabe: s, say: t, img: w.img || null, emo: w.emo || null, abilita: ["ME", "SI"] });
    });
    if (!out.length) {
      ["GATTO", "CASA", "SOLE", "PANE", "LUNA"].forEach(w => out.push({ parola: w, sillabe: sillabeDi(w), say: w, abilita: ["ME", "SI"] }));
    }
    const total = Math.max(2, Number(ctx.opts && ctx.opts.rounds) || ctx.total || 4);
    const scelte = mescola(out).slice(0, Math.min(total, out.length));
    while (scelte.length < 2) scelte.push(out[scelte.length % out.length]);
    return scelte;
  }

  function montaTamburo(ctx) {
    const D = window.AvventuraDisegno || null;
    const MS = window.AvventuraMotoreScena || null;
    const A11Y = window.AvventuraMotoreA11y || null;
    const FX = window.AvventuraMotoreFeedback || null;
    const prefs = prefsDi();
    const host = ctx.host;
    const worldId = (ctx.world && ctx.world.id) || "A";
    const pal = D ? D.palette(worldId) : { accento: "#FF8A00" };
    const prove = proveTamburo(ctx);
    const total = prove.length;
    const W = 960, H = 380;
    let round = 0, p = null, tries = 0, bloccato = false, finita = false, corrette = 0, aiuti = 0;
    let colpi = 0, rimbalzo = 0, tempo = 0, bottoni = [], numeroBottoni = [], particelle = [], linoStato = "ascolta";
    let canvas = null, wrap = null, progEl = null, promptEl = null, dotsEl = null, drumBtn = null, fineBtn = null, numsBox = null;
    let loop = null, distrutto = false;
    const timers = dopoLista(ctx.host);

    host.innerHTML = `<div class="av-scene-archetipo av-scene-tamburo">
      <div class="av-corsa-head">
        <p class="av-corsa-story">${esc(ctx.sottotitolo || "Ascolta la parola e batti il tamburo una volta per ogni sillaba.")}</p>
        <div class="av-corsa-tools">
          <button class="av-say-btn" type="button" data-riprova>🔊 Riascolta</button>
          <span class="av-chip" data-prog></span>
        </div>
      </div>
      <div class="av-corsa-wrap">
        <canvas class="av-arch-canvas av-tamburo-canvas" role="img" aria-label="Un grande tamburo nella radura"></canvas>
        <div class="av-arch-prompt" data-prompt></div>
        <div class="av-tamburo-row">
          <button class="av-drum-btn" type="button" data-drum aria-label="Batti un colpo di tamburo">🥁 Batti</button>
          <span class="av-tamburo-dots" data-dots aria-live="polite" aria-label="Colpi battuti: 0"></span>
          <button class="btn ghost small" type="button" data-meno>⌫ Togli</button>
          <button class="btn primary small" type="button" data-fine>✔ Ho finito</button>
        </div>
        <div class="av-corsa-lanes" data-nums></div>
      </div>
    </div>`;
    wrap = host.querySelector(".av-corsa-wrap");
    canvas = host.querySelector(".av-tamburo-canvas");
    promptEl = host.querySelector("[data-prompt]");
    dotsEl = host.querySelector("[data-dots]");
    drumBtn = host.querySelector("[data-drum]");
    fineBtn = host.querySelector("[data-fine]");
    numsBox = host.querySelector("[data-nums]");
    progEl = host.querySelector("[data-prog]");
    const riprova = host.querySelector("[data-riprova]");
    if (riprova) riprova.onclick = () => { if (p && !bloccato) parlaProva(ctx, p); };

    function aggiornaProg() { if (progEl) progEl.textContent = `Tamburo ${Math.min(total, round + 1)}/${total} · ✨ ${corrette}`; }
    function disegnaPrompt() {
      if (!promptEl) return;
      const corpo = FigureCAA.prova(p);
      promptEl.innerHTML = `${corpo}<p class="av-arch-q">${esc(p.consegna || "Ascolta la parola: quante sillabe senti? Battele sul tamburo.")}</p>`;
    }
    function disegnaDots() {
      if (!dotsEl) return;
      let out = "";
      for (let i = 0; i < Math.max(colpi, 1); i++) out += `<span class="av-dot${i < colpi ? " on" : ""}" aria-hidden="true">●</span>`;
      dotsEl.innerHTML = out;
      dotsEl.setAttribute("aria-label", `Colpi battuti: ${colpi}`);
    }
    function disegnaNumeri() {
      numsBox.innerHTML = "";
      bottoni = [];
      const scelte = [1, 2, 3, 4, 5];
      const gruppo = baseBottoni("Oppure scegli quante sillabe", scelte.map(n => ({
        val: n, testo: String(n), aria: `${n} ${n === 1 ? "sillaba" : "sillabe"}`, classe: "av-lane-btn"
      })), "av-corsa-btns av-lanterna-btns av-five", n => controlla(Number(n)));
      if (gruppo) {
        numsBox.appendChild(gruppo);
        bottoni = Array.from(gruppo.querySelectorAll("button"));
        if (A11Y) A11Y.live(host);
      }
    }
    function nuovoRound() {
      tries = 0; bloccato = false; colpi = 0; rimbalzo = 0; linoStato = "ascolta";
      p = prove[round];
      disegnaPrompt();
      disegnaDots();
      disegnaNumeri();
      aggiornaProg();
      ctx.aggiornaHud(round, total);
      ctx.feedback("");
      parlaProva(ctx, p);
      annuncia(ctx, "Ascolta la parola e batti una volta per ogni sillaba.");
    }
    function batti() {
      if (bloccato || finita) return;
      if (colpi >= 8) return;
      colpi++;
      rimbalzo = 1;
      ctx.riproduci("av-pop");
      const sill = p.sillabe[colpi - 1];
      if (sill) ctx.parla(String(sill).toLowerCase(), { group: "syl" });
      disegnaDots();
      if (FX) FX.emetti(wrap, "piccolo", { x: 0.5, y: 0.45, colore: pal.accento, suono: false });
    }
    function controlla(n) {
      if (bloccato || finita) return;
      const giusto = p.sillabe.length;
      if (n === giusto) {
        bloccato = true; linoStato = "festa";
        ctx.evidenzia(AvventuraEvidenze.daTentativi(tries + 1, { abilita: p.abilita || ["ME", "SI"], contenuto: contenutoDi(p) }));
        if (tries === 0) corrette++; else aiuti++;
        ctx.riproduci("av-drum");
        ctx.feedback(`Esatto: ${p.parola} ha ${giusto} ${giusto === 1 ? "sillaba" : "sillabe"}! ${p.sillabe.join("-")}`, false);
        bottoni.forEach(b => { b.disabled = true; });
        if (drumBtn) drumBtn.disabled = true;
        if (fineBtn) fineBtn.disabled = true;
        // battuta finale in sequenza
        p.sillabe.forEach((s, i) => timers.push(() => ctx.parla(String(s).toLowerCase(), { group: "syl" }), 260 + i * 480));
        aggiornaProg();
        timers.push(avanza, 1500 + p.sillabe.length * 480);
      } else {
        tries++;
        colpi = 0; rimbalzo = 0;
        disegnaDots();
        ctx.riproduci("av-softno");
        ctx.feedback(tries >= 2 ? `Quasi! Sono ${giusto} sillabe: batti ${giusto} colpi e ricontrolla.` : "Quasi! Batti di nuovo, una volta per sillaba.", true);
        if (tries >= 2 && bottoni[giusto - 1]) bottoni[giusto - 1].classList.add("av-hint");
        annuncia(ctx, "Quasi! Prova a contare di nuovo.");
      }
    }
    function avanza() {
      if (finita) return;
      if (round + 1 >= total) {
        finita = true;
        ctx.apriRisultato({ icona: "🥁", titolo: "Che ritmo!", corrette, total, aiuti, unita: ctx.unit, momento: ctx.momento });
        return;
      }
      round++;
      nuovoRound();
    }
    function aggiorna(dt) {
      tempo += dt;
      if (rimbalzo > 0) rimbalzo = Math.max(0, rimbalzo - dt * 2.4);
      particelle.forEach(pt => { pt.vita -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 200 * dt; });
      particelle = particelle.filter(pt => pt.vita > 0);
    }
    function disegna() {
      if (!canvas || !D) return;
      const cssW = canvas.clientWidth || (wrap && wrap.clientWidth) || W;
      const cssH = Math.max(170, Math.round(cssW * (H / W)));
      canvas.style.height = cssH + "px";
      const dim = MS ? MS.dimensiona(canvas, cssW, cssH) : null;
      if (!dim || !dim.ctx) return;
      const g = dim.ctx;
      const k = cssW / W;
      g.save(); g.scale(k, k);
      sfondo(g, W, H, D, worldId, prefs, tempo);
      D.macchiaLuce(g, W * 0.5, 250, 260, "rgba(255,220,140,.22)");
      // tamburo
      const cx = W * 0.5, cy = 246 + Math.sin(rimbalzo * Math.PI) * -12;
      g.fillStyle = "#8A4A2A"; D.arrotonda(g, cx - 120, cy, 240, 86, 30); g.fill();
      g.fillStyle = "#F6E3C8"; g.beginPath(); g.ellipse(cx, cy, 118, 34, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#C98A4B"; g.lineWidth = 6; g.beginPath(); g.ellipse(cx, cy, 118, 34, 0, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = "#FFD23F"; g.lineWidth = 4;
      for (let i = 0; i < 6; i++) {
        const x = cx - 90 + i * 36;
        g.beginPath(); g.moveTo(x, cy - 24); g.lineTo(x + 6, cy + 72); g.stroke();
      }
      D.testo(g, "🥁", cx, cy - 6, { size: 40 });
      for (let i = 0; i < colpi; i++) D.lucciola(g, cx - 84 + i * 34, cy - 62, 5, "#FFE9A0", 0.9);
      D.lino(g, 150, 356, 1, { stato: linoStato, t: tempo, fase: prefs.ridotto ? 0 : tempo * 8 });
      D.gufo(g, 800, 214, 0.66, tempo);
      particelle.forEach(pt => {
        g.globalAlpha = Math.max(0, Math.min(1, pt.vita / pt.max));
        g.fillStyle = pt.colore; g.beginPath(); g.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); g.fill();
      });
      g.globalAlpha = 1;
      g.restore();
    }
    function onKey(e) {
      if (distrutto || bloccato || finita) return;
      if (ctx.inPausa && ctx.inPausa()) return;
      if (e.key === "r" || e.key === "R") { e.preventDefault(); if (p) parlaProva(ctx, p); return; }
      if (e.key === " " || e.key === "Enter") {
        if (e.target && e.target.closest && e.target.closest("button")) return;
        e.preventDefault(); batti(); return;
      }
      const n = Number(e.key);
      if (n >= 1 && n <= 5) { e.preventDefault(); controlla(n); }
    }
    host.querySelector("[data-meno]").onclick=()=>{if(!bloccato && colpi){colpi--;disegnaDots()}};
    if (drumBtn) drumBtn.onclick = batti;
    if (fineBtn) fineBtn.onclick = () => { if (!bloccato && !finita) controlla(colpi); };
    function smonta() {
      if (distrutto) return;
      distrutto = true;
      timers.clear();
      if (loop) loop.stop();
      document.removeEventListener("keydown", onKey, true);
    }
    document.addEventListener("keydown", onKey, true);
    if (MS) loop = MS.creaLoop({ aggiorna, disegna, autoAvvia: true });
    else { try { disegna(); } catch (e) { /* niente */ } }
    ctx.impostaControllo({
      pausa() { if (loop) loop.pausa(); },
      riprendi() { if (loop) loop.riprendi(); },
      ripeti() { if (p && !bloccato) parlaProva(ctx, p); },
      smonta
    });
    nuovoRound();
    return smonta;
  }

  S.registra({
    id: "tamburo", nome: "Il Tamburo delle Sillabe", icona: "🥁",
    desc: "Batti il tamburo una volta per ogni sillaba che senti: il tamburo risponde con la voce.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["ascolto", "riconosco"],
    abilita: ["ME", "SI", "AS"], contenuti: ["sillaba", "parola", "immagine"], a11y: A11Y_TOUCH,
    rounds: 4, monta: montaTamburo
  });

  /* ======================================================================
     5. MEMORY — «Il Memory del Prato»
     Abbina immagine e parola (o sillaba): ogni coppia fa sbocciare una
     farfalla nel prato.
     ====================================================================== */
  function coppiaDa(w, ctx) {
    const testo = String(w.testo || w.parola || w.word || "");
    const sillabe = Array.isArray(w.sillabe) && w.sillabe.length ? w.sillabe.map(String) : sillabeDi(testo);
    const parola = String(w.parola || w.say || testo);
    return {
      testo: maiusc((sillabe.length === 1 ? sillabe[0] : testo) || testo || "MA"),
      parola,
      img: w.img || w.immagine || null,
      emo: w.emo || w.emoji || null,
      alt: w.alt || parola
    };
  }
  function proveMemory(ctx) {
    if (ctx.prove && ctx.prove.length) {
      if (ctx.prove[0] && Array.isArray(ctx.prove[0].coppie)) {
        return ctx.prove.map(p => ({ coppie: p.coppie.map(c => coppiaDa(c, ctx)), abilita: p.abilita || ["ME", "VE"], chiave: p.chiave || null }));
      }
      const boards = [];
      for (let i = 0; i < ctx.prove.length; i += 4) {
        boards.push({ coppie: ctx.prove.slice(i, i + 4).map(c => coppiaDa(c, ctx)), abilita: ["ME", "VE"] });
      }
      return boards;
    }
    const c = ctx.content || {};
    let parole = (c.parole && c.parole.length ? c.parole : []).filter(w => w && (w.testo || w.parola));
    if (parole.length < 4) {
      const base = ViaggioDati.PAROLE.filter(w => !parole.some(p => norm(p.testo) === norm(w.testo)));
      parole = parole.concat(base.slice(0, 4 - parole.length));
    }
    const scelte = mescola(parole).slice(0, Math.min(8, Math.max(4, parole.length)));
    const boards = [];
    for (let i = 0; i < scelte.length; i += 4) boards.push({ coppie: scelte.slice(i, i + 4).map(w => coppiaDa(w, ctx)), abilita: ["ME", "VE"] });
    const total = Math.max(1, Number(ctx.opts && ctx.opts.rounds) || 2);
    return boards.slice(0, total);
  }

  function montaMemory(ctx) {
    const D = window.AvventuraDisegno || null;
    const MS = window.AvventuraMotoreScena || null;
    const A11Y = window.AvventuraMotoreA11y || null;
    const FX = window.AvventuraMotoreFeedback || null;
    const prefs = prefsDi();
    const host = ctx.host;
    const worldId = (ctx.world && ctx.world.id) || "B";
    const pal = D ? D.palette(worldId) : { accento: "#FF7AA2" };
    const boards = proveMemory(ctx);
    const total = boards.length;
    const W = 960, H = 300;
    let round = 0, p = null, tries = 0, bloccato = false, finita = false, corrette = 0, aiuti = 0;
    let carte = [], scoperte = [], coppieFatte = 0, attesa = null, tempo = 0, farfalle = [], linoStato = "ascolta";
    let canvas = null, wrap = null, progEl = null, promptEl = null, grid = null, bottoni = [];
    let loop = null, distrutto = false;
    const timers = dopoLista(ctx.host);

    host.innerHTML = `<div class="av-scene-archetipo av-scene-memory">
      <div class="av-corsa-head">
        <p class="av-corsa-story">${esc(ctx.sottotitolo || "Trova le coppie: ogni figura con la sua parola fa sbocciare una farfalla nel prato.")}</p>
        <div class="av-corsa-tools">
          <button class="av-say-btn" type="button" data-riprova>🔊 Consegna</button>
          <span class="av-chip" data-prog></span>
        </div>
      </div>
      <div class="av-corsa-wrap">
        <canvas class="av-arch-canvas av-memory-canvas" role="img" aria-label="Un prato fiorito dove sbocciano le farfalle"></canvas>
        <div class="av-arch-prompt" data-prompt></div>
        <div class="av-memory-grid" data-grid></div>
      </div>
    </div>`;
    wrap = host.querySelector(".av-corsa-wrap");
    canvas = host.querySelector(".av-memory-canvas");
    promptEl = host.querySelector("[data-prompt]");
    grid = host.querySelector("[data-grid]");
    grid.onkeydown=e=>{
      if(!["ArrowRight","ArrowLeft","ArrowUp","ArrowDown"].includes(e.key))return;
      const attivi=bottoni.filter(b=>!b.classList.contains("matched"));
      if(!attivi.length)return;
      e.preventDefault();
      const delta=e.key==="ArrowLeft"||e.key==="ArrowUp"?-1:1;
      attivi[(attivi.indexOf(e.target)+delta+attivi.length)%attivi.length].focus();
    };
    progEl = host.querySelector("[data-prog]");
    const riprova = host.querySelector("[data-riprova]");
    if (riprova) riprova.onclick = () => {
      if (p && scoperte.length) { const c = carte[scoperte[0]]; if (c) ctx.parla(c.parola.toLowerCase(), { group: "parole" }); }
    };

    function aggiornaProg() { if (progEl) progEl.textContent = `Coppie ${coppieFatte}/${p ? p.coppie.length : 0} · 🦋 ${corrette}`; }
    function disegnaPrompt() {
      if (!promptEl) return;
      promptEl.innerHTML = `<p class="av-arch-q">${esc("Tocca due carte: se sono figura e parola della stessa cosa, restano scoperte.")}</p>`;
    }
    function costruisciGriglia() {
      const mazzo = [];
      p.coppie.forEach((c, i) => {
        mazzo.push({ coppia: i, tipo: "figura", testo: c.testo, img: c.img, emo: c.emo, parola: c.parola, alt: c.alt });
        mazzo.push({ coppia: i, tipo: "parola", testo: c.testo, parola: c.parola });
      });
      carte = mescola(mazzo).map((c, idx) => Object.assign({}, c, { indice: idx, scoperta: false, trovata: false }));
      scoperte = []; coppieFatte = 0; attesa = null;
      disegnaGriglia();
    }
    function disegnaGriglia() {
      grid.innerHTML = "";
      bottoni = [];
      carte.forEach((c, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "av-memory-card" + (c.scoperta || c.trovata ? " flipped" : "") + (c.trovata ? " matched" : "");
        b.dataset.avChoice = "1";
        b.setAttribute("aria-pressed", c.scoperta || c.trovata ? "true" : "false");
        if (c.scoperta || c.trovata) {
          if (c.tipo === "figura") {
            const etichetta = c.parola && norm(c.parola) !== norm(c.testo) ? `<span class="av-memory-label">${esc(c.parola)}</span>` : "";
            b.innerHTML = FigureCAA.html(c.parola, c.img, c.emo) + etichetta;
            b.setAttribute("aria-label", `Figura: ${c.parola}, scoperta`);
          } else {
            b.innerHTML = `<span class="av-memory-word">${esc(maiusc(c.testo))}</span>`;
            b.setAttribute("aria-label", `Parola: ${c.testo}, scoperta`);
          }
        } else {
          b.innerHTML = `<span class="av-memory-back" aria-hidden="true">❓</span>`;
          b.setAttribute("aria-label", `Carta ${i + 1}, coperta`);
        }
        b.onclick = () => gira(i);
        grid.appendChild(b);
        bottoni.push(b);
      });
      const prima = grid.querySelector("button:not(.matched):not(.flipped)");
      if (prima && A11Y) { try { prima.focus({ preventScroll: true }); } catch (e) { /* niente */ } }
    }
    function gira(i) {
      if (bloccato || finita || attesa) return;
      const c = carte[i];
      if (!c || c.scoperta || c.trovata) return;
      c.scoperta = true;
      if (c.tipo === "figura") ctx.parla(c.parola.toLowerCase(), { group: "parole" });
      else ctx.parla(c.testo.toLowerCase(), { group: "parole" });
      scoperte.push(i);
      disegnaGriglia();
      if (scoperte.length === 1) return;
      const a = carte[scoperte[0]], b = carte[scoperte[1]];
      if (a.coppia === b.coppia && a.tipo !== b.tipo) {
        a.trovata = true; b.trovata = true; a.scoperta = false; b.scoperta = false;
        host.passoVariante?.(true);
        coppieFatte++; scoperte = [];
        ctx.riproduci("av-bloom");
        if (FX) FX.emetti(wrap, "piccolo", { x: Math.random(), y: 0.5, colore: pal.accento, suono: false });
        if (!prefs.ridotto) farfalle.push({ x: 120 + Math.random() * 720, y: 80 + Math.random() * 70, t: 0, col: ["#FFB3BE", "#FFD23F", "#6FC3E8", "#C7B6F0"][coppieFatte % 4] });
        ctx.feedback(`Coppia trovata: ${a.parola} 🦋`, false);
        aggiornaProg();
        disegnaGriglia();
        if (coppieFatte >= p.coppie.length) completaBoard();
      } else {
        tries++;
        bloccato = true;
        ctx.riproduci("av-softno");
        ctx.feedback("Non sono la stessa cosa: guarda bene e riprova.", true);
        host.passoVariante?.(false);
        function ricopri(){
          a.scoperta=false;b.scoperta=false;scoperte=[];attesa=null;bloccato=false;
          disegnaGriglia();
        }
        if(host.manuale){
          const b=document.createElement("button");
          b.className="btn primary";b.textContent="Ricopri";grid.after(b);b.focus();
          b.onclick=()=>{b.remove();ricopri()};
        }else attesa=timers.push(ricopri,900);
      }
    }
    function completaBoard() {
      bloccato = true; linoStato = "festa";
      ctx.evidenzia(AvventuraEvidenze.daTentativi(tries + 1, { abilita: p.abilita || ["ME", "VE"], contenuto: { testo: null, parola: p.coppie.map(c => c.parola).join(", "), chiave: p.chiave || null } }));
      if (tries === 0) corrette++; else aiuti++;
      ctx.riproduci("av-chime");
      ctx.feedback("Tutte le coppie trovate! Il prato si riempie di farfalle.", false);
      timers.push(avanza, 1500);
    }
    function nuovoRound() {
      tries = 0; bloccato = false; linoStato = "ascolta"; farfalle = [];
      p = boards[round];
      disegnaPrompt();
      costruisciGriglia();
      aggiornaProg();
      ctx.aggiornaHud(round, total);
      ctx.feedback("");
      annuncia(ctx, "Trova le coppie di figura e parola: tocca due carte.");
    }
    function avanza() {
      if (finita) return;
      if (round + 1 >= total) {
        finita = true;
        ctx.apriRisultato({ icona: "🦋", titolo: "Il prato è fiorito!", corrette, total, aiuti, unita: ctx.unit, momento: ctx.momento });
        return;
      }
      round++;
      nuovoRound();
    }
    function aggiorna(dt) {
      tempo += dt;
      farfalle.forEach(f => { f.t += dt; f.y -= dt * 18; f.x += Math.sin(f.t * 3) * dt * 40; });
    }
    function disegna() {
      if (!canvas || !D) return;
      const cssW = canvas.clientWidth || (wrap && wrap.clientWidth) || W;
      const cssH = Math.max(140, Math.round(cssW * (H / W)));
      canvas.style.height = cssH + "px";
      const dim = MS ? MS.dimensiona(canvas, cssW, cssH) : null;
      if (!dim || !dim.ctx) return;
      const g = dim.ctx;
      const k = cssW / W;
      g.save(); g.scale(k, k);
      sfondo(g, W, H, D, worldId, prefs, tempo);
      // fiori
      for (let i = 0; i < 9; i++) {
        const x = 70 + i * 104, y = 248 + (i % 3) * 14;
        g.fillStyle = ["#FFB3BE", "#FFD23F", "#FFFFFF", "#C7B6F0"][i % 4];
        for (let p2 = 0; p2 < 5; p2++) {
          const a = (Math.PI * 2 * p2) / 5;
          g.beginPath(); g.ellipse(x + Math.cos(a) * 8, y + Math.sin(a) * 8, 7, 5, a, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = "#FFB347"; g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill();
      }
      // farfalle
      farfalle.forEach(f => {
        const flap = prefs.ridotto ? 0.6 : Math.abs(Math.sin(f.t * 9));
        g.fillStyle = f.col;
        g.save(); g.translate(f.x, f.y);
        g.beginPath(); g.ellipse(-10, 0, 12 * (0.4 + flap), 9, -0.4, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(10, 0, 12 * (0.4 + flap), 9, 0.4, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#3A2A1C"; g.fillRect(-2, -8, 4, 16);
        g.restore();
      });
      D.lino(g, W * 0.5, 286, 0.72, { stato: linoStato, t: tempo, fase: prefs.ridotto ? 0 : tempo * 8 });
      g.restore();
    }
    function smonta() {
      if (distrutto) return;
      distrutto = true;
      timers.clear();
      if (loop) loop.stop();
    }
    if (MS) loop = MS.creaLoop({ aggiorna, disegna, autoAvvia: true });
    else { try { disegna(); } catch (e) { /* niente */ } }
    ctx.impostaControllo({
      pausa() { if (loop) loop.pausa(); },
      riprendi() { if (loop) loop.riprendi(); },
      ripeti() { if (p && scoperte.length) { const c = carte[scoperte[0]]; if (c) ctx.parla(c.parola.toLowerCase(), { group: "parole" }); } },
      smonta
    });
    nuovoRound();
    return smonta;
  }

  S.registra({
    id: "memory", nome: "Il Memory del Prato", icona: "🦋",
    desc: "Abbina figura e parola: ogni coppia fa sbocciare una farfalla.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["riconosco", "occhio", "costruisco"],
    abilita: ["ME", "VE", "PA"], contenuti: ["sillaba", "parola", "immagine"], a11y: A11Y_TOUCH,
    rounds: 2, monta: montaMemory
  });

  /* ======================================================================
     6. TELAIO — «Il Telaio delle Lettere»
     Scrivi con la tastiera fisica o con quella su schermo: ogni lettera
     giusta cuce un filo luminoso nel tessuto.
     ====================================================================== */
  function normalizzaTelaio(p) {
    const o = Object.assign({}, p);
    const testo = String(o.testo || o.target || o.parola || o.frase || o.say || "").trim();
    const pulito = testo.replace(/[.!?]+$/, "");
    const frase = !!(o.frase || /\s/.test(pulito));
    return {
      testo: pulito,
      say: String(o.say || pulito),
      frase,
      gruppo: frase ? "frasi" : o.gruppo === "syl" ? "syl" : "parole",
      img: o.img || null,
      emo: o.emo || null,
      etichetta: o.etichetta || (frase ? "frase" : "parola"),
      abilita: o.abilita || (frase ? ["SC", "FR"] : ["SC", "GR"]),
      chiave: o.chiave || null,
      consegna: o.consegna || (frase ? "Scrivi la frase una lettera dopo l'altra: ogni lettera giusta cuce un filo." : o.gruppo === "syl" ? "Ascolta e scrivi il suono." : "Scrivi la parola una lettera dopo l'altra: ogni lettera giusta cuce un filo.")
    };
  }
  function proveTelaio(ctx) {
    if (ctx.prove && ctx.prove.length) return ctx.prove.map(normalizzaTelaio);
    const c = ctx.content || {};
    const out = [];
    if (ctx.opts && ctx.opts.testo) out.push(normalizzaTelaio({ testo: ctx.opts.testo, frase: ctx.opts.frase }));
    if (!out.length && ctx.opts && ctx.opts.area === "frasi" && typeof LEVELS !== "undefined") {
      LEVELS.slice(0, 3).forEach(l => out.push(normalizzaTelaio({ testo: l.sentence, frase: true, say: l.sentence, abilita: ["SC", "FR"], chiave: "frase-" + l.id })));
    }
    if (!out.length) {
      (c.parole && c.parole.length ? c.parole : []).forEach(w => out.push(normalizzaTelaio({ testo: w.testo || w.parola, img: w.img || null, emo: w.emo || null, say: w.testo || w.parola })));
    }
    if (!out.length) out.push(normalizzaTelaio({ testo: "gatto", emo: "🐱" }), normalizzaTelaio({ testo: "casa", emo: "🏠" }));
    const total = Math.max(1, Number(ctx.opts && ctx.opts.rounds) || ctx.total || 3);
    return out.slice(0, total);
  }

  function montaTelaio(ctx) {
    const D = window.AvventuraDisegno || null;
    const MS = window.AvventuraMotoreScena || null;
    const A11Y = window.AvventuraMotoreA11y || null;
    const FX = window.AvventuraMotoreFeedback || null;
    const prefs = prefsDi();
    const host = ctx.host;
    const worldId = (ctx.world && ctx.world.id) || "D";
    const pal = D ? D.palette(worldId) : { accento: "#FF8A00" };
    const prove = proveTelaio(ctx);
    const total = prove.length;
    const W = 960, H = 330;
    let round = 0, p = null, tries = 0, bloccato = false, finita = false, corrette = 0, aiuti = 0;
    let scritte = [], tempo = 0, cucitura = 0, particelle = [], linoStato = "ascolta";
    let canvas = null, wrap = null, progEl = null, promptEl = null, slotsBox = null, tastieraBox = null;
    let loop = null, distrutto = false;
    const timers = dopoLista(ctx.host);
    host.innerHTML = `<div class="av-scene-archetipo av-scene-telaio">
      <div class="av-corsa-head">
        <p class="av-corsa-story">${esc(ctx.sottotitolo || "Scrivi sul telaio di Volpe Fiamma: ogni lettera giusta cuce un filo luminoso.")}</p>
        <div class="av-corsa-tools">
          <button class="av-say-btn" type="button" data-riprova>🔊 Riascolta</button>
          <span class="av-chip" data-prog></span>
        </div>
      </div>
      <div class="av-corsa-wrap">
        <canvas class="av-arch-canvas av-telaio-canvas" role="img" aria-label="Un telaio di legno con fili luminosi"></canvas>
        <div class="av-arch-prompt" data-prompt></div>
        <div class="av-telaio-slots" data-slots aria-label="Lettere da scrivere"></div>
        <button class="btn ghost small" data-toggle-keys aria-expanded="true">⌨ Nascondi tastiera</button><div class="av-telaio-keys" data-keys role="group" aria-label="Tastiera sullo schermo"></div>
        <div class="av-arch-row">
          <button class="btn ghost small" type="button" data-indietro>⌫ Cancella</button>
          <span class="av-telaio-note">Puoi usare anche la tastiera del computer.</span>
        </div>
      </div>
    </div>`;
    wrap = host.querySelector(".av-corsa-wrap");
    canvas = host.querySelector(".av-telaio-canvas");
    promptEl = host.querySelector("[data-prompt]");
    slotsBox = host.querySelector("[data-slots]");
    tastieraBox = host.querySelector("[data-keys]");
    const toggle = host.querySelector("[data-toggle-keys]");
    toggle.onclick = () => {
      tastieraBox.hidden = !tastieraBox.hidden;
      toggle.setAttribute("aria-expanded", String(!tastieraBox.hidden));
      toggle.textContent = tastieraBox.hidden ? "⌨ Mostra tastiera" : "⌨ Nascondi tastiera";
    };
    progEl = host.querySelector("[data-prog]");
    const riprova = host.querySelector("[data-riprova]");
    const indietro = host.querySelector("[data-indietro]");
    if (riprova) riprova.onclick = () => { if (p && !bloccato) parlaProva(ctx, { tipo: p.frase ? "frase" : p.gruppo === "syl" ? "sillaba" : "parola", frase: p.frase ? p.testo : null, say: p.say, parole: p.testo.split(/\s+/) }); };
    if (indietro) indietro.onclick = () => { if (!bloccato && !finita && scritte.length) { scritte.pop(); disegnaSlots(); } };

    function aggiornaProg() { if (progEl) progEl.textContent = `${p && p.frase ? "Frase" : p?.gruppo === "syl" ? "Suono" : "Parola"} ${Math.min(total, round + 1)}/${total} · ✨ ${corrette}`; }
    function disegnaPrompt() {
      if (!promptEl) return;
      const corpo = FigureCAA.prova(p);
      promptEl.innerHTML = `${corpo}<p class="av-arch-q">${esc(p.consegna)}</p>`;
    }
    function disegnaSlots() {
      slotsBox.innerHTML = "";
      const target = p ? p.testo : "";
      for (let i = 0; i < target.length; i++) {
        const ch = target[i];
        if (ch === " ") {
          const sp = document.createElement("span");
          sp.className = "av-slot-box" + (i < scritte.length ? " filled" : i === scritte.length ? " current" : "");
          sp.textContent = "␣";
          sp.setAttribute("aria-label", "Spazio");
          slotsBox.appendChild(sp);
          continue;
        }
        const b = document.createElement("span");
        const fatta = i < scritte.length;
        b.className = "av-slot-box av-telaio-box" + (fatta ? " filled" : "") + (i === scritte.length ? " current" : "");
        b.textContent = fatta ? maiusc(scritte[i]) : "";
        b.setAttribute("aria-label", fatta ? `Lettera ${i + 1}: ${scritte[i]}` : `Lettera ${i + 1}, vuota`);
        slotsBox.appendChild(b);
      }
    }
    function disegnaTastiera() {
      tastieraBox.innerHTML = "";
      VoloDita.tastiera(tastieraBox, digita, p.testo.replace(/[’‘]/g, "'"));
    }
    function nuovoRound() {
      tries = 0; bloccato = false; scritte = []; cucitura = 0; linoStato = "ascolta";
      p = prove[round];
      disegnaPrompt();
      disegnaSlots();
      disegnaTastiera();
      aggiornaProg();
      ctx.aggiornaHud(round, total);
      ctx.feedback("");
      parlaProva(ctx, { tipo: p.frase ? "frase" : p.gruppo === "syl" ? "sillaba" : "parola", frase: p.frase ? p.testo : null, say: p.say, parole: p.testo.split(/\s+/) });
      annuncia(ctx, p.consegna);
    }
    function digita(ch) {
      if (bloccato || finita || !p) return;
      const target = p.testo;
      const atteso = target[scritte.length];
      if (atteso == null) return;
      if (norm(ch) === norm(atteso)) {
        scritte.push(atteso);
        if(total===1)host.passoVariante?.(true,{testo:p.testo});
        ctx.riproduci("av-pop");
        if (atteso !== " ") ctx.parla(atteso.toLowerCase(), { group: "syl" });
        disegnaSlots();
        if (scritte.length >= target.length) completa();
      } else {
        tries++;
        ctx.riproduci("av-softno");
        if(total===1)host.passoVariante?.(false);
        const cur = slotsBox.querySelector(".current");
        if (cur) shake(cur);
        ctx.feedback("Quasi! Questa lettera non è quella giusta: ascolta di nuovo e riprova.", true);
        annuncia(ctx, "Quasi! Riprova con un'altra lettera.");
      }
    }
    function completa() {
      bloccato = true; cucitura = 0.001; linoStato = "festa";
      ctx.evidenzia(AvventuraEvidenze.daTentativi(tries + 1, { abilita: p.abilita || (p.frase ? ["SC", "FR"] : ["SC", "GR"]), contenuto: contenutoDi(p) }));
      if (tries === 0) corrette++; else aiuti++;
      ctx.riproduci("av-chime");
      if (FX) FX.emetti(wrap, "medio", { x: 0.5, y: 0.4, colore: pal.accento, suono: false });
      ctx.feedback(`Filo d'oro completato: ${p.testo} ✨`, false);
      if (p.frase) ctx.parlaFrase(p.testo, p.testo.split(/\s+/));
      else ctx.parla(p.say.toLowerCase(), { group: p.gruppo });
      aggiornaProg();
      timers.push(avanza, 1500);
    }
    function avanza() {
      if (finita) return;
      if (round + 1 >= total) {
        finita = true;
        ctx.apriRisultato({ icona: "🧵", titolo: "Il telaio brilla!", corrette, total, aiuti, unita: ctx.unit, momento: ctx.momento });
        return;
      }
      round++;
      nuovoRound();
    }
    function aggiorna(dt) {
      tempo += dt;
      if (cucitura > 0) cucitura = Math.min(1, cucitura + dt * 0.7);
    }
    function disegna() {
      if (!canvas || !D) return;
      const cssW = canvas.clientWidth || (wrap && wrap.clientWidth) || W;
      const cssH = Math.max(150, Math.round(cssW * (H / W)));
      canvas.style.height = cssH + "px";
      const dim = MS ? MS.dimensiona(canvas, cssW, cssH) : null;
      if (!dim || !dim.ctx) return;
      const g = dim.ctx;
      const k = cssW / W;
      g.save(); g.scale(k, k);
      sfondo(g, W, H, D, worldId, prefs, tempo);
      // telaio
      g.fillStyle = "#8A5A30"; D.arrotonda(g, 210, 66, 540, 24, 8); g.fill();
      D.arrotonda(g, 210, 248, 540, 24, 8); g.fill();
      g.fillStyle = "#A86B3C"; D.arrotonda(g, 198, 54, 24, 226, 8); g.fill(); D.arrotonda(g, 738, 54, 24, 226, 8); g.fill();
      // trama del tessuto
      const len = p ? p.testo.length : 0;
      const prog = len ? scritte.length / len : 0;
      g.fillStyle = "rgba(255,255,255,.5)"; D.arrotonda(g, 240, 92, 480, 154, 10); g.fill();
      for (let i = 0; i < 9; i++) {
        g.strokeStyle = "rgba(138,90,48,.25)"; g.lineWidth = 2;
        g.beginPath(); g.moveTo(250 + i * 58, 94); g.lineTo(250 + i * 58, 244); g.stroke();
      }
      // filo luminoso cucito in proporzione
      if (prog > 0) {
        g.strokeStyle = "#FFD23F"; g.lineWidth = 6; g.lineCap = "round";
        g.beginPath(); g.moveTo(248, 170);
        g.lineTo(248 + 464 * prog, 170); g.stroke();
        const px = 248 + 464 * prog;
        D.macchiaLuce(g, px, 170, 42, "rgba(255,220,120,.8)");
      }
      // ago
      const ax = 250 + 464 * (cucitura > 0 ? cucitura : prog + 0.02);
      g.save(); g.translate(ax, 130); g.rotate(-0.5);
      g.strokeStyle = "#D8DEE8"; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 62); g.stroke();
      g.fillStyle = "#FF8A00"; g.beginPath(); g.arc(0, 0, 7, 0, Math.PI * 2); g.fill();
      g.restore();
      // volpe fiamma
      g.fillStyle = "#E86A3A"; D.arrotonda(g, 96, 214, 74, 62, 16); g.fill();
      g.fillStyle = "#FFB347"; g.beginPath(); g.arc(118, 200, 30, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(94, 180); g.lineTo(100, 214); g.lineTo(122, 196); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(142, 180); g.lineTo(136, 214); g.lineTo(114, 196); g.closePath(); g.fill();
      g.fillStyle = "#3A2A1C"; g.beginPath(); g.arc(108, 198, 3, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(130, 198, 3, 0, Math.PI * 2); g.fill();
      D.lino(g, 850, 300, 0.72, { stato: linoStato, t: tempo, fase: prefs.ridotto ? 0 : tempo * 8 });
      g.restore();
    }
    function onKey(e) {
      if (distrutto || finita) return;
      if (ctx.inPausa && ctx.inPausa()) return;
      if (e.key === "Escape" || e.key === "Tab" || e.isComposing || (e.key === " " && e.target.matches?.("button:focus-visible"))) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target && e.target.closest && e.target.closest("input, textarea, select")) return;
      if (e.key === "Backspace") { e.preventDefault(); e.stopPropagation(); if (!bloccato && scritte.length) { scritte.pop(); disegnaSlots(); } return; }
      if (e.key === "Enter") return;
      if (e.key.length !== 1) return;
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) digita(e.key);
    }
    document.addEventListener("keydown", onKey, true);
    if (MS) loop = MS.creaLoop({ aggiorna, disegna, autoAvvia: true });
    else { try { disegna(); } catch (e) { /* niente */ } }
    function smonta() {
      if (distrutto) return;
      distrutto = true;
      timers.clear();
      if (loop) loop.stop();
      document.removeEventListener("keydown", onKey, true);
    }
    ctx.impostaControllo({
      pausa() { if (loop) loop.pausa(); },
      riprendi() { if (loop) loop.riprendi(); },
      ripeti() { if (p && !bloccato) parlaProva(ctx, { tipo: p.frase ? "frase" : p.gruppo === "syl" ? "sillaba" : "parola", frase: p.frase ? p.testo : null, say: p.say, parole: p.testo.split(/\s+/) }); },
      smonta
    });
    nuovoRound();
    return smonta;
  }

  S.registra({
    id: "telaio", nome: "Il Telaio delle Lettere", icona: "🧵",
    desc: "Scrivi la parola o la frase sul telaio: ogni lettera giusta cuce un filo luminoso.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["scrivo", "costruisco"],
    abilita: ["SC", "GR", "FR"], contenuti: ["lettera", "sillaba", "parola", "frase"], a11y: A11Y_TOUCH,
    rounds: 3, monta: montaTelaio
  });

  /* ======================================================================
     7. TEATRO — «Il Teatro delle Storie»
     Dirigi la scena: scegli la battuta mancante o rimetti in ordine le
     battute; il sipario si apre e gli attori recitano.
     ====================================================================== */
  function shuffleLocale(a) {
    const arr = a.slice();
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  }
  function proveDaStoria(index) {
    if (typeof STORYBOOKS === "undefined" || typeof LEVELS === "undefined") return [];
    const story = STORYBOOKS[index];
    if (!story) return [];
    const base = LEVELS[story.fillLevel - 1];
    const order = LEVELS[story.orderLevel - 1];
    const out = [];
    if (base) {
      const parole = base.sentence.replace(/[.!?]$/, "").split(/\s+/);
      const idx = parole.findIndex(w => { const cw = norm(w).replace(/[.,!?;:]/g, ""); return cw === norm(story.missing) || cw.endsWith("'" + norm(story.missing)); });
      const i = idx >= 0 ? idx : Math.max(0, parole.length - 1);
      const giusta = parole[i];
      const finti = ["gatto", "fiore", "scuola", "palla", "pane", "sole"].filter(w => norm(w) !== norm(giusta)).slice(0, 3);
      out.push({
        modo: "battuta", frase: base.sentence, parole, mancanteIndice: i, target: giusta,
        opzioni: shuffleLocale([giusta].concat(shuffleLocale(finti))), say: base.sentence,
        abilita: ["FR", "PR"], chiave: "storia-" + index + "-battuta"
      });
    }
    if (order) {
      const parole2 = order.sentence.replace(/[.!?]$/, "").split(/\s+/);
      out.push({
        modo: "ordina", frase: order.sentence, parole: parole2, target: order.sentence, say: order.sentence,
        abilita: ["FR", "PR"], chiave: "storia-" + index + "-ordina"
      });
    }
    return out;
  }
  function proveTeatro(ctx) {
    if (ctx.prove && ctx.prove.length) {
      return ctx.prove.map(p => {
        const o = Object.assign({}, p);
        const parole = (Array.isArray(o.parole) && o.parole.length ? o.parole : String(o.frase || o.testo || "").replace(/[.!?]$/, "").split(/\s+/)).map(String);
        const frase = String(o.frase || parole.join(" "));
        const modo = o.modo || (o.mancante != null || o.mancanteIndice != null || (Array.isArray(o.opzioni) && o.opzioni.length) ? "battuta" : "ordina");
        if (modo === "battuta") {
          let idx = Number.isInteger(o.mancanteIndice) ? o.mancanteIndice : -1;
          if (idx < 0) { const b = norm(o.mancante || ""); idx = parole.findIndex(w => { const cw = norm(w).replace(/[.,!?;:]/g, ""); return b && (cw === b || cw.endsWith("'" + b)); }); }
          if (idx < 0) idx = Math.max(0, parole.length - 1);
          const giusta = o.target || parole[idx];
          let opzioni = Array.isArray(o.opzioni) ? o.opzioni.map(String) : [];
          if (!opzioni.length) {
            const finti = ["gatto", "fiore", "scuola", "palla", "pane", "sole"].filter(w => norm(w) !== norm(giusta)).slice(0, 3);
            opzioni = shuffleLocale([giusta].concat(shuffleLocale(finti)));
          } else if (!opzioni.some(x => norm(x) === norm(giusta))) opzioni.push(giusta);
          return { modo, frase, parole, mancanteIndice: idx, target: giusta, opzioni: shuffleLocale(opzioni), say: o.say || frase, abilita: o.abilita || ["FR", "PR"], chiave: o.chiave || null };
        }
        return { modo: "ordina", frase, parole, target: frase, say: o.say || frase, abilita: o.abilita || ["FR", "PR"], chiave: o.chiave || null };
      });
    }
    if (Array.isArray(ctx.prove) && ctx.prove.length === 0 && ctx.opts && ctx.opts.storia != null) return proveDaStoria(Number(ctx.opts.storia));
    const out = [];
    if (typeof STORYBOOKS !== "undefined") {
      if (ctx.opts && ctx.opts.storia != null) {
        const due = proveDaStoria(Number(ctx.opts.storia));
        due.forEach(x => out.push(x));
      } else {
        for (let i = 0; i < STORYBOOKS.length; i++) {
          const due = proveDaStoria(i);
          due.forEach(x => out.push(x));
        }
      }
    }
    if (!out.length) {
      out.push({ modo: "battuta", frase: "Il gatto beve il latte", parole: ["Il", "gatto", "beve", "il", "latte"], mancanteIndice: 4, target: "latte", opzioni: ["latte", "pane", "sole", "casa"], abilita: ["FR", "PR"] });
      out.push({ modo: "ordina", frase: "La mamma lava i piatti", parole: ["La", "mamma", "lava", "i", "piatti"], target: "La mamma lava i piatti", abilita: ["FR", "PR"] });
    }
    const total = Math.max(1, Number(ctx.opts && ctx.opts.rounds) || ctx.total || 4);
    return out.slice(0, total);
  }

  function montaTeatro(ctx) {
    const D = window.AvventuraDisegno || null;
    const MS = window.AvventuraMotoreScena || null;
    const A11Y = window.AvventuraMotoreA11y || null;
    const FX = window.AvventuraMotoreFeedback || null;
    const prefs = prefsDi();
    const host = ctx.host;
    const worldId = (ctx.world && ctx.world.id) || "F";
    const pal = D ? D.palette(worldId) : { accento: "#E86A7A" };
    const prove = proveTeatro(ctx);
    const total = prove.length;
    const W = 960, H = 360;
    let round = 0, p = null, tries = 0, bloccato = false, finita = false, corrette = 0, aiuti = 0;
    let sipario = 0, tempo = 0, messi = [], paroleUsate = [], bottoni = [];
    let canvas = null, wrap = null, progEl = null, promptEl = null, panelBox = null;
    let loop = null, distrutto = false;
    const timers = dopoLista(ctx.host);

    host.innerHTML = `<div class="av-scene-archetipo av-scene-teatro">
      <div class="av-corsa-head">
        <p class="av-corsa-story">${esc(ctx.sottotitolo || "Sul palcoscenico del Castello la storia aspetta il regista: scegli la battuta o rimetti in ordine le parole.")}</p>
        <div class="av-corsa-tools">
          <button class="av-say-btn" type="button" data-riprova>🔊 Riascolta</button>
          <span class="av-chip" data-prog></span>
        </div>
      </div>
      <div class="av-corsa-wrap">
        <canvas class="av-arch-canvas av-teatro-canvas" role="img" aria-label="Il palcoscenico del Castello con Lino e il Gufo"></canvas>
        <div class="av-arch-prompt" data-prompt></div>
        <div class="av-corsa-lanes" data-panel></div>
      </div>
    </div>`;
    wrap = host.querySelector(".av-corsa-wrap");
    canvas = host.querySelector(".av-teatro-canvas");
    promptEl = host.querySelector("[data-prompt]");
    panelBox = host.querySelector("[data-panel]");
    progEl = host.querySelector("[data-prog]");
    const riprova = host.querySelector("[data-riprova]");
    if (riprova) riprova.onclick = () => { if (p && !bloccato) parlaProva(ctx, p); };

    function aggiornaProg() { if (progEl) progEl.textContent = `Scena ${Math.min(total, round + 1)}/${total} · 🎭 ${corrette}`; }
    function parlaScena() {
      if (!p) return;
      if (p.modo === "battuta") ctx.sayTarget({ kind: "phrase", frase: { testo: p.frase } });
      else ctx.sayTarget({ kind: "phrase", frase: { testo: p.frase } });
    }
    function disegnaPrompt() {
      if (!promptEl) return;
      if (p.modo === "battuta") {
        const riga = p.parole.map((w, i) => i === p.mancanteIndice ? `<span class="av-ponte-blank">______</span>` : esc(w)).join(" ");
        promptEl.innerHTML = `<p class="av-ponte-phrase">${riga}</p><p class="av-arch-q">${esc("Quale battuta manca? Sceglila e gli attori la recitano.")}</p>`;
      } else {
        promptEl.innerHTML = `<p class="av-arch-q">${esc("Rimetti in ordine le parole della frase: tocca la parola giusta per ogni battuta.")}</p>`;
      }
      FigureCAA.scelta(promptEl, p.frase);
    }
    function disegnaPannello() {
      panelBox.innerHTML = "";
      bottoni = [];
      if (p.modo === "battuta") {
        const gruppo = baseBottoni("Scegli la parola che manca", p.opzioni.map((o, i) => ({
          val: i, testo: o, aria: `Battuta ${i + 1}: ${o}`, classe: "av-lane-btn"
        })), "av-corsa-btns av-bank av-" + (p.opzioni.length >= 4 ? "four" : "three"), i => scegli(Number(i)));
        if (gruppo) { panelBox.appendChild(gruppo); bottoni = Array.from(gruppo.querySelectorAll("button")); if (A11Y) A11Y.live(host); }
      } else {
        const ordine = p.parole.slice();
        // banco parole mescolate, tenendo traccia dell'indice corretto
        let banco = shuffleLocale(ordine.map((w, i) => ({ testo: w, i })));
        if (banco.length > 1 && banco.every((b, k) => b.i === k)) banco = banco.reverse();
        const linea = document.createElement("p");
        linea.className = "av-teatro-line";
        linea.dataset.line = "1";
        linea.setAttribute("aria-live", "polite");
        linea.innerHTML = `<span class="av-teatro-blank">Inizia la frase…</span>`;
        panelBox.appendChild(linea);
        const gruppo = baseBottoni("Scegli la parola da recitare", banco.map((b, i) => ({
          val: i, testo: b.testo, aria: `Parola: ${b.testo}`, classe: "av-lane-btn"
        })), "av-corsa-btns av-bank av-four", i => scegliParola(Number(i), banco));
        if (gruppo) {
          panelBox.appendChild(gruppo);
          bottoni = Array.from(gruppo.querySelectorAll("button"));
          gruppo.dataset.banco = JSON.stringify(banco);
          if (A11Y) A11Y.live(host);
        }
      }
    }
    function nuovoRound() {
      tries = 0; bloccato = false; sipario = 0; messi = []; paroleUsate = [];
      p = prove[round];
      disegnaPrompt();
      disegnaPannello();
      aggiornaProg();
      ctx.aggiornaHud(round, total);
      ctx.feedback("");
      parlaScena();
      annuncia(ctx, p.modo === "battuta" ? "Quale battuta manca? Sceglila." : "Rimetti in ordine le parole della frase.");
    }
    function scegli(i) {
      if (bloccato || finita) return;
      const val = p.opzioni[i];
      if (val == null) return;
      if (norm(val) === norm(p.target)) {
        bloccato = true; sipario = 0.001;
        ctx.evidenzia(AvventuraEvidenze.daTentativi(tries + 1, { abilita: p.abilita || ["FR", "PR"], contenuto: contenutoDi(p, { mancante: val }) }));
        if (tries === 0) corrette++; else aiuti++;
        ctx.riproduci("av-chime");
        if (FX) FX.emetti(wrap, "medio", { x: 0.5, y: 0.5, colore: pal.accento, suono: false });
        ctx.feedback(`Sipario! ${p.frase}`, false);
        if (bottoni[i]) bottoni[i].classList.add("av-correct");
        bottoni.forEach(b => { b.disabled = true; });
        parlaScena();
        aggiornaProg();
        timers.push(avanza, 1600);
      } else {
        tries++;
        ctx.riproduci("av-softno");
        if (bottoni[i]) { bottoni[i].classList.add("av-wrong"); bottoni[i].disabled = true; }
        ctx.feedback("Quasi! Questa battuta non c'entra: ascolta la frase e riprova.", true);
        annuncia(ctx, "Quasi! Prova con un'altra parola.");
      }
    }
    function scegliParola(indice, banco) {
      if (bloccato || finita) return;
      const item = banco[indice];
      if (!item || item.usato) return;
      const atteso = p.parole[messi.length];
      if (norm(item.testo) === norm(atteso)) {
        item.usato = true;
        messi.push(atteso);
        if (bottoni[indice]) bottoni[indice].disabled = true;
        ctx.riproduci("av-pick");
        ctx.parla(String(atteso).toLowerCase(), { group: "parole" });
        const linea = panelBox.querySelector("[data-line]");
        if (linea) linea.textContent = messi.join(" ") + (messi.length >= p.parole.length ? "." : " …");
        if (messi.length >= p.parole.length) completaOrdina();
      } else {
        tries++;
        ctx.riproduci("av-softno");
        if(total===1)host.passoVariante?.(false);
        if (bottoni[indice]) shake(bottoni[indice]);
        ctx.feedback("Quasi! Questa parola viene dopo: ascolta la frase e riprova.", true);
      }
    }
    function completaOrdina() {
      bloccato = true; sipario = 0.001;
      ctx.evidenzia(AvventuraEvidenze.daTentativi(tries + 1, { abilita: p.abilita || ["FR", "PR"], contenuto: contenutoDi(p) }));
      if (tries === 0) corrette++; else aiuti++;
      ctx.riproduci("av-chime");
      if (FX) FX.emetti(wrap, "medio", { x: 0.5, y: 0.5, colore: pal.accento, suono: false });
      ctx.feedback(`Sipario! ${p.frase}`, false);
      bottoni.forEach(b => { b.disabled = true; });
      parlaScena();
      aggiornaProg();
      timers.push(avanza, 1600);
    }
    function avanza() {
      if (finita) return;
      if (round + 1 >= total) {
        finita = true;
        ctx.apriRisultato({ icona: "🎭", titolo: "Applausi a teatro!", corrette, total, aiuti, unita: ctx.unit, momento: ctx.momento });
        return;
      }
      round++;
      nuovoRound();
    }
    function aggiorna(dt) {
      tempo += dt;
      if (sipario > 0) sipario = Math.min(1, sipario + dt * 0.8);
    }
    function disegna() {
      if (!canvas || !D) return;
      const cssW = canvas.clientWidth || (wrap && wrap.clientWidth) || W;
      const cssH = Math.max(160, Math.round(cssW * (H / W)));
      canvas.style.height = cssH + "px";
      const dim = MS ? MS.dimensiona(canvas, cssW, cssH) : null;
      if (!dim || !dim.ctx) return;
      const g = dim.ctx;
      const k = cssW / W;
      g.save(); g.scale(k, k);
      // sala del teatro
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#2A1F45"); bg.addColorStop(0.65, "#3F2F5E"); bg.addColorStop(1, "#2A1F3A");
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      // assi del palco
      g.fillStyle = "#8A5A30"; D.arrotonda(g, 0, 268, W, 92, 6); g.fill();
      g.strokeStyle = "rgba(58,42,28,.4)"; g.lineWidth = 2;
      for (let x = 0; x < W; x += 70) { g.beginPath(); g.moveTo(x, 270); g.lineTo(x + 20, H); g.stroke(); }
      // fondale
      g.fillStyle = "#6E4AA8"; D.arrotonda(g, 230, 60, 500, 214, 14); g.fill();
      if (p && p.modo === "battuta") {
        D.testo(g, p.parole.map((w, i) => i === p.mancanteIndice ? "____" : w).join(" "), 480, 130, { size: 22, colore: "#FFF6E8" });
      } else if (p) {
        D.testo(g, messi.length ? messi.join(" ") : p.frase, 480, 130, { size: 20, colore: "#FFF6E8" });
      }
      // tende
      const apertura = sipario * 170;
      g.fillStyle = "#B03A4A";
      D.arrotonda(g, -40 - apertura, 20, 270, 260, 18); g.fill();
      D.arrotonda(g, W - 230 + apertura, 20, 270, 260, 18); g.fill();
      g.fillStyle = "#E86A7A";
      D.arrotonda(g, 0, 20, 40, 260, 10); g.fill();
      // attori
      D.gufo(g, 300, 268, 1.05, tempo);
      D.lino(g, 640, 282, 0.86, { stato: sipario > 0 ? "festa" : "ascolta", t: tempo, fase: prefs.ridotto ? 0 : tempo * 8 });
      // luci
      D.macchiaLuce(g, 480, 250, 240, "rgba(255,236,170,.30)");
      if (!prefs.ridotto) {
        for (let i = 0; i < 5; i++) D.lucciola(g, 150 + i * 170, 50 + Math.sin(tempo + i) * 14, 2.4, "#FFE9A0", 0.7);
      }
      g.restore();
    }
    function onKey(e) {
      if (distrutto || bloccato || finita) return;
      if (ctx.inPausa && ctx.inPausa()) return;
      if (e.key === "r" || e.key === "R") { e.preventDefault(); if (p && !bloccato) parlaScena(); return; }
      const n = Number(e.key) - 1;
      if (n >= 0 && n < bottoni.length) { e.preventDefault(); if (bottoni[n] && !bottoni[n].disabled) bottoni[n].click(); }
    }
    document.addEventListener("keydown", onKey, true);
    if (MS) loop = MS.creaLoop({ aggiorna, disegna, autoAvvia: true });
    else { try { disegna(); } catch (e) { /* niente */ } }
    function smonta() {
      if (distrutto) return;
      distrutto = true;
      timers.clear();
      if (loop) loop.stop();
      document.removeEventListener("keydown", onKey, true);
    }
    ctx.impostaControllo({
      pausa() { if (loop) loop.pausa(); },
      riprendi() { if (loop) loop.riprendi(); },
      ripeti() { if (p && !bloccato) parlaScena(); },
      smonta
    });
    nuovoRound();
    return smonta;
  }

  S.registra({
    id: "teatro", nome: "Il Teatro delle Storie", icona: "🎭",
    desc: "Dirigi la storia: scegli la battuta mancante o riordina le parole, e il sipario si apre.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["leggo", "verifica"],
    abilita: ["FR", "PR", "PA"], contenuti: ["frase", "parola", "storia"], a11y: A11Y_TOUCH,
    rounds: 4, monta: montaTeatro
  });

  /* ======================================================================
     8. SFIDA — «La Sfida dei 4 Giochi»
     Serie di prove in un unico luogo (scelta, conteggio, lacuna,
     composizione, frase): Esercizi, Verifica del capitolo, Viaggio.
     ====================================================================== */
  function proveSfidaDaContenuti(ctx) {
    const c = ctx.content || {};
    const sillabe = (c.sillabe && c.sillabe.length ? c.sillabe : ["MA", "ME", "MI", "MO", "PA", "PE"]).map(maiusc);
    const parole = (c.parole && c.parole.length ? c.parole : []).filter(w => w && (w.testo || w.parola)).map(w => ({
      testo: String(w.testo || w.parola),
      sillabe: (w.sillabe && w.sillabe.length ? w.sillabe : sillabeDi(w.testo || w.parola)).map(String),
      img: w.img || null, emo: w.emo || null
    }));
    if (parole.length < 3) {
      parole.push({ testo: "GATTO", sillabe: ["GAT", "TO"], emo: "🐱" }, { testo: "CASA", sillabe: ["CA", "SA"], emo: "🏠" }, { testo: "SOLE", sillabe: ["SO", "LE"], emo: "☀️" }, { testo: "PANE", sillabe: ["PA", "NE"], emo: "🍞" });
    }
    const suoni = (c.suoni && c.suoni.length ? c.suoni : []).slice();
    const out = [];
    function distrattSill(t, n) {
      const altri = mescola(uniq(sillabe).filter(x => maiusc(x) !== maiusc(t))).slice(0, n);
      while (altri.length < n) {
        const r = ["MA", "ME", "MI", "MO", "PA", "PE", "SO", "LA", "NE", "TO"].find(x => maiusc(x) !== maiusc(t) && !altri.includes(x));
        if (!r) break;
        altri.push(r);
      }
      return altri;
    }
    const s1 = sillabe[0];
    out.push({ tipo: "scelta", target: s1, opzioni: mescola([s1].concat(distrattSill(s1, 3))), say: s1, gruppo: "syl", consegna: "Ascolta la sillaba e scegli quella giusta.", abilita: ["AS", "GR"] });
    const p0 = parole[0];
    out.push({ tipo: "conta", parola: p0.testo, sillabe: p0.sillabe, say: p0.testo, img: p0.img, emo: p0.emo, consegna: "Ascolta la parola e conta le sillabe.", abilita: ["ME", "SI"] });
    const p1 = parole[1] || p0;
    const idx1 = Math.max(0, p1.sillabe.length - 1);
    out.push({ tipo: "lacuna", lacunaFrase: false, target: p1.testo, targetPezzo: p1.sillabe[idx1], parti: p1.sillabe, mancanteIndice: idx1, say: p1.testo, opzioni: mescola([p1.sillabe[idx1]].concat(distrattSill(p1.sillabe[idx1], 3))), img: p1.img, emo: p1.emo, consegna: "Quale sillaba manca? Scegli il pezzo giusto.", abilita: ["SI", "PA"] });
    out.push({ tipo: "componi", target: p1.testo, parti: p1.sillabe, distrattori: distrattSill(p1.sillabe.join(""), 3), say: p1.testo, gruppo: "parole", consegna: "Metti in ordine le sillabe e componi la parola.", abilita: ["SI", "PA"] });
    if (suoni.length) {
      const s = suoni[0];
      out.push({ tipo: "suono", target: maiusc(s.sound), parola: s.word, say: s.word, opzioni: mescola(uniq([maiusc(s.sound)].concat((s.wrong || []).map(maiusc)))).slice(0, 4), consegna: "Ascolta la parola e scegli la grafia giusta.", abilita: ["GR"] });
    }
    const p2 = parole[2] || p0;
    const optsImg = mescola([p2.testo].concat(mescola(parole.filter(w => norm(w.testo) !== norm(p2.testo)).slice(0, 3).map(w => w.testo))));
    out.push({ tipo: "immagine", parola: p2.testo, target: maiusc(p2.testo), img: p2.img, emo: p2.emo, opzioni: optsImg.map(maiusc), consegna: "Guarda l'immagine e scegli la parola.", abilita: ["PA", "VE"] });
    if (c.frasi && c.frasi.length) {
      const f = c.frasi[0];
      const testo = String(f.testo || "");
      out.push({ tipo: "frase", parole: testo.replace(/[.!?]$/, "").split(/\s+/), target: testo, say: testo, consegna: "Rimetti in ordine le parole della frase.", abilita: ["FR", "PR"] });
    } else {
      const p3 = parole[3] || p0;
      out.push({ tipo: "lacuna", lacunaFrase: false, target: p3.testo, targetPezzo: p3.sillabe[0], parti: p3.sillabe, mancanteIndice: 0, say: p3.testo, opzioni: mescola([p3.sillabe[0]].concat(distrattSill(p3.sillabe[0], 3))), img: p3.img, emo: p3.emo, consegna: "Quale sillaba manca? Scegli il pezzo giusto.", abilita: ["SI", "PA"] });
    }
    const s2 = sillabe[1] || sillabe[0];
    out.push({ tipo: "scelta", target: s2, opzioni: mescola([s2].concat(distrattSill(s2, 3))), say: s2, gruppo: "syl", consegna: "Ascolta e scegli la sillaba giusta.", abilita: ["AS", "ME"] });
    const total = Math.max(4, Math.min(8, Number(ctx.opts && ctx.opts.rounds) || ctx.total || 8));
    return out.slice(0, total);
  }
  function proveSfida(ctx) {
    if (ctx.prove && ctx.prove.length) {
      return ctx.prove.map(p => {
        const o = Object.assign({}, p);
        o.tipo = o.tipo || "scelta";
        o.abilita = o.abilita || ["AS", "GR"];
        if (!o.consegna) {
          o.consegna = o.tipo === "conta" ? "Conta le sillabe."
            : o.tipo === "lacuna" ? "Scegli il pezzo che manca."
              : o.tipo === "componi" ? "Metti in ordine i pezzi."
                : o.tipo === "frase" ? "Rimetti in ordine le parole della frase."
                  : o.tipo === "suono" ? "Ascolta la parola e scegli la grafia giusta."
                    : "Scegli la risposta giusta.";
        }
        if (o.tipo === "frase") {
          const parole = (Array.isArray(o.parole) && o.parole.length ? o.parole : String(o.frase || o.target || "").replace(/[.!?]$/, "").split(/\s+/)).map(String);
          return Object.assign({}, o, { tipo: "frase", parole, frase: String(o.frase || parole.join(" ")), target: String(o.target || o.frase || parole.join(" ")) });
        }
        if (o.tipo === "lacuna") {
          const np = normalizzaPonte(o, ctx);
          return Object.assign({}, o, {
            tipo: "lacuna", lacunaFrase: np.tipo === "frase",
            frase: np.frase || null, parole: np.parole || null, parti: np.parti || null,
            mancanteIndice: np.mancanteIndice, target: np.target, targetPezzo: np.targetPezzo || null,
            opzioni: np.opzioni, say: np.say || np.target
          });
        }
        if (o.tipo === "conta") {
          o.parola = String(o.parola || o.testo || o.target || "");
          o.sillabe = (Array.isArray(o.sillabe) && o.sillabe.length ? o.sillabe : sillabeDi(o.parola)).map(String);
          o.say = String(o.say || o.parola);
        }
        return o;
      });
    }
    return proveSfidaDaContenuti(ctx);
  }

  function montaSfida(ctx) {
    const D = window.AvventuraDisegno || null;
    const MS = window.AvventuraMotoreScena || null;
    const A11Y = window.AvventuraMotoreA11y || null;
    const FX = window.AvventuraMotoreFeedback || null;
    const prefs = prefsDi();
    const host = ctx.host;
    const worldId = (ctx.world && ctx.world.id) || "A";
    const pal = D ? D.palette(worldId) : { accento: "#FF8A00" };
    const prove = proveSfida(ctx);
    const total = prove.length;
    const W = 960, H = 360;
    let round = 0, p = null, tries = 0, bloccato = false, finita = false, corrette = 0, aiuti = 0;
    let colpi = 0, messi = [], banco = [], bottoni = [], tempo = 0, rimbalzo = 0, particelle = [], linoStato = "ascolta";
    let canvas = null, wrap = null, progEl = null, panelBox = null, promptEl = null;
    let loop = null, distrutto = false;
    const timers = dopoLista(ctx.host);

    host.innerHTML = `<div class="av-scene-archetipo av-scene-sfida">
      <div class="av-corsa-head">
        <p class="av-corsa-story">${esc(ctx.sottotitolo || "Un percorso di prove sempre diverse: ascolta, conta, completa e componi. Nessuno ti mette fretta.")}</p>
        <div class="av-corsa-tools">
          <button class="av-say-btn" type="button" data-riprova>🔊 Riascolta</button>
          <span class="av-chip" data-prog></span>
        </div>
      </div>
      <div class="av-corsa-wrap">
        <canvas class="av-arch-canvas av-sfida-canvas" role="img" aria-label="La radura delle sfide con Lino"></canvas>
        <div class="av-arch-prompt" data-prompt></div>
        <div class="av-corsa-lanes" data-panel></div>
      </div>
    </div>`;
    wrap = host.querySelector(".av-corsa-wrap");
    canvas = host.querySelector(".av-sfida-canvas");
    promptEl = host.querySelector("[data-prompt]");
    panelBox = host.querySelector("[data-panel]");
    progEl = host.querySelector("[data-prog]");
    const riprova = host.querySelector("[data-riprova]");
    if (riprova) riprova.onclick = () => { if (p && !bloccato) parlaSfida(); };

    function aggiornaProg() { if (progEl) progEl.textContent = `Prova ${Math.min(total, round + 1)}/${total} · ✨ ${corrette}`; }
    function parlaSfida() {
      if (!p) return;
      if(p.famiglia){speakSequence(p.famiglia.map(text=>({text:text.toLowerCase(),group:"syl"})));return}
      if (p.tipo === "frase") { ctx.sayTarget({ kind: "phrase", frase: { testo: p.frase || p.target } }); return; }
      if (p.tipo === "suono") { ctx.parla(String(p.parola || p.word || p.say || "").toLowerCase(), { group: "parole" }); return; }
      if (p.tipo === "conta" || p.tipo === "componi" || p.tipo === "immagine") { ctx.sayTarget({ kind: "word", word: p.say || p.parola || p.target }); return; }
      if (p.tipo === "lacuna") { if (p.lacunaFrase) ctx.parlaFrase(p.frase, p.parole); else ctx.sayTarget({ kind: "word", word: p.say || p.target }); return; }
      if (p.gruppo === "parole") ctx.sayTarget({ kind: "word", word: p.say || p.target });
      else ctx.sayTarget({ kind: "syllable", text: p.say || p.target });
    }
    function disegnaPrompt() {
      if (!promptEl) return;
      const corpo = p.gruppo === "syl" && !p.parola && !p.img ? "" : FigureCAA.prova(p);
      let extra = p.famiglia ? '<p class="av-ponte-phrase">'+p.famiglia.map(esc).join(" · ")+"</p>" :
        (settings.volume===0 && p.gruppo==="syl" && p.say ? '<p class="av-ponte-phrase">'+esc(maiusc(p.say))+"</p>" : "");
      if (p.tipo === "lacuna") {
        if (p.lacunaFrase) extra = `<p class="av-ponte-phrase">${p.parole.map((w, i) => i === p.mancanteIndice ? `<span class="av-ponte-blank">______</span>` : esc(w)).join(" ")}</p>`;
        else extra = `<p class="av-ponte-phrase">${p.parti.map((s, i) => i === p.mancanteIndice ? `<span class="av-ponte-blank">?</span>` : esc(maiusc(s))).join("-")}</p>`;
      } else if (p.tipo === "componi") {
        extra = `<p class="av-ponte-phrase">${p.parti.map((s, i) => i < messi.length ? esc(maiusc(messi[i])) : "?").join(" - ")}</p>`;
      } else if (p.tipo === "frase" && messi.length) {
        extra = `<p class="av-teatro-line">${esc(messi.join(" "))}${messi.length >= p.parole.length ? "." : " …"}</p>`;
      }
      promptEl.innerHTML = `${corpo}${extra}<p class="av-arch-q">${esc(p.consegna || "Scegli la risposta giusta.")}</p>`;
    }
    function svuotaPanel() { panelBox.innerHTML = ""; bottoni = []; }
    function gruppoScelte(etichetta, voci, onScelta, classe) {
      if (p.scelteIllustrate) voci.forEach(v => { v.illustrata = true; });
      const g = baseBottoni(etichetta, voci, "av-corsa-btns av-bank " + (classe || "av-four"), onScelta);
      if (g) { panelBox.appendChild(g); bottoni = Array.from(g.querySelectorAll("button")); if (A11Y) A11Y.live(host); }
      return g;
    }
    function disegnaPanel() {
      svuotaPanel();
      if(p.tipo==="multipla"){
        const rimaste=new Set(p.soluzioni.map(norm));
        const opzioni=mescola(p.opzioni);
        gruppoScelte("Trova tutte le parole",opzioni.map((testo,i)=>({val:i,testo,aria:testo,classe:"av-lane-btn"})),i=>{
          if(bloccato||finita||bottoni[i].disabled)return;
          if(!rimaste.delete(norm(opzioni[i]))){sbaglia("Riascolta la sillaba finale.");return}
          bottoni[i].classList.add("av-correct");
          bottoni[i].disabled=true;
          if(rimaste.size){
            ctx.feedback("Ancora da trovare · "+rimaste.size);
            bottoni.find(b=>!b.disabled)?.focus();
          }else{
            bottoni.forEach(b=>b.disabled=true);
            risolvi({});
          }
        },"av-four");
      } else if (p.tipo === "scelta" || p.tipo === "suono" || p.tipo === "immagine" || p.tipo === "ascolta") {
        const opts = (p.opzioni || []).map(x => typeof x === "object" ? String(x.testo || x.parola || x.target || "") : String(x));
        p.opzioni = mescola(uniq(opts));
        gruppoScelte("Scegli la risposta", p.opzioni.map((o, i) => ({ val: i, testo: o, aria: `Risposta ${i + 1}: ${o}`, classe: "av-lane-btn" })), i => {
          if (bloccato || finita) return;
          const val = p.opzioni[i];
          if (norm(val) === norm(p.target)) {
            if (bottoni[i]) bottoni[i].classList.add("av-correct");
            bottoni.forEach(b => { b.disabled = true; });
            risolvi({ mancante: val });
          } else {
            if (bottoni[i]) { bottoni[i].classList.add("av-wrong"); bottoni[i].disabled = true; }
            sbaglia();
          }
        }, p.opzioni.length >= 4 ? "av-four" : "av-three");
      } else if (p.tipo === "lacuna") {
        const opts = (p.opzioni || []).map(String);
        p.opzioni = mescola(uniq(opts));
        const giusta = p.lacunaFrase ? p.target : (p.targetPezzo || p.target);
        gruppoScelte("Scegli il pezzo che manca", p.opzioni.map((o, i) => ({ val: i, testo: p.lacunaFrase ? o : maiusc(o), aria: `Pezzo ${i + 1}: ${o}`, classe: "av-lane-btn" })), i => {
          if (bloccato || finita) return;
          const val = p.opzioni[i];
          if (norm(val) === norm(giusta)) {
            if (bottoni[i]) bottoni[i].classList.add("av-correct");
            bottoni.forEach(b => { b.disabled = true; });
            risolvi({ mancante: giusta });
          } else {
            if (bottoni[i]) { bottoni[i].classList.add("av-wrong"); bottoni[i].disabled = true; }
            sbaglia();
          }
        }, p.opzioni.length >= 4 ? "av-four" : "av-three");
      } else if (p.tipo === "conta") {
        const sill = p.sillabe || sillabeDi(p.parola);
        p.sillabe = sill;
        colpi = 0;
        const riga = document.createElement("div");
        riga.className = "av-tamburo-row";
        riga.innerHTML = `<button class="av-drum-btn" type="button" data-drum aria-label="Batti un colpo di tamburo">🥁 Batti</button>
          <span class="av-tamburo-dots" data-dots aria-live="polite" aria-label="Colpi battuti: 0"></span>
          <button class="btn ghost small" type="button" data-meno>⌫ Togli</button>
          <button class="btn primary small" type="button" data-fine>✔ Ho finito</button>`;
        panelBox.appendChild(riga);
        const drum = riga.querySelector("[data-drum]");
        const dots = riga.querySelector("[data-dots]");
        const fine = riga.querySelector("[data-fine]");
        function aggiornaDots() {
          let out = "";
          for (let i = 0; i < Math.max(colpi, 1); i++) out += `<span class="av-dot${i < colpi ? " on" : ""}" aria-hidden="true">●</span>`;
          dots.innerHTML = out;
          dots.setAttribute("aria-label", `Colpi battuti: ${colpi}`);
        }
        aggiornaDots();
        riga.querySelector("[data-meno]").onclick=()=>{if(!bloccato && colpi){colpi--;aggiornaDots()}};
        if (drum) drum.onclick = () => {
          if (bloccato || finita || colpi >= 8) return;
          colpi++; rimbalzo = 1;
          ctx.riproduci("av-pop");
          if (p.sillabe[colpi - 1]) ctx.parla(String(p.sillabe[colpi - 1]).toLowerCase(), { group: "syl" });
          aggiornaDots();
          if (FX) FX.emetti(wrap, "piccolo", { x: 0.5, y: 0.45, colore: pal.accento, suono: false });
        };
        if (fine) fine.onclick = () => { if (!bloccato && !finita) controllaConteggio(colpi); };
        const fino = Math.max(5, sill.length);
        const numeri = [];
        for (let n = 1; n <= fino; n++) numeri.push({ val: n, testo: String(n), aria: `${n} ${n === 1 ? "sillaba" : "sillabe"}`, classe: "av-lane-btn" });
        gruppoScelte("Oppure scegli quante sillabe", numeri, n => controllaConteggio(Number(n)), "av-five");
      } else if (p.tipo === "componi") {
        messi = [];
        const giusti = p.parti.map(t => ({ testo: String(t), usato: false }));
        const finti = (p.distrattori && p.distrattori.length ? p.distrattori : ["MA", "PA", "NE"]).map(t => ({ testo: String(t), usato: false }));
        banco = mescola(giusti.concat(finti));
        gruppoScelte("Scegli il pezzo da agganciare", banco.map((b, i) => ({ val: i, testo: maiusc(b.testo), aria: `Pezzo ${i + 1}: ${b.testo}`, classe: "av-lane-btn" })), i => {
          if (bloccato || finita) return;
          const b = banco[i];
          if (!b || b.usato) return;
          const atteso = p.parti[messi.length];
          if (norm(b.testo) === norm(atteso)) {
            b.usato = true; messi.push(String(atteso));
            if (bottoni[i]) bottoni[i].disabled = true;
            ctx.riproduci("av-pick");
            ctx.parla(String(atteso).toLowerCase(), { group: "syl" });
            disegnaPrompt();
            if (messi.length >= p.parti.length) risolvi({});
          } else {
            if (bottoni[i]) shake(bottoni[i]);
            sbaglia();
          }
        }, "av-bank");
      } else if (p.tipo === "frase") {
        messi = [];
        const giuste = p.parole.map((w, i) => ({ testo: String(w), i, usato: false }));
        banco = shuffleLocale(giuste);
        if (banco.length > 1 && banco.every((b, k) => b.i === k)) banco = banco.reverse();
        gruppoScelte("Scegli la parola da recitare", banco.map((b, i) => ({ val: i, testo: b.testo, aria: `Parola: ${b.testo}`, classe: "av-lane-btn" })), i => {
          if (bloccato || finita) return;
          const b = banco[i];
          if (!b || b.usato) return;
          const atteso = p.parole[messi.length];
          if (norm(b.testo) === norm(atteso)) {
            b.usato = true; messi.push(String(atteso));
            if (bottoni[i]) bottoni[i].disabled = true;
            ctx.riproduci("av-pick");
            ctx.parla(String(atteso).toLowerCase(), { group: "parole" });
            disegnaPrompt();
            if (messi.length >= p.parole.length) risolvi({});
          } else {
            if (bottoni[i]) shake(bottoni[i]);
            sbaglia();
          }
        }, "av-four");
      }
    }
    function controllaConteggio(n) {
      if (bloccato || finita) return;
      const giusto = p.sillabe.length;
      if (n === giusto) {
        bottoni.forEach(b => { b.disabled = true; });
        risolvi({ sillabe: giusto });
      } else {
        colpi = 0;
        const dots = panelBox.querySelector("[data-dots]");
        if (dots) { dots.innerHTML = `<span class="av-dot" aria-hidden="true">●</span>`; dots.setAttribute("aria-label", "Colpi battuti: 0"); }
        sbaglia(tries >= 1 ? `Quasi! Sono ${giusto} sillabe: contale di nuovo con calma.` : "Quasi! Conta di nuovo, una sillaba alla volta.");
        if (tries >= 2 && bottoni[giusto - 1]) bottoni[giusto - 1].classList.add("av-hint");
      }
    }
    function sbaglia(msg) {
      tries++;
      ctx.riproduci("av-softno");
      ctx.feedback(msg || "Quasi! Prova di nuovo con calma.", true);
      annuncia(ctx, "Quasi! Prova di nuovo.");
    }
    function risolvi(extra) {
      if (bloccato || finita) return;
      bloccato = true; linoStato = "festa";
      ctx.evidenzia(AvventuraEvidenze.daTentativi(tries + 1, { abilita: p.abilita || ["AS", "GR"], contenuto: contenutoDi(p, extra) }));
      if (tries === 0) corrette++; else aiuti++;
      ctx.riproduci("av-chime");
      if (FX) FX.emetti(wrap, "medio", { x: 0.5, y: 0.55, colore: pal.accento, suono: false });
      ctx.feedback(extra && extra.messaggio || (p.frase ? `Frase completa: ${p.frase}` : p.tipo === "suono" ? `Giusto: ${p.say}` : "Giusto! ✨"), false);
      if (p.tipo === "frase") ctx.parlaFrase(p.frase, p.parole);
      else if (p.tipo === "suono") ctx.parla(String(p.say || p.parola || "").toLowerCase(), { group: "parole" });
      else if (p.tipo === "conta") p.sillabe.forEach((s, i) => timers.push(() => ctx.parla(String(s).toLowerCase(), { group: "syl" }), 240 + i * 460));
      else if (p.tipo === "lacuna" && p.lacunaFrase) ctx.parlaFrase(p.frase, p.parole);
      else if (p.tipo === "componi" || p.tipo === "lacuna" || p.tipo === "immagine") ctx.sayTarget({ kind: "word", word: p.say || p.parola || p.target });
      aggiornaProg();
      timers.push(avanza, p.tipo === "conta" ? 1300 + p.sillabe.length * 420 : 1250);
    }
    function nuovoRound() {
      tries = 0; bloccato = false; colpi = 0; messi = []; banco = []; linoStato = "ascolta";
      p = prove[round];
      if(round && prove[round-1].tipo!==p.tipo && !ctx.opts?.standard){
        const esempio=LibroValle.esempio(ctx.unit);
        bloccato=true;bottoni=[];panelBox.replaceChildren();
        promptEl.textContent="Esempio · "+esempio;
        const pronto=document.createElement("button");
        pronto.className="btn primary";pronto.textContent="Pronto";
        pronto.onclick=()=>{bloccato=false;presenta()};
        panelBox.append(pronto);pronto.focus();ctx.feedback("");return;
      }
      presenta();
    }
    function presenta(){
      disegnaPrompt();
      disegnaPanel();
      aggiornaProg();
      ctx.aggiornaHud(round, total);
      ctx.feedback("");
      parlaSfida();
      annuncia(ctx, p.consegna || "Scegli la risposta giusta.");
    }
    function avanza() {
      if (finita) return;
      if (round + 1 >= total) {
        finita = true;
        ctx.apriRisultato({ icona: "🏆", titolo: "Sfida superata!", corrette, total, aiuti, unita: ctx.unit, momento: ctx.momento });
        return;
      }
      round++;
      nuovoRound();
    }
    function aggiorna(dt) {
      tempo += dt;
      if (rimbalzo > 0) rimbalzo = Math.max(0, rimbalzo - dt * 2.4);
      particelle.forEach(pt => { pt.vita -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 200 * dt; });
      particelle = particelle.filter(pt => pt.vita > 0);
    }
    function disegna() {
      if (!canvas || !D) return;
      const cssW = canvas.clientWidth || (wrap && wrap.clientWidth) || W;
      const cssH = Math.max(160, Math.round(cssW * (H / W)));
      canvas.style.height = cssH + "px";
      const dim = MS ? MS.dimensiona(canvas, cssW, cssH) : null;
      if (!dim || !dim.ctx) return;
      const g = dim.ctx;
      const k = cssW / W;
      g.save(); g.scale(k, k);
      sfondo(g, W, H, D, worldId, prefs, tempo);
      D.macchiaLuce(g, W * 0.5, 230, 290, "rgba(255,220,140,.24)");
      const tipo = p ? p.tipo : "scelta";
      const cx = W * 0.5, cy = 218;
      if (tipo === "scelta" || tipo === "immagine") {
        D.lanterna(g, cx, cy + 62, 2.2, true, pal.accento, tempo);
        D.macchiaLuce(g, cx, cy + 12, 150, "rgba(255,220,120,.5)");
      } else if (tipo === "conta") {
        const yy = cy + Math.sin(rimbalzo * Math.PI) * -12;
        g.fillStyle = "#8A4A2A"; D.arrotonda(g, cx - 110, yy, 220, 80, 28); g.fill();
        g.fillStyle = "#F6E3C8"; g.beginPath(); g.ellipse(cx, yy, 108, 30, 0, 0, Math.PI * 2); g.fill();
        D.testo(g, "🥁", cx, yy - 4, { size: 38 });
      } else if (tipo === "lacuna") {
        g.fillStyle = "#6FC3E8"; D.arrotonda(g, cx - 200, cy + 10, 400, 70, 24); g.fill();
        g.fillStyle = "#C98A4B"; D.arrotonda(g, cx - 180, cy - 20, 150, 42, 8); g.fill();
        g.fillStyle = "rgba(255,255,255,.5)"; D.arrotonda(g, cx - 20, cy - 20, 150, 42, 8); g.fill();
        g.setLineDash([8, 6]); g.strokeStyle = "#B85E10"; g.lineWidth = 4; g.strokeRect(cx - 16, cy - 16, 142, 34); g.setLineDash([]);
        g.fillStyle = "#C98A4B"; D.arrotonda(g, cx + 140, cy - 20, 50, 42, 8); g.fill();
      } else if (tipo === "componi" || tipo === "frase") {
        g.fillStyle = "#3E6E9E"; D.arrotonda(g, cx - 210, cy - 16, 110, 56, 12); g.fill();
        g.fillStyle = "#FFE9C7"; D.arrotonda(g, cx - 86, cy - 16, 88, 56, 10); g.fill();
        D.arrotonda(g, cx + 16, cy - 16, 88, 56, 10); g.fill();
        D.arrotonda(g, cx + 118, cy - 16, 88, 56, 10); g.fill();
        g.strokeStyle = "#7A5A3A"; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - 230, cy + 52); g.lineTo(cx + 230, cy + 52); g.stroke();
      } else {
        g.fillStyle = "#5A4632"; D.arrotonda(g, cx - 60, cy - 30, 120, 80, 18); g.fill();
        g.fillStyle = "#FFD23F"; g.beginPath(); g.arc(cx, cy + 10, 24, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#C9A15A"; g.beginPath(); g.arc(cx, cy + 10, 10, 0, Math.PI * 2); g.fill();
      }
      D.lino(g, 104, 330, 0.82, { stato: linoStato, t: tempo, fase: prefs.ridotto ? 0 : tempo * 8 });
      D.gufo(g, W - 96, 206, 0.68, tempo);
      g.restore();
    }
    function onKey(e) {
      if (distrutto || bloccato || finita) return;
      if (ctx.inPausa && ctx.inPausa()) return;
      if (e.key === "r" || e.key === "R") { e.preventDefault(); parlaSfida(); return; }
      const n = Number(e.key) - 1;
      if (n >= 0 && n < bottoni.length) { e.preventDefault(); if (bottoni[n] && !bottoni[n].disabled) bottoni[n].click(); }
    }
    document.addEventListener("keydown", onKey, true);
    if (MS) loop = MS.creaLoop({ aggiorna, disegna, autoAvvia: true });
    else { try { disegna(); } catch (e) { /* niente */ } }
    function smonta() {
      if (distrutto) return;
      distrutto = true;
      timers.clear();
      if (loop) loop.stop();
      document.removeEventListener("keydown", onKey, true);
    }
    ctx.impostaControllo({
      pausa() { if (loop) loop.pausa(); },
      riprendi() { if (loop) loop.riprendi(); },
      ripeti() { if (p && !bloccato) parlaSfida(); },
      smonta
    });
    nuovoRound();
    return smonta;
  }

  S.registra({
    id: "sfida", nome: "La Sfida dei 4 Giochi", icona: "🏆",
    desc: "Otto prove sempre diverse in un unico luogo: ascolta, conta, completa e componi.",
    mondi: ["A", "B", "C", "D", "E", "F"],
    momenti: ["verifica", "riconosco", "ascolto", "costruisco", "leggo", "occhio", "scrivo"],
    abilita: ["AS", "ME", "GR", "SI", "PA", "FR", "VE", "SC", "PR"],
    contenuti: ["sillaba", "parola", "frase", "suono", "immagine"], a11y: A11Y_TOUCH,
    rounds: 8, monta: montaSfida
  });
})();
