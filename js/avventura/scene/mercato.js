"use strict";

/* ==========================================================================
   AVVENTURA · SCENA · «Il Mercato delle Ceste»
   Ondata 2 di Fase 2: bancarelle illustrate, cliente con la richiesta,
   quattro ceste con le parole. Ascolta e servi la cesta giusta. Nessun tempo.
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
    a.forEach(x => { const k = String(x).toUpperCase(); if (!visti.has(k)) { visti.add(k); out.push(x); } });
    return out;
  }

  function montaMercato(api) {
    const D = window.AvventuraDisegno || null;
    const MS = window.AvventuraMotoreScena || null;
    const A11Y = window.AvventuraMotoreA11y || null;
    const FX = window.AvventuraMotoreFeedback || null;
    const prefs = MS ? MS.preferenze() : { ridotto: false };
    const host = api.host;
    const worldId = (api.world && api.world.id) || "D";
    const total = Math.max(3, Number(api.total) || 5);
    const c = api.content || {};
    const pool = (c.parole || []).filter(p => p && p.testo);
    const ripiego = ["APE", "AGO", "ARIA", "AMICO", "MANO", "PANE", "LAGO", "RANA", "CASA", "SOLE"].map(t => ({ testo: t }));
    const base = pool.length >= 4 ? pool : ripiego;
    const sillabe = (c.sillabe || ["MA", "ME", "MI", "MO", "PA", "PE", "LA", "SO"]).map(x => String(x).toUpperCase());
    const W = 960, H = 420;
    const X = [0.17, 0.39, 0.61, 0.83];
    const COLORI = ["#FF8A00", "#4FB2D0", "#8E6FD8", "#58B368"];

    let round = 0, target = null, opts = [], ultimo = null;
    let bloccato = false, finita = false, fase = "gioco";
    let corrette = 0, aiuti = 0, tempo = 0;
    let ceste = [], bottoni = [], particelle = [], timers = [];
    let clienteStato = "attesa";
    let canvas = null, wrap = null, progEl = null;
    let loop = null, distrutto = false;

    host.innerHTML = `<div class="av-scene-mercato">
      <div class="av-corsa-head">
        <p class="av-corsa-story">Al Mercato delle Ceste il cliente chiede una parola. Ascoltala e porgigli la cesta giusta.</p>
        <div class="av-corsa-tools">
          <button class="av-say-btn" type="button" data-riprova>🔊 Riascolta</button>
          <span class="av-chip" id="avMercatoProg">Cesta 1/${total} · 🧺 0</span>
        </div>
      </div>
      <div class="av-corsa-wrap">
        <canvas class="av-mercato-canvas" role="img" aria-label="Il Mercato delle Ceste con quattro ceste di parole"></canvas>
        <div class="av-corsa-lanes" id="avMercatoBtns"></div>
      </div>
    </div>`;
    wrap = host.querySelector(".av-corsa-wrap");
    const btnsBox = host.querySelector("#avMercatoBtns");
    canvas = host.querySelector(".av-mercato-canvas");
    progEl = host.querySelector("#avMercatoProg");
    const riprova = host.querySelector("[data-riprova]");
    if (riprova) riprova.onclick = () => { if (target) api.sayTarget({ kind: "word", word: target.testo }); };

    function dopo(ms, fn) {
      const t = host.orologio.dopo(() => { timers = timers.filter(x => x !== t); if (!distrutto) fn(); }, ms);
      timers.push(t);
      return t;
    }
    function aggiornaProg() {
      if (progEl) progEl.textContent = `Cesta ${Math.min(total, round + 1)}/${total} · 🧺 ${corrette}`;
    }

    function scegliTarget() {
      let cand = base.filter(p => p.testo !== (ultimo && ultimo.testo));
      if (!cand.length) cand = base;
      const t = cand[Math.floor(Math.random() * cand.length)];
      const altriTesti = [];
      base.forEach(p => {
        const k = String(p.testo).toUpperCase();
        if (k !== String(t.testo).toUpperCase() && !altriTesti.includes(k)) altriTesti.push(k);
      });
      const altri = mescola(altriTesti).slice(0, 3).map(k => ({ testo: k }));
      while (altri.length < 3) {
        const r = sillabe.find(x => x !== String(t.testo).toUpperCase() && !altri.some(p => p.testo === x)) || ["BA", "FI", "LU"][altri.length];
        if (!r) break;
        altri.push({ testo: r });
      }
      return { t, opts: mescola([t].concat(altri)) };
    }

    function creaCeste() {
      ceste = opts.map((o, i) => ({ x: X[i] * W, y: 300, scuoti: 0, giusto: false, scelta: 0 }));
    }

    function disegnaBottoni() {
      btnsBox.innerHTML = "";
      bottoni = [];
      if (!A11Y) return;
      const gruppo = A11Y.creaGruppo({
        etichetta: "Scegli la cesta con la parola che chiede il cliente",
        classe: "av-corsa-btns av-four",
        voci: opts.map((o, i) => ({ val: i, testo: String(o.testo).toUpperCase(), illustrata: true, aria: `Cesta ${i + 1}: ${o.testo}`, classe: "av-lane-btn" })),
        onScelta: (i) => scegli(Number(i))
      });
      btnsBox.appendChild(gruppo);
      bottoni = Array.from(gruppo.querySelectorAll("button"));
      bottoni.forEach((b, i) => b.style.setProperty("--fiore-col", COLORI[i % COLORI.length]));
      A11Y.live(host);
    }

    function nuovoRound() {
      bloccato = false; fase = "gioco"; clienteStato = "attesa";
      const sc = scegliTarget();
      target = sc.t; opts = sc.opts; ultimo = target;
      creaCeste();
      api.setTarget({ kind: "word", word: target.testo });
      api.sayTarget({ kind: "word", word: target.testo });
      disegnaBottoni();
      aggiornaProg();
      api.aggiornaHud(round, total);
      api.feedback(settings.volume===0 ? "Cerca "+target.testo : "");
      if (A11Y) A11Y.annuncia(host, `Il cliente chiede ${target.testo}. Scegli la cesta giusta.`);
    }

    function schizza(x, y, colore) {
      if (prefs.ridotto) return;
      for (let i = 0; i < 14; i++) {
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
        const v = 60 + Math.random() * 130;
        particelle.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vita: 0.8 + Math.random() * 0.5, max: 1.3, r: 2.5 + Math.random() * 3, colore: colore || ["#FFF6C9", "#FFD23F", "#FFB3BE"][i % 3] });
      }
    }

    function servi(i) {
      const cs = ceste[i];
      if (!cs) return;
      cs.giusto = true; cs.scelta = 0.001;
      schizza(cs.x, 250, COLORI[i % COLORI.length]);
    }

    function scegli(i) {
      if (bloccato || finita || fase !== "gioco") return;
      const o = opts[i];
      if (!o) return;
      if (o.testo === target.testo) {
        bloccato = true; clienteStato = "festa";
        servi(i);
        api.sayTarget({kind:"word",word:target.testo});
        const esito = api.esitoScena(true, { aiuto:settings.volume===0, suono: "av-bell", messaggio: `Servito! ${target.testo}` });
        api.evidenza({ esito: esito.esito, tentativi: esito.tentativi, aiuto: esito.aiuto, contenuto: { testo: target.testo } });
        if (esito.esito === "corretto") corrette++; else aiuti++;
        bottoni.forEach((b, k) => { b.disabled = true; if (k === i) b.classList.add("av-correct"); });
        aggiornaProg();
        if (FX) FX.emetti(wrap, "medio", { x: X[i], y: 0.6, colore: COLORI[i % COLORI.length], suono: false });
        dopo(1350, avanza);
      } else {
        const r = api.esitoScena(false, { suono: "av-softno", messaggio: "Non è la cesta che chiede il cliente: riascolta." });
        if (ceste[i]) ceste[i].scuoti = 1;
        if (bottoni[i]) { bottoni[i].classList.add("av-wrong"); bottoni[i].disabled = true; }
        if (!r.ritenta) {
          bloccato = true;
          api.evidenza({ esito: "errore", tentativi: r.tentativi, aiuto: true, contenuto: { testo: target.testo } });
          const giusto = opts.findIndex(x => x.testo === target.testo);
          if (giusto >= 0) servi(giusto);
          if (bottoni[giusto]) bottoni[giusto].classList.add("av-correct");
          bottoni.forEach(b => { b.disabled = true; });
          dopo(1350, avanza);
        } else if (A11Y) {
          A11Y.annuncia(host, "Quasi! Riascolta la parola e riprova.");
        }
      }
    }

    function avanza() {
      if (finita) return;
      if (round + 1 >= total) {
        finita = true; fase = "fine";
        api.feedback("Il mercato è servito: tutti i clienti sorridono! 🧺", false);
        api.avanzaScena();
        return;
      }
      api.avanzaScena();
      round++;
      nuovoRound();
    }

    function aggiorna(dt) {
      tempo += dt;
      ceste.forEach(cs => {
        if (cs.giusto && cs.scelta > 0 && cs.scelta < 1) cs.scelta = Math.min(1, cs.scelta + dt * 2.4);
        if (cs.scuoti > 0) cs.scuoti = Math.max(0, cs.scuoti - dt * 1.8);
      });
      particelle.forEach(p => { p.vita -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; });
      particelle = particelle.filter(p => p.vita > 0);
    }

    function cliente(g, x, y, s) {
      const salto = clienteStato === "festa" ? -Math.abs(Math.sin(tempo * 7)) * 8 : 0;
      g.save(); g.translate(x, y + salto); g.scale(s, s);
      g.fillStyle = "rgba(37,56,77,.16)";
      g.beginPath(); g.ellipse(0, 6 - salto, 46, 10, 0, 0, Math.PI * 2); g.fill();
      // corpo
      g.fillStyle = "#F6DDB8"; if (D) D.arrotonda(g, -34, -84, 68, 86, 24); else g.fillRect(-34, -84, 68, 86); g.fill();
      g.fillStyle = "#E86A7A"; if (D) D.arrotonda(g, -24, -46, 48, 46, 16); else g.fillRect(-24, -46, 48, 46); g.fill();
      // testa
      g.fillStyle = "#F6DDB8"; g.beginPath(); g.arc(0, -118, 40, 0, Math.PI * 2); g.fill();
      // orecchie
      g.beginPath(); g.moveTo(-34, -138); g.lineTo(-22, -174); g.lineTo(-6, -146); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(34, -138); g.lineTo(22, -174); g.lineTo(6, -146); g.closePath(); g.fill();
      // occhi
      g.fillStyle = "#25384D";
      g.beginPath(); g.arc(-14, -122, 5, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(14, -122, 5, 0, Math.PI * 2); g.fill();
      // guance
      g.fillStyle = "rgba(232,106,122,.45)";
      g.beginPath(); g.arc(-24, -110, 7, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(24, -110, 7, 0, Math.PI * 2); g.fill();
      // bocca
      g.strokeStyle = "#25384D"; g.lineWidth = 4; g.lineCap = "round";
      g.beginPath(); g.arc(0, -108, 11, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
      g.restore();
    }

    function cesta(g, cs, testo, colore, i) {
      const scuoti = cs.scuoti > 0 ? Math.sin(tempo * 26) * 5 * cs.scuoti : 0;
      const salto = cs.giusto && cs.scelta > 0 && cs.scelta < 1 ? Math.sin(cs.scelta * Math.PI) * 14 : 0;
      const x = cs.x + scuoti, y = cs.y - salto;
      if (cs.giusto) { if (D) D.macchiaLuce(g, x, y - 40, 120, "rgba(255,236,150,.85)", 0.6 * (cs.scelta || 0.4)); }
      // cartellino
      g.save(); g.translate(x, y - 112);
      g.fillStyle = "#FFF8E6";
      if (D) D.arrotonda(g, -72, -26, 144, 52, 14); else g.fillRect(-72, -26, 144, 52);
      g.fill();
      g.lineWidth = 4; g.strokeStyle = cs.giusto ? colore : "#8A5A30"; g.stroke();
      if (D) D.testo(g, String(testo).toUpperCase(), 0, 1, { size: String(testo).length > 5 ? 22 : 28, colore: "#25384D", ombra: false });
      else { g.fillStyle = "#25384D"; g.font = "800 26px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(testo).toUpperCase(), 0, 1); }
      g.restore();
      // cesta
      g.save(); g.translate(x, y);
      g.fillStyle = "#D9A45B";
      g.beginPath(); g.moveTo(-70, 0); g.lineTo(70, 0); g.lineTo(54, 62); g.lineTo(-54, 62); g.closePath(); g.fill();
      g.strokeStyle = "#8A5A30"; g.lineWidth = 5; g.stroke();
      // manico
      g.strokeStyle = "#B67C3C"; g.lineWidth = 9; g.lineCap = "round";
      g.beginPath(); g.moveTo(-52, 2); g.quadraticCurveTo(0, -58, 52, 2); g.stroke();
      // intreccio
      g.strokeStyle = "rgba(138,90,48,.45)"; g.lineWidth = 3;
      for (let r = 0; r < 3; r++) {
        g.beginPath(); g.moveTo(-64 + r * 6, 14 + r * 15); g.lineTo(64 - r * 6, 14 + r * 15); g.stroke();
      }
      for (let q = -2; q <= 2; q++) {
        g.beginPath(); g.moveTo(q * 22, 2); g.lineTo(q * 17, 60); g.stroke();
      }
      // etichetta colorata
      g.fillStyle = colore; if (D) D.arrotonda(g, -16, 22, 32, 22, 8); else g.fillRect(-16, 22, 32, 22); g.fill();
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
      // cielo caldo
      const grad = g.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#FFE6B8"); grad.addColorStop(0.55, "#FFD9A0"); grad.addColorStop(1, "#E8B982");
      g.fillStyle = grad; g.fillRect(0, 0, W, H);
      // case sullo sfondo
      const caseCol = ["#F2B880", "#E8A06A", "#F6C99A", "#E39A7A"];
      for (let i = 0; i < 6; i++) {
        const bx = 20 + i * 160, bw = 130, bh = 120 + (i % 3) * 30, by = 240 - bh;
        g.fillStyle = caseCol[i % 4];
        if (D) D.arrotonda(g, bx, by, bw, bh, 8); else g.fillRect(bx, by, bw, bh);
        g.fill();
        g.fillStyle = "#C25E4A";
        g.beginPath(); g.moveTo(bx - 8, by); g.lineTo(bx + bw / 2, by - 44); g.lineTo(bx + bw + 8, by); g.closePath(); g.fill();
        g.fillStyle = "#FFF1D0";
        for (let w = 0; w < 2; w++) { g.fillRect(bx + 22 + w * 54, by + 34, 32, 36); g.fillRect(bx + 22 + w * 54, by + 84, 32, 24); }
      }
      // tende delle bancarelle
      const tende = ["#E86A7A", "#4FB2D0", "#8E6FD8", "#58B368"];
      for (let i = 0; i < 4; i++) {
        const ax = 40 + i * 232, ay = 158, aw = 190, ah = 46;
        g.fillStyle = "#FFF8E6"; if (D) D.arrotonda(g, ax, ay, aw, ah, 10); else g.fillRect(ax, ay, aw, ah); g.fill();
        for (let s = 0; s < 5; s++) {
          g.fillStyle = tende[i]; g.fillRect(ax + s * (aw / 5), ay, aw / 10, ah);
        }
        g.strokeStyle = "rgba(138,90,48,.5)"; g.lineWidth = 3; g.strokeRect(ax, ay, aw, ah);
      }
      // bancone
      g.fillStyle = "#B67C3C"; if (D) D.arrotonda(g, 0, 348, W, 72, 0); else g.fillRect(0, 348, W, 72); g.fill();
      g.fillStyle = "#A06A30"; g.fillRect(0, 348, W, 12);
      // insegna
      g.fillStyle = "#FFF4DC"; if (D) D.arrotonda(g, 330, 14, 300, 46, 14); else g.fillRect(330, 14, 300, 46); g.fill();
      g.strokeStyle = "#8A5A30"; g.lineWidth = 4; g.stroke();
      if (D) D.testo(g, "IL MERCATO DELLE CESTE", 480, 38, { size: 22, colore: "#8A5A30", ombra: false });
      else { g.fillStyle = "#8A5A30"; g.font = "800 22px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("IL MERCATO DELLE CESTE", 480, 38); }
      // cliente a sinistra con fumetto
      cliente(g, 64, 356, 0.72);
      if (target) {
        g.fillStyle = "#FFFFFF"; if (D) D.arrotonda(g, 132, 60, 190, 62, 18); else g.fillRect(132, 60, 190, 62); g.fill();
        g.strokeStyle = "#8A5A30"; g.lineWidth = 4; g.stroke();
        g.beginPath(); g.moveTo(150, 120); g.lineTo(138, 142); g.lineTo(170, 120); g.fillStyle = "#FFFFFF"; g.fill(); g.stroke();
        if (D) D.testo(g, target.testo, 227, 92, { size: String(target.testo).length > 6 ? 26 : 34, colore: "#25384D", ombra: false });
        else { g.fillStyle = "#25384D"; g.font = "800 30px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(target.testo, 227, 92); }
      }
      // ceste
      opts.forEach((o, i) => {
        const cs = ceste[i] || { x: X[i] * W, y: 300, scuoti: 0, giusto: false, scelta: 0 };
        cesta(g, cs, o.testo, COLORI[i % COLORI.length], i);
      });
      // particelle
      particelle.forEach(pt => {
        g.globalAlpha = Math.max(0, Math.min(1, pt.vita / pt.max));
        g.fillStyle = pt.colore; g.beginPath(); g.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); g.fill();
      });
      g.globalAlpha = 1;
      // lucciole
      if (!prefs.ridotto && D) {
        for (let i = 0; i < 5; i++) {
          const fx = ((i * 203 + tempo * (7 + i * 2)) % (W + 60)) - 30;
          const fy = 110 + Math.sin(tempo * 0.8 + i) * 24 + (i % 3) * 26;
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
      if (cy < 150 || cy > 372) return;
      let best = -1, bestD = 96;
      for (let i = 0; i < opts.length && i < X.length; i++) {
        const d = Math.abs(cx - X[i] * W);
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
      ripeti() { if (target) api.sayTarget({ kind: "word", word: target.testo }); }
    });

    nuovoRound();
    return smonta;
  }

  S.montaMercato = montaMercato;
  S.registra({
    id: "mercato", soloGioco: true, nome: "Il Mercato delle Ceste", icona: "🧺",
    desc: "Servi al cliente la cesta con la parola che ha chiesto.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["riconosco", "leggo"],
    abilita: ["PA", "SI", "PR"], rounds: 5, monta: montaMercato
  });
})();
