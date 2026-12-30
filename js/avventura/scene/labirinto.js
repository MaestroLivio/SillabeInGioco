"use strict";

/* ==========================================================================
   AVVENTURA · SCENA · «Il Rifugio di Pungo»
   Ondata 2 di Fase 2: bosco illustrato, Pungo il riccio, porte-albero.
   All'inizio si ascolta una parola e si apre la porta giusta; più avanti
   si ascolta una frase e si sceglie la parola che ci vive dentro.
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
    a.forEach(x => { const k = String(x).toLowerCase(); if (!visti.has(k)) { visti.add(k); out.push(x); } });
    return out;
  }

  function montaLabirinto(api) {
    const D = window.AvventuraDisegno || null;
    const MS = window.AvventuraMotoreScena || null;
    const A11Y = window.AvventuraMotoreA11y || null;
    const FX = window.AvventuraMotoreFeedback || null;
    const prefs = MS ? MS.preferenze() : { ridotto: false };
    const host = api.host;
    const worldId = (api.world && api.world.id) || "C";
    const total = Math.max(3, Number(api.total) || 5);
    const c = api.content || {};
    let pool = (c.parole || []).filter(p => p && p.testo);
    if (pool.length < 3) pool = [{ testo: "MANO" }, { testo: "PANE" }, { testo: "LAGO" }, { testo: "RANA" }, { testo: "CASA" }, { testo: "SOLE" }];
    const frasi = (c.frasi || []).filter(f => f && f.testo);
    const W = 960, H = 420;
    const POS3 = [0.22, 0.5, 0.78], POS2 = [0.34, 0.66];
    const COLORI = ["#FF8A00", "#4FB2D0", "#8E6FD8", "#58B368"];

    let round = 0, usaFrase = false, frase = null, target = null, said = null, opts = [], ultimo = null;
    let bloccato = false, finita = false, fase = "gioco";
    let corrette = 0, aiuti = 0, tempo = 0;
    let porte = [], bottoni = [], particelle = [], timers = [];
    let pungoStato = "attesa", linoX = 120;
    let canvas = null, wrap = null, progEl = null;
    let loop = null, distrutto = false;

    host.innerHTML = `<div class="av-scene-labirinto">
      <div class="av-corsa-head">
        <p class="av-corsa-story">Nel bosco di Pungo i sentieri si biforcano in porte-albero. Ascolta e apri la porta giusta per raggiungere il rifugio.</p>
        <div class="av-corsa-tools">
          <button class="av-say-btn" type="button" data-riprova>🔊 Riascolta</button>
          <span class="av-chip" id="avLabProg">Porta 1/${total} · 🍂 0</span>
        </div>
      </div>
      <div class="av-corsa-wrap">
        <canvas class="av-labirinto-canvas" role="img" aria-label="Il bosco di Pungo con le porte-albero"></canvas>
        <div class="av-corsa-lanes" id="avLabBtns"></div>
      </div>
    </div>`;
    wrap = host.querySelector(".av-corsa-wrap");
    const btnsBox = host.querySelector("#avLabBtns");
    canvas = host.querySelector(".av-labirinto-canvas");
    progEl = host.querySelector("#avLabProg");
    const riprova = host.querySelector("[data-riprova]");
    if (riprova) riprova.onclick = () => { if (said) api.sayTarget(said); };

    function dopo(ms, fn) {
      const t = host.orologio.dopo(() => { timers = timers.filter(x => x !== t); if (!distrutto) fn(); }, ms);
      timers.push(t);
      return t;
    }
    function aggiornaProg() {
      if (progEl) progEl.textContent = `Porta ${Math.min(total, round + 1)}/${total} · 🍂 ${corrette}`;
    }

    function paroleDi(f) {
      return (f.parole && f.parole.length ? f.parole : String(f.testo).split(/\s+/)).map(w => String(w).toLowerCase()).filter(Boolean);
    }

    function scegliRound() {
      const vuoleFrase = round >= 3 && frasi.length > 0;
      if (vuoleFrase) {
        let cand = frasi.filter(f => f.testo !== ultimo);
        if (!cand.length) cand = frasi;
        const f = cand[Math.floor(Math.random() * cand.length)];
        const words = uniq(paroleDi(f));
        const bersaglio = words[Math.floor(Math.random() * words.length)];
        const altre = frasi.filter(x => x.testo !== f.testo);
        let altra = "";
        if (altre.length) {
          const f2 = altre[Math.floor(Math.random() * altre.length)];
          altra = paroleDi(f2).find(w => !words.includes(w)) || "";
        }
        if (!altra || altra === bersaglio) altra = ["sole", "luna", "casa", "pane", "lago", "mano"].find(w => w !== bersaglio && !words.includes(w)) || "sole";
        ultimo = f.testo;
        return {
          usaFrase: true, frase: f, target: bersaglio,
          said: { kind: "phrase", frase: f },
          opts: mescola([bersaglio, altra])
        };
      }
      let cand = pool.filter(p => p.testo !== ultimo);
      if (!cand.length) cand = pool;
      const t = cand[Math.floor(Math.random() * cand.length)];
      const altri = mescola(uniq(pool.filter(p => p.testo !== t.testo).map(p => p.testo))).slice(0, 2);
      while (altri.length < 2) {
        const r = ["SOLE", "LUNA", "CASA", "PANE", "LAGO", "MANO", "RANA", "DADO"].find(x => String(x).toLowerCase() !== String(t.testo).toLowerCase() && !altri.includes(x.toLowerCase()));
        if (!r) break;
        altri.push(r);
      }
      ultimo = t.testo;
      return {
        usaFrase: false, frase: null, target: String(t.testo).toLowerCase(),
        said: { kind: "word", word: t.testo },
        opts: mescola([String(t.testo).toLowerCase()].concat(altri.map(x => String(x).toLowerCase())))
      };
    }

    function posizioni() { return opts.length === 2 ? POS2 : POS3; }

    function creaPorte() {
      const P = posizioni();
      porte = P.map((x, i) => ({ x: x * W, aperta: 0, scuoti: 0, giusto: false, sbagliata: false }));
    }

    function disegnaBottoni() {
      btnsBox.innerHTML = "";
      bottoni = [];
      if (!A11Y) return;
      const gruppo = A11Y.creaGruppo({
        etichetta: usaFrase ? "Scegli la parola che è nella frase" : "Scegli la porta con la parola che hai sentito",
        classe: "av-corsa-btns" + (opts.length === 2 ? " av-two" : " av-three"),
        voci: opts.map((o, i) => ({ val: i, testo: usaFrase ? o : o.toUpperCase(), illustrata: !usaFrase, aria: `Porta ${i + 1}: ${o}`, classe: "av-lane-btn" })),
        onScelta: (i) => scegli(Number(i))
      });
      btnsBox.appendChild(gruppo);
      bottoni = Array.from(gruppo.querySelectorAll("button"));
      bottoni.forEach((b, i) => b.style.setProperty("--fiore-col", COLORI[i % COLORI.length]));
      A11Y.live(host);
    }

    function nuovoRound() {
      bloccato = false; fase = "gioco"; pungoStato = "attesa"; linoX = 120;
      const sc = scegliRound();
      usaFrase = sc.usaFrase; frase = sc.frase; target = sc.target; said = sc.said; opts = sc.opts;
      creaPorte();
      api.setTarget(said);
      api.sayTarget(said);
      disegnaBottoni();
      aggiornaProg();
      api.aggiornaHud(round, total);
      api.feedback(settings.volume===0 ? "Modello visivo · "+(usaFrase ? frase.testo : target) : "");
      if (A11Y) A11Y.annuncia(host, usaFrase ? "Ascolta la frase e scegli la parola che è nella frase." : "Ascolta la parola e scegli la porta giusta.");
    }

    function schizza(x, y, colore) {
      if (prefs.ridotto) return;
      for (let i = 0; i < 14; i++) {
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
        const v = 50 + Math.random() * 120;
        particelle.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vita: 0.8 + Math.random() * 0.5, max: 1.3, r: 2.5 + Math.random() * 3, colore: colore || ["#FFD23F", "#FFE9A8", "#BFE8FF"][i % 3] });
      }
    }

    function apri(i) {
      const p = porte[i];
      if (!p) return;
      p.giusto = true; p.aperta = 0.001;
      linoX = Math.max(132, Math.min(W - 70, p.x - 70));
      schizza(p.x, 220, COLORI[i % COLORI.length]);
    }

    function scegli(i) {
      if (bloccato || finita || fase !== "gioco") return;
      const val = opts[i];
      if (val == null) return;
      if (val === target) {
        bloccato = true; pungoStato = "festa";
        apri(i);
        const esito = api.esitoScena(true, { aiuto:settings.volume===0, suono: "av-door", messaggio: usaFrase ? "Porta aperta! La parola è nella frase." : `Porta aperta! ${val.toUpperCase()}` });
        api.evidenza({
          esito: esito.esito, tentativi: esito.tentativi, aiuto: esito.aiuto,
          contenuto: { testo: val, frase: usaFrase && frase ? frase.testo : null, tipo: usaFrase ? "frase" : "parola" }
        });
        if (esito.esito === "corretto") corrette++; else aiuti++;
        bottoni.forEach((b, k) => { b.disabled = true; if (k === i) b.classList.add("av-correct"); });
        aggiornaProg();
        if (FX) FX.emetti(wrap, "medio", { x: posizioni()[i], y: 0.5, colore: COLORI[i % COLORI.length], suono: false });
        dopo(1450, avanza);
      } else {
        const r = api.esitoScena(false, { suono: "av-softno", messaggio: usaFrase ? "Muro dipinto! Riascolta la frase e riprova." : "Muro dipinto! Riascolta e riprova." });
        if (porte[i]) { porte[i].scuoti = 1; porte[i].sbagliata = true; }
        if (bottoni[i]) { bottoni[i].classList.add("av-wrong"); bottoni[i].disabled = true; }
        if (!r.ritenta) {
          bloccato = true;
          api.evidenza({
            esito: "errore", tentativi: r.tentativi, aiuto: true,
            contenuto: { testo: target, frase: usaFrase && frase ? frase.testo : null, tipo: usaFrase ? "frase" : "parola" }
          });
          const giusto = opts.indexOf(target);
          if (giusto >= 0) apri(giusto);
          if (bottoni[giusto]) bottoni[giusto].classList.add("av-correct");
          bottoni.forEach(b => { b.disabled = true; });
          dopo(1450, avanza);
        } else if (A11Y) {
          A11Y.annuncia(host, "Quasi! Riascolta e prova un'altra porta.");
        }
      }
    }

    function avanza() {
      if (finita) return;
      if (round + 1 >= total) {
        finita = true; fase = "fine";
        api.feedback("Il rifugio di Pungo è aperto: il bosco ti ringrazia! 🍂", false);
        api.avanzaScena();
        return;
      }
      api.avanzaScena();
      round++;
      nuovoRound();
    }

    function aggiorna(dt) {
      tempo += dt;
      porte.forEach(p => {
        if (p.giusto && p.aperta > 0 && p.aperta < 1) p.aperta = Math.min(1, p.aperta + dt * 2.2);
        if (p.scuoti > 0) p.scuoti = Math.max(0, p.scuoti - dt * 1.8);
      });
      particelle.forEach(p => { p.vita -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; });
      particelle = particelle.filter(p => p.vita > 0);
    }

    function pungo(g, x, y, s) {
      const salto = pungoStato === "festa" ? -Math.abs(Math.sin(tempo * 6)) * 6 : 0;
      g.save(); g.translate(x, y + salto); g.scale(s, s);
      g.fillStyle = "rgba(37,56,77,.16)";
      g.beginPath(); g.ellipse(0, 4 - salto, 44, 9, 0, 0, Math.PI * 2); g.fill();
      // aculei
      g.fillStyle = "#6B4A2E";
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + (i / 8) * Math.PI;
        const bx = Math.cos(a) * 34, by = -34 + Math.sin(a) * 30;
        const tx = Math.cos(a) * 56, ty = -34 + Math.sin(a) * 48;
        g.beginPath();
        g.moveTo(bx + Math.cos(a + Math.PI / 2) * 9, by + Math.sin(a + Math.PI / 2) * 9);
        g.lineTo(tx, ty);
        g.lineTo(bx - Math.cos(a + Math.PI / 2) * 9, by - Math.sin(a + Math.PI / 2) * 9);
        g.closePath(); g.fill();
      }
      // corpo
      D ? D.ellisse(g, 0, -26, 42, 32, "#C98A4B") : (g.fillStyle = "#C98A4B", g.beginPath(), g.ellipse(0, -26, 42, 32, 0, 0, Math.PI * 2), g.fill());
      // muso
      g.fillStyle = "#F6DDB8"; g.beginPath(); g.ellipse(30, -22, 22, 17, -0.15, 0, Math.PI * 2); g.fill();
      // naso
      g.fillStyle = "#3A2A1C"; g.beginPath(); g.arc(49, -24, 6, 0, Math.PI * 2); g.fill();
      // occhio
      g.beginPath(); g.arc(32, -34, 4.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.arc(33.5, -35.5, 1.6, 0, Math.PI * 2); g.fill();
      // zampa
      g.fillStyle = "#A86B3A";
      g.beginPath(); g.ellipse(14, -2, 12, 7, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(-14, -2, 12, 7, 0, 0, Math.PI * 2); g.fill();
      // guancia
      g.fillStyle = "rgba(232,106,122,.4)"; g.beginPath(); g.arc(24, -18, 6, 0, Math.PI * 2); g.fill();
      g.restore();
    }

    function porta(g, pt, testo, colore, i, ab) {
      const x = pt.x, baseY = 348, an = pt.aperta || 0;
      const scuoti = pt.scuoti > 0 ? Math.sin(tempo * 26) * 5 * pt.scuoti : 0;
      const cx = x + scuoti;
      // tronco-porta
      g.save();
      if (an > 0.05 && an < 1) { if (D && colore) D.macchiaLuce(g, cx, 240, 170, "rgba(255,228,140,.9)", 0.55 * an); }
      // luce interna
      if (an > 0) {
        g.fillStyle = "rgba(255,236,150,.95)";
        g.beginPath(); g.moveTo(cx - 52, baseY); g.lineTo(cx - 52, 218); g.quadraticCurveTo(cx, 156, cx + 52, 218); g.lineTo(cx + 52, baseY); g.closePath(); g.fill();
      }
      // cornice
      g.fillStyle = pt.sbagliata ? "#7A8A6A" : "#8A5A30";
      if (D) D.arrotonda(g, cx - 76, 186, 152, 164, 22); else g.fillRect(cx - 76, 186, 152, 164);
      g.fill();
      g.fillStyle = "#A86B3A";
      if (D) D.arrotonda(g, cx - 64, 198, 128, 152, 16); else g.fillRect(cx - 64, 198, 128, 152);
      g.fill();
      // pannello della porta
      const wPorta = 104 * (1 - an);
      if (wPorta > 4) {
        g.save(); g.translate(cx - 52, 0);
        g.fillStyle = pt.sbagliata ? "#9AAE86" : "#C98A4B";
        g.beginPath(); g.moveTo(0, baseY); g.lineTo(0, 214); g.quadraticCurveTo(wPorta / 2, 168, wPorta, 214); g.lineTo(wPorta, baseY); g.closePath(); g.fill();
        g.strokeStyle = "#8A5A30"; g.lineWidth = 4; g.stroke();
        g.strokeStyle = "rgba(138,90,48,.5)"; g.lineWidth = 3;
        for (let q = 1; q < 3; q++) { g.beginPath(); g.moveTo(wPorta * q / 3, 214); g.lineTo(wPorta * q / 3, baseY); g.stroke(); }
        g.fillStyle = "#FFD23F"; g.beginPath(); g.arc(wPorta - 16, 286, 7, 0, Math.PI * 2); g.fill();
        g.restore();
      }
      // cartello
      g.fillStyle = "#FFF8E6";
      if (D) D.arrotonda(g, cx - 68, 356, 136, 46, 13); else g.fillRect(cx - 68, 356, 136, 46);
      g.fill();
      g.lineWidth = 4; g.strokeStyle = pt.giusto ? colore : "#8A5A30"; g.stroke();
      if (D) D.testo(g, testo, cx, 380, { size: testo.length > 6 ? 20 : 26, colore: "#25384D", ombra: false });
      else { g.fillStyle = "#25384D"; g.font = "800 24px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(testo, cx, 380); }
      // foglie sul tronco
      if (D) { D.ellisse(g, cx - 78, 200, 22, 9, "#58B368", -0.6); D.ellisse(g, cx + 78, 206, 22, 9, "#4CA85E", 0.6); }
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
        for (let i = 0; i < 7; i++) D.albero(g, 30 + i * 152, 278, 100 + (i % 3) * 32, p.albero, p.albero2, prefs.ridotto ? 0 : tempo);
        D.prato(g, W, H, worldId, 0);
      } else { g.fillStyle = "#BFE8A8"; g.fillRect(0, 0, W, H); }
      // sentiero
      g.fillStyle = "rgba(214,182,128,.7)";
      g.beginPath(); g.moveTo(0, H); g.quadraticCurveTo(240, 360, 480, 352); g.quadraticCurveTo(740, 344, W, H); g.closePath(); g.fill();
      // lanterne nel bosco
      if (D && !prefs.ridotto) {
        for (let i = 0; i < 4; i++) D.lucciola(g, 110 + i * 250 + Math.sin(tempo * 0.7 + i) * 20, 130 + Math.cos(tempo * 0.9 + i) * 18, 2.4, "#FFF6C9", 0.6);
      }
      // porte
      const P = posizioni();
      opts.forEach((o, i) => {
        const pt = porte[i] || { x: P[i] * W, aperta: 0, scuoti: 0, giusto: false };
        porta(g, pt, usaFrase ? o : o.toUpperCase(), COLORI[i % COLORI.length], i);
      });
      // Pungo e Lino
      pungo(g, 48, 402, 0.84);
      if (D && !prefs.ridotto) {
        for (let i = 0; i < 3; i++) {
          const bx = ((i * 347 + tempo * (22 + i * 8)) % (W + 80)) - 40;
          const by = 104 + Math.sin(tempo * 1.4 + i * 1.6) * 20 + i * 18;
          const a = Math.sin(tempo * 8 + i) * 0.5;
          g.save(); g.translate(bx, by); g.fillStyle = ["#FFD23F", "#F28CB0", "#C7B6F0"][i];
          g.save(); g.rotate(-0.5 + a); g.beginPath(); g.ellipse(-8, 0, 10, 6, 0, 0, Math.PI * 2); g.fill(); g.restore();
          g.save(); g.rotate(0.5 - a); g.beginPath(); g.ellipse(8, 0, 10, 6, 0, 0, Math.PI * 2); g.fill(); g.restore();
          g.restore();
        }
      }
      if (D) D.lino(g, linoX, 406, 0.66, { stato: pungoStato === "festa" ? "salto" : "fermo", saltoT: pungoStato === "festa" ? (prefs.ridotto ? 0.5 : 0.5 - 0.5 * Math.cos(tempo * 5)) : 0, t: tempo, fase: prefs.ridotto ? 0 : tempo * 7 });
      // particelle
      particelle.forEach(pt => {
        g.globalAlpha = Math.max(0, Math.min(1, pt.vita / pt.max));
        g.fillStyle = pt.colore; g.beginPath(); g.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); g.fill();
      });
      g.globalAlpha = 1;
      g.restore();
    }

    function onCanvasClick(e) {
      if (bloccato || finita || fase !== "gioco" || !canvas) return;
      const rect = canvas.getBoundingClientRect();
      const k = W / Math.max(1, rect.width);
      const cx = (e.clientX - rect.left) * k;
      const cy = (e.clientY - rect.top) * k;
      if (cy < 170 || cy > 406) return;
      const P = posizioni();
      let best = -1, bestD = 86;
      for (let i = 0; i < opts.length && i < P.length; i++) {
        const d = Math.abs(cx - P[i] * W);
        if (d < bestD) { bestD = d; best = i; }
      }
      if (best >= 0) scegli(best);
    }
    if (canvas) canvas.addEventListener("click", onCanvasClick);

    function onKey(e) {
      if (distrutto || bloccato || finita || fase !== "gioco") return;
      const n = /^[1-3]$/.test(e.key) ? Number(e.key) - 1 : -1;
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

  S.montaLabirinto = montaLabirinto;
  S.registra({
    id: "labirinto", soloGioco: true, nome: "Il Rifugio di Pungo", icona: "🌀",
    desc: "Apri la porta-albero giusta nel bosco di Pungo per trovare il rifugio.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["leggo", "verifica", "ascolto"],
    abilita: ["PA", "FR", "ME", "VE"], rounds: 5, monta: montaLabirinto
  });
})();
