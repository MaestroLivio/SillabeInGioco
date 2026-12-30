"use strict";

/* ==========================================================================
   AVVENTURA · SCENA · «Pesca delle sillabe — Lo Stagno degli Specchi»
   Ondata 1 di Fase 2: stagno illustrato, pesci-sillaba che nuotano lenti,
   canna di Lino, Pippo sulla riva. Si tocca il pesce (o il suo bottone):
   il pesce giusto abbocca e diventa una bolla di luce. Nessun tempo.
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

  function montaPesca(api) {
    const D = window.AvventuraDisegno || null;
    const MS = window.AvventuraMotoreScena || null;
    const A11Y = window.AvventuraMotoreA11y || null;
    const FX = window.AvventuraMotoreFeedback || null;
    const prefs = MS ? MS.preferenze() : { ridotto: false };
    const host = api.host;
    const worldId = (api.world && api.world.id) || "B";
    const pal = D ? D.palette(worldId) : { accento: "#FF8A00" };
    const total = Math.max(3, Number(api.total) || 6);
    const base = (api.content && api.content.sillabe && api.content.sillabe.length ? api.content.sillabe : ["MA", "ME", "MI", "MO", "PA", "PE"])
      .map(x => String(x).toUpperCase()).filter(Boolean);
    const pool = base.length >= 3 ? base : base.concat(["MA", "ME", "MI"]).slice(0, 3);
    const W = 960, H = 420;
    const COLORI = ["#FF9F43", "#4FB2D0", "#F27AA6", "#7CCF6A", "#C7B6F0"];
    const BANDE = [228, 286, 344];

    let round = 0, target = null, opts = [], ultimo = null;
    let bloccato = false, finita = false, fase = "gioco"; /* gioco | presa | fine */
    let corrette = 0, aiuti = 0;
    let tempo = 0;
    let pesci = [];
    let scelta = -1;
    let presa = null; /* {i, t} */
    let particelle = [], bolle = [];
    let bottoni = [];
    let timers = [];
    let linoStato = "fermo";
    let canvas = null, wrap = null, progEl = null;
    let loop = null, distrutto = false;

    host.innerHTML = `<div class="av-scene-pesca">
      <div class="av-corsa-head">
        <p class="av-corsa-story">Nello Stagno degli Specchi nuotano pesci-sillaba. Ascolta quella giusta e tocca il pesce che la porta: lui abboccherà.</p>
        <div class="av-corsa-tools">
          <button class="av-say-btn" type="button" data-riprova>🔊 Riascolta</button>
          <span class="av-chip" id="avPescaProg">Pescata 1/${total} · 🫧 0</span>
        </div>
      </div>
      <div class="av-corsa-wrap">
        <canvas class="av-pesca-canvas" role="img" aria-label="Lo stagno degli specchi con tre pesci che portano una sillaba"></canvas>
        <div class="av-corsa-lanes" id="avPescaBtns"></div>
      </div>
    </div>`;
    wrap = host.querySelector(".av-corsa-wrap");
    const btnsBox = host.querySelector("#avPescaBtns");
    canvas = host.querySelector(".av-pesca-canvas");
    progEl = host.querySelector("#avPescaProg");
    const riprova = host.querySelector("[data-riprova]");
    if (riprova) riprova.onclick = () => { if (target) api.sayTarget({ kind: "syllable", text: target }); };

    function dopo(ms, fn) {
      const t = host.orologio.dopo(() => { timers = timers.filter(x => x !== t); if (!distrutto) fn(); }, ms);
      timers.push(t);
      return t;
    }

    function aggiornaProg() {
      if (progEl) progEl.textContent = `Pescata ${Math.min(total, round + 1)}/${total} · 🫧 ${corrette}`;
    }

    function scegliTarget() {
      let cand = pool.filter(s => s !== ultimo);
      if (!cand.length) cand = pool.slice();
      const t = cand[Math.floor(Math.random() * cand.length)];
      const altri = mescola(pool.filter(s => s !== t)).slice(0, 2);
      while (altri.length < 2) {
        const r = ["MA", "ME", "MI", "MO", "PA", "PE", "LA", "LE"].find(s => s !== t && !altri.includes(s));
        if (!r) break;
        altri.push(r);
      }
      return { target: t, opts: mescola([t].concat(altri)) };
    }

    function creaPesci() {
      pesci = opts.map((val, i) => ({
        i, val, colore: COLORI[i % COLORI.length],
        baseX: W * 0.5 + (i - 1) * 26,
        baseY: BANDE[i] != null ? BANDE[i] : BANDE[BANDE.length - 1],
        amp: 190 + i * 28,
        vel: 0.34 + i * 0.05,
        fase: i * 2.1 + 0.6,
        x: W * 0.5, y: BANDE[i] || 280, dir: 1,
        scatto: 0, preso: false
      }));
    }

    function disegnaBottoni() {
      btnsBox.innerHTML = "";
      bottoni = [];
      if (!A11Y) return;
      const gruppo = A11Y.creaGruppo({
        etichetta: "Scegli il pesce con la sillaba che hai sentito",
        classe: "av-corsa-btns",
        voci: opts.map((o, i) => ({ val: i, testo: o, aria: `Pesce ${i + 1}: ${o}`, classe: "av-lane-btn av-pesce-btn" })),
        onScelta: (i) => scegli(Number(i))
      });
      btnsBox.appendChild(gruppo);
      bottoni = Array.from(gruppo.querySelectorAll("button"));
      bottoni.forEach((b, i) => { b.style.setProperty("--pesce-col", COLORI[i % COLORI.length]); });
    }

    function nuovoRound() {
      bloccato = false; scelta = -1; presa = null; linoStato = "fermo";
      const sc = scegliTarget();
      target = sc.target; opts = sc.opts; ultimo = target;
      creaPesci();
      api.setTarget({ kind: "syllable", text: target });
      api.sayTarget({ kind: "syllable", text: target });
      disegnaBottoni();
      aggiornaProg();
      api.feedback(settings.volume===0 ? "Cerca "+target : "");
      if (A11Y) A11Y.annuncia(host, "Ascolta la sillaba e tocca il pesce giusto.");
    }

    function schizza(x, y, colore) {
      if (prefs.ridotto) return;
      for (let i = 0; i < 14; i++) {
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
        const v = 60 + Math.random() * 120;
        particelle.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vita: 0.8 + Math.random() * 0.4, max: 1.2, r: 3 + Math.random() * 2.5, colore: colore || "#BFE8FF" });
      }
      bolle.push({ x, y, t: 0, colore: "#FFF6C9" });
    }

    function scegli(i) {
      if (bloccato || finita || fase !== "gioco") return;
      const val = opts[i];
      if (val == null || !pesci[i]) return;
      if (val === target) {
        bloccato = true; scelta = i; linoStato = "festa";
        presa = { i, t: 0 };
        pesci[i].preso = true;
        api.play("av-jump");
        api.play("av-collect");
        api.sayTarget({kind:"syllable",text:target});
        const esito = api.esitoScena(true, { aiuto:settings.volume===0, suono: false, messaggio: `Abbocca! ${target} è nel cesto 🫧` });
        api.evidenza({ esito: esito.esito, tentativi: esito.tentativi, aiuto: esito.aiuto, contenuto: { testo: val, sillaba: target } });
        if (esito.esito === "corretto") corrette++; else aiuti++;
        schizza(pesci[i].x, pesci[i].y, pesci[i].colore);
        if (FX) FX.emetti(wrap, "medio", { x: pesci[i].x / W, y: pesci[i].y / H, colore: pesci[i].colore, suono: false });
        bottoni.forEach((b, k) => { b.disabled = true; if (k === i) b.classList.add("av-correct"); });
        aggiornaProg();
        dopo(1350, () => avanza());
      } else {
        const r = api.esitoScena(false, { suono: "av-splash", messaggio: "Acqua! Quel pesce porta un'altra sillaba: ascolta ancora e riprova." });
        pesci[i].scatto = 1;
        schizza(pesci[i].x, pesci[i].y, "#DDF4FF");
        if (bottoni[i]) { bottoni[i].classList.add("av-wrong"); bottoni[i].disabled = true; }
        if (!r.ritenta) {
          bloccato = true;
          api.evidenza({ esito: "errore", tentativi: r.tentativi, aiuto: true, contenuto: { testo: val, sillaba: target } });
          const giusto = opts.indexOf(target);
          if (bottoni[giusto]) bottoni[giusto].classList.add("av-correct");
          bottoni.forEach(b => { b.disabled = true; });
          dopo(1200, () => avanza());
        } else if (A11Y) A11Y.annuncia(host, "Acqua! Ascolta ancora e riprova.");
      }
    }

    function avanza() {
      if (finita) return;
      presa = null;
      if (round + 1 >= total) {
        finita = true; fase = "fine";
        api.feedback("Cesto pieno di bolle di luce! Pippo fa un salto di gioia 🫧", false);
        api.avanzaScena();
        return;
      }
      api.avanzaScena();
      round++;
      nuovoRound();
    }

    function aggiorna(dt) {
      tempo += dt;
      if (fase === "gioco" || fase === "presa") {
        pesci.forEach(p => {
          const t = host.manuale ? 0 : tempo * p.vel + p.fase;
          const nx = p.baseX + Math.sin(t) * p.amp;
          p.dir = Math.cos(t) >= 0 ? 1 : -1;
          if (!p.preso && host.manuale) {p.x=p.baseX; p.y=p.baseY;}
          else if (!p.preso) { p.x = nx; p.y = p.baseY + Math.sin(t * 1.7 + p.i) * 9; }
          if (p.scatto > 0) p.scatto = Math.max(0, p.scatto - dt * 1.6);
        });
      }
      if (presa) {
        presa.t += dt / 0.9;
        const p = pesci[presa.i];
        if (p) {
          // il pesce salta verso il cesto di Lino (sinistra)
          const k = Math.min(1, presa.t);
          p.x = p.x + (150 - p.x) * k * 0.08;
          p.y = p.y - 90 * Math.sin(k * Math.PI) * 0.35 - 26 * k;
        }
      }
      particelle.forEach(p => { p.vita -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; });
      particelle = particelle.filter(p => p.vita > 0);
      bolle.forEach(b => { b.t += dt; });
      bolle = bolle.filter(b => b.t < 1.2);
    }

    function disegnaPesce(g, p) {
      const x = p.x, y = p.y;
      const dir = p.dir || 1;
      g.save();
      g.translate(x, y);
      g.scale(dir, 1);
      const coda = Math.sin(tempo * 7 + p.i) * 5;
      // coda
      g.fillStyle = p.colore;
      g.beginPath();
      g.moveTo(-52, 0); g.lineTo(-84, -20 + coda); g.lineTo(-80, 22 + coda); g.closePath(); g.fill();
      // pinna
      g.beginPath(); g.moveTo(-6, -22); g.quadraticCurveTo(8, -44, 26, -22); g.closePath(); g.fill();
      // corpo
      g.beginPath(); g.ellipse(0, 0, 62, 31, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(255,255,255,.35)";
      g.beginPath(); g.ellipse(-8, -10, 40, 9, -0.1, 0, Math.PI * 2); g.fill();
      // occhio
      g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(36, -7, 8, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#25384D"; g.beginPath(); g.arc(38, -7, 4, 0, Math.PI * 2); g.fill();
      // etichetta-sillaba
      g.scale(dir, 1); // testo non specchiato
      g.fillStyle = "rgba(255,255,255,.94)";
      if (D) D.arrotonda(g, -42, -21, 78, 40, 12); else { g.beginPath(); g.rect(-42, -21, 78, 40); }
      g.fill();
      g.lineWidth = 3.5; g.strokeStyle = "#25384D"; g.stroke();
      if (D) D.testo(g, p.val, -3, 0, { size: 27, ombra: false });
      else { g.fillStyle = "#25384D"; g.font = "800 27px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(p.val, -3, 1); }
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
      const p = D ? D.palette(worldId) : { albero: "#2E7D46", albero2: "#4CA85E" };
      if (D) {
        D.cielo(g, W, H, worldId, prefs.ridotto ? 0 : tempo);
        D.colline(g, W, H, worldId, 0);
        for (let i = 0; i < 7; i++) {
          const x = 40 + i * 155;
          D.albero(g, x, 214, 96 + (i % 3) * 26, p.albero, p.albero2, prefs.ridotto ? 0 : tempo);
        }
      }
      // stagno
      const acqua = g.createLinearGradient(0, 170, 0, 380);
      acqua.addColorStop(0, "#BFE8F5"); acqua.addColorStop(0.5, "#6FC3E8"); acqua.addColorStop(1, "#3E9BC8");
      g.fillStyle = acqua;
      g.beginPath();
      g.moveTo(0, 190); g.quadraticCurveTo(W * 0.5, 160, W, 190);
      g.lineTo(W, 372); g.quadraticCurveTo(W * 0.5, 392, 0, 372); g.closePath(); g.fill();
      // riflessi
      g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = 3; g.lineCap = "round";
      for (let i = 0; i < 5; i++) {
        const yy = 216 + i * 34;
        const drift = prefs.ridotto ? 0 : Math.sin(tempo * 0.8 + i) * 22;
        g.beginPath(); g.moveTo(W * 0.18 + drift, yy); g.quadraticCurveTo(W * 0.26 + drift, yy - 8, W * 0.34 + drift, yy); g.stroke();
        g.beginPath(); g.moveTo(W * 0.66 - drift, yy + 8); g.quadraticCurveTo(W * 0.74 - drift, yy, W * 0.82 - drift, yy + 8); g.stroke();
      }
      // ninfee
      [[170, 246, 30], [790, 232, 26], [700, 350, 34], [260, 352, 28]].forEach(([x, y, r], i) => {
        g.fillStyle = i % 2 ? "#3E9B5A" : "#58B368";
        g.beginPath(); g.arc(x, y, r, 0.35, Math.PI * 2 - 0.35); g.lineTo(x, y); g.closePath(); g.fill();
        if (i % 2 === 0) { g.fillStyle = "#FFB3BE"; g.beginPath(); g.arc(x - 5, y - 6, 6, 0, Math.PI * 2); g.arc(x + 6, y - 4, 5, 0, Math.PI * 2); g.fill(); }
      });
      // pesci
      pesci.forEach(fp => { if (!fp.preso) disegnaPesce(g, fp); });
      // bolla di luce del pesce preso
      if (presa && pesci[presa.i]) {
        const fp = pesci[presa.i];
        if (D) D.macchiaLuce(g, fp.x, fp.y - 12, 70, "rgba(255,246,201,.95)");
        if (D) D.testo(g, fp.val, fp.x, fp.y - 12, { size: 34, colore: "#7A4A12" });
      }
      // riva sinistra e Lino pescatore
      g.fillStyle = "#8FD67A";
      g.beginPath(); g.moveTo(0, 330); g.quadraticCurveTo(120, 316, 230, 352); g.lineTo(230, H); g.lineTo(0, H); g.closePath(); g.fill();
      g.fillStyle = "#6FBF4A";
      g.beginPath(); g.moveTo(0, 356); g.quadraticCurveTo(110, 344, 200, 372); g.lineTo(200, H); g.lineTo(0, H); g.closePath(); g.fill();
      // canna e lenza
      const lx = 140, ly = 372;
      const sceltaX = scelta >= 0 && pesci[scelta] ? pesci[scelta].x : W * 0.5;
      const sceltaY = scelta >= 0 && pesci[scelta] ? pesci[scelta].y : 280;
      const puntaX = 236, puntaY = 218;
      g.strokeStyle = "#7A4E28"; g.lineWidth = 6; g.lineCap = "round";
      g.beginPath(); g.moveTo(lx + 26, ly - 54); g.quadraticCurveTo(196, 262, puntaX, puntaY); g.stroke();
      // lenza
      g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 2.5;
      const lenzaX = bloccato && scelta >= 0 ? sceltaX : 300;
      const lenzaY = bloccato && scelta >= 0 ? sceltaY - 6 : 286;
      g.beginPath(); g.moveTo(puntaX, puntaY); g.quadraticCurveTo((puntaX + lenzaX) / 2, Math.min(puntaY, lenzaY) + 46, lenzaX, lenzaY); g.stroke();
      // galleggiante
      if (!bloccato) {
        g.fillStyle = "#E86A7A"; g.beginPath(); g.arc(lenzaX, lenzaY, 8, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(lenzaX, lenzaY, 3.5, 0, Math.PI * 2); g.fill();
      }
      // Lino e Pippo
      if (D) {
        D.lino(g, lx, ly, 1.12, { stato: linoStato, t: tempo, fase: prefs.ridotto ? 0 : tempo * 8 });
        // Pippo sulla riva destra (SVG sprite)
        const puff = linoStato === "festa" ? -8 - Math.abs(Math.sin(tempo * 8)) * 10 : 0;
        g.save();
        g.translate(W - 84, 400 + puff);
        g.scale(1.25, 1.25);
        g.fillStyle = "rgba(37,56,77,.14)"; g.beginPath(); g.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#F4E7D6";
        g.beginPath(); g.ellipse(0, -26, 20, 19, 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(-11, -58, 6, 19, -0.1, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(11, -58, 6, 19, 0.1, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#FFB7C4";
        g.beginPath(); g.ellipse(-11, -57, 2.8, 12, -0.1, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(11, -57, 2.8, 12, 0.1, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#F4E7D6"; g.beginPath(); g.arc(0, -44, 17, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#3A2A1C"; g.beginPath(); g.arc(-7, -46, 2.6, 0, Math.PI * 2); g.arc(7, -46, 2.6, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#FF9EB0"; g.beginPath(); g.ellipse(0, -40, 3, 2.2, 0, 0, Math.PI * 2); g.fill();
        g.restore();
      }
      // cesto
      g.fillStyle = "#C98A4B";
      if (D) D.arrotonda(g, 50, 366, 56, 34, 10); g.fill();
      g.strokeStyle = "#8A5A30"; g.lineWidth = 3; g.stroke();
      // particelle
      particelle.forEach(pt => {
        g.globalAlpha = Math.max(0, Math.min(1, pt.vita / pt.max));
        g.fillStyle = pt.colore; g.beginPath(); g.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); g.fill();
      });
      g.globalAlpha = 1;
      // bolle di luce
      bolle.forEach(b => {
        const rr = 12 + b.t * 30;
        g.globalAlpha = Math.max(0, 0.7 * (1 - b.t / 1.2));
        g.strokeStyle = "#FFF6C9"; g.lineWidth = 3;
        g.beginPath(); g.arc(b.x, b.y - b.t * 60, rr, 0, Math.PI * 2); g.stroke();
        g.globalAlpha = 1;
      });
      // canneti in primo piano
      if (!prefs.ridotto) {
        for (let i = 0; i < 5; i++) {
          const bx = 12 + i * 16, sway = Math.sin(tempo * 1.4 + i) * 6;
          g.strokeStyle = "#3E9B5A"; g.lineWidth = 5; g.lineCap = "round";
          g.beginPath(); g.moveTo(bx, H); g.quadraticCurveTo(bx + sway, H - 50, bx + sway * 2, H - 96 - i * 6); g.stroke();
          g.fillStyle = "#8A5A30"; D && D.arrotonda(g, bx + sway * 2 - 5, H - 112 - i * 6, 10, 26, 5); g.fill();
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
      let best = -1, bestD = 90;
      pesci.forEach(p => {
        const d = Math.hypot(p.x - cx, p.y - cy);
        if (d < bestD) { bestD = d; best = p.i; }
      });
      if (best >= 0) scegli(best);
    }
    if (canvas) canvas.addEventListener("click", onCanvasClick);

    function smonta() {
      if (distrutto) return;
      distrutto = true;
      timers.forEach(host.orologio.annulla); timers = [];
      if (loop) loop.stop();
      document.removeEventListener("keydown", onKey, true);
      if (canvas) canvas.removeEventListener("click", onCanvasClick);
    }
    function onKey(e) {
      if (distrutto || bloccato || finita || fase !== "gioco") return;
      const n = e.key === "1" ? 0 : e.key === "2" ? 1 : e.key === "3" ? 2 : -1;
      if (n >= 0 && n < opts.length) { e.preventDefault(); scegli(n); }
    }
    document.addEventListener("keydown", onKey, true);
    if (MS) loop = MS.creaLoop({ aggiorna, disegna, autoAvvia: true });
    else { try { disegna(); } catch (e) { /* niente */ } }

    api.impostaScenaControllo({
      pausa() { if (loop) loop.pausa(); },
      riprendi() { if (loop) loop.riprendi(); },
      ripeti() { if (target) api.sayTarget({ kind: "syllable", text: target }); }
    });

    nuovoRound();
    return smonta;
  }

  S.montaPesca = montaPesca;
  S.registra({
    id: "pesca", soloGioco: true, nome: "Pesca delle sillabe", icona: "🎣",
    desc: "Pesca il pesce-sillaba che senti nello Stagno degli Specchi.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["ascolto", "riconosco"],
    abilita: ["AS", "GR", "ME", "SI"], rounds: 6, monta: montaPesca
  });
})();
