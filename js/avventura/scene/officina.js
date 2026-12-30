"use strict";

/* ==========================================================================
   AVVENTURA · SCENA · «La Macchina dei Suoni»
   Ondata 2 di Fase 2: officina illustrata, caldaia, ingranaggi, lampada e
   quattro boccole con le grafie. Ascolta la parola e incastra il pezzo
   giusto: la macchina si accende e sbuffa vapore. Nessun tempo.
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

  function montaOfficina(api) {
    const D = window.AvventuraDisegno || null;
    const MS = window.AvventuraMotoreScena || null;
    const A11Y = window.AvventuraMotoreA11y || null;
    const FX = window.AvventuraMotoreFeedback || null;
    const prefs = MS ? MS.preferenze() : { ridotto: false };
    const host = api.host;
    const worldId = (api.world && api.world.id) || "C";
    const total = Math.max(3, Number(api.total) || 6);
    const c = api.content || {};
    const suoni = (c.suoni && c.suoni.length) ? c.suoni : [
      { sound: "che", word: "formiche", wrong: ["ce", "cie", "ge"] },
      { sound: "chi", word: "chitarra", wrong: ["ci", "ghi", "gi"] },
      { sound: "ghe", word: "alghe", wrong: ["ge", "ghi", "gue"] }
    ];
    const W = 960, H = 420;
    const X = [0.17, 0.39, 0.61, 0.83];
    const COLORI = ["#FF8A00", "#4FB2D0", "#8E6FD8", "#58B368"];

    let round = 0, target = null, said = null, item = null, opts = [], ultimo = null;
    let bloccato = false, finita = false, fase = "gioco";
    let corrette = 0, aiuti = 0, tempo = 0;
    let acceso = 0, boccole = [], bottoni = [], vapore = [], timers = [];
    let canvas = null, wrap = null, progEl = null;
    let loop = null, distrutto = false;

    host.innerHTML = `<div class="av-scene-officina">
      <div class="av-corsa-head">
        <p class="av-corsa-story">Nell'officina dei suoni difficili la macchina aspetta il pezzo giusto. Ascolta la parola e incastra la grafia che le appartiene.</p>
        <div class="av-corsa-tools">
          <button class="av-say-btn" type="button" data-riprova>🔊 Riascolta</button>
          <span class="av-chip" id="avOffProg">Pezzo 1/${total} · ⚙️ 0</span>
        </div>
      </div>
      <div class="av-corsa-wrap">
        <canvas class="av-officina-canvas" role="img" aria-label="La macchina dei suoni con quattro boccole"></canvas>
        <div class="av-corsa-lanes" id="avOffBtns"></div>
      </div>
    </div>`;
    wrap = host.querySelector(".av-corsa-wrap");
    const btnsBox = host.querySelector("#avOffBtns");
    canvas = host.querySelector(".av-officina-canvas");
    progEl = host.querySelector("#avOffProg");
    const riprova = host.querySelector("[data-riprova]");
    if (riprova) riprova.onclick = () => { if (said) api.sayTarget(said); };

    function dopo(ms, fn) {
      const t = host.orologio.dopo(() => { timers = timers.filter(x => x !== t); if (!distrutto) fn(); }, ms);
      timers.push(t);
      return t;
    }
    function aggiornaProg() {
      if (progEl) progEl.textContent = `Pezzo ${Math.min(total, round + 1)}/${total} · ⚙️ ${corrette}`;
    }

    function scegliTarget() {
      let cand = suoni.filter(s => String(s.sound).toUpperCase() !== ultimo);
      if (!cand.length) cand = suoni;
      const it = cand[Math.floor(Math.random() * cand.length)];
      let alt = uniq([it.sound].concat((it.wrong || []).slice(0, 3))).slice(0, 4);
      ["CHE", "CHI", "CE", "CI", "GHE", "GHI", "GLI", "GN"].forEach(x => { if (alt.length < 4 && !alt.includes(x)) alt.push(x); });
      return { it, target: String(it.sound).toUpperCase(), said: { kind: "sound", word: it.word, text: it.sound }, opts: mescola(alt) };
    }

    function creaBoccole() {
      boccole = opts.map((o, i) => ({ x: X[i] * W, y: 318, incastro: 0, scuoti: 0, giusto: false }));
    }

    function disegnaBottoni() {
      btnsBox.innerHTML = "";
      bottoni = [];
      if (!A11Y) return;
      const gruppo = A11Y.creaGruppo({
        etichetta: "Scegli il pezzo con la grafia giusta",
        classe: "av-corsa-btns av-four",
        voci: opts.map((o, i) => ({ val: i, testo: o, aria: `Pezzo ${i + 1}: ${o}`, classe: "av-lane-btn av-piece" })),
        onScelta: (i) => scegli(Number(i))
      });
      btnsBox.appendChild(gruppo);
      bottoni = Array.from(gruppo.querySelectorAll("button"));
      bottoni.forEach((b, i) => b.style.setProperty("--fiore-col", COLORI[i % COLORI.length]));
      A11Y.live(host);
    }

    function nuovoRound() {
      bloccato = false; fase = "gioco"; acceso = 0; vapore = [];
      const sc = scegliTarget();
      item = sc.it; target = sc.target; said = sc.said; opts = sc.opts; ultimo = target;
      creaBoccole();
      api.setTarget(said);
      api.sayTarget(said);
      disegnaBottoni();
      aggiornaProg();
      api.aggiornaHud(round, total);
      api.feedback(settings.volume===0 ? "Modello visivo · "+(item.word) : "");
      if (A11Y) A11Y.annuncia(host, "Ascolta la parola e scegli il pezzo giusto per la macchina.");
    }

    function schizza(x, y, colore) {
      if (prefs.ridotto) return;
      for (let i = 0; i < 12; i++) {
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.8;
        const v = 60 + Math.random() * 110;
        particelle.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vita: 0.7 + Math.random() * 0.5, max: 1.2, r: 4 + Math.random() * 5, colore: colore || "#FFFFFF" });
      }
    }
    let particelle = [];

    function avviaMacchina(i) {
      const b = boccole[i];
      if (!b) return;
      b.giusto = true; b.incastro = 0.001; acceso = 0.001;
      for (let k = 0; k < 10; k++) {
        if (prefs.ridotto) break;
        vapore.push({ x: 440 + (Math.random() - 0.5) * 40, y: 120, r: 8 + Math.random() * 10, vy: -30 - Math.random() * 40, vita: 0.9 + Math.random() * 0.6, max: 1.5 });
      }
      schizza(b.x, 280, COLORI[i % COLORI.length]);
    }

    function scegli(i) {
      if (bloccato || finita || fase !== "gioco") return;
      const val = opts[i];
      if (val == null) return;
      if (val === target) {
        bloccato = true;
        avviaMacchina(i);
        api.sayTarget(said);
        const esito = api.esitoScena(true, { aiuto:settings.volume===0, suono: "av-gear", messaggio: `Macchinario acceso! ${target}` });
        api.play("av-bell");
        api.evidenza({ esito: esito.esito, tentativi: esito.tentativi, aiuto: esito.aiuto, contenuto: { testo: val, parola: item && item.word || null } });
        if (esito.esito === "corretto") corrette++; else aiuti++;
        bottoni.forEach((b, k) => { b.disabled = true; if (k === i) b.classList.add("av-correct"); });
        aggiornaProg();
        if (FX) FX.emetti(wrap, "medio", { x: X[i], y: 0.66, colore: COLORI[i % COLORI.length], suono: false });
        dopo(1450, avanza);
      } else {
        const r = api.esitoScena(false, { suono: "av-softno", messaggio: "Il pezzo non entra: riascolta la parola." });
        if (boccole[i]) boccole[i].scuoti = 1;
        if (bottoni[i]) { bottoni[i].classList.add("av-wrong"); bottoni[i].disabled = true; }
        if (!r.ritenta) {
          bloccato = true;
          api.evidenza({ esito: "errore", tentativi: r.tentativi, aiuto: true, contenuto: { testo: val, parola: item && item.word || null } });
          const giusto = opts.indexOf(target);
          if (giusto >= 0) avviaMacchina(giusto);
          if (bottoni[giusto]) bottoni[giusto].classList.add("av-correct");
          bottoni.forEach(b => { b.disabled = true; });
          dopo(1450, avanza);
        } else if (A11Y) {
          A11Y.annuncia(host, "Quasi! Quel pezzo non entra: riascolta e riprova.");
        }
      }
    }

    function avanza() {
      if (finita) return;
      if (round + 1 >= total) {
        finita = true; fase = "fine";
        api.feedback("La macchina dei suoni canta e sbuffa vapore! ⚙️", false);
        api.avanzaScena();
        return;
      }
      api.avanzaScena();
      round++;
      nuovoRound();
    }

    function aggiorna(dt) {
      tempo += dt;
      boccole.forEach(b => {
        if (b.giusto && b.incastro > 0 && b.incastro < 1) b.incastro = Math.min(1, b.incastro + dt * 3.2);
        if (b.scuoti > 0) b.scuoti = Math.max(0, b.scuoti - dt * 1.8);
      });
      if (acceso > 0 && acceso < 1) acceso = Math.min(1, acceso + dt * 1.8);
      if (!prefs.ridotto && acceso > 0.4 && Math.random() < dt * 6) {
        vapore.push({ x: 440 + (Math.random() - 0.5) * 36, y: 118, r: 8 + Math.random() * 10, vy: -28 - Math.random() * 34, vita: 0.9 + Math.random() * 0.5, max: 1.4 });
      }
      vapore.forEach(v => { v.vita -= dt; v.y += v.vy * dt; v.x += Math.sin(tempo * 2 + v.y * 0.05) * 6 * dt; v.r += dt * 5; });
      vapore = vapore.filter(v => v.vita > 0);
      particelle.forEach(p => { p.vita -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; });
      particelle = particelle.filter(p => p.vita > 0);
    }

    function ingranaggio(g, x, y, r, denti, colore, vel) {
      g.save(); g.translate(x, y); g.rotate(tempo * vel * (prefs.ridotto ? 0 : 1) * (0.4 + acceso * 2.2));
      g.fillStyle = colore;
      for (let i = 0; i < denti; i++) {
        const a = (i / denti) * Math.PI * 2;
        g.beginPath(); g.arc(Math.cos(a) * (r + 6), Math.sin(a) * (r + 6), r * 0.26, 0, Math.PI * 2); g.fill();
      }
      g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(255,255,255,.32)"; g.beginPath(); g.arc(0, 0, r * 0.55, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#3A2A1C"; g.beginPath(); g.arc(0, 0, r * 0.22, 0, Math.PI * 2); g.fill();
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
      // parete officina
      const grad = g.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#8C9BB0"); grad.addColorStop(0.7, "#6F8098"); grad.addColorStop(0.71, "#4A5A70"); grad.addColorStop(1, "#3B4A5E");
      g.fillStyle = grad; g.fillRect(0, 0, W, H);
      // mattoni
      g.strokeStyle = "rgba(20,30,45,.18)"; g.lineWidth = 2;
      for (let r = 0; r < 4; r++) for (let q = 0; q < 12; q++) {
        const bx = q * 84 + (r % 2) * 42 - 20, by = 20 + r * 46;
        g.strokeRect(bx, by, 80, 42);
      }
      // finestra officina
      g.fillStyle = "#FFE6B8"; if (D) D.arrotonda(g, 734, 30, 170, 112, 12); else g.fillRect(734, 30, 170, 112); g.fill();
      g.strokeStyle = "#3B4A5E"; g.lineWidth = 8; g.stroke();
      g.beginPath(); g.moveTo(819, 30); g.lineTo(819, 142); g.stroke();
      g.beginPath(); g.moveTo(734, 86); g.lineTo(904, 86); g.stroke();
      // luce della lampada quando accesa
      if (acceso > 0 && D) D.macchiaLuce(g, 440, 190, 250, "rgba(255,226,140,.95)", 0.55 * acceso);
      // macchina: caldaia
      g.fillStyle = "#C98A4B";
      if (D) D.arrotonda(g, 352, 150, 176, 170, 26); else g.fillRect(352, 150, 176, 170);
      g.fill();
      g.strokeStyle = "#7A4E2A"; g.lineWidth = 6; g.stroke();
      // fumaiolo
      g.fillStyle = "#8A9BB0"; g.fillRect(408, 96, 64, 60);
      g.strokeStyle = "#4A5A70"; g.lineWidth = 5; g.strokeRect(408, 96, 64, 60);
      g.fillStyle = "#5B6B7C"; g.fillRect(398, 84, 84, 16);
      // oblò-caldaia
      g.fillStyle = acceso > 0.4 ? "#FFE27A" : "#5B6B7C";
      g.beginPath(); g.arc(440, 222, 38, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#7A4E2A"; g.lineWidth = 7; g.stroke();
      if (D && acceso > 0.4) D.macchiaLuce(g, 440, 222, 80, "rgba(255,226,122,.9)", 0.7);
      // manometro
      g.fillStyle = "#FFF8E6"; g.beginPath(); g.arc(494, 176, 20, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#3A2A1C"; g.lineWidth = 4; g.stroke();
      g.strokeStyle = "#E86A7A"; g.lineWidth = 3; g.beginPath(); g.moveTo(494, 176); g.lineTo(494 + Math.cos(-1.9 + acceso * 1.6) * 13, 176 + Math.sin(-1.9 + acceso * 1.6) * 13); g.stroke();
      // ingranaggi
      ingranaggio(g, 286, 182, 44, 10, "#FFB347", 0.9);
      ingranaggio(g, 240, 250, 28, 8, "#F2B632", -1.2);
      ingranaggio(g, 600, 180, 40, 9, "#FFB347", -0.8);
      ingranaggio(g, 644, 242, 24, 7, "#F2B632", 1.1);
      // tubo
      g.strokeStyle = "#8A9BB0"; g.lineWidth = 16; g.lineCap = "round";
      g.beginPath(); g.moveTo(528, 250); g.lineTo(760, 250); g.lineTo(760, 320); g.stroke();
      g.strokeStyle = "#4A5A70"; g.lineWidth = 4;
      g.beginPath(); g.moveTo(528, 242); g.lineTo(752, 242); g.stroke();
      // lampada
      g.strokeStyle = "#3B4A5E"; g.lineWidth = 5;
      g.beginPath(); g.moveTo(440, 0); g.lineTo(440, 44); g.stroke();
      g.fillStyle = acceso > 0.4 ? "#FFD23F" : "#B8C4D4";
      g.beginPath(); g.moveTo(410, 62); g.lineTo(470, 62); g.lineTo(456, 42); g.lineTo(424, 42); g.closePath(); g.fill();
      if (acceso > 0.4 && D) D.macchiaLuce(g, 440, 66, 60, "rgba(255,236,150,.9)", 0.7);
      // boccole / pezzi
      opts.forEach((o, i) => {
        const b = boccole[i] || { x: X[i] * W, y: 318, incastro: 0, scuoti: 0, giusto: false };
        const x = b.x + (b.scuoti > 0 ? Math.sin(tempo * 26) * 5 * b.scuoti : 0);
        const y = b.y - (b.incastro > 0 && b.incastro < 1 ? Math.sin(b.incastro * Math.PI) * 8 : 0);
        if (b.giusto) { if (D) D.macchiaLuce(g, x, y, 96, "rgba(255,236,150,.85)", 0.6); }
        // piastra
        g.fillStyle = b.giusto ? "#FFF8E6" : "#E8EEF6";
        if (D) D.arrotonda(g, x - 66, y - 42, 132, 84, 16); else g.fillRect(x - 66, y - 42, 132, 84);
        g.fill();
        g.lineWidth = 5; g.strokeStyle = b.giusto ? COLORI[i % COLORI.length] : "#4A5A70"; g.stroke();
        // bulloni
        g.fillStyle = "#8A9BB0";
        [[-52, -30], [52, -30], [-52, 30], [52, 30]].forEach(pt => { g.beginPath(); g.arc(x + pt[0], y + pt[1], 4, 0, Math.PI * 2); g.fill(); });
        if (D) D.testo(g, o, x, y + 1, { size: String(o).length > 3 ? 23 : 30, colore: "#25384D", ombra: false });
        else { g.fillStyle = "#25384D"; g.font = "800 26px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(o, x, y + 1); }
      });
      // vapore
      vapore.forEach(v => {
        g.globalAlpha = Math.max(0, Math.min(0.7, v.vita / v.max));
        g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(v.x, v.y, v.r, 0, Math.PI * 2); g.fill();
      });
      g.globalAlpha = 1;
      // particelle
      particelle.forEach(pt => {
        g.globalAlpha = Math.max(0, Math.min(1, pt.vita / pt.max));
        g.fillStyle = pt.colore; g.beginPath(); g.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); g.fill();
      });
      g.globalAlpha = 1;
      // lucciole
      if (!prefs.ridotto && D) {
        for (let i = 0; i < 4; i++) {
          const fx = ((i * 223 + tempo * (8 + i * 2)) % (W + 60)) - 30;
          const fy = 120 + Math.sin(tempo * 0.8 + i) * 24 + (i % 2) * 26;
          D.lucciola(g, fx, fy, 2, "#FFF6C9", 0.45);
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
      if (cy < 250) return;
      let best = -1, bestD = 92;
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
      ripeti() { if (said) api.sayTarget(said); }
    });

    nuovoRound();
    return smonta;
  }

  S.montaOfficina = montaOfficina;
  S.registra({
    id: "officina", soloGioco: true, nome: "La Macchina dei Suoni", icona: "⚙️",
    desc: "Incastra il pezzo giusto e accendi la macchina dei suoni difficili.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["riconosco", "verifica", "scrivo"],
    abilita: ["GR", "PA", "VE"], rounds: 6, monta: montaOfficina
  });
})();
