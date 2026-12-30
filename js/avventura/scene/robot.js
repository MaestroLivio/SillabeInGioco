"use strict";

/* ==========================================================================
   AVVENTURA · SCENA · «Il Laboratorio di Robotto»
   Ondata 2 di Fase 2: laboratorio illustrato, Robotto operaio, ingranaggi,
   caselle-sillaba e pezzi nel vassoio. Si tocca il pezzo giusto nell'ordine:
   la parola si monta e Robotto si accende. Nessun tempo.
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
    a.forEach(x => { const k = String(x).toUpperCase(); if (!visti.has(k)) { visti.add(k); out.push(String(x).toUpperCase()); } });
    return out;
  }

  function montaRobot(api) {
    const D = window.AvventuraDisegno || null;
    const MS = window.AvventuraMotoreScena || null;
    const A11Y = window.AvventuraMotoreA11y || null;
    const FX = window.AvventuraMotoreFeedback || null;
    const prefs = MS ? MS.preferenze() : { ridotto: false };
    const host = api.host;
    const worldId = (api.world && api.world.id) || "B";
    const total = Math.max(3, Number(api.total) || 5);
    const c = api.content || {};
    let pool = ((c.paroleDaLab && c.paroleDaLab.length ? c.paroleDaLab : c.parole) || []).filter(p => p && p.testo);
    if (!pool.length) pool = [{ testo: "MANO", sillabe: ["MA", "NO"] }, { testo: "PANE", sillabe: ["PA", "NE"] }, { testo: "LAGO", sillabe: ["LA", "GO"] }];
    const extra = (c.sillabe || ["MA", "ME", "MI", "MO", "PA", "PE", "LA", "SO", "TA", "NE"]).map(x => String(x).toUpperCase());
    const W = 960, H = 420;
    const COLORI = ["#FF8A00", "#4FB2D0", "#8E6FD8", "#E86A7A", "#58B368", "#F2B632"];

    let round = 0, word = null, pieces = [], tray = [], placed = 0, ultimo = null;
    let bloccato = false, finita = false, fase = "gioco";
    let corrette = 0, aiuti = 0, tempo = 0;
    let slotAnim = [], slotFill = [], bottoni = [];
    let robotStato = "attesa", robotSalto = 0, lampada = 0;
    let particelle = [];
    let timers = [];
    let canvas = null, wrap = null, progEl = null, promptEl = null;
    let loop = null, distrutto = false;

    host.innerHTML = `<div class="av-scene-robot">
      <div class="av-corsa-head">
        <p class="av-corsa-story">Nel laboratorio di Robotto le parole si montano pezzo dopo pezzo. Leggi la parola sul cartello e tocca i pezzi nell'ordine giusto.</p>
        <div class="av-corsa-tools">
          <button class="av-say-btn" type="button" data-riprova>🔊 Riascolta</button>
          <span class="av-chip" id="avRobotProg">Parola 1/${total} · 🤖 0</span>
        </div>
      </div>
      <div class="av-corsa-wrap">
        <canvas class="av-robot-canvas" role="img" aria-label="Il laboratorio di Robotto con le caselle della parola"></canvas>
        <div class="av-corsa-lanes" id="avRobotBtns"></div>
      </div>
    </div>`;
    wrap = host.querySelector(".av-corsa-wrap");
    const btnsBox = host.querySelector("#avRobotBtns");
    canvas = host.querySelector(".av-robot-canvas");
    progEl = host.querySelector("#avRobotProg");
    const riprova = host.querySelector("[data-riprova]");
    if (riprova) riprova.onclick = () => { if (word) api.sayTarget({ kind: "word", word: word.testo }); };

    function dopo(ms, fn) {
      const t = host.orologio.dopo(() => { timers = timers.filter(x => x !== t); if (!distrutto) fn(); }, ms);
      timers.push(t);
      return t;
    }
    function aggiornaProg() {
      if (progEl) progEl.textContent = `Parola ${Math.min(total, round + 1)}/${total} · 🤖 ${corrette}`;
    }

    function scegliParola() {
      let cand = pool.filter(p => p.testo !== ultimo);
      if (!cand.length) cand = pool;
      const p = cand[Math.floor(Math.random() * cand.length)];
      const sil = (p.sillabe && p.sillabe.length >= 2 ? p.sillabe : String(p.testo).split("")).map(s => String(s).toUpperCase());
      const distr = mescola(uniq(extra.filter(s => !sil.includes(s)))).slice(0, 2);
      while (distr.length < 2) {
        const r = ["BA", "FI", "NU", "RE", "SO", "TA", "LU", "MI"].find(x => !sil.includes(x) && !distr.includes(x));
        if (!r) break;
        distr.push(r);
      }
      return { p, sil, tray: mescola(sil.concat(distr)) };
    }

    function disegnaBottoni() {
      btnsBox.innerHTML = "";
      bottoni = [];
      if (!A11Y) return;
      const gruppo = A11Y.creaGruppo({
        etichetta: "Pezzi da montare: scegli il prossimo pezzo della parola",
        classe: "av-corsa-btns av-bank",
        voci: tray.map((t, i) => ({ val: i, testo: t, aria: `Pezzo ${t}`, classe: "av-lane-btn av-piece" })),
        onScelta: (i) => scegli(Number(i))
      });
      btnsBox.appendChild(gruppo);
      bottoni = Array.from(gruppo.querySelectorAll("button"));
      bottoni.forEach((b, i) => b.style.setProperty("--fiore-col", COLORI[i % COLORI.length]));
      A11Y.live(host);
    }

    function nuovoRound() {
      bloccato = false; fase = "gioco"; placed = 0; robotStato = "attesa"; lampada = 0;
      const sc = scegliParola();
      word = sc.p; pieces = sc.sil; tray = sc.tray; ultimo = word.testo;
      slotAnim = pieces.map(() => 0);
      slotFill = pieces.map(() => null);
      if (canvas) canvas.setAttribute("aria-label", `Il laboratorio di Robotto: monta la parola ${word.testo} con ${pieces.length} pezzi`);
      api.setTarget({ kind: "word", word: word.testo });
      api.sayTarget({ kind: "word", word: word.testo });
      disegnaBottoni();
      aggiornaProg();
      api.aggiornaHud(round, total);
      api.feedback(settings.volume===0 ? "Modello visivo · "+(word.testo) : "");
      if (A11Y) A11Y.annuncia(host, `Robotto vuole la parola ${word.testo}. Tocca i pezzi nell'ordine giusto.`);
    }

    function schizza(x, y, colore) {
      if (prefs.ridotto) return;
      for (let i = 0; i < 12; i++) {
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.6;
        const v = 50 + Math.random() * 120;
        particelle.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vita: 0.7 + Math.random() * 0.5, max: 1.2, r: 2.5 + Math.random() * 3, colore: colore || "#FFD23F" });
      }
    }

    function slotX(i) {
      const n = pieces.length;
      const larg = 112, gap = 18;
      const tot = n * larg + (n - 1) * gap;
      const da = 600 - tot / 2;
      return da + i * (larg + gap) + larg / 2;
    }

    function scegli(i) {
      if (bloccato || finita || fase !== "gioco") return;
      const t = tray[i];
      if (t == null || bottoni[i]?.disabled) return;
      if (t === pieces[placed]) {
        bottoni.forEach(b=>b.classList.remove("av-wrong"));
        const pos = placed;
        slotFill[pos] = t;
        slotAnim[pos] = 1;
        placed++;
        if(placed===pieces.length)api.sayTarget({kind:"word",word:word.testo});
        else speak(t.toLowerCase(),{group:"syl"});
        robotSalto = 1;
        api.play("av-gear");
        if (bottoni[i]) { bottoni[i].disabled = true; bottoni[i].classList.add("av-correct"); }
        schizza(slotX(pos), 240, COLORI[pos % COLORI.length]);
        if (FX) FX.emetti(wrap, "piccolo", { x: 0.62, y: 0.5, colore: COLORI[pos % COLORI.length], suono: false });
        if (placed >= pieces.length) {
          bloccato = true; fase = "festa"; robotStato = "festa"; lampada = 1;
          const esito = api.esitoScena(true, { aiuto:settings.volume===0, suono: "av-bell", messaggio: `Parola montata: ${word.testo}!` });
          api.evidenza({ esito: esito.esito, tentativi: esito.tentativi, aiuto: esito.aiuto, contenuto: { testo: word.testo, sillabe: pieces } });
          if (esito.esito === "corretto") corrette++; else aiuti++;
          bottoni.forEach(b => { b.disabled = true; });
          aggiornaProg();
          if (FX) FX.emetti(wrap, "grande", { x: 0.62, y: 0.42, colore: "#FFD23F", suono: false });
          dopo(1400, avanza);
        } else {
          if (A11Y) A11Y.annuncia(host, `Pezzo giusto! Ancora ${pieces.length - placed} ${pieces.length - placed === 1 ? "pezzo" : "pezzi"}.`);
        }
      } else {
        const r = api.esitoScena(false, { suono: "av-softno", messaggio: "Questo pezzo non entra adesso: guarda la prossima casella." });
        if (bottoni[i]) { bottoni[i].classList.add("av-wrong"); }
        robotStato = "pensa";
        if (!r.ritenta) {
          bloccato = true; fase = "fine";
          for (let k = placed; k < pieces.length; k++) { slotFill[k] = pieces[k]; slotAnim[k] = 0.001; }
          placed = pieces.length;
          bottoni.forEach((b, k) => { b.disabled = true; if (pieces.includes(tray[k]) && !b.classList.contains("av-wrong")) b.classList.add("av-correct"); });
          robotStato = "attesa";
          api.evidenza({ esito: "errore", tentativi: r.tentativi, aiuto: true, contenuto: { testo: word.testo, sillabe: pieces } });
          if (A11Y) A11Y.annuncia(host, `La parola è ${word.testo}. Robotto la mostra per te.`);
          dopo(1500, avanza);
        } else if (A11Y) {
          A11Y.annuncia(host, "Quasi! Quel pezzo non è il prossimo.");
        }
      }
    }

    function avanza() {
      if (finita) return;
      if (round + 1 >= total) {
        finita = true; fase = "fine";
        api.feedback("Robotto è contento: tutte le parole sono montate! 🤖", false);
        api.avanzaScena();
        return;
      }
      api.avanzaScena();
      round++;
      nuovoRound();
    }

    function aggiorna(dt) {
      tempo += dt;
      for (let k = 0; k < slotAnim.length; k++) if (slotAnim[k] > 0 && slotAnim[k] < 1) slotAnim[k] = Math.min(1, slotAnim[k] + dt * 3.2);
      if (robotSalto > 0) robotSalto = Math.max(0, robotSalto - dt * 2.4);
      if (lampada > 0 && lampada < 1) lampada = Math.min(1, lampada + dt * 2);
      particelle.forEach(p => { p.vita -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 280 * dt; });
      particelle = particelle.filter(p => p.vita > 0);
    }

    function ingranaggio(g, x, y, r, denti, colore, vel) {
      g.save();
      g.translate(x, y);
      g.rotate(tempo * vel * (prefs.ridotto ? 0 : 1));
      g.fillStyle = colore;
      for (let i = 0; i < denti; i++) {
        const a = (i / denti) * Math.PI * 2;
        g.beginPath(); g.arc(Math.cos(a) * (r + 6), Math.sin(a) * (r + 6), r * 0.26, 0, Math.PI * 2); g.fill();
      }
      g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.arc(0, 0, r * 0.55, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#3A2A1C"; g.beginPath(); g.arc(0, 0, r * 0.22, 0, Math.PI * 2); g.fill();
      g.restore();
    }

    function robotto(g, x, y, s) {
      const salto = Math.sin(Math.min(1, robotSalto) * Math.PI) * 26;
      g.save();
      g.translate(x, y - salto);
      g.scale(s, s);
      // ombra
      g.fillStyle = "rgba(37,56,77,.16)";
      g.beginPath(); g.ellipse(0, 8 + salto, 58, 12, 0, 0, Math.PI * 2); g.fill();
      // gambe
      g.fillStyle = "#5B6B7C";
      if (D) { D.arrotonda(g, -38, -46, 28, 48, 10); g.fill(); D.arrotonda(g, 10, -46, 28, 48, 10); g.fill(); }
      else { g.fillRect(-38, -46, 28, 48); g.fillRect(10, -46, 28, 48); }
      // corpo
      g.fillStyle = "#7FB8D8";
      if (D) D.arrotonda(g, -58, -168, 116, 126, 22); else g.fillRect(-58, -168, 116, 126);
      g.fill();
      g.strokeStyle = "#3E6B86"; g.lineWidth = 4; g.stroke();
      // pannello
      g.fillStyle = "#FFF4DC";
      if (D) D.arrotonda(g, -34, -140, 68, 54, 10); else g.fillRect(-34, -140, 68, 54);
      g.fill();
      const lampi = ["#FF8A00", "#4FB2D0", "#58B368"];
      lampi.forEach((col, i) => {
        const acceso = lampada > 0.4 || (robotStato === "attesa" && Math.floor(tempo * 1.2 + i) % 3 === 0);
        g.fillStyle = acceso ? col : "rgba(37,56,77,.2)";
        g.beginPath(); g.arc(-18 + i * 18, -126, 6, 0, Math.PI * 2); g.fill();
      });
      g.fillStyle = "#3A2A1C";
      if (D) D.arrotonda(g, -24, -108, 48, 9, 4); else g.fillRect(-24, -108, 48, 9);
      g.fill();
      // braccia
      const alza = robotStato === "festa" ? -1 : 0;
      g.strokeStyle = "#5B6B7C"; g.lineWidth = 16; g.lineCap = "round";
      g.beginPath(); g.moveTo(-56, -132); g.lineTo(-86, -132 + (alza ? -48 : 22)); g.stroke();
      g.beginPath(); g.moveTo(56, -132); g.lineTo(86, -132 + (alza ? -48 : 22)); g.stroke();
      g.fillStyle = "#FFB347";
      g.beginPath(); g.arc(-88, -132 + (alza ? -50 : 24), 12, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(88, -132 + (alza ? -50 : 24), 12, 0, Math.PI * 2); g.fill();
      // testa
      g.fillStyle = "#9CCCE6";
      if (D) D.arrotonda(g, -46, -246, 92, 82, 20); else g.fillRect(-46, -246, 92, 82);
      g.fill();
      g.strokeStyle = "#3E6B86"; g.lineWidth = 4; g.stroke();
      // antenna
      g.strokeStyle = "#5B6B7C"; g.lineWidth = 5;
      g.beginPath(); g.moveTo(0, -246); g.lineTo(0, -270); g.stroke();
      g.fillStyle = robotStato === "festa" ? "#FFD23F" : "#FF8A00";
      g.beginPath(); g.arc(0, -274 - (prefs.ridotto ? 0 : Math.sin(tempo * 3) * 2), 8, 0, Math.PI * 2); g.fill();
      // occhi
      const occhi = robotStato === "festa" ? 9 : robotStato === "pensa" ? 5 : 8;
      g.fillStyle = "#25384D";
      g.beginPath(); g.arc(-18, -212, occhi, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(18, -212, occhi, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(255,255,255,.85)";
      g.beginPath(); g.arc(-16, -215, 2.6, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(20, -215, 2.6, 0, Math.PI * 2); g.fill();
      // bocca
      g.strokeStyle = "#25384D"; g.lineWidth = 4; g.lineCap = "round";
      g.beginPath();
      if (robotStato === "festa") g.arc(0, -192, 13, 0.15 * Math.PI, 0.85 * Math.PI);
      else if (robotStato === "pensa") { g.moveTo(-10, -190); g.lineTo(10, -190); }
      else g.arc(0, -198, 12, 0.2 * Math.PI, 0.8 * Math.PI);
      g.stroke();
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
      // parete laboratorio
      const grad = g.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#F6E7C8"); grad.addColorStop(0.72, "#EAD4AC"); grad.addColorStop(0.73, "#C99B68"); grad.addColorStop(1, "#B2834F");
      g.fillStyle = grad; g.fillRect(0, 0, W, H);
      // mattoni
      g.strokeStyle = "rgba(120,82,44,.14)"; g.lineWidth = 2;
      for (let r = 0; r < 4; r++) for (let q = 0; q < 12; q++) {
        const bx = q * 84 + (r % 2) * 42 - 20, by = 24 + r * 44;
        g.strokeRect(bx, by, 80, 40);
      }
      // finestra
      g.fillStyle = "#BEE6F5"; if (D) D.arrotonda(g, 706, 34, 190, 120, 14); else g.fillRect(706, 34, 190, 120); g.fill();
      g.strokeStyle = "#8A5A30"; g.lineWidth = 8; g.stroke();
      g.beginPath(); g.moveTo(801, 34); g.lineTo(801, 154); g.stroke();
      g.beginPath(); g.moveTo(706, 94); g.lineTo(896, 94); g.stroke();
      if (D && !prefs.ridotto) { D.ellisse(g, 750 + Math.sin(tempo * 0.3) * 14, 70, 26, 10, "rgba(255,255,255,.85)"); D.ellisse(g, 840 + Math.sin(tempo * 0.3 + 2) * 10, 122, 22, 8, "rgba(255,255,255,.75)"); }
      // mensola con barattoli
      g.fillStyle = "#8A5A30"; if (D) D.arrotonda(g, 430, 70, 250, 14, 6); else g.fillRect(430, 70, 250, 14); g.fill();
      const barattoli = ["#FF8A00", "#58B368", "#4FB2D0", "#8E6FD8", "#E86A7A"];
      barattoli.forEach((col, i) => {
        g.fillStyle = "rgba(255,255,255,.65)"; if (D) D.arrotonda(g, 446 + i * 46, 30, 30, 40, 7); else g.fillRect(446 + i * 46, 30, 30, 40); g.fill();
        g.fillStyle = col; g.beginPath(); g.arc(461 + i * 46, 50, 9, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#8A5A30"; g.fillRect(444 + i * 46, 24, 34, 8);
      });
      // ingranaggi appesi
      ingranaggio(g, 408, 156, 34, 8, "#C98A4B", 0.8);
      ingranaggio(g, 452, 200, 22, 7, "#A86B3A", -1.1);
      ingranaggio(g, 760, 208, 28, 8, "#C98A4B", 0.9 + lampada * 1.6);
      // cartello parola
      g.strokeStyle = "#8A5A30"; g.lineWidth = 4;
      g.beginPath(); g.moveTo(600, 0); g.lineTo(600, 40); g.stroke();
      g.fillStyle = "#FFF8E6";
      if (D) D.arrotonda(g, 490, 40, 220, 72, 16); else g.fillRect(490, 40, 220, 72); g.fill();
      g.strokeStyle = "#8A5A30"; g.lineWidth = 5; g.stroke();
      if (word) {
        if (D) D.testo(g, word.testo, 600, 77, { size: String(word.testo).length > 7 ? 30 : 38, colore: "#25384D", ombra: false });
        else { g.fillStyle = "#25384D"; g.font = "800 34px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(word.testo, 600, 77); }
      }
      // luce lampada
      if (lampada > 0 && D) D.macchiaLuce(g, 600, 230, 210, "rgba(255,225,140,.9)", 0.55 * lampada);
      // Robotto
      robotto(g, 214, 388, 1.06);
      // caselle della parola
      for (let i = 0; i < pieces.length; i++) {
        const cx = slotX(i), cy = 228, w = 112, h = 96;
        const pop = slotAnim[i] > 0 && slotAnim[i] < 1 ? 1 + Math.sin(slotAnim[i] * Math.PI) * 0.14 : 1;
        g.save(); g.translate(cx, cy); g.scale(pop, pop);
        g.fillStyle = slotFill[i] ? "#FFF8E6" : "rgba(255,248,230,.6)";
        if (D) D.arrotonda(g, -w / 2, -h / 2, w, h, 16); else g.fillRect(-w / 2, -h / 2, w, h);
        g.fill();
        g.lineWidth = 5; g.strokeStyle = slotFill[i] ? COLORI[i % COLORI.length] : "rgba(138,90,48,.5)";
        g.setLineDash(slotFill[i] ? [] : [10, 8]);
        g.stroke();
        g.setLineDash([]);
        if (slotFill[i]) {
          if (D) D.testo(g, slotFill[i], 0, 3, { size: String(slotFill[i]).length > 3 ? 28 : 40, colore: "#25384D", ombra: false });
          else { g.fillStyle = "#25384D"; g.font = "800 38px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(slotFill[i], 0, 3); }
        } else {
          if (D) D.testo(g, String(i + 1), 0, 2, { size: 26, colore: "rgba(138,90,48,.5)", ombra: false });
        }
        g.restore();
      }
      // particelle
      particelle.forEach(pt => {
        g.globalAlpha = Math.max(0, Math.min(1, pt.vita / pt.max));
        g.fillStyle = pt.colore; g.beginPath(); g.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); g.fill();
      });
      g.globalAlpha = 1;
      g.restore();
    }

    function onKey(e) {
      if (distrutto || bloccato || finita || fase !== "gioco") return;
      const n = /^[1-6]$/.test(e.key) ? Number(e.key) - 1 : -1;
      if (n >= 0 && n < tray.length) { e.preventDefault(); scegli(n); }
    }
    document.addEventListener("keydown", onKey, true);

    function smonta() {
      if (distrutto) return;
      distrutto = true;
      timers.forEach(host.orologio.annulla); timers = [];
      if (loop) loop.stop();
      document.removeEventListener("keydown", onKey, true);
    }

    if (MS) loop = MS.creaLoop({ aggiorna, disegna, autoAvvia: true });
    else { try { disegna(); } catch (e) { /* niente */ } }
    api.impostaScenaControllo({
      pausa() { if (loop) loop.pausa(); },
      riprendi() { if (loop) loop.riprendi(); },
      ripeti() { if (word) api.sayTarget({ kind: "word", word: word.testo }); }
    });

    nuovoRound();
    return smonta;
  }

  S.montaRobot = montaRobot;
  S.registra({
    id: "robot", soloGioco: true, nome: "Il Laboratorio di Robotto", icona: "🤖",
    desc: "Monta la parola pezzo dopo pezzo nel laboratorio di Robotto.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["costruisco", "scrivo", "leggo"],
    abilita: ["SI", "PA", "ME", "SC"], rounds: 5, monta: montaRobot
  });
})();
