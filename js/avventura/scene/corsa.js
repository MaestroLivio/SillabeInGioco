"use strict";

/* ==========================================================================
   AVVENTURA · SCENA · «La Corsa dei Semi di Luce»
   Vertical slice di Fase 0: corsa calma a 3 corsie con Lino animato,
   Radura illustrata a strati, seme di luce, feedback per evento e
   specchio accessibile DOM. Il mondo scorre solo dopo la scelta.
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

  function montaCorsa(api) {
    const D = window.AvventuraDisegno || null;
    const MS = window.AvventuraMotoreScena || null;
    const A11Y = window.AvventuraMotoreA11y || null;
    const FX = window.AvventuraMotoreFeedback || null;
    const prefs = MS ? MS.preferenze() : { ridotto: false, particelle: true };
    const host = api.host;
    const worldId = (api.world && api.world.id) || "A";
    const pal = D ? D.palette(worldId) : { accento: "#FF8A00", cielo2: "#FFF4CC" };
    const total = Math.max(3, Number(api.total) || 6);
    const base = (api.content && api.content.sillabe && api.content.sillabe.length ? api.content.sillabe : ["MA", "ME", "MI", "MO", "PA", "PE"])
      .map(x => String(x).toUpperCase()).filter(Boolean);
    const pool = base.length >= 3 ? base : base.concat(["MA", "ME", "MI"]).slice(0, 3);
    const W = 960, H = 400;
    const LANE_X = [0.2, 0.5, 0.8];

    let round = 0;
    let target = null;
    let opts = [];
    let ultimoTarget = null;
    let locked = false;
    let finita = false;
    let fase = "gioco"; /* gioco | arrivo | fine */
    let scelta = -1;
    let corrette = 0, aiuti = 0;
    let tempo = 0;
    let camera = 0;
    let particelle = [];
    let lampi = [];
    let timers = [];
    let bottoni = [];
    let lino = { lane: 1, x: 0.5, stato: "fermo", saltoAttivo: false, saltoT: 0, inchino: 0 };
    let lanternaAccesa = -1;
    let loop = null;
    let distrutto = false;
    let canvas = null;

    host.innerHTML = `<div class="av-scene-corsa">
      <div class="av-corsa-head">
        <p class="av-corsa-story" id="avCorsaStory">Lino corre nella Radura: scegli la corsia con la sillaba che senti e raccogli il seme di luce.</p>
        <div class="av-corsa-tools">
          <button class="av-say-btn" type="button" data-riprova>🔊 Riascolta</button>
          <span class="av-chip" id="avCorsaProg">Tratto 1/${total} · 🌱 0</span>
        </div>
      </div>
      <div class="av-corsa-wrap">
        <canvas class="av-corsa-canvas" role="img" aria-label="La Radura: Lino corre verso tre corsie con le sillabe"></canvas>
        <div class="av-corsa-lanes" id="avCorsaLanes"></div>
      </div>
    </div>`;

    const wrap = host.querySelector(".av-corsa-wrap");
    const lanesBox = host.querySelector("#avCorsaLanes");
    const progEl = host.querySelector("#avCorsaProg");
    canvas = host.querySelector(".av-corsa-canvas");
    const riprova = host.querySelector("[data-riprova]");
    if (riprova) riprova.onclick = () => { if (target) api.sayTarget({ kind: "syllable", text: target }); };

    function dopo(ms, fn) {
      const t = host.orologio.dopo(() => { timers = timers.filter(x => x !== t); if (!distrutto) fn(); }, ms);
      timers.push(t);
      return t;
    }

    function scegliTarget() {
      let candidati = pool.filter(s => s !== ultimoTarget);
      if (!candidati.length) candidati = pool.slice();
      const t = candidati[Math.floor(Math.random() * candidati.length)];
      const altri = mescola(pool.filter(s => s !== t)).slice(0, 2);
      while (altri.length < 2) {
        const ripiego = ["MA", "ME", "MI", "MO", "PA", "PE", "LA", "LE"].find(s => s !== t && !altri.includes(s));
        if (!ripiego) break;
        altri.push(ripiego);
      }
      return { target: t, opts: mescola([t].concat(altri)) };
    }

    function disegnaBottoni() {
      lanesBox.innerHTML = "";
      bottoni = [];
      if (!A11Y) return;
      const gruppo = A11Y.creaGruppo({
        etichetta: "Scegli la corsia con la sillaba che senti",
        classe: "av-corsa-btns",
        voci: opts.map((o, i) => ({
          val: i, testo: o,
          aria: `Corsia ${i + 1}: ${o}`,
          classe: "av-lane-btn"
        })),
        onScelta: (i) => scegli(Number(i))
      });
      lanesBox.appendChild(gruppo);
      bottoni = Array.from(gruppo.querySelectorAll("button"));
      A11Y.live(host);
    }

    function aggiornaProg() {
      if (!progEl) return;
      const tratto = Math.min(total, round + 1);
      progEl.textContent = `Tratto ${tratto}/${total} · 🌱 ${corrette}`;
    }

    function disabilitaTutti() { bottoni.forEach(b => { b.disabled = true; }); }

    function nuovoRound() {
      locked = false;
      lanternaAccesa = -1;
      lino.saltoAttivo = false;
      lino.stato = "fermo";
      const sc = scegliTarget();
      target = sc.target; opts = sc.opts; ultimoTarget = target;
      api.setTarget({ kind: "syllable", text: target });
      api.sayTarget({ kind: "syllable", text: target });
      disegnaBottoni();
      aggiornaProg();
      api.feedback(settings.volume===0 ? "Cerca "+target : "");
    }

    function esplodi(indice, colore) {
      if (prefs.ridotto) return;
      const cx = LANE_X[indice] * W, cy = 238;
      const n = 16;
      for (let i = 0; i < n; i++) {
        const ang = (Math.PI * 2 * i) / n + Math.random() * 0.4;
        const v = 60 + Math.random() * 110;
        particelle.push({
          x: cx, y: cy, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 60,
          vita: 0.9 + Math.random() * 0.5, max: 1.4, r: 3 + Math.random() * 3,
          colore: i % 3 === 0 ? "#FFFFFF" : (colore || "#FFD23F")
        });
      }
      lampi.push({ indice, t: 0 });
    }

    function scegli(i) {
      if (locked || finita || fase !== "gioco") return;
      const val = opts[i];
      if (val == null) return;
      if (val === target) {
        locked = true; scelta = i;
        lino.lane = i; lino.saltoAttivo = true; lino.saltoT = 0; lino.stato = "salto";
        lanternaAccesa = i;
        api.sayTarget({kind:"syllable",text:target});
        const esito = api.esitoScena(true, { aiuto: settings.volume===0, suono: "av-jump", messaggio: `Sì! ${target}. Seme di luce raccolto ✨` });
        api.evidenza({ esito: esito.esito, tentativi: esito.tentativi, aiuto: esito.aiuto, contenuto: { testo: val, sillaba: target } });
        if (esito.esito === "corretto") corrette++; else aiuti++;
        esplodi(i);
        api.play("av-collect");
        if (FX) FX.emetti(wrap, "medio", { x: LANE_X[i], y: 0.58, colore: pal.accento, suono: false });
        disabilitaTutti();
        if (bottoni[i]) bottoni[i].classList.add("av-correct");
        aggiornaProg();
        const indiceScelto = i;
        dopo(1250, () => avanza(indiceScelto));
      } else {
        const r = api.esitoScena(false, { suono: "av-stumble", messaggio: "Quasi! Quella corsia porta altrove: ascolta ancora e riprova." });
        lino.stato = "inciampo"; lino.inchino = 0;
        if (FX) FX.emetti(wrap, "piccolo", { x: LANE_X[lino.lane], y: 0.82, colore: "#C7B6F0", suono: false, forza: 4 });
        if (bottoni[i]) { bottoni[i].classList.add("av-wrong"); bottoni[i].disabled = true; }
        host.orologio.dopo(() => { if (!distrutto && lino.stato === "inciampo") lino.stato = "fermo"; }, 480);
        if (!r.ritenta) {
          locked = true;
          api.evidenza({ esito: "errore", tentativi: r.tentativi, aiuto: true, contenuto: { testo: val, sillaba: target } });
          const giusta = opts.indexOf(target);
          if (bottoni[giusta]) bottoni[giusta].classList.add("av-correct");
          disabilitaTutti();
          dopo(1150, () => avanza(giusta, true));
        } else {
          api.annuncia("Quasi! Ascolta ancora e riprova.");
        }
      }
    }

    function avanza(indice, saltato) {
      if (finita) return;
      lino.lane = indice;
      lino.stato = "corsa";
      scelta = -1;
      if (round + 1 >= total) {
        fase = "arrivo";
        locked = true;
        api.play("av-arrive");
        api.feedback(saltato ? "La Radura si riaccende: sei arrivato al Nido ✨" : "Sì! La Radura si riaccende: sei arrivato al Nido ✨", false);
        esplodi(indice, "#FFE9A0");
        dopo(1700, () => { finita = true; fase = "fine"; api.avanzaScena(); });
        return;
      }
      api.avanzaScena();
      round++;
      camera = round * 180;
      nuovoRound();
    }

    function aggiorna(dt) {
      tempo += dt;
      const destra = LANE_X[lino.lane] != null ? LANE_X[lino.lane] : 0.5;
      lino.x += (destra - lino.x) * Math.min(1, dt * 8);
      if (lino.saltoAttivo) {
        lino.saltoT += dt / 0.62;
        if (lino.saltoT >= 1) {
          lino.saltoT = 1;
          lino.saltoAttivo = false;
          if (fase === "gioco") lino.stato = "fermo"; else lino.stato = "festa";
        }
      }
      if (lino.stato === "inciampo") { lino.inchino = Math.min(1, lino.inchino + dt * 4); }
      particelle.forEach(p => { p.vita -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; });
      particelle = particelle.filter(p => p.vita > 0);
      lampi.forEach(l => { l.t += dt; });
      lampi = lampi.filter(l => l.t < 0.9);
    }

    function disegna(ts) {
      if (!canvas) return;
      const cssW = canvas.clientWidth || (wrap && wrap.clientWidth) || W;
      const cssH = Math.max(180, Math.round(cssW * (H / W)));
      canvas.style.height = cssH + "px";
      const dim = MS ? MS.dimensiona(canvas, cssW, cssH) : null;
      if (!dim || !dim.ctx) return;
      const ctx = dim.ctx;
      const k = cssW / W;
      ctx.save();
      ctx.scale(k, k);
      const p = D ? D.palette(worldId) : { cielo1: "#D9F1FF", cielo2: "#FFF4CC", collina1: "#BFE8A8", collina2: "#8FD67A", terra: "#7CCF6A", terraScura: "#5AAF52", albero: "#2E7D46", albero2: "#3E9B5A", accento: "#FF8A00" };
      if (D) {
        D.cielo(ctx, W, H, worldId, prefs.ridotto ? 0 : tempo);
        const scorr = prefs.ridotto ? 0 : (camera + (fase === "arrivo" ? 160 : 0));
        D.colline(ctx, W, H, worldId, scorr * 0.35);
        for (let i = 0; i < 6; i++) {
          const x = ((i * 190 - scorr * 0.6) % 1140 + 1140) % 1140 - 80;
          D.albero(ctx, x, 296, 108 + (i % 3) * 26, p.albero, p.albero2, prefs.ridotto ? 0 : tempo);
        }
        D.prato(ctx, W, H, worldId, scorr * 0.5);
      } else {
        ctx.fillStyle = p.cielo2; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = p.terra; ctx.fillRect(0, H * 0.7, W, H * 0.3);
      }
      // sentiero e corsie
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = "#FFF6DC";
      ctx.beginPath(); ctx.moveTo(W * 0.5, 250); ctx.lineTo(LANE_X[2] * W + 120, H); ctx.lineTo(LANE_X[0] * W - 120, H); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 4; ctx.lineCap = "round";
      [0.35, 0.65].forEach(t => {
        ctx.beginPath(); ctx.moveTo(W * 0.5, 250); ctx.lineTo(W * t, H); ctx.stroke();
      });

      // lanterne-corsia con le sillabe
      for (let i = 0; i < opts.length && i < 3; i++) {
        const x = LANE_X[i] * W;
        const sceltaOk = (scelta === i && fase === "gioco");
        const accesa = lanternaAccesa === i;
        if (D) {
          if (accesa) D.macchiaLuce(ctx, x, 236, 120, "rgba(255,220,120,.75)");
          D.lanterna(ctx, x, 268, 1.55, accesa, pal.accento, tempo);
        }
        // tabella della sillaba
        if (D) D.arrotonda(ctx, x - 62, 196, 124, 56, 16);
        ctx.fillStyle = accesa ? "#FFF6C9" : "rgba(255,255,255,.92)";
        ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = accesa ? "#C98F12" : (sceltaOk ? "#2E7D46" : "#C98A4B");
        ctx.stroke();
        if (D) D.testo(ctx, opts[i] || "", x, 225, { size: 34, colore: "#25384D" });
        else { ctx.fillStyle = "#25384D"; ctx.font = "800 34px system-ui"; ctx.textAlign = "center"; ctx.fillText(opts[i] || "", x, 230); }
      }
      // Il seme appare solo dopo la scelta.
      if (locked && target && opts.length && scelta===opts.indexOf(target)) {
        const gi = Math.max(0, opts.indexOf(target));
        const sx = LANE_X[gi] * W, sy = 168 + Math.sin(tempo * 3) * 5;
        if (D) { D.macchiaLuce(ctx, sx, sy, 46, "rgba(255,233,160,.9)"); D.ellisse(ctx, sx, sy, 11, 11, "#FFF3B0"); D.ellisse(ctx, sx - 3, sy - 3, 4, 4, "#FFFFFF"); }
      }
      // Gufo Maestro sulla sinistra
      if (D) D.gufo(ctx, 92, 150, 0.62, tempo);
      // Lino
      const lx = lino.x * W;
      if (D) {
        D.lino(ctx, lx, 372, 1.28, {
          stato: lino.stato, t: tempo, saltoT: lino.saltoT,
          fase: prefs.ridotto ? 0 : tempo * 9
        });
      }
      // particelle
      particelle.forEach(pt => {
        ctx.globalAlpha = Math.max(0, Math.min(1, pt.vita / pt.max));
        ctx.fillStyle = pt.colore;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
      // lucciole d'ambiente
      if (!prefs.ridotto && D) {
        for (let i = 0; i < 7; i++) {
          const fx = ((i * 137 + tempo * (8 + i * 2)) % (W + 60)) - 30;
          const fy = 150 + Math.sin(tempo * 0.9 + i) * 34 + (i % 3) * 28;
          D.lucciola(ctx, fx, fy, 2.2, "#FFE9A0", 0.65);
        }
      }
      // fascia di arrivo
      if (fase === "arrivo" || fase === "fine") {
        if (D) D.macchiaLuce(ctx, W * 0.5, 170, 220, "rgba(255,236,170,.85)");
        if (D) D.testo(ctx, "La Radura si riaccende!", W * 0.5, 92, { size: 40, colore: "#7A4A12" });
      }
      ctx.restore();
    }

    function smonta() {
      if (distrutto) return;
      distrutto = true;
      timers.forEach(host.orologio.annulla);
      timers = [];
      if (loop) loop.stop();
      document.removeEventListener("keydown", onKey, true);
    }

    function onKey(e) {
      if (distrutto || locked || fase !== "gioco") return;
      const n = e.key === "1" ? 0 : e.key === "2" ? 1 : e.key === "3" ? 2 : -1;
      if (n >= 0 && n < opts.length) { e.preventDefault(); scegli(n); }
    }

    if (MS) loop = MS.creaLoop({ aggiorna, disegna, autoAvvia: true });
    else {
      // contesto senza frame (test): disegna una volta
      try { disegna(0); } catch (e) { /* niente canvas */ }
    }
    document.addEventListener("keydown", onKey, true);

    api.impostaScenaControllo({
      pausa() { if (loop) loop.pausa(); },
      riprendi() { if (loop) loop.riprendi(); },
      ripeti() { if (target) api.sayTarget({ kind: "syllable", text: target }); }
    });

    nuovoRound();
    return smonta;
  }

  S.montaCorsa = montaCorsa;
  S.registra({
    id: "corsa", soloGioco: true, nome: "Corsa delle sillabe", icona: "🏃",
    desc: "Corri sulla sillaba che senti e raccogli i semi di luce.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["ascolto", "riconosco", "leggo"],
    abilita: ["AS", "ME", "GR", "SI"], rounds: 6, monta: montaCorsa
  });
})();
