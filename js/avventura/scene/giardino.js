"use strict";

/* ==========================================================================
   AVVENTURA · SCENA · «Il Prato dei Quattro Semi»
   Ondata 2 di Fase 2: prato fiorito, quattro fiori-seme che sbocciano,
   Lino giardiniere e farfalle. Ascolta il suono (o la sillaba) e tocca il
   fiore giusto: il fiore sboccia. Nessun tempo, errori gentili.
   ========================================================================== */
(function () {
  const S = window.AvventuraScene;
  if (!S) return;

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

  function montaGiardino(api) {
    const D = window.AvventuraDisegno || null;
    const MS = window.AvventuraMotoreScena || null;
    const A11Y = window.AvventuraMotoreA11y || null;
    const prefs = MS ? MS.preferenze() : { ridotto: false };
    const host = api.host;
    const worldId = (api.world && api.world.id) || "B";
    const pal = D ? D.palette(worldId) : { accento: "#FF8A00" };
    const total = Math.max(3, Number(api.total) || 6);
    const c = api.content || {};
    const usaSuoni = !!(c.suoni && c.suoni.length && ["C", "D", "E"].includes(c.u && c.u.fase));
    const pool = (function () {
      let arr = uniq((c.sillabe && c.sillabe.length ? c.sillabe : ["MA", "ME", "MI", "MO", "PA", "PE"]).map(x => String(x).toUpperCase()).filter(Boolean));
      ["MA", "ME", "MI", "MO", "PA", "PE", "LA", "LE"].forEach(x => { if (arr.length < 4 && !arr.includes(x)) arr.push(x); });
      return arr;
    })();
    const suoni = (c.suoni && c.suoni.length) ? c.suoni : [
      { sound: "che", word: "formiche", wrong: ["ce", "cie", "ge"] },
      { sound: "chi", word: "chitarra", wrong: ["ci", "ghi", "gi"] },
      { sound: "ghe", word: "alghe", wrong: ["ge", "ghi", "gue"] }
    ];
    const W = 960, H = 420;
    const X = [0.17, 0.395, 0.62, 0.845];
    const COLORI = ["#FF8A00", "#E86A7A", "#8E6FD8", "#4FB2D0"];
    const SCINTILLE = ["#FFF6C9", "#FFD23F", "#FFB3BE", "#BFE8FF"];

    let round = 0, target = null, said = null, opts = [], ultimo = null;
    let fiori = [];
    let bloccato = false, finita = false, fase = "gioco";
    let corrette = 0, aiuti = 0;
    let tempo = 0;
    let particelle = [];
    let bottoni = [];
    let timers = [];
    let linoStato = "ascolta";
    let canvas = null, wrap = null, progEl = null;
    let loop = null, distrutto = false;

    host.innerHTML = `<div class="av-scene-giardino">
      <div class="av-corsa-head">
        <p class="av-corsa-story">Il Prato dei Quattro Semi aspetta i fiori: ascolta il suono e tocca il fiore che lo porta. Ogni fiore che sboccia accende il prato.</p>
        <div class="av-corsa-tools">
          <button class="av-say-btn" type="button" data-riprova>🔊 Riascolta</button>
          <span class="av-chip" id="avGiardinoProg">Fiore 1/${total} · 🌸 0</span>
        </div>
      </div>
      <div class="av-corsa-wrap">
        <canvas class="av-giardino-canvas" role="img" aria-label="Il Prato dei Quattro Semi con quattro fiori chiusi e Lino giardiniere"></canvas>
        <div class="av-corsa-lanes" id="avGiardinoBtns"></div>
      </div>
    </div>`;
    wrap = host.querySelector(".av-corsa-wrap");
    const btnsBox = host.querySelector("#avGiardinoBtns");
    canvas = host.querySelector(".av-giardino-canvas");
    progEl = host.querySelector("#avGiardinoProg");
    const riprova = host.querySelector("[data-riprova]");
    if (riprova) riprova.onclick = () => { if (said) api.sayTarget(said); };

    function dopo(ms, fn) {
      const t = host.orologio.dopo(() => { timers = timers.filter(x => x !== t); if (!distrutto) fn(); }, ms);
      timers.push(t);
      return t;
    }

    function aggiornaProg() {
      if (progEl) progEl.textContent = `Fiore ${Math.min(total, round + 1)}/${total} · 🌸 ${corrette}`;
    }

    function scegliTarget() {
      if (usaSuoni) {
        const cand = suoni.filter(s => String(s.sound).toUpperCase() !== ultimo);
        const it = (cand.length ? cand : suoni)[Math.floor(Math.random() * (cand.length ? cand.length : suoni.length))];
        const alt = uniq([it.sound].concat((it.wrong || []).slice(0, 3))).map(x => String(x).toUpperCase()).slice(0, 4);
        while (alt.length < 4) {
          const r = ["CHE", "CHI", "CE", "CI", "GHE", "GHI", "GLI", "GN"].find(x => !alt.includes(x));
          if (!r) break;
          alt.push(r);
        }
        return { target: String(it.sound).toUpperCase(), said: { kind: "sound", word: it.word, text: it.sound }, opts: mescola(alt) };
      }
      let cand = pool.filter(s => s !== ultimo);
      if (!cand.length) cand = pool;
      const t = cand[Math.floor(Math.random() * cand.length)];
      const altri = mescola(pool.filter(s => s !== t)).slice(0, 3);
      while (altri.length < 3) {
        const r = ["MA", "ME", "MI", "MO", "PA", "PE", "LA", "LE", "SO", "TA"].find(x => x !== t && !altri.includes(x));
        if (!r) break;
        altri.push(r);
      }
      return { target: t, said: { kind: "syllable", text: t }, opts: mescola([t].concat(altri)) };
    }

    function creaFiori() {
      fiori = opts.map(() => ({ bloom: 0, scuoti: 0, giusto: false }));
    }

    function disegnaBottoni() {
      btnsBox.innerHTML = "";
      bottoni = [];
      if (!A11Y) return;
      const gruppo = A11Y.creaGruppo({
        etichetta: "Tocca il fiore con il suono che hai sentito",
        classe: "av-corsa-btns av-four",
        voci: opts.map((o, i) => ({ val: i, testo: o, aria: `Fiore ${i + 1}: ${o}`, classe: "av-lane-btn" })),
        onScelta: (i) => scegli(Number(i))
      });
      btnsBox.appendChild(gruppo);
      bottoni = Array.from(gruppo.querySelectorAll("button"));
      bottoni.forEach((b, i) => b.style.setProperty("--fiore-col", COLORI[i % COLORI.length]));
      A11Y.live(host);
    }

    function nuovoRound() {
      bloccato = false; fase = "gioco"; linoStato = "ascolta";
      const sc = scegliTarget();
      target = sc.target; said = sc.said; opts = sc.opts; ultimo = target;
      creaFiori();
      api.setTarget(said);
      api.sayTarget(said);
      disegnaBottoni();
      aggiornaProg();
      api.aggiornaHud(round, total);
      api.feedback(settings.volume===0 ? "Cerca "+target : "");
      if (A11Y) A11Y.annuncia(host, "Ascolta il suono e scegli il fiore giusto.");
    }

    function schizza(x, y, colore) {
      if (prefs.ridotto) return;
      for (let i = 0; i < 14; i++) {
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
        const v = 60 + Math.random() * 130;
        particelle.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vita: 0.8 + Math.random() * 0.5, max: 1.3, r: 2.5 + Math.random() * 3, colore: colore || SCINTILLE[i % SCINTILLE.length] });
      }
    }

    function fiorisci(i) {
      const f = fiori[i];
      if (!f) return;
      f.giusto = true;
      if (f.bloom < 0.01) f.bloom = 0.01;
      schizza(X[i] * W, 232 - 6, COLORI[i % COLORI.length]);
    }

    function scegli(i) {
      if (bloccato || finita || fase !== "gioco") return;
      const val = opts[i];
      if (val == null) return;
      if (val === target) {
        bloccato = true; linoStato = "festa";
        fiorisci(i);
        api.sayTarget(said.word ? {kind:"word",word:said.word} : said);
        const esito = api.esitoScena(true, { aiuto:settings.volume===0, suono: "av-bloom", messaggio: `Sbocciato! ${target}` });
        api.evidenza({ esito: esito.esito, tentativi: esito.tentativi, aiuto: esito.aiuto, contenuto: { testo: val, parola: said && said.word || null } });
        if (esito.esito === "corretto") corrette++; else aiuti++;
        bottoni.forEach((b, k) => { b.disabled = true; if (k === i) b.classList.add("av-correct"); });
        aggiornaProg();
        if (window.AvventuraMotoreFeedback) window.AvventuraMotoreFeedback.emetti(wrap, "medio", { x: X[i], y: 0.55, colore: COLORI[i % COLORI.length], suono: false });
        dopo(1350, avanza);
      } else {
        const r = api.esitoScena(false, { suono: "av-softno", messaggio: "Il fiore aspetta: riascolta e riprova." });
        if (fiori[i]) fiori[i].scuoti = 1;
        if (bottoni[i]) { bottoni[i].classList.add("av-wrong"); bottoni[i].disabled = true; }
        if (!r.ritenta) {
          bloccato = true;
          api.evidenza({ esito: "errore", tentativi: r.tentativi, aiuto: true, contenuto: { testo: val, parola: said && said.word || null } });
          const giusto = opts.indexOf(target);
          if (giusto >= 0) fiorisci(giusto);
          if (bottoni[giusto]) bottoni[giusto].classList.add("av-correct");
          bottoni.forEach(b => { b.disabled = true; });
          dopo(1350, avanza);
        } else if (A11Y) {
          A11Y.annuncia(host, "Quasi! Riascolta e riprova.");
        }
      }
    }

    function avanza() {
      if (finita) return;
      if (round + 1 >= total) {
        finita = true; fase = "fine";
        api.feedback("Il prato è tutto fiorito! Lino balla tra i petali 🌸", false);
        api.avanzaScena();
        return;
      }
      api.avanzaScena();
      round++;
      nuovoRound();
    }

    function aggiorna(dt) {
      tempo += dt;
      fiori.forEach(f => {
        if (f.giusto && f.bloom < 1) f.bloom = Math.min(1, f.bloom + dt * 2.1);
        if (f.scuoti > 0) f.scuoti = Math.max(0, f.scuoti - dt * 1.9);
      });
      particelle.forEach(p => { p.vita -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; });
      particelle = particelle.filter(p => p.vita > 0);
    }

    function farfalla(g, x, y, s, colore, t) {
      const a = Math.sin(t * 9) * 0.55;
      g.save(); g.translate(x, y); g.scale(s, s);
      g.fillStyle = colore;
      g.save(); g.rotate(-0.5 + a); g.beginPath(); g.ellipse(-9, 0, 11, 7, 0, 0, Math.PI * 2); g.fill(); g.restore();
      g.save(); g.rotate(0.5 - a); g.beginPath(); g.ellipse(9, 0, 11, 7, 0, 0, Math.PI * 2); g.fill(); g.restore();
      g.fillStyle = "#3A2A1C"; g.beginPath(); g.ellipse(0, 0, 2.2, 8, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }

    function disegna() {
      if (!canvas) return;
      const cssW = canvas.clientWidth || (wrap && wrap.clientWidth) || W;
      const cssH = Math.max(190, Math.round(cssW * (H / W)));
      canvas.style.height = cssH + "px";
      const dim = MS ? MS.dimensiona(canvas, cssW, cssH) : null;
      if (!dim || !dim.ctx) return;
      const g = dim.ctx;
      const k = cssW / W;
      g.save();
      g.scale(k, k);
      const p = D ? D.palette(worldId) : { albero: "#2E7D46", albero2: "#3E9B5A", terra: "#7CCF6A" };
      if (D) {
        D.cielo(g, W, H, worldId, prefs.ridotto ? 0 : tempo);
        D.colline(g, W, H, worldId, 0);
        for (let i = 0; i < 6; i++) D.albero(g, 50 + i * 176, 252, 86 + (i % 3) * 28, p.albero, p.albero2, prefs.ridotto ? 0 : tempo);
        D.prato(g, W, H, worldId, 0);
      } else {
        g.fillStyle = p.terra || "#BFE8A8"; g.fillRect(0, 0, W, H);
      }
      // farfalle
      if (!prefs.ridotto) {
        for (let i = 0; i < 3; i++) {
          const bx = ((i * 327 + tempo * (30 + i * 9)) % (W + 90)) - 45;
          const by = 132 + Math.sin(tempo * 1.3 + i * 1.7) * 26 + i * 22;
          farfalla(g, bx, by, 0.9, ["#FFD23F", "#F28CB0", "#C7B6F0"][i], tempo + i);
        }
      }
      // aiuole e fiori
      opts.forEach((o, i) => {
        const x = X[i] * W;
        const f = fiori[i] || { bloom: 0, scuoti: 0, giusto: false };
        const sway = prefs.ridotto ? 0 : Math.sin(tempo * 1.4 + i * 1.1) * 5;
        const droop = f.scuoti > 0 ? Math.sin(tempo * 26) * 5 * f.scuoti + 8 * f.scuoti : 0;
        const bp = f.bloom <= 0 ? 0 : Math.sin(Math.min(1, f.bloom) * Math.PI / 2);
        // terra dell'aiuola
        g.fillStyle = "rgba(122,78,40,.20)";
        g.beginPath(); g.ellipse(x, 356, 72, 13, 0, 0, Math.PI * 2); g.fill();
        // stelo
        g.strokeStyle = "#3E9B5A"; g.lineWidth = 8; g.lineCap = "round";
        g.beginPath(); g.moveTo(x, 354); g.quadraticCurveTo(x - 4 + sway * 0.5 + droop, 296, x + sway + droop, 238); g.stroke();
        // foglie
        if (D) {
          D.ellisse(g, x - 20 - sway * 0.3, 316, 21, 9, "#58B368", -0.5);
          D.ellisse(g, x + 20 + sway * 0.3, 298, 21, 9, "#4CA85E", 0.5);
        }
        // fiore o bocciolo
        const cx = x + sway + droop, cy = 236 - 6 * bp;
        if (bp > 0) {
          if (f.giusto && D) D.macchiaLuce(g, cx, cy, 118, "rgba(255,236,150,.8)");
          const raggio = 24 + 10 * bp;
          const col = COLORI[i % COLORI.length];
          for (let pet = 0; pet < 6; pet++) {
            const a = pet * Math.PI / 3 + (prefs.ridotto ? 0 : Math.sin(tempo * 0.8 + i) * 0.07);
            if (D) D.ellisse(g, cx + Math.cos(a) * raggio * 0.74 * bp, cy + Math.sin(a) * raggio * 0.74 * bp, raggio * 0.56 * bp, raggio * 0.33 * bp, col, a);
          }
          if (D) {
            D.ellisse(g, cx, cy, 19 * bp, 19 * bp, "#FFE27A");
            D.ellisse(g, cx - 4 * bp, cy - 4 * bp, 6 * bp, 6 * bp, "#FFF6C9");
          } else {
            g.fillStyle = col; g.beginPath(); g.arc(cx, cy, raggio * bp, 0, Math.PI * 2); g.fill();
          }
        } else if (D) {
          D.ellisse(g, cx, cy + 8, 15, 21, "#58B368");
          D.ellisse(g, cx - 5, cy + 2, 6, 14, "#8FD67A");
        }
        // cartellino del fiore
        g.fillStyle = "#FFF8E6";
        if (D) D.arrotonda(g, x - 58, 324, 116, 46, 14); else { g.beginPath(); g.rect(x - 58, 324, 116, 46); }
        g.fill();
        g.lineWidth = 3.5; g.strokeStyle = "#8A5A30"; g.stroke();
        if (D) D.testo(g, o, x, 348, { size: String(o).length > 3 ? 22 : 27, colore: "#25384D", ombra: false });
        else { g.fillStyle = "#25384D"; g.font = "800 24px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(o, x, 348); }
      });
      // Lino giardiniere
      if (D) D.lino(g, 58, 408, 0.76, { stato: linoStato, t: tempo, fase: prefs.ridotto ? 0 : tempo * 8 });
      // particelle
      particelle.forEach(pt => {
        g.globalAlpha = Math.max(0, Math.min(1, pt.vita / pt.max));
        g.fillStyle = pt.colore; g.beginPath(); g.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); g.fill();
      });
      g.globalAlpha = 1;
      // lucciole
      if (!prefs.ridotto && D && pal) {
        for (let i = 0; i < 6; i++) {
          const fx = ((i * 173 + tempo * (9 + i * 2)) % (W + 60)) - 30;
          const fy = 130 + Math.sin(tempo * 0.8 + i) * 28 + (i % 3) * 30;
          D.lucciola(g, fx, fy, 2, "#FFF6C9", 0.55);
        }
      }
      g.restore();
    }

    function onCanvasClick(e) {
      if (bloccato || finita || fase !== "gioco" || !canvas) return;
      const rect = canvas.getBoundingClientRect();
      const k = W / Math.max(1, rect.width);
      const cx = (e.clientX - rect.left) * k;
      const cy = (e.clientY - rect.top) * k;
      if (cy < 140) return;
      let best = -1, bestD = 105;
      for (let i = 0; i < opts.length && i < X.length; i++) {
        const d = Math.abs(cx - X[i] * W);
        if (d < bestD) { bestD = d; best = i; }
      }
      if (best >= 0) scegli(best);
    }
    if (canvas) canvas.addEventListener("click", onCanvasClick);

    function onKey(e) {
      if (distrutto || bloccato || finita || fase !== "gioco") return;
      const n = e.key === "1" ? 0 : e.key === "2" ? 1 : e.key === "3" ? 2 : e.key === "4" ? 3 : -1;
      if (n >= 0 && n < opts.length) { e.preventDefault(); scegli(n); }
    }
    document.addEventListener("keydown", onKey, true);

    function smonta() {
      if (distrutto) return;
      distrutto = true;
      timers.forEach(host.orologio.annulla); timers = [];
      if (loop) loop.stop();
      document.removeEventListener("keydown", onKey, true);
      if (canvas) canvas.removeEventListener("click", onCanvasClick);
    }

    if (MS) loop = MS.creaLoop({ aggiorna, disegna, autoAvvia: true });
    else { try { disegna(); } catch (e) { /* niente */ } }
    api.impostaScenaControllo({
      pausa() { if (loop) loop.pausa(); },
      riprendi() { if (loop) loop.riprendi(); },
      ripeti() { if (said) api.sayTarget(said); }
    });

    nuovoRound();
    return smonta;
  }

  S.montaGiardino = montaGiardino;
  S.registra({
    id: "giardino", soloGioco: true, nome: "Il Prato dei Quattro Semi", icona: "🌼",
    desc: "Fai sbocciare il fiore con il suono che senti nel prato di Lino.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["ascolto", "riconosco", "verifica"],
    abilita: ["AS", "GR", "SI"], rounds: 6, monta: montaGiardino
  });
})();
