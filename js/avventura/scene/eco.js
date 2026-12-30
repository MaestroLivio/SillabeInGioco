"use strict";

/* ==========================================================================
   AVVENTURA · SCENA · «L'Eco del Gufo»
   Archetipo "Eco": ascolta la sillaba lanciata dal Gufo Maestro, poi
   accendi la lanterna che la ripete. Scena calma, senza tempo, con
   specchio accessibile DOM e luci/particelle su Canvas.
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

  function montaEco(ctx) {
    const D = window.AvventuraDisegno || null;
    const ricordo = !!(ctx.def && ctx.def.id === "ricordo");
    const MS = window.AvventuraMotoreScena || null;
    const A11Y = window.AvventuraMotoreA11y || null;
    const prefs = MS ? MS.preferenze() : { ridotto: false };
    const host = ctx.host;
    const worldId = (ctx.world && ctx.world.id) || "C";
    const pal = D ? D.palette(worldId) : { accento: "#FFB347" };
    const total = Math.max(3, Number(ctx.def.rounds) || 5);
    const base = (ctx.content && ctx.content.sillabe && ctx.content.sillabe.length ? ctx.content.sillabe : ["MA", "ME", "MI", "MO", "PA", "PE"])
      .map(x => String(x).toUpperCase()).filter(Boolean);
    const pool = base.length >= 3 ? base : base.concat(["MA", "ME", "MI"]).slice(0, 3);
    const W = 960, H = 380;
    const X = [0.24, 0.5, 0.76];

    const daRivedere=new Set();
    let round = 0, target = null, opts = [], ultimo = null;
    let tries = 0, aiutoRound = false, bloccato = false, finita = false, fineTimer = null;
    let corrette = 0, aiuti = 0;
    let tempo = 0, lanternaAccesa = -1, ultimaScelta = -1;
    let particelle = [], onda = null, lampi = [];
    let bottoni = [];
    let linoStato = "fermo";
    let timers = [];
    let canvas = null, wrap = null, progEl = null;
    let loop = null, distrutto = false;

    host.innerHTML = `<div class="av-scene-eco">
      <div class="av-corsa-head">
        <p class="av-corsa-story">${ricordo ? "La Lanterna del Ricordo è quasi spenta: ascolta l'eco e riaccendi la sillaba che si era dimenticata." : "Il Gufo Maestro lancia un suono nel bosco: ascolta l'eco e accendi la lanterna che lo ripete."}</p>
        <div class="av-corsa-tools">
          <button class="av-say-btn" type="button" data-riprova>🔊 Riascolta</button>
          <span class="av-chip" id="avEcoProg">Lanterna 1/${total} · ✨ 0</span>
        </div>
      </div>
      <div class="av-corsa-wrap">
        <canvas class="av-eco-canvas" role="img" aria-label="Una radura del bosco con tre lanterne e il Gufo Maestro"></canvas>
        <div class="av-eco-lanes" id="avEcoLanes"></div>
      </div>
    </div>`;
    wrap = host.querySelector(".av-corsa-wrap");
    const lanesBox = host.querySelector("#avEcoLanes");
    canvas = host.querySelector(".av-eco-canvas");
    progEl = host.querySelector("#avEcoProg");
    const riprova = host.querySelector("[data-riprova]");
    if (riprova) riprova.onclick = () => { if (target) { ctx.sayTarget({ kind: "syllable", text: target }); lanciaOnda(); } };

    function lanciaOnda() { if (!prefs.ridotto) onda = { t: 0 }; }

    function dopo(ms, fn) {
      const t = host.orologio.dopo(() => { timers = timers.filter(x => x !== t); if (!distrutto) fn(); }, ms);
      timers.push(t);
    }

    function aggiornaProg() {
      if (progEl) progEl.textContent = `Lanterna ${Math.min(total, round + 1)}/${total} · ✨ ${corrette}`;
    }

    function scegliTarget() {
      if(ricordo && base.length) {
        const t=base[round%base.length];
        return {target:t,opts:mescola([t,...[...new Set([...pool,"MA","ME","MI"])].filter(x=>x!==t).slice(0,2)])};
      }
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

    function disegnaBottoni() {
      lanesBox.innerHTML = "";
      bottoni = [];
      if (!A11Y) return;
      const gruppo = A11Y.creaGruppo({
        etichetta: "Accendi la lanterna con la sillaba che hai sentito",
        classe: "av-corsa-btns",
        voci: opts.map((o, i) => ({ val: i, testo: o, aria: `Lanterna ${i + 1}: ${o}`, classe: "av-lane-btn" })),
        onScelta: (i) => scegli(Number(i))
      });
      lanesBox.appendChild(gruppo);
      bottoni = Array.from(gruppo.querySelectorAll("button"));
    }

    function nuovoRound() {
      tries = 0; aiutoRound = false; bloccato = false; lanternaAccesa = -1; ultimaScelta = -1; linoStato = "ascolta";
      const sc = scegliTarget();
      target = sc.target; opts = sc.opts; ultimo = target;
      ctx.setTarget({ kind: "syllable", text: target });
      ctx.sayTarget({ kind: "syllable", text: target });
      lanciaOnda();
      disegnaBottoni();
      aggiornaProg();
      ctx.aggiornaHud(round, total);
      aiutoRound=settings.volume===0;
      ctx.feedback(aiutoRound ? "Confronto visivo · Cerca "+target : "");
      if (A11Y) A11Y.annuncia(host, "Ascolta l'eco del Gufo, poi scegli la lanterna.");
    }

    function esplodi(indice) {
      if (prefs.ridotto) return;
      const cx = X[indice] * W, cy = 230;
      for (let i = 0; i < 18; i++) {
        const ang = (Math.PI * 2 * i) / 18 + Math.random() * 0.4;
        const v = 40 + Math.random() * 90;
        particelle.push({ x: cx, y: cy, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 40, vita: 0.9 + Math.random() * 0.5, max: 1.4, r: 2.5 + Math.random() * 3, colore: i % 2 ? "#FFF6C9" : (pal.accento || "#FFB347") });
      }
      lampi.push({ indice, t: 0 });
    }

    function scegli(i) {
      if (bloccato || finita) return;
      const val = opts[i];
      if (val == null) return;
      if (val === target) {
        bloccato = true; ultimaScelta = i; lanternaAccesa = i; linoStato = "festa";
        const esito = ctx.evidenzia(AvventuraEvidenze.daTentativi(tries + 1, {
          aiuto:aiutoRound, abilita: aiutoRound ? ["GR"] : ["AS", "GR"],
          contenuto: { testo: val, parola: (ctx.content.sillaba && ctx.content.sillaba(val).parola) || null }
        }));
        if (tries === 0 && !aiutoRound) corrette++; else {aiuti++;daRivedere.add(target)}
        ctx.riproduci("av-lantern");
        if (window.AvventuraMotoreFeedback) AvventuraMotoreFeedback.emetti(wrap, "medio", { x: X[i], y: 0.6, colore: pal.accento, suono: false });
        ctx.feedback(`Sì! L'eco di ${target} riaccende la lanterna ✨`, false);
        esplodi(i);
        if (bottoni[i]) bottoni[i].classList.add("av-correct");
        bottoni.forEach(b => { b.disabled = true; });
        aggiornaProg();
        dopo(1250, () => avanza());
      } else {
        tries++;
        ctx.riproduci("av-softno");
        if (bottoni[i]) { bottoni[i].classList.add("av-wrong"); bottoni[i].disabled = true; }
        ctx.feedback("Quasi! L'eco torna indietro: ascolta ancora e riprova.", true);
        linoStato = "ascolta";
        if (tries === 1 && A11Y) A11Y.annuncia(host, "Quasi! Ascolta di nuovo e riprova.");
        if (tries >= 2 && !aiutoRound) aiutoRound = true;
      }
    }

    function avanza() {
      if (finita) return;
      if (round + 1 >= total) {
        finita = true;
        if (ricordo) {
          try {
            const p = window.AvventuraStore && AvventuraStore.profilo ? AvventuraStore.profilo() : null;
            if (p && p.capsula && ctx.review) {
              base.slice(total).forEach(t=>daRivedere.add(t));
              p.capsula.fatta = !daRivedere.size;
              if(daRivedere.size)p.capsula.contenuti=[...daRivedere];
              AvventuraStore.salva();
            }
          } catch (e) { /* niente */ }
          ctx.apriRisultato({ icona: "🏮", titolo: "La Lanterna brilla di nuovo!", corrette, total, aiuti, unita: ctx.unit, momento: "ascolto" });
          return;
        }
        const momScena = (ctx.momento === "riconosco" || ctx.momento === "ascolto") ? ctx.momento : "ascolto";
        try { if (typeof unitaMomentoFatto === "function") unitaMomentoFatto(ctx.unit, momScena); } catch (e) { /* niente */ }
        ctx.apriRisultato({ icona: "🦉", titolo: "La Radura risponde!", corrette, total, aiuti, unita: ctx.unit, momento: momScena });
        return;
      }
      round++;
      nuovoRound();
    }

    function aggiorna(dt) {
      tempo += dt;
      if (onda) { onda.t += dt / 1.1; if (onda.t >= 1) onda = null; }
      particelle.forEach(p => { p.vita -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt; });
      particelle = particelle.filter(p => p.vita > 0);
      lampi.forEach(l => { l.t += dt; });
      lampi = lampi.filter(l => l.t < 0.9);
    }

    function disegna() {
      if (!canvas) return;
      const cssW = canvas.clientWidth || (wrap && wrap.clientWidth) || W;
      const cssH = Math.max(170, Math.round(cssW * (H / W)));
      canvas.style.height = cssH + "px";
      const dim = MS ? MS.dimensiona(canvas, cssW, cssH) : null;
      if (!dim || !dim.ctx) return;
      const g = dim.ctx;
      const k = cssW / W;
      g.save();
      g.scale(k, k);
      const p = D ? D.palette(worldId) : { albero: "#243B2A", albero2: "#35553A", terra: "#6A4A2E", terraScura: "#4A3320" };
      if (D) {
        D.cielo(g, W, H, worldId, prefs.ridotto ? 0 : tempo);
        D.colline(g, W, H, worldId, 0);
        for (let i = 0; i < 6; i++) {
          const x = 50 + i * 185;
          D.albero(g, x, 286, 120 + (i % 3) * 30, p.albero, p.albero2, prefs.ridotto ? 0 : tempo);
        }
        D.prato(g, W, H, worldId, 0);
        // radura illuminata
        D.macchiaLuce(g, W * 0.5, 250, 320, "rgba(255,220,140,.35)");
        // Gufo sul trespolo a sinistra
        D.gufo(g, 108, 176, 0.74, tempo);
        g.fillStyle = "#7A4E28"; D.arrotonda(g, 76, 176, 64, 10, 5); g.fill();
        // onde dell'eco
        if (onda && !prefs.ridotto) {
          for (let r = 0; r < 3; r++) {
            const rr = ((onda.t + r * 0.22) % 1) * 240;
            g.globalAlpha = Math.max(0, 0.55 * (1 - rr / 240));
            g.strokeStyle = "#FFE9A0"; g.lineWidth = 3;
            g.beginPath(); g.arc(108, 140, 24 + rr, -0.5, 0.5); g.stroke();
          }
          g.globalAlpha = 1;
        }
        // lanterne
        for (let i = 0; i < opts.length && i < 3; i++) {
          const x = X[i] * W;
          const accesa = lanternaAccesa === i;
          if (accesa) D.macchiaLuce(g, x, 254, 130, "rgba(255,220,120,.8)");
          D.lanterna(g, x, 296, 1.7, accesa, pal.accento, tempo);
          D.arrotonda(g, x - 62, 210, 124, 54, 16);
          g.fillStyle = accesa ? "#FFF6C9" : "rgba(255,255,255,.92)"; g.fill();
          g.lineWidth = 4; g.strokeStyle = accesa ? "#C98F12" : "#C98A4B"; g.stroke();
          D.testo(g, opts[i] || "", x, 238, { size: 34 });
        }
        // Lino davanti
        D.lino(g, W * 0.5, 366, 1.08, { stato: linoStato, t: tempo, fase: prefs.ridotto ? 0 : tempo * 8 });
        // lucciole
        if (!prefs.ridotto) {
          for (let i = 0; i < 9; i++) {
            const fx = ((i * 149 + tempo * (10 + i * 2)) % (W + 40)) - 20;
            const fy = 170 + Math.sin(tempo * 0.8 + i) * 30 + (i % 3) * 26;
            D.lucciola(g, fx, fy, 2.2, "#FFE9A0", 0.6);
          }
        }
      }
      particelle.forEach(pt => {
        g.globalAlpha = Math.max(0, Math.min(1, pt.vita / pt.max));
        g.fillStyle = pt.colore; g.beginPath(); g.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); g.fill();
      });
      g.globalAlpha = 1;
      g.restore();
    }

    function smonta() {
      if (distrutto) return;
      distrutto = true;
      timers.forEach(host.orologio.annulla); timers = [];
      if (loop) loop.stop();
      document.removeEventListener("keydown", onKey, true);
    }
    function onKey(e) {
      if (distrutto || bloccato || finita) return;
      const n = e.key === "1" ? 0 : e.key === "2" ? 1 : e.key === "3" ? 2 : -1;
      if (n >= 0 && n < opts.length) { e.preventDefault(); scegli(n); }
    }
    document.addEventListener("keydown", onKey, true);
    if (MS) loop = MS.creaLoop({ aggiorna, disegna, autoAvvia: true });
    else { try { disegna(); } catch (e) { /* niente */ } }
    ctx.impostaControllo({
      pausa() { if (loop) loop.pausa(); },
      riprendi() { if (loop) loop.riprendi(); },
      smonta
    });

    nuovoRound();
    return smonta;
  }

  S.registra({
    id: "eco", nome: "L'Eco del Gufo", icona: "🦉",
    desc: "Ascolta l'eco del Gufo e accendi la lanterna con la sillaba giusta.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["ascolto", "riconosco"],
    abilita: ["AS", "ME", "GR"], rounds: 5, monta: montaEco
  });
  /* La Lanterna del Ricordo: stessa scena, contenuti della capsula del ripasso. */
  S.registra({
    id: "ricordo", soloGioco: true, nome: "La Lanterna del Ricordo", icona: "🏮",
    desc: "Riaccendi i suoni del ripasso con l'eco del Gufo.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["ascolto"],
    abilita: ["AS", "ME", "GR"], rounds: 4, monta: montaEco
  });
})();
