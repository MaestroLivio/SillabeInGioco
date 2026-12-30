"use strict";

/* ==========================================================================
   AVVENTURA · SCENA · «Il Proiettore del Castello»
   Vertical slice di conversione: il Tachitoscopio diventa una scena di
   biblioteca con proiettore, fascio di luce e pergamena. Stesse garanzie:
   esposizione manuale, nessun lampeggio, risposta senza scadenza.
   Lo stesso studio alimenta il gioco arcade «Fotogramma arcade».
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
  function normalizza(v) {
    return String(v || "").trim().toLocaleLowerCase("it").normalize("NFC").replace(/[’‘]/g, "'");
  }
  function maiuscolo(s) { return String(s == null ? "" : s).toUpperCase(); }

  function distrattori(prova, prove, n) {
    const pool = [...new Set(prove.map(p => maiuscolo(p.target)).filter(t => t && normalizza(t)!==normalizza(prova.target)))];
    const simili = pool.filter(t => Math.abs(t.length - prova.target.length) <= 1);
    const fonte = simili.length >= n ? simili : pool;
    const out = mescola(fonte).slice(0, n);
    const ripiego = prova.type === "word" ? ["CASA", "SOLE", "GATTO", "PANE"] : ["MA", "ME", "MI", "MO", "PA", "PE", "SO", "LA", "TE", "NE"];
    let k = 0;
    while (out.length < n && k < ripiego.length) {
      const c = ripiego[k++];
      if (normalizza(c)!==normalizza(prova.target) && !out.includes(c)) out.push(c);
    }
    return out;
  }

  /**
   * creaStudio(opts) — costruisce la scena del proiettore dentro host.
   * opts: { host, prove, attivita, audio, prefs, worldId, parla, riproduci,
   *         feedback, onCompleta, onErrore, onFine, etichetta, etichettaProg }
   */
  function creaStudio(opts) {
    const D = window.AvventuraDisegno || null;
    const MS = window.AvventuraMotoreScena || null;
    const A11Y = window.AvventuraMotoreA11y || null;
    const o = opts || {};
    const host = o.host;
    const prove = o.prove || [];
    const attivita = o.attivita || "recognize";
    const prefs = o.prefs || (MS ? MS.preferenze() : { ridotto: false });
    const worldId = o.worldId || "F";
    const W = 960, H = 420;

    let indice = 0;
    let fase = "intro"; /* intro | esposto | risposta | esito */
    let tentativi = 0;
    let ascoltato = false;
    let iniziataProva = 0;
    let parte = [];
    let costruita = [];
    let tempo = 0;
    let giroRotella = 0;
    let polvere = [];
    let distrutto = false;
    let loop = null;
    let canvas = null, panel = null, wrap = null, progEl = null, riprovaBtn = null;
    let bottoniRisposta = [];
    let primoColpo = 0, saltate = 0, scadenza;
    const manuale=AvventuraStore.profilo().calma || AvventuraStore.profilo().bloccoTempo;
    const durata=manuale ? 0 : Number(o.timing)||0;
    const nomi={recognize:"Riconosci",recall:"Scrivi",picture:"Associa",build:"Componi"};
    function prosegui() {
      if(fase==="fine")return;
      host.orologio.annulla(scadenza);
      if (indice+1>=prove.length) {
        fase="fine";
        const totale=prove.length-saltate;
        o.onFine?.({primoColpo,totale,aiuti:totale-primoColpo,saltate});
      } else {
        indice++; fase="intro"; tentativi=0; ascoltato=false; parte=[]; costruita=[];
        renderIntro();aggiornaProg();o.feedback("");
      }
    }

    host.innerHTML = `<div class="av-scene-proiettore">
      <div class="av-corsa-head">
        <p class="av-corsa-story">${o.etichetta || "Il proiettore del Gufo mostra un fotogramma alla volta: guarda, ricorda e ritrovalo nella luce."}</p>
        <div class="av-corsa-tools">
          <button class="av-say-btn" type="button" data-riprova hidden>🔊 Ascolta</button>
          <span class="av-chip" data-prog></span>
        </div>
      </div>
      <div class="av-proj-studio">
        <canvas class="av-proj-canvas" role="img" aria-label="La biblioteca del Castello con il proiettore magico"></canvas>
        <div class="av-proj-panel" data-panel></div>
      </div>
    </div>`;
    wrap = host.querySelector(".av-proj-studio");
    canvas = host.querySelector(".av-proj-canvas");
    panel = host.querySelector("[data-panel]");
    progEl = host.querySelector("[data-prog]");
    riprovaBtn = host.querySelector("[data-riprova]");
    if (riprovaBtn) riprovaBtn.onclick = () => { ascolta(); };
    /* Regione aria-live sempre presente nello specchio accessibile. */
    if (A11Y) A11Y.live(host);

    function prova() { return prove[indice]; }

    function aggiornaProg() {
      if (!progEl) return;
      progEl.textContent = `Fotogramma ${Math.min(prove.length, indice + 1)}/${prove.length}`;
      if (o.onProva) { try { o.onProva(indice, prove.length); } catch (e) { /* niente */ } }
    }

    function ascolta() {
      const p = prova();
      if (!p) return;
      ascoltato = true;
      if (o.parla) o.parla(p);
    }

    function renderIntro() {
      const p = prova();
      panel.innerHTML = `<div class="av-proj-card av-proj-prompt">
        <span class="av-proj-kicker">Fotogramma ${indice + 1} di ${prove.length}</span>
        <p class="av-proj-sub">${nomi[attivita]} · ${prove.length} prove · ${durata?durata+" ms":"Esposizione manuale"} · ${o.audio?"Audio attivo":"Senza audio"}</p>
        ${o.prompt==="before"||o.prompt==="always"?FigureCAA.prova(p):""}
        <p data-segnale></p>
        <button class="btn primary av-proj-main" type="button" data-mostra>🎞️ Mostra il fotogramma</button>
      </div>`;
      panel.querySelector("[data-segnale]").textContent=({countdown:"3 · 2 · 1",guide:p.anchor,focus:"Guarda e ricorda"})[o.cue]||"";
      const b = panel.querySelector("[data-mostra]");
      if (b) { b.onclick = mostra; b.focus({ preventScroll: true }); }
      if (riprovaBtn) riprovaBtn.hidden = true;
    }

    function contenutoFotogramma(p) {
      const figura = attivita==="picture" || o.prompt==="always" ? FigureCAA.prova(p) : "";
      return attivita === "picture" ? figura : `${figura}<span class="av-proj-big">${maiuscolo(p.target)}</span>`;
    }

    function mostra() {
      if (fase !== "intro") return;
      fase = "esposto";
      const p = prova();
      const tt = maiuscolo(p.target);
      panel.innerHTML = `<div class="av-proj-card av-proj-lit" aria-live="polite">
        <div class="av-proj-frame" data-frame>${contenutoFotogramma(p)}</div>
        <p class="av-proj-sub">${attivita === "picture" ? "Guarda l'immagine e ricorda la parola." : "Ricorda bene: poi il fascio si sposterà."}</p>
        <div class="av-proj-row">
          ${(o.audio && attivita !== "picture") ? `<button class="btn ghost small" type="button" data-ascolta>🔊 Ascolta</button>` : ""}
          <button class="btn primary av-proj-main" type="button" data-nascondi>🙈 Nascondi e rispondi</button>
        </div>
      </div>`;
      const asc = panel.querySelector("[data-ascolta]");
      if (asc) asc.onclick = () => { ascolta(); };
      const nas = panel.querySelector("[data-nascondi]");
      if (nas) { nas.onclick = nascondi; nas.focus({ preventScroll: true }); }
      if (riprovaBtn) riprovaBtn.hidden = true;
      if (attivita !== "picture" && o.audio) o.parla?.(p);
      const fotogramma=panel.querySelector("[data-frame]");
      if(durata) {
        const immagini=[...fotogramma.querySelectorAll("img")];
        Promise.allSettled(immagini.map(img=>img.decode())).then(()=>{
          if (distrutto || fase!=="esposto" || !fotogramma.isConnected) return;
          scadenza=host.orologio.dopo(nascondi,durata);
        });
      }
    }

    function nascondi() {
      if (fase !== "esposto") return;
      host.orologio.annulla(scadenza);
      if (typeof stopAudio==="function")stopAudio();
      fase = "risposta";
      iniziataProva = Date.now();
      renderRisposta();
      {
        const azioni=document.createElement("div");
        azioni.className="av-proj-row";
        azioni.innerHTML='<button data-rivedi class="btn ghost small">Rivedi</button><button data-salta class="btn ghost small">Salta</button>';
        panel.append(azioni);
        azioni.querySelector("[data-rivedi]").onclick=()=>{
          if(fase!=="risposta")return;
          ascoltato=true;fase="intro";mostra();
        };
        if(!o.percorso) azioni.querySelector("[data-salta]").remove();
        else azioni.querySelector("[data-salta]").onclick=()=>{
          if(fase!=="risposta")return;
          saltate++;
          o.onSalta?.();
          prosegui();
        };
      }
    }

    function renderRisposta() {
      const p = prova();
      const msg = attivita === "recall" ? "Scrivi ciò che hai visto."
        : attivita === "build" ? "Ricostruisci la parola con le sue parti, nell'ordine giusto."
          : attivita === "picture" ? "Quale parola corrisponde all'immagine?"
            : "Quale fotogramma hai visto?";
      let corpo = "";
      if (attivita === "recall") {
        corpo = `<form class="av-proj-form" data-form>
          <label class="sr-only" for="avProjInput">Scrivi ciò che hai visto</label>
          <input id="avProjInput" class="av-proj-input" type="text" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="Scrivi qui">
          <button class="btn primary" type="submit">Verifica</button>
        </form>`;
      } else if (attivita === "build") {
        parte = (p.units && p.units.length ? p.units : Array.from(p.target)).map((x, i) => ({ testo: x, i }));
        costruita = [];
        corpo = `<div class="av-proj-built" data-built aria-label="Parola ricostruita finora"></div>
          <div class="av-a11y-group av-proj-choices" role="group" aria-label="Scegli le parti in ordine" data-parts></div>
          <button class="btn ghost small" type="button" data-undo>⌫ Cancella l'ultima parte</button>`;
      } else {
        const opts = mescola([p.target].concat(distrattori(p, prove, 3)));
        panel.innerHTML = `<div class="av-proj-card av-proj-dark">
          ${["before","off"].includes(o.prompt) ? "" : FigureCAA.prova(p)}
          <p class="av-proj-q">${msg}</p>
          <div data-choices></div>
        </div>`;
        const box = panel.querySelector("[data-choices]");
        if (A11Y && box) {
          const gruppo = A11Y.creaGruppo({
            etichetta: "Scegli il fotogramma giusto",
            classe: "av-proj-btns",
            voci: opts.map(x => ({ val: x, testo: maiuscolo(x), aria: maiuscolo(x), classe: "av-proj-choice" })),
            onScelta: (val) => controlla(val === p.target)
          });
          box.replaceWith(gruppo);
          bottoniRisposta = Array.from(gruppo.querySelectorAll("button"));
          A11Y.focusPrimo(gruppo);
        }
        // Non rivelare la parola con la voce prima della scelta.
        if (riprovaBtn) riprovaBtn.hidden = true;
        return;
      }
      panel.innerHTML = `<div class="av-proj-card av-proj-dark">
        ${["before","off"].includes(o.prompt) ? "" : FigureCAA.prova(p)}
        <p class="av-proj-q">${msg}</p>
        ${corpo}
      </div>`;
      if (attivita === "recall") {
        const form = panel.querySelector("[data-form]");
        const input = panel.querySelector("#avProjInput");
        if (form) form.addEventListener("submit", e => { e.preventDefault(); const v = input ? input.value : ""; if (!String(v).trim()) { o.feedback("Scrivi una risposta, oppure ascolta di nuovo.", true); return; } controlla(normalizza(v) === normalizza(p.target)); });
        if (input) {
          input.addEventListener("keydown", e => {
            if (e.repeat && e.key.length===1 && !e.isComposing) e.preventDefault();
          });
          const pad = document.createElement("details");
          pad.innerHTML = '<summary>⌨ Tastiera a schermo</summary><div></div><button type="button">⌫ Cancella</button>';
          form.after(pad);
          VoloDita.tastiera(pad.querySelector("div"), c => {
            input.setRangeText(c, input.selectionStart, input.selectionEnd, "end");
          });
          pad.lastElementChild.onclick = () => {
            const start = input.selectionStart, end = input.selectionEnd;
            input.setRangeText("", start === end ? Math.max(0,start-1) : start, end, "end");
          };
          input.focus({ preventScroll: true });
        }
      } else if (attivita === "build") {
        const box = panel.querySelector("[data-parts]");
        const built = panel.querySelector("[data-built]");
        const undo = panel.querySelector("[data-undo]");
        if (box && A11Y) {
          const gruppo = A11Y.creaGruppo({
            etichetta: "Scegli le parti in ordine",
            classe: "av-proj-btns",
            voci: mescola(parte).map(x => ({ val: x.i + ":" + x.testo, testo: maiuscolo(x.testo), aria: `Parte ${maiuscolo(x.testo)}`, classe: "av-proj-choice" })),
            onScelta: (val, btn) => {
              const [i, testo] = String(val).split(":");
              if (btn.disabled || fase !== "risposta") return;
              btn.disabled = true;
              costruita.push({ i: Number(i), testo: testo, btn: btn });
              if (built) built.textContent = maiuscolo(costruita.map(x => x.testo).join(""));
              if (costruita.length === parte.length) controlla(normalizza(costruita.map(x => x.testo).join("")) === normalizza(p.target));
              else if (A11Y) A11Y.focusPrimo(box);
            }
          });
          box.replaceWith(gruppo);
          bottoniRisposta = Array.from(gruppo.querySelectorAll("button"));
          if (undo) undo.onclick = () => {
            const ultimo = costruita.pop();
            if (ultimo && ultimo.btn) ultimo.btn.disabled = false;
            if (built) built.textContent = maiuscolo(costruita.map(x => x.testo).join(""));
          };
          A11Y.focusPrimo(gruppo);
        }
      }
      if (riprovaBtn) riprovaBtn.hidden = true;
    }

    function controlla(ok) {
      if (fase !== "risposta") return;
      if (ok) {
        fase = "esito";
        const p = prova();
        const aiuto = tentativi > 0 || ascoltato;
        if(o.audio) o.parla?.(p);
        if (!aiuto) primoColpo++;
        o.feedback(`Sì, ${maiuscolo(p.target)}!${p.anchor && normalizza(p.anchor) !== normalizza(p.target) ? " La parola-immagine è " + maiuscolo(p.anchor) + "." : " Ben ritrovato."}`, false);
        o.riproduci("av-chime");
        if (o.onCompleta) {
          try {
            o.onCompleta({ indice, prova: p, tentativi: tentativi + 1, ascoltato, aiuto, durataMs: Math.max(0, Date.now() - iniziataProva), ultimo: indice + 1 >= prove.length });
          } catch (e) { /* niente */ }
        }
        renderEsito();
      } else {
        tentativi++;
        o.riproduci("av-softno");
        const msgStandard = attivita === "build" ? "Quasi! L'ordine non è giusto: riprova con calma." : "Non è questa. Puoi riprovare con calma.";
        const msg = o.onErrore ? o.onErrore(prova()) : msgStandard;
        o.feedback(msg || msgStandard, true);
        if (attivita === "recall") {
          const input = panel.querySelector("#avProjInput");
          if (input) { input.focus(); input.select && input.select(); }
        } else if (attivita === "build") {
          costruita = [];
          const built = panel.querySelector("[data-built]");
          if (built) built.textContent = "";
          const gruppo = panel.querySelector(".av-proj-btns");
          if (gruppo) {
            gruppo.querySelectorAll("button").forEach(b => { b.disabled = false; });
            if (A11Y) A11Y.focusPrimo(gruppo);
          }
        }
      }
    }

    function renderEsito() {
      const p = prova();
      const ultimo = indice + 1 >= prove.length;
      panel.innerHTML = `<div class="av-proj-card av-proj-ok">
        ${FigureCAA.prova(p)}
        <div class="av-proj-frame av-proj-gold" aria-hidden="true"><span class="av-proj-big">${maiuscolo(p.target)}</span></div>
        <p class="av-proj-q">Fotogramma ritrovato${p.anchor && normalizza(p.anchor) !== normalizza(p.target) ? " · parola-immagine: " + maiuscolo(p.anchor) : ""}</p>
        <button class="btn primary av-proj-main" type="button" data-avanti>${ultimo ? "Vedi il riepilogo" : "Prossimo fotogramma →"}</button>
      </div>`;
      const b = panel.querySelector("[data-avanti]");
      if (b) {
        b.onclick = prosegui;
        b.focus({ preventScroll: true });
      }
      if (riprovaBtn) riprovaBtn.hidden = true;
    }

    /* ---------------- Canvas: biblioteca e proiettore ---------------- */
    function disegna() {
      if (!canvas) return;
      const cssW = canvas.clientWidth || (wrap && wrap.clientWidth) || W;
      const cssH = Math.max(200, Math.round(cssW * (H / W)));
      canvas.style.height = cssH + "px";
      const dim = MS ? MS.dimensiona(canvas, cssW, cssH) : null;
      if (!dim || !dim.ctx) return;
      const g = dim.ctx;
      const k = cssW / W;
      g.save();
      g.scale(k, k);
      // sala
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#241F45"); bg.addColorStop(0.62, "#3B2F5E"); bg.addColorStop(1, "#2A2140");
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      // scaffali
      const libri = ["#E86A7A", "#FFD23F", "#7CCF6A", "#6FC3E8", "#C7B6F0", "#FFB347", "#F0DCC0"];
      for (let s = 0; s < 3; s++) {
        const shelfY = 70 + s * 84;
        g.fillStyle = "rgba(255,240,210,.12)";
        D && D.arrotonda(g, 20, shelfY + 58, 250, 8, 3); g.fill();
        D && D.arrotonda(g, W - 270, shelfY + 58, 250, 8, 3); g.fill();
        for (let i = 0; i < 11; i++) {
          const wBook = 12 + ((i + s) % 4) * 4;
          const hBook = 42 + ((i * 7 + s * 5) % 22);
          g.fillStyle = libri[(i + s * 2) % libri.length];
          g.globalAlpha = 0.82;
          D && D.arrotonda(g, 32 + i * 21, shelfY + 58 - hBook, wBook, hBook, 3); g.fill();
          D && D.arrotonda(g, W - 258 + i * 21, shelfY + 58 - hBook, wBook, hBook, 3); g.fill();
          g.globalAlpha = 1;
        }
      }
      // pavimento
      g.fillStyle = "#1E1936"; g.fillRect(0, H * 0.8, W, H * 0.2);
      g.fillStyle = "rgba(255,220,160,.08)";
      g.beginPath(); g.ellipse(W * 0.55, H * 0.86, 360, 34, 0, 0, Math.PI * 2); g.fill();

      // fascio di luce verso la pergamena (destra)
      const acceso = fase === "esposto" || fase === "esito";
      const lx = 196, ly = 236;
      const sx = W * 0.66;
      g.save();
      const grad = g.createLinearGradient(lx, ly, sx, H * 0.34);
      grad.addColorStop(0, acceso ? "rgba(255,236,170,.85)" : "rgba(255,236,170,.18)");
      grad.addColorStop(1, acceso ? "rgba(255,220,120,.25)" : "rgba(255,220,120,.04)");
      g.fillStyle = grad;
      g.beginPath(); g.moveTo(lx, ly - 8); g.lineTo(sx + 190, 54); g.lineTo(sx + 190, 330); g.lineTo(lx, ly + 10); g.closePath(); g.fill();
      g.restore();
      if (acceso && !prefs.ridotto) {
        if (!polvere.length) for (let i = 0; i < 26; i++) polvere.push({ t: Math.random(), off: (Math.random() - 0.5) * 2, v: 0.04 + Math.random() * 0.1 });
        polvere.forEach(d => {
          d.t = (d.t + d.v * 0.016) % 1;
          const px = lx + (sx + 140 - lx) * d.t;
          const py = ly + (H * 0.42 - ly) * d.t + d.off * 40;
          g.globalAlpha = 0.6 * (1 - Math.abs(d.t - 0.5) * 1.4);
          g.fillStyle = "#FFF6C9";
          g.beginPath(); g.arc(px, py, 2, 0, Math.PI * 2); g.fill();
        });
        g.globalAlpha = 1;
      }
      // proiettore
      g.fillStyle = "#4A3A2A"; D && D.arrotonda(g, 132, 344, 92, 10, 4); g.fill();
      g.fillStyle = "#5A4632"; D && D.arrotonda(g, 164, 300, 20, 48, 6); g.fill();
      g.fillStyle = "#6B4F33"; D && D.arrotonda(g, 118, 208, 96, 84, 14); g.fill();
      g.strokeStyle = "#3E2C1C"; g.lineWidth = 3; g.stroke();
      g.fillStyle = "#F2A23A"; D && D.arrotonda(g, 196, 234, 26, 22, 8); g.fill();
      // rotella
      giroRotella += acceso && !prefs.ridotto ? 0.06 : acceso ? 0.01 : 0;
      g.save(); g.translate(152, 176); g.rotate(giroRotella);
      g.fillStyle = "#C9A15A"; g.beginPath(); g.arc(0, 0, 30, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#3E2C1C";
      for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(Math.cos(i * Math.PI / 3) * 18, Math.sin(i * Math.PI / 3) * 18, 4.5, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = "#FFF6C9"; g.beginPath(); g.arc(0, 0, 5, 0, Math.PI * 2); g.fill();
      g.restore();
      // Gufo proiezionista
      if (D) D.gufo(g, 76, 330, 0.72, tempo);
      // lanterne ai lati
      if (D) { D.lanterna(g, W - 70, 330, 1.15, true, acceso ? "#FFD23F" : "#FFE9A0", tempo); D.lanterna(g, 46, 350, 0.9, true, "#FFD23F", tempo); D.macchiaLuce(g, W - 70, 300, 90, "rgba(255,220,120,.5)"); }
      // bordo pergamena dove si posa la luce
      if (D && acceso) D.macchiaLuce(g, W * 0.64, 196, 210, "rgba(255,236,170,.28)");
      g.restore();
    }

    function aggiorna(dt) { tempo += dt; }

    function smonta() {
      if (distrutto) return;
      distrutto = true;
      if (loop) loop.stop();
    }

    if (MS) loop = MS.creaLoop({ aggiorna, disegna, autoAvvia: true });
    else { try { disegna(); } catch (e) { /* niente */ } }

    function avvia() {
      aggiornaProg();
      renderIntro();
    }
    avvia();

    return {
      smonta,
      pausa() { if (loop) loop.pausa(); },
      riprendi() { if (loop) loop.riprendi(); },
      get indice() { return indice; },
      get fase() { return fase; }
    };
  }

  /* Le illustrazioni del Tachitoscopio possono essere numeri (indice del
     laboratorio) oppure percorsi già pronti: qui diventano sempre un src. */
  function srcImmagine(img) {
    if (img == null || img === "") return null;
    if (typeof img === "number") return `illustrations/${String(img).padStart(2, "0")}.png`;
    const s = String(img);
    if (/^illustrations\//.test(s) || /^data:/.test(s)) return s;
    return null;
  }

  /* ---------------- Scena autonoma «Il Proiettore del Castello» ---------------- */
  function montaProiettore(ctx) {
    const UA = window.UnitaApprendimento;
    const tachy = (ctx.opts && ctx.opts.tachy) || null;
    const presetTachy = tachy ? { ...tachy, kind: tachy.kind || "words", activity: tachy.activity || "recognize", audio: tachy.audio !== false } : null;
    const preset = (presetTachy || (UA && UA.tachistoPresetDaUnita && UA.tachistoPresetDaUnita(ctx.unit))) || { kind: "words", activity: "recognize", count: "5", audio: true };
    const kind = preset.kind || "words";
    const attivita = ["recognize", "recall", "build", "picture"].includes(preset.activity) ? preset.activity : "recognize";
    let prove = [];
    if (Array.isArray(ctx.prove) && ctx.prove.length) {
      prove = ctx.prove.map(it => ({
        target: String(it.target || ""), units: (it.units && it.units.length ? it.units : Array.from(String(it.target || ""))).map(x => String(x)),
        anchor: it.anchor || it.target, img: srcImmagine(it.img), type: it.type || "word"
      }));
    } else {
      let pool = [];
      try { if (window.UnitaDebug && typeof UnitaDebug.itemsTachisto === "function") pool = UnitaDebug.itemsTachisto(ctx.unit) || []; } catch (e) { pool = []; }
      if (!pool.length && typeof tachyDataset === "function") pool = tachyDataset(kind) || [];
      if (!pool.length) pool = [{ target: "MA", anchor: "mela", units: ["ma"], type: "syllable" }];
      const count = Math.max(3, Math.min(10, Number(preset.count) || 5));
      prove = mescola(pool).slice(0, Math.min(count, pool.length)).map(it => ({
        target: String(it.target || ""), units: (it.units && it.units.length ? it.units : Array.from(String(it.target || ""))).map(x => String(x)),
        anchor: it.anchor || it.target, img: srcImmagine(it.img), type: it.type || "word"
      }));
    }
    const prefs = window.AvventuraMotoreScena ? AvventuraMotoreScena.preferenze() : { ridotto: false };
    const studio = creaStudio({
      host: ctx.host, prove, attivita, percorso:true, timing:preset.timing, prompt:preset.prompt, cue:preset.cue, audio: preset.audio !== false, prefs, worldId: (ctx.world && ctx.world.id) || "F",
      onProva(i, tot) { ctx.aggiornaHud(i, tot); },
      onSalta() { AvventuraEvidenze.annota?.({scenaId:"proiettore",unita:ctx.unit,abilita:["VE"],esito:"saltato"}); },
      parla(p) {
        const t = String(p.target || "");
        if (p.type === "letter" || p.type === "syllable") ctx.parla(t.toLowerCase(), { group: "syl" });
        else ctx.parla(t.toLowerCase(), { group: "parole" });
      },
      riproduci(nome) { ctx.riproduci(nome); },
      feedback(testo, gentle) { ctx.feedback(testo, gentle); },
      onCompleta(e) {
        ctx.evidenzia(AvventuraEvidenze.daTentativi(e.tentativi, {
          abilita: ["VE"], aiuto: e.aiuto, durataMs: e.durataMs,
          contenuto: { testo: e.prova.target, parola: e.prova.anchor, tipo: e.prova.type }
        }));
      },
      onFine(r) {
        const momScena = (ctx.momento === "verifica" || ctx.momento === "occhio") ? ctx.momento : "occhio";

        ctx.apriRisultato({ icona: "📽️", titolo: r.totale ? "Fotogrammi completati" : "Nessuna risposta registrata", saltate:r.saltate, corrette: r.primoColpo, total: r.totale, aiuti: r.aiuti, unita: ctx.unit, momento: momScena });
      }
    });
    ctx.impostaControllo({ pausa: studio.pausa, riprendi: studio.riprendi, smonta: () => { studio.pausa(); studio.smonta(); } });
    return () => studio.smonta();
  }

  S.registra({
    id: "proiettore", nome: "Il Proiettore del Castello", icona: "📽️",
    desc: "Guarda il fotogramma, poi ritrovalo nella luce: è l'Occhio veloce raccontato come scena.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["occhio", "verifica"],
    abilita: ["VE", "PA", "SC"], rounds: 5, monta: montaProiettore
  });

  /* ---------------- Gioco arcade «Fotogramma» con lo stesso studio ---------------- */
  S.montaFotogramma = function (api) {
    const prefs = window.AvventuraMotoreScena ? AvventuraMotoreScena.preferenze() : { ridotto: false };
    const parole = ((api.content && api.content.parole) || []).filter(p => p && p.testo);
    const totale = Math.max(3, Number(api.total) || 5);
    const gruppo = mescola(parole.length ? parole : api.content.sillabe.map(testo => ({testo})));
    const scelte = Array.from({length:totale}, (_, i) => gruppo[i % gruppo.length]);
    const prove = scelte.map(p => ({
      target: String(p.testo),
      units: (p.sillabe && p.sillabe.length ? p.sillabe : [p.testo]).map(x => String(x)),
      anchor: String(p.testo), img: p.img || null, type: "word"
    }));
    let studio = null;
    studio = creaStudio({
      host: api.host, prove, attivita: "recognize", audio: true, prefs, worldId: (api.world && api.world.id) || "F",
      etichetta: "La biblioteca del Castello: guarda il fotogramma, poi ritrova la parola tra le lanterne.",
      parla(p) { api.sayTarget({ kind: "word", word: p.target }); },
      riproduci(nome) { api.play(nome); },
      feedback(testo, gentle) { api.feedback(testo, gentle); },
      onErrore() {
        api.esitoScena(false, { suono: "av-softno", messaggio: "Era questa! Riguarda il fotogramma e riprova." });
        return "Era questa! Riguarda il fotogramma con calma e riprova.";
      },
      onCompleta(e) {
        const r = api.esitoScena(true, { aiuto: e.aiuto, suono: "av-chime", messaggio: `Fotogramma perfetto: ${e.prova.target}` });
        api.evidenza({ esito: r.esito, tentativi: r.tentativi, aiuto: r.aiuto, durataMs: e.durataMs, contenuto: { testo: e.prova.target } });
        if (!e.ultimo) api.avanzaScena();
      },
      onFine() { api.avanzaScena(); }
    });
    api.impostaScenaControllo({ pausa: studio.pausa, riprendi: studio.riprendi, ripeti() { /* la scena ripropone il fotogramma */ } });
    return () => studio.smonta();
  };
})();
