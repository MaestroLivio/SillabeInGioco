"use strict";

/* ==========================================================================
   AVVENTURA · SCENA · «La Radura delle Bolle»
   Ondata 2 di Fase 2: radura illustrata, bolle di sapone che salgono lente
   con le grafie dei suoni, gufo e Lino. Ascolta la parola e fai scoppiare
   la bolla con la grafia giusta. Nessun tempo.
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
    a.forEach(x => { const k = String(x).toUpperCase(); if (!visti.has(k)) { visti.add(k); out.push(k); } });
    return out;
  }

  function montaBolle(api) {
    const D = window.AvventuraDisegno || null;
    const MS = window.AvventuraMotoreScena || null;
    const A11Y = window.AvventuraMotoreA11y || null;
    const FX = window.AvventuraMotoreFeedback || null;
    const prefs = MS ? MS.preferenze() : { ridotto: false };
    const host = api.host;
    const worldId = (api.world && api.world.id) || "A";
    const total = Math.max(3, Number(api.total) || 6);
    const c = api.content || {};
    const suoni = (c.suoni && c.suoni.length) ? c.suoni : [
      { sound: "che", word: "formiche", wrong: ["ce", "cie", "ge"] },
      { sound: "chi", word: "chitarra", wrong: ["ci", "ghi", "gi"] },
      { sound: "ghe", word: "alghe", wrong: ["ge", "ghi", "gue"] }
    ];
    const W = 960, H = 420;
    const X = [0.155, 0.385, 0.615, 0.845];
    const COLORI = ["#4FB2D0", "#F27AA6", "#8E6FD8", "#FFB347"];

    let round = 0, target = null, said = null, opts = [], item = null, ultimo = null;
    let bloccato = false, finita = false, fase = "gioco";
    let corrette = 0, aiuti = 0, tempo = 0;
    let bolle = [], bottoni = [], particelle = [], timers = [];
    let gufoStato = "ascolta";
    let canvas = null, wrap = null, progEl = null;
    let loop = null, distrutto = false;

    host.innerHTML = `<div class="av-scene-bolle">
      <div class="av-corsa-head">
        <p class="av-corsa-story">Nella Radura delle Bolle salgono bolle con le grafie dei suoni. Ascolta la parola e scegli la bolla che si scrive giusta.</p>
        <div class="av-corsa-tools">
          <button class="av-say-btn" type="button" data-riprova>🔊 Riascolta</button>
          <span class="av-chip" id="avBolleProg">Bolla 1/${total} · 🫧 0</span>
        </div>
      </div>
      <div class="av-corsa-wrap">
        <canvas class="av-bolle-canvas" role="img" aria-label="La Radura delle Bolle con quattro bolle che portano grafie"></canvas>
        <div class="av-corsa-lanes" id="avBolleBtns"></div>
      </div>
    </div>`;
    wrap = host.querySelector(".av-corsa-wrap");
    const btnsBox = host.querySelector("#avBolleBtns");
    canvas = host.querySelector(".av-bolle-canvas");
    progEl = host.querySelector("#avBolleProg");
    const riprova = host.querySelector("[data-riprova]");
    if (riprova) riprova.onclick = () => { if (said) api.sayTarget(said); };

    function dopo(ms, fn) {
      const t = host.orologio.dopo(() => { timers = timers.filter(x => x !== t); if (!distrutto) fn(); }, ms);
      timers.push(t);
      return t;
    }
    function aggiornaProg() {
      if (progEl) progEl.textContent = `Bolla ${Math.min(total, round + 1)}/${total} · 🫧 ${corrette}`;
    }

    function scegliTarget() {
      let cand = suoni.filter(s => String(s.sound).toUpperCase() !== ultimo);
      if (!cand.length) cand = suoni;
      const it = cand[Math.floor(Math.random() * cand.length)];
      let alt = uniq([it.sound].concat((it.wrong || []).slice(0, 3))).slice(0, 4);
      ["CHE", "CHI", "CE", "CI", "GHE", "GHI", "GLI", "GN"].forEach(x => { if (alt.length < 4 && !alt.includes(x)) alt.push(x); });
      return { it, target: String(it.sound).toUpperCase(), said: { kind: "sound", word: it.word, text: it.sound }, opts: mescola(alt) };
    }

    function creaBolle() {
      bolle = opts.map((o, i) => ({ x: X[i] * W, y: 232 - 8, raggio: String(o).length > 3 ? 68 : 60, pop: 0, scuoti: 0, giusto: false, aperta: false, fase: i * 1.7 }));
    }

    function disegnaBottoni() {
      btnsBox.innerHTML = "";
      bottoni = [];
      if (!A11Y) return;
      const gruppo = A11Y.creaGruppo({
        etichetta: "Scegli la bolla con la grafia giusta",
        classe: "av-corsa-btns av-four",
        voci: opts.map((o, i) => ({ val: i, testo: o, aria: `Bolla ${i + 1}: ${o}`, classe: "av-lane-btn av-bubble" })),
        onScelta: (i) => scegli(Number(i))
      });
      btnsBox.appendChild(gruppo);
      bottoni = Array.from(gruppo.querySelectorAll("button"));
      bottoni.forEach((b, i) => b.style.setProperty("--fiore-col", COLORI[i % COLORI.length]));
      A11Y.live(host);
    }

    function nuovoRound() {
      bloccato = false; fase = "gioco"; gufoStato = "ascolta";
      const sc = scegliTarget();
      item = sc.it; target = sc.target; said = sc.said; opts = sc.opts; ultimo = target;
      creaBolle();
      api.setTarget(said);
      api.sayTarget(said);
      disegnaBottoni();
      aggiornaProg();
      api.aggiornaHud(round, total);
      api.feedback(settings.volume===0 ? "Cerca "+target : "");
      if (A11Y) A11Y.annuncia(host, "Ascolta la parola e scegli la bolla con la grafia giusta.");
    }

    function schizza(x, y, colore) {
      if (prefs.ridotto) return;
      for (let i = 0; i < 16; i++) {
        const ang = Math.random() * Math.PI * 2;
        const v = 50 + Math.random() * 160;
        particelle.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 40, vita: 0.6 + Math.random() * 0.5, max: 1.1, r: 2 + Math.random() * 3.5, colore: Math.random() < 0.5 ? colore : "#FFFFFF" });
      }
    }

    function scoppia(i) {
      const b = bolle[i];
      if (!b) return;
      b.giusto = true; b.aperta = true; b.pop = 0.001;
      if (!prefs.ridotto) schizza(b.x, b.y, COLORI[i % COLORI.length]);
    }

    function scegli(i) {
      if (bloccato || finita || fase !== "gioco") return;
      const val = opts[i];
      if (val == null) return;
      if (val === target) {
        bloccato = true; gufoStato = "festa";
        scoppia(i);
        const esito = api.esitoScena(true, { aiuto:settings.volume===0, suono: "av-pop", messaggio: `Scoppiata! ${target}` });
        api.play("av-bloom");
        api.evidenza({ esito: esito.esito, tentativi: esito.tentativi, aiuto: esito.aiuto, contenuto: { testo: val, parola: item && item.word || null } });
        if (esito.esito === "corretto") corrette++; else aiuti++;
        bottoni.forEach((b, k) => { b.disabled = true; if (k === i) b.classList.add("av-correct"); });
        aggiornaProg();
        if (FX) FX.emetti(wrap, "medio", { x: X[i], y: 0.52, colore: COLORI[i % COLORI.length], suono: false });
        dopo(1300, avanza);
      } else {
        const scarto=Array.from(String(val)).findIndex((c,k)=>target[k]!==c);
        const punto=(scarto<0?val.length:scarto)+1;
        const r = api.esitoScena(false, { suono:"av-softno",messaggio:"Confronta la posizione "+punto+" nel gruppo. Riascolta la parola." });
        if (bolle[i]) bolle[i].scuoti = 1;
        if (bottoni[i]) { bottoni[i].classList.add("av-wrong"); bottoni[i].disabled = true; }
        if (!r.ritenta) {
          bloccato = true;
          api.evidenza({ esito: "errore", tentativi: r.tentativi, aiuto: true, contenuto: { testo: val, parola: item && item.word || null } });
          const giusto = opts.indexOf(target);
          if (giusto >= 0) scoppia(giusto);
          if (bottoni[giusto]) bottoni[giusto].classList.add("av-correct");
          bottoni.forEach(b => { b.disabled = true; });
          dopo(1300, avanza);
        } else if (A11Y) {
          A11Y.annuncia(host, "Quasi! Riascolta la parola e riprova.");
        }
      }
    }

    function avanza() {
      if (finita) return;
      if (round + 1 >= total) {
        finita = true; fase = "fine";
        api.feedback("La radura è piena di bolle di luce! Il gufo applaude 🫧", false);
        api.avanzaScena();
        return;
      }
      api.avanzaScena();
      round++;
      nuovoRound();
    }

    function aggiorna(dt) {
      tempo += dt;
      bolle.forEach(b => {
        if (b.aperta && b.pop < 1) b.pop = Math.min(1, b.pop + dt * 3.4);
        if (b.scuoti > 0) b.scuoti = Math.max(0, b.scuoti - dt * 1.8);
      });
      particelle.forEach(p => { p.vita -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 190 * dt; });
      particelle = particelle.filter(p => p.vita > 0);
    }

    function bolla(g, cx, cy, r, colore, testo, apertura, scuoti, giusto, dt) {
      g.save();
      g.translate(cx, cy + (host.manuale || prefs.ridotto ? 0 : Math.sin(tempo * 1.1 + dt) * 9));
      if (scuoti > 0) g.rotate(Math.sin(tempo * 28) * 0.07 * scuoti);
      const sc = 1 - apertura * 0.85;
      if (apertura > 0 && apertura < 1) g.globalAlpha = 1 - apertura;
      g.scale(sc, sc);
      // alone
      const grad = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
      grad.addColorStop(0, "rgba(255,255,255,.72)");
      grad.addColorStop(0.72, "rgba(255,255,255,.20)");
      grad.addColorStop(1, "rgba(255,255,255,.42)");
      g.fillStyle = grad;
      g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
      g.lineWidth = 5; g.strokeStyle = colore; g.globalAlpha *= 0.85; g.stroke(); g.globalAlpha /= 0.85;
      // riflesso
      g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 6; g.lineCap = "round";
      g.beginPath(); g.arc(0, 0, r * 0.7, Math.PI * 1.08, Math.PI * 1.38); g.stroke();
      if (giusto) {
        g.fillStyle = "rgba(255,236,150,.5)";
        g.beginPath(); g.arc(0, 0, r * 0.86, 0, Math.PI * 2); g.fill();
      }
      if (D) D.testo(g, testo, 0, 2, { size: String(testo).length > 3 ? 27 : 36, colore: "#25384D", ombra: false });
      else { g.fillStyle = "#25384D"; g.font = "800 34px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(testo, 0, 2); }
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
      g.save(); g.scale(k, k);
      const p = D ? D.palette(worldId) : { albero: "#2E7D46", albero2: "#3E9B5A", terra: "#7CCF6A" };
      if (D) {
        D.cielo(g, W, H, worldId, prefs.ridotto ? 0 : tempo);
        D.colline(g, W, H, worldId, 0);
        for (let i = 0; i < 6; i++) D.albero(g, 40 + i * 178, 268, 84 + (i % 3) * 26, p.albero, p.albero2, prefs.ridotto ? 0 : tempo);
        D.prato(g, W, H, worldId, 0);
      } else { g.fillStyle = "#BFE8A8"; g.fillRect(0, 0, W, H); }
      // sole morbido
      if (D && !prefs.ridotto) D.macchiaLuce(g, 110 + Math.sin(tempo * 0.2) * 10, 64, 120, "rgba(255,240,180,.8)", 0.7);
      // gufo sulla sinistra
      if (D) {
        g.save(); g.translate(58, 322); g.scale(0.82, 0.82);
        D.gufo(g, 0, 0, 0.85, prefs.ridotto ? 0 : tempo);
        g.restore();
      }
      // bolle
      opts.forEach((o, i) => {
        const b = bolle[i] || { x: X[i] * W, y: 236, raggio: 62, pop: 0, scuoti: 0, giusto: false, aperta: false, fase: i };
        if (b.aperta && b.pop >= 1) return;
        bolla(g, b.x, b.y, b.raggio, COLORI[i % COLORI.length], o, b.pop, b.scuoti, b.giusto, b.fase * 1.4);
      });
      // particelle
      particelle.forEach(pt => {
        g.globalAlpha = Math.max(0, Math.min(1, pt.vita / pt.max));
        g.fillStyle = pt.colore; g.beginPath(); g.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); g.fill();
      });
      g.globalAlpha = 1;
      // lucciole
      if (!prefs.ridotto && D) {
        for (let i = 0; i < 6; i++) {
          const fx = ((i * 173 + tempo * (8 + i * 2)) % (W + 60)) - 30;
          const fy = 120 + Math.sin(tempo * 0.8 + i) * 26 + (i % 3) * 30;
          D.lucciola(g, fx, fy, 2, "#FFF6C9", 0.5);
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
      if (cy < 80) return;
      let best = -1, bestD = 100;
      for (let i = 0; i < opts.length && i < X.length; i++) {
        const d = Math.hypot(cx - X[i] * W, cy - (bolle[i] ? bolle[i].y : 236));
        if (d < bestD) { bestD = d; best = i; }
      }
      if (best >= 0) scegli(best);
    }
    if (canvas) canvas.addEventListener("click", onCanvasClick);

    function onKey(e) {
      if (distrutto || bloccato || finita || fase !== "gioco") return;
      const n = /^[1-4]$/.test(e.key) ? Number(e.key) - 1 : -1;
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

  S.montaBolle = montaBolle;
  S.registra({
    id: "bolle", soloGioco: true, nome: "La Radura delle Bolle", icona: "🎈",
    desc: "Fai scoppiare la bolla con la grafia giusta nella radura di Lino.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["riconosco", "leggo", "verifica"],
    abilita: ["GR", "VE", "PA"], rounds: 6, monta: montaBolle
  });
})();
