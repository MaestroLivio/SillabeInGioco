"use strict";

/* ==========================================================================
   AVVENTURA · SCENA · «L'Astronave delle Frasi»
   Ondata 2 di Fase 2: cabina e rampa di lancio nello spazio, razzo di Lino,
   pannelli-parola e serbatoio delle parole. Si ricompone la frase ascoltata
   toccando le parole nell'ordine giusto: il razzo parte. Nessun tempo.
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
  function lcg(seed) {
    let s = seed >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  function montaAstronave(api) {
    const D = window.AvventuraDisegno || null;
    const MS = window.AvventuraMotoreScena || null;
    const A11Y = window.AvventuraMotoreA11y || null;
    const FX = window.AvventuraMotoreFeedback || null;
    const prefs = MS ? MS.preferenze() : { ridotto: false };
    const host = api.host;
    const worldId = (api.world && api.world.id) || "E";
    const total = Math.max(3, Number(api.total) || 4);
    const c = api.content || {};
    let frasi = (c.frasi || []).filter(f => f && f.testo && ((f.parole && f.parole.length >= 2) || String(f.testo).split(/\s+/).length >= 2));
    if (!frasi.length) frasi = [{ testo: "IL GATTO DORME", parole: ["IL", "GATTO", "DORME"] }, { testo: "LA LUNA SPLENDE", parole: ["LA", "LUNA", "SPLENDE"] }, { testo: "LINO LEGGE UN LIBRO", parole: ["LINO", "LEGGE", "UN", "LIBRO"] }];
    const W = 960, H = 430;
    const stelle = (() => { const r = lcg(7); return Array.from({ length: 70 }, () => ({ x: r() * W, y: r() * H * 0.86, r: 1 + r() * 2.2, f: 0.6 + r() * 1.8, p: r() * 6.28 })); })();

    let round = 0, frase = null, words = [], bank = [], said = null, ultimo = null;
    let pos = 0, slotFill = [], slotAnim = [], bottoni = [], usati = new Set();
    let bloccato = false, finita = false, fase = "gioco";
    let corrette = 0, aiuti = 0, tempo = 0;
    let lancio = 0, spinta = 0;
    let particelle = [], timers = [];
    let canvas = null, wrap = null, progEl = null;
    let loop = null, distrutto = false;

    host.innerHTML = `<div class="av-scene-astronave">
      <div class="av-corsa-head">
        <p class="av-corsa-story">L'Astronave delle Frasi aspetta il suo equipaggio di parole. Ascolta la frase e tocca le parole nell'ordine giusto: il razzo partirà.</p>
        <div class="av-corsa-tools">
          <button class="av-say-btn" type="button" data-riprova>🔊 Riascolta la frase</button>
          <span class="av-chip" id="avSpaceProg">Frase 1/${total} · 🚀 0</span>
        </div>
      </div>
      <div class="av-corsa-wrap">
        <canvas class="av-astronave-canvas" role="img" aria-label="L'astronave delle frasi nello spazio con i pannelli della frase"></canvas>
        <div class="av-corsa-lanes" id="avSpaceBtns"></div>
      </div>
    </div>`;
    wrap = host.querySelector(".av-corsa-wrap");
    const btnsBox = host.querySelector("#avSpaceBtns");
    canvas = host.querySelector(".av-astronave-canvas");
    progEl = host.querySelector("#avSpaceProg");
    const riprova = host.querySelector("[data-riprova]");
    if (riprova) riprova.onclick = () => { if (said) api.sayTarget(said); };

    function dopo(ms, fn) {
      const t = host.orologio.dopo(() => { timers = timers.filter(x => x !== t); if (!distrutto) fn(); }, ms);
      timers.push(t);
      return t;
    }
    function aggiornaProg() {
      if (progEl) progEl.textContent = `Frase ${Math.min(total, round + 1)}/${total} · 🚀 ${corrette}`;
    }

    function paroleDi(f) {
      return (f.parole && f.parole.length ? f.parole : String(f.testo).split(/\s+/)).map(w => String(w).toLowerCase()).filter(Boolean);
    }

    function scegliFrase() {
      let cand = frasi.filter(f => f.testo !== ultimo);
      if (!cand.length) cand = frasi;
      const f = cand[Math.floor(Math.random() * cand.length)];
      ultimo = f.testo;
      const ws = paroleDi(f);
      return { f, ws, bank: mescola(ws) };
    }

    function misure() {
      const n = Math.max(1, words.length);
      const gap = 12;
      const bw = Math.max(76, Math.min(140, Math.floor((700 - (n - 1) * gap) / n)));
      const tot = n * bw + (n - 1) * gap;
      return { bw, gap, da: 590 - tot / 2 };
    }
    function slotX(i) {
      const m = misure();
      return m.da + i * (m.bw + m.gap) + m.bw / 2;
    }

    function disegnaBottoni() {
      btnsBox.innerHTML = "";
      bottoni = [];
      if (!A11Y) return;
      const gruppo = A11Y.creaGruppo({
        etichetta: "Parole della frase: toccale nell'ordine giusto",
        classe: "av-corsa-btns av-bank",
        voci: bank.map((w, i) => ({ val: i, testo: w, aria: `Parola ${w}`, classe: "av-lane-btn av-piece" })),
        onScelta: (i) => scegli(Number(i))
      });
      btnsBox.appendChild(gruppo);
      bottoni = Array.from(gruppo.querySelectorAll("button"));
      A11Y.live(host);
    }

    function nuovoRound() {
      parti.disabled=true;
      bloccato = false; fase = "gioco"; pos = 0; lancio = 0; spinta = 0; usati = new Set();
      const sc = scegliFrase();
      frase = sc.f; words = sc.ws; bank = sc.bank;
      said = { kind: "phrase", frase: frase };
      slotFill = words.map(() => null);
      slotAnim = words.map(() => 0);
      if (canvas) canvas.setAttribute("aria-label", `L'astronave delle frasi: ricomponi la frase di ${words.length} parole`);
      api.setTarget(said);
      api.sayTarget(said);
      disegnaBottoni();
      aggiornaProg();
      api.aggiornaHud(round, total);
      api.feedback(settings.volume===0 ? "Modello visivo · "+(words.join(" ")) : "");
      if (A11Y) A11Y.annuncia(host, "Ascolta la frase e tocca le parole nell'ordine giusto.");
    }

    function schizza(x, y, colore) {
      if (prefs.ridotto) return;
      for (let i = 0; i < 10; i++) {
        const ang = Math.random() * Math.PI * 2;
        const v = 40 + Math.random() * 110;
        particelle.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vita: 0.6 + Math.random() * 0.5, max: 1.1, r: 2 + Math.random() * 3, colore: colore || "#FFE9A8" });
      }
    }

    const annulla=document.createElement("button"),parti=document.createElement("button");
    annulla.className="btn ghost small";parti.className="btn primary small";
    annulla.textContent="⌫ Ultimo modulo";parti.textContent="Decolla";
    btnsBox.after(annulla,parti);
    annulla.onclick=()=>{
      if(bloccato||!pos)return;
      const i=Array.from(usati).pop();
      usati.delete(i);pos--;slotFill[pos]=null;slotAnim[pos]=0;
      bottoni[i].disabled=false;bottoni[i].classList.remove("av-correct");
      bottoni[i].focus();parti.disabled=true;
    };
    function scegli(i) {
      if (bloccato || finita || fase !== "gioco") return;
      if (usati.has(i)) return;
      const w = bank[i];
      if (w == null) return;
      if (w === words[pos]) {
        bottoni.forEach(b=>b.classList.remove("av-wrong"));
        slotFill[pos] = w; slotAnim[pos] = 1;
        usati.add(i);
        if (bottoni[i]) { bottoni[i].disabled = true; bottoni[i].classList.add("av-correct"); }
        pos++; spinta = 1;
        api.play("av-thrust");
        schizza(slotX(pos - 1), 236, ["#FFD23F", "#8FE3FF", "#FFB3BE"][pos % 3]);
        host.orologio.dopo(() => { if (!distrutto) spinta = 0; }, 260);
        if (pos >= words.length) {
          parti.disabled=false;parti.focus();
          parti.onclick=()=>{
          if(bloccato||pos!==words.length)return;
          parti.disabled=true;
          bloccato = true; fase = "lancio";
          api.sayTarget(said);
          const esito = api.esitoScena(true, { aiuto:settings.volume===0, suono: "av-thrust", messaggio: `Frase pronta! ${words.join(" ")}` });
          api.evidenza({ esito: esito.esito, tentativi: esito.tentativi, aiuto: esito.aiuto, contenuto: { testo: frase.testo, parole: words.slice() } });
          if (esito.esito === "corretto") corrette++; else aiuti++;
          bottoni.forEach(b => { b.disabled = true; });
          aggiornaProg();
          if (FX) FX.emetti(wrap, "grande", { x: 0.5, y: 0.3, colore: "#8FE3FF", suono: false });
          dopo(1550, avanza);
          };
        } else if (A11Y) {
          A11Y.annuncia(host, `Giusto! Ora la parola ${pos + 1} di ${words.length}.`);
        }
      } else {
        const r = api.esitoScena(false, { suono: "av-softno", messaggio: "Non è la prossima parola: riascolta la frase." });
        if (bottoni[i]) { bottoni[i].classList.add("av-wrong"); }
        if (!r.ritenta) {
          bloccato = true; fase = "fine";
          for (let k = pos; k < words.length; k++) { slotFill[k] = words[k]; slotAnim[k] = 0.001; }
          pos = words.length;
          bottoni.forEach(b => { b.disabled = true; });
          api.evidenza({ esito: "errore", tentativi: r.tentativi, aiuto: true, contenuto: { testo: frase.testo, parole: words.slice() } });
          if (A11Y) A11Y.annuncia(host, `La frase è: ${words.join(" ")}.`);
          dopo(1600, avanza);
        } else if (A11Y) {
          A11Y.annuncia(host, "Quasi! Riascolta la frase e riprova.");
        }
      }
    }

    function avanza() {
      if (finita) return;
      if (round + 1 >= total) {
        finita = true; fase = "fine";
        api.feedback("L'astronave è partita con tutte le frasi a bordo! 🚀", false);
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
      if (fase === "lancio" && lancio < 1) lancio = Math.min(1, lancio + dt * 0.85);
      particelle.forEach(p => { p.vita -= dt; p.x += p.vx * dt; p.y += p.vy * dt; });
      particelle = particelle.filter(p => p.vita > 0);
    }

    function razzo(g, x, baseY, s, su) {
      // fiamma
      const f = (fase === "lancio" ? 0.5 + lancio : 0) + spinta * 0.6;
      if (f > 0.05) {
        const fl = (40 + 60 * f) * (prefs.ridotto ? 0.8 : (0.85 + Math.sin(tempo * 22) * 0.15));
        const grad = g.createLinearGradient(0, baseY, 0, baseY + fl);
        grad.addColorStop(0, "#FFF6C9"); grad.addColorStop(0.5, "#FFB347"); grad.addColorStop(1, "rgba(232,106,122,0)");
        g.fillStyle = grad;
        g.beginPath(); g.moveTo(x - 20, baseY); g.quadraticCurveTo(x - 10, baseY + fl * 0.6, x, baseY + fl); g.quadraticCurveTo(x + 10, baseY + fl * 0.6, x + 20, baseY); g.closePath(); g.fill();
      }
      g.save(); g.translate(x, baseY - su); g.scale(s, s);
      // ali
      g.fillStyle = "#E86A7A";
      g.beginPath(); g.moveTo(-30, -40); g.lineTo(-62, 8); g.lineTo(-30, -2); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(30, -40); g.lineTo(62, 8); g.lineTo(30, -2); g.closePath(); g.fill();
      // corpo
      g.fillStyle = "#F4F6FA";
      g.beginPath(); g.moveTo(0, -150); g.quadraticCurveTo(44, -96, 34, -8); g.lineTo(-34, -8); g.quadraticCurveTo(-44, -96, 0, -150); g.closePath(); g.fill();
      g.strokeStyle = "#7C8DA3"; g.lineWidth = 4; g.stroke();
      // muso
      g.fillStyle = "#E86A7A"; g.beginPath(); g.moveTo(0, -150); g.quadraticCurveTo(18, -132, 14, -116); g.lineTo(-14, -116); g.quadraticCurveTo(-18, -132, 0, -150); g.closePath(); g.fill();
      // oblò
      g.fillStyle = "#8FE3FF"; g.beginPath(); g.arc(0, -82, 22, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#3E6B86"; g.lineWidth = 5; g.stroke();
      g.fillStyle = "rgba(255,255,255,.7)"; g.beginPath(); g.arc(-7, -89, 6, 0, Math.PI * 2); g.fill();
      if (D && su < 200) { D.gufo(g, 0, -78, 0.3, prefs.ridotto ? 0 : tempo); }
      // pinne
      g.fillStyle = "#FFB347";
      g.beginPath(); g.moveTo(-34, -10); g.lineTo(-50, 14); g.lineTo(-34, 12); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(34, -10); g.lineTo(50, 14); g.lineTo(34, 12); g.closePath(); g.fill();
      g.restore();
    }

    function disegna() {
      if (!canvas) return;
      const cssW = canvas.clientWidth || (wrap && wrap.clientWidth) || W;
      const cssH = Math.max(200, Math.round(cssW * (H / W)));
      canvas.style.height = cssH + "px";
      const dim = MS ? MS.dimensiona(canvas, cssW, cssH) : null;
      if (!dim || !dim.ctx) return;
      const g = dim.ctx;
      const k = cssW / W;
      g.save(); g.scale(k, k);
      // spazio profondo
      const grad = g.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#0E1838"); grad.addColorStop(0.6, "#1B2B5E"); grad.addColorStop(1, "#313E7C");
      g.fillStyle = grad; g.fillRect(0, 0, W, H);
      // nebulose
      if (D) { D.macchiaLuce(g, 780, 90, 220, "rgba(142,111,216,.55)", 0.8); D.macchiaLuce(g, 300, 360, 200, "rgba(79,178,208,.35)", 0.8); }
      // stelle
      stelle.forEach(st => {
        const tw = prefs.ridotto ? 1 : 0.6 + Math.sin(tempo * st.f + st.p) * 0.4;
        g.globalAlpha = 0.35 + 0.6 * tw;
        g.fillStyle = "#FFF6D8";
        const stira = fase === "lancio" ? lancio * 16 : 0;
        if (stira > 1) { g.fillRect(st.x, st.y, st.r, st.r + stira); }
        else { g.beginPath(); g.arc(st.x, st.y, st.r, 0, Math.PI * 2); g.fill(); }
      });
      g.globalAlpha = 1;
      // pianeta
      g.fillStyle = "#FFB347";
      g.beginPath(); g.arc(860, 360, 70, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(255,255,255,.22)"; g.beginPath(); g.arc(840, 338, 20, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "rgba(255,236,180,.75)"; g.lineWidth = 8;
      g.beginPath(); g.ellipse(860, 360, 112, 26, -0.32, 0, Math.PI * 2); g.stroke();
      // rampa
      g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(0, 360, W, 70);
      g.fillStyle = "rgba(255,255,255,.16)"; g.fillRect(0, 360, W, 4);
      // razzo
      const su = (fase === "lancio" ? lancio * lancio * 320 : 0) + (prefs.ridotto ? 0 : Math.sin(tempo * 1.4) * 4);
      const scoss = spinta > 0 && !prefs.ridotto ? Math.sin(tempo * 50) * 2 : 0;
      razzo(g, 150 + scoss, 356, 1, su);
      if (fase !== "lancio" || lancio < 0.6) {
        g.fillStyle = "rgba(255,255,255,.14)";
        g.beginPath(); g.moveTo(58, 360); g.lineTo(98, 360); g.lineTo(108, 410); g.lineTo(48, 410); g.closePath(); g.fill();
      }
      // pannelli della frase
      const m = misure();
      for (let i = 0; i < words.length; i++) {
        const cx = m.da + i * (m.bw + m.gap) + m.bw / 2, cy = 226, bw = m.bw, bh = 74;
        const pop = slotAnim[i] > 0 && slotAnim[i] < 1 ? 1 + Math.sin(slotAnim[i] * Math.PI) * 0.12 : 1;
        g.save(); g.translate(cx, cy); g.scale(pop, pop);
        g.fillStyle = slotFill[i] ? "rgba(255,248,230,.96)" : "rgba(20,32,72,.72)";
        if (D) D.arrotonda(g, -bw / 2, -bh / 2, bw, bh, 14); else g.fillRect(-bw / 2, -bh / 2, bw, bh);
        g.fill();
        g.lineWidth = 4;
        g.strokeStyle = slotFill[i] ? "#FFD23F" : "rgba(143,227,255,.6)";
        g.setLineDash(slotFill[i] ? [] : [8, 7]);
        g.stroke(); g.setLineDash([]);
        if (slotFill[i]) {
          const sz = String(slotFill[i]).length > 9 ? 17 : String(slotFill[i]).length > 6 ? 20 : bw < 110 ? 19 : 24;
          if (D) D.testo(g, slotFill[i], 0, 2, { size: sz, colore: "#25384D", ombra: false });
          else { g.fillStyle = "#25384D"; g.font = `800 ${sz}px system-ui`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(slotFill[i], 0, 2); }
        } else {
          if (D) D.testo(g, String(i + 1), 0, 2, { size: 22, colore: "rgba(191,232,255,.7)", ombra: false });
          else { g.fillStyle = "rgba(191,232,255,.7)"; g.font = "800 22px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(i + 1), 0, 2); }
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
      const n = /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : -1;
      if (n >= 0 && n < bank.length) { e.preventDefault(); scegli(n); }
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
      ripeti() { if (said) api.sayTarget(said); }
    });

    nuovoRound();
    return smonta;
  }

  S.montaAstronave = montaAstronave;
  S.registra({
    id: "astronave", soloGioco: true, nome: "L'Astronave delle Frasi", icona: "🚀",
    desc: "Rimetti in ordine le parole della frase e fai partire il razzo di Lino.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["leggo", "verifica", "costruisco"],
    abilita: ["FR", "PA", "PR", "ME"], rounds: 4, monta: montaAstronave
  });
})();
