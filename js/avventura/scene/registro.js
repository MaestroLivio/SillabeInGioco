"use strict";

/* ==========================================================================
   AVVENTURA · SCENE — registro delle scene (giochi e attività del percorso)
   Una scena dichiara mondi, momenti, abilità e un metodo monta(ctx).
   AvventuraScene.avvia(id, opts) apre una scena autonoma in overlay; i
   giochi con montaScena() sono invece orchestrati da arcade-core.
   ========================================================================== */
(function () {
  const SCENE = {};
  const ORDINE = [];
  const ridotto = () => {
    try { if (window.AvventuraMotoreScena) return AvventuraMotoreScena.preferenze().ridotto; } catch (e) { /* niente */ }
    return false;
  };
  /* Fase 4 — Il compagno del mondo commenta l'esito: sempre positivo,
     mai deludente, scelto in modo stabile fra poche varianti. */
  const REAZIONI = {
    gufo: ["Il Gufo Maestro annuisce: «Che orecchio fine!»", "«La luce della radura è più calda, grazie a te.»", "Il Gufo batte le ali: «Continua così, con calma.»"],
    pippo: ["Pippo fa un salto di gioia: «Che bel prato!»", "«I fiori sorridono: sei stato bravissimo.»", "Pippo agita le orecchie: «Rifacciamo quando vuoi!»"],
    pungo: ["Pungo sorride: «Le lucciole brillano di nuovo.»", "«Il bosco è un po' più luminoso, grazie a te.»", "Pungo raccoglie una foglia: «Bel lavoro!»"],
    fiamma: ["Volpe Fiamma agita la coda: «Gli ingranaggi girano bene!»", "«Il telaio ha un filo d'oro in più.»", "Fiamma fa l'occhiolino: «Precisione da maestro!»"],
    rina: ["Rina batte le mani: «Il banco è servito!»", "«Le parole volano come palloncini.»", "Rina sorride: «Torniamo a giocare presto!»"],
    default: ["Lino batte il cinque: «Bel gioco!»", "«La Valle è un po' più luminosa.»", "Lino sorride: «Con calma si impara giocando.»"]
  };
  function reazionePer(world, esito) {
    const id = (world && world.compagno) || "default";
    const lista = REAZIONI[id] || REAZIONI.default;
    const stelle = esito && esito.stelle ? esito.stelle : 1;
    const chiave = String((esito && esito.titolo) || "") + stelle;
    let h = 0;
    for (let i = 0; i < chiave.length; i++) h = (h * 31 + chiave.charCodeAt(i)) % 997;
    return lista[h % lista.length];
  }
  function aggiornaImprese(p) {
    try {
      const diario = p.diario || [];
      const scene = new Set(diario.map(x => x.id));
      if (scene.size >= 5) AvventuraStore.segnaImpresa("cinque-scene");
      if (diario.some(x => x.round >= 4 && x.corretti === x.round && !x.aiuti)) AvventuraStore.segnaImpresa("senza-inciampi");
      if (Object.values(p.fiori || {}).some(v => v >= 3)) AvventuraStore.segnaImpresa("fiore-dorato");
      if (Object.keys(p.capitoli || {}).length >= 1) AvventuraStore.segnaImpresa("capitolo");
    } catch (e) { /* le imprese sono facoltative */ }
  }

  function registra(def) {
    if (!def || !def.id) return;
    /* Metadati dichiarativi minimi (§12.1): ogni scena dice dove vive, in
       quali momenti, con quali abilità, su quali contenuti e com'è resa
       accessibile. I campi mancanti ricevono un valore prudente. */
    if (!Array.isArray(def.mondi)) def.mondi = ["A", "B", "C", "D", "E", "F"];
    if (!Array.isArray(def.momenti)) def.momenti = [];
    if (!Array.isArray(def.abilita)) def.abilita = [];
    if (!Array.isArray(def.contenuti)) def.contenuti = ["sillaba", "parola"];
    if (!def.a11y || typeof def.a11y !== "object") {
      def.a11y = { specchio: true, tastiera: true, touch: true, annunci: true, riduciAnimazioni: true, senzaTempo: true };
    }
    if (!SCENE[def.id]) ORDINE.push(def.id);
    SCENE[def.id] = def;
  }

  function get(id) { return SCENE[id] || null; }
  function lista() { return ORDINE.map(id => SCENE[id]).filter(Boolean); }

  function unitaDi(unit) {
    try { return window.UnitaApprendimento ? UnitaApprendimento.unita(unit) : null; } catch (e) { return null; }
  }

  /** Scene compatibili con unità e momento (stessa logica di giochiPer). */
  function compatibili(unit, momento, soloCompatibili) {
    const u = unitaDi(unit);
    const fase = u ? u.fase : "A";
    const mom = momento || (u && u.momenti && u.momenti[0]) || "ascolto";
    const out = [];
    ORDINE.forEach(id => {
      const s = SCENE[id];
      if (!s || s.soloGioco) return;
      const okMom = !s.momenti || s.momenti.includes(mom) || s.sempre;
      const okMondo = !s.mondi || s.mondi.includes(fase);
      if (soloCompatibili && !(okMom && okMondo)) return;
      out.push(Object.assign({}, s, { priorita: (okMom ? 0 : 4) + (okMondo ? 0 : 2) }));
    });
    out.sort((a, b) => a.priorita - b.priorita);
    return out;
  }

  function contenuti(unit) {
    try { if (window.AvventuraArcade && AvventuraArcade.contenuti) return AvventuraArcade.contenuti(unit); } catch (e) { /* fallback */ }
    return { unit, sillabe: ["MA", "ME", "MI"], parole: [], frasi: [], suoni: [] };
  }

  function mondoDi(unit) {
    try { if (window.MondiAvventura) return MondiAvventura.perUnita(unit); } catch (e) { /* niente */ }
    return { id: "A", nome: "La Radura dei Suoni", breve: "Radura", icona: "🌼" };
  }

  function pulisci(testo) {
    return String(testo == null ? "" : testo).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
  }

  function premia(def, esito) {
    try {
      const p = window.AvventuraStore && AvventuraStore.profilo ? AvventuraStore.profilo() : null;
      if (!p) return;
      const stelle = esito && esito.stelle ? esito.stelle : 1;
      const semi = 1 + (stelle >= 3 ? 2 : stelle === 2 ? 1 : 0);
      AvventuraStore.aggiungiSemi(semi);
      AvventuraStore.aggiungiAdesivo("gioco-" + def.id);
      /* Album delle Avventure e Imprese: condizioni chiare, nessun caso. */
      if (AvventuraStore.aggiungiAlbum) AvventuraStore.aggiungiAlbum("scena-" + def.id);
      try {
        const uid = esito && esito.unita;
        if (uid) {
          const w = window.MondiAvventura ? MondiAvventura.perUnita(uid) : null;
          if (w && AvventuraStore.aggiungiAlbum) AvventuraStore.aggiungiAlbum("luogo-" + w.id);
          if (typeof unitaMastery === "function" && unitaMastery(uid).solida && AvventuraStore.segnaCapitolo) AvventuraStore.segnaCapitolo(uid);
        }
      } catch (e) { /* album e capitoli non bloccano */ }
      if (p.missione && p.missione.testo && !p.missione.fatta) p.missione.fatta = true;
      AvventuraStore.aggiungiDiario({ tipo: "gioco", id: def.id, unita: esito.unita || null, momento: esito.momento || null, round: esito.total || 0, corretti: esito.corrette || 0, aiuti: esito.aiuti || 0 });
      const capPendente = !!(p.capsula && !p.capsula.fatta && p.capsula.contenuti && p.capsula.contenuti.length);
      if (esito && Array.isArray(esito.errori) && esito.errori.length && !capPendente) {
        p.capsula = { generata: Date.now(), contenuti: esito.errori.slice(0, 5), fatta: false };
      }
      aggiornaImprese(p);
      AvventuraStore.salva();
    } catch (e) { /* le ricompense non bloccano */ }
  }

  /**
   * avvia(id, opts): scena autonoma in overlay.
   * opts: { unit, momento, onChiudi }
   */
  function avvia(id, opts) {
    const def = SCENE[id];
    if (!def) { if (typeof toast === "function") toast("Scena non disponibile."); return null; }
    const o = Object.assign({},opts);
    if(id==="ricordo")o.review=true;
    const unit = o.unit || (window.AvventuraArcade ? AvventuraArcade.unitCorrente() : "U01");
    const u = unitaDi(unit);
    const momento = o.momento || (u && u.momenti && u.momenti[0]) || "ascolto";
    const world = mondoDi(unit);
    if (typeof document === "undefined") return null;
    const overlay = document.createElement("div");
    overlay.className = "av-arcade av-scene";
    overlay.id = "av-arcade";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", def.nome);
    overlay.setAttribute("data-av-world", world.id);
    const ambient = (window.AvventuraAmbient ? AvventuraAmbient.html(world.id) : "");
    overlay.innerHTML = `<div class="av-world-host" data-av-world="${world.id}">
      <div class="av-arcade-bg" aria-hidden="true">${ambient}</div>
      <header class="av-hud">
        <button class="av-hud-btn" type="button" id="avPauseBtn" aria-label="Pausa">⏸</button>
        <span class="av-hud-title">${def.icona || "✨"} ${pulisci(def.nome)}</span>
        <span class="av-hud-chip" id="avHudRound">Round 1/${def.rounds || 5}</span>
        <button class="av-hud-btn" type="button" id="avExitBtn" aria-label="Esci dalla scena">✕</button>
      </header>
      <div class="av-arcade-body">
        <div class="av-game-stage av-scene-stage" id="avGameHost"></div>
        <div class="av-feedback" id="avFeedback" role="status" aria-live="polite"></div>
      </div>
    </div>`;
    document.body.appendChild(overlay);
    const scollega = VoloDita.collega(overlay, id, o, () => controllo);
    const host = overlay.querySelector("#avGameHost");
    const feedbackEl = overlay.querySelector("#avFeedback");
    const hudRound = overlay.querySelector("#avHudRound");
    let controllo = null;
    let chiuso = false;
    let pannelloPausa = null;
    let inPausa = false, conclusa = false, focusPrima = null;
    /* Contenuti su cui la scena ha sbagliato: diventano la capsula del
       ripasso (La Lanterna del Ricordo) se la run non è perfetta. */
    const erroriCapsula = [];

    function aggiornaHud(round, total) {
      if (hudRound) hudRound.textContent = `Round ${Math.min(total, round + 1)}/${total}`;
    }
    function chiudi() {
      if (chiuso) return;
      chiuso = true;
      scollega();
      window.removeEventListener("keydown", onKey, true);
      try { if (controllo && controllo.smonta) controllo.smonta(); } catch (e) { /* niente */ }
      try { if (typeof stopAudio === "function") stopAudio(); } catch (e) { /* niente */ }
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      if (o.onChiudi) { try { o.onChiudi(); } catch (e) { /* niente */ } }
    }
    function mostraPausa() {
      if (pannelloPausa || chiuso) return;
      inPausa = true;
      focusPrima = document.activeElement;
      host.orologio.pausa();
      overlay.firstElementChild.inert = true;
      if (typeof stopAudio === "function") stopAudio();
      try { if (controllo && controllo.pausa) controllo.pausa(); } catch (e) { /* niente */ }
      pannelloPausa = document.createElement("div");
      pannelloPausa.className = "av-pause-sheet";
      pannelloPausa.innerHTML = `<div class="av-pause-box" role="dialog" aria-modal="true" aria-label="Pausa">
        <h2>Pausa</h2>
        <p>Nessuno ti mette fretta.</p>
        <button class="btn primary" type="button" data-riprendi>▶ Riprendi</button>
        <button class="btn ghost" type="button" data-esci>Esci dalla scena</button>
      </div>`;
      overlay.appendChild(pannelloPausa);
      const r = pannelloPausa.querySelector("[data-riprendi]");
      const e = pannelloPausa.querySelector("[data-esci]");
      if (r) { r.onclick = riprendiPausa; r.focus(); }
      if (e) e.onclick = () => { inPausa = false; chiudi(); };
    }
    function riprendiPausa() {
      if (!pannelloPausa) return;
      pannelloPausa.remove(); pannelloPausa = null; inPausa = false;
      overlay.firstElementChild.inert = false;
      host.orologio.riprendi();
      (overlay.contains(focusPrima) ? focusPrima : overlay.querySelector("#avPauseBtn")).focus();
      try { if (controllo && controllo.riprendi) controllo.riprendi(); } catch (err) { /* niente */ }

    }
    function onKey(e) {
      if (chiuso) return;
      if (inPausa) {
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); riprendiPausa(); }
        else if (e.key !== "Tab") e.stopPropagation();
        return;
      }
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); mostraPausa(); }
    }
    window.addEventListener("keydown", onKey, true);

    const content = contenuti(unit);
    /* Ripasso: la Lanterna del Ricordo usa i contenuti della capsula (o quelli passati). */
    if (o.review) {
      let pool = Array.isArray(o.contenuti) ? o.contenuti.slice() : [];
      if (!pool.length) {
        try {
          const cap = window.AvventuraStore && AvventuraStore.profilo ? AvventuraStore.profilo().capsula : null;
          if (cap && cap.contenuti && cap.contenuti.length) pool = cap.contenuti.slice();
        } catch (e) { /* niente */ }
      }
      if (pool.length) content.sillabe = pool;
    }
    const ctx = {
      def, unit, momento, world, host, overlay, review: !!o.review,
      opts: o,
      prove: Array.isArray(o.prove) ? o.prove.slice() : null,
      titolo: o.titolo || def.nome,
      sottotitolo: o.sottotitolo || def.desc || "",
      target: null,
      total: (Array.isArray(o.prove) && o.prove.length) ? o.prove.length : (Number(o.rounds) || def.rounds || 5),
      round: 0,
      content,
      inPausa() { return inPausa; },
      settings: (window.AvventuraMotoreScena ? AvventuraMotoreScena.preferenze() : { ridotto: ridotto() }),
      aggiornaHud(round, total) {
        ctx.round = Math.max(0, Number(round) || 0);
        const t = Number(total) || ctx.total;
        if (hudRound) hudRound.textContent = `Round ${Math.min(t, ctx.round + 1)}/${t}`;
      },
      setTarget(t) { ctx.target = t; FigureCAA.scena(host, t); },
      sayTarget(t) {
        if (!t) return;
        ctx.target = t;
        try {
          if (window.AvventuraArcade && AvventuraArcade.sayTarget) { AvventuraArcade.sayTarget(ctx, t); return; }
        } catch (e) { /* fallback sotto */ }
        if (t.kind === "syllable") ctx.parla(String(t.text).toLowerCase(), { group: "syl" });
        else if (t.kind === "word" || t.kind === "sound") ctx.parla(String(t.word || t.text).toLowerCase(), { group: "parole" });
      },
      parla(testo, opts) {
        try { if (typeof speak === "function") speak(testo, opts || {}); } catch (e) { /* niente */ }
      },
      parlaFrase(testo, parole) {
        const frase = String(testo || "");
        if (!frase) return;
        try {
          if (typeof parlaFrase === "function") {
            parlaFrase({ custom: true, testo: frase, parole: (parole && parole.length ? parole : frase.split(/\s+/)) });
            return;
          }
        } catch (e) { /* fallback sotto */ }
        try {
          if (typeof speakSequence === "function") {
            speakSequence((parole && parole.length ? parole : frase.split(/\s+/)).map(w => ({ text: w, group: "parole" })));
            return;
          }
        } catch (e) { /* fallback sotto */ }
        ctx.parla(frase.toLowerCase(), { group: "frasi", fallbackText: frase });
      },
      riproduci(nome) { try { if (window.AvventuraAudio) AvventuraAudio.play(nome); } catch (e) { /* niente */ } },
      feedback(testo, gentle) {
        if (!feedbackEl) return;
        feedbackEl.textContent = testo || "";
        feedbackEl.className = "av-feedback" + (gentle ? " av-gentle" : testo ? " av-good" : "");
        if (testo && window.AvventuraMotoreA11y) AvventuraMotoreA11y.annuncia(host, testo);
      },
      evidenzia(ev) {
        const base = { unita: unit, momento, scenaId: def.id };
        const completo = Object.assign(base, ev || {});
        const out = window.AvventuraEvidenze ? AvventuraEvidenze.registra(completo) : null;
        /* Contenuto sbagliato o risolto con aiuto → capsula del ripasso. */
        if (out && (!out.ok || out.aiuto)) {
          const c = (ev && ev.contenuto) || {};
          const testo = c.testo;
          if (testo && String(testo).length <= 24) erroriCapsula.push(String(testo).toUpperCase());
        }
        /* Adattatore facoltativo per gli store didattici storici (Viaggio,
           Prima parola, Formazione di parole, Frasi, Tachitoscopio…): la
           scena non tocca gli store, passa sempre da qui. */
        if (typeof o.onEvidenza === "function") { try { o.onEvidenza(completo, out); } catch (e) { /* niente */ } }
        return out;
      },
      impostaControllo(c) { controllo = c || null; },
      mostraPausa, chiudi,
      premia(esito) {
        premia(def, Object.assign({ unita: unit, momento }, esito || {}));
        if (!o.review) {
          try { if (typeof unitaSegnaSessione === "function") unitaSegnaSessione(unit); } catch (e) { /* niente */ }
          try { if (typeof unitaMomentoFatto === "function") unitaMomentoFatto(unit, momento); } catch (e) { /* niente */ }
        }
      },
      apriRisultato(r) {
        if (conclusa || chiuso) return;
        conclusa = true;
        const e = r || {};
        const stelle = e.total===0 ? 0 : e.stelle != null ? e.stelle : (e.corrette / Math.max(1, e.total) >= 0.9 ? 3 : e.corrette / Math.max(1, e.total) >= 0.5 ? 2 : 1);
        /* La capsula del ripasso riprende solo sillabe dell'unità: le parole
           o le frasi sbagliate vengono ricondotte a una loro sillaba. */
        const poolUnit = ((content && content.sillabe) || []).map(x => String(x).toUpperCase());
        const errori = [];
        erroriCapsula.forEach(x => {
          const t = String(x).toUpperCase();
          let s = poolUnit.includes(t) ? t : poolUnit.find(sy => sy.length >= 2 && t.includes(sy));
          if (!s && poolUnit.length) s = poolUnit[0];
          if (s && !errori.includes(s)) errori.push(s);
        });
        const esito = Object.assign({}, e, { stelle, unita: ctx.unit, momento: ctx.momento, errori: o.review ? [] : errori.slice(0, 5) });
        const reazione = reazionePer(world, esito);
        try { if (AvventuraStore.segnaReazione) AvventuraStore.segnaReazione(def.id + ":" + stelle); } catch (err) { /* niente */ }
        if (e.total !== 0) ctx.premia(esito);
        if (typeof o.onFine === "function") { try { o.onFine(esito); } catch (err) { /* niente */ } }
        host.innerHTML = `<div class="av-results" role="status" aria-live="polite">
          <div style="font-size:3rem;line-height:1">${e.icona || "✨"}</div>
          <h2>${pulisci(e.titolo || "Bel gioco!")}</h2>
          ${e.total===0?"":`<p class="av-pagina">${LibroValle.pagina(unit)}</p>`}
          <div class="av-stars-big" aria-label="${stelle} stelle su 3">${"⭐".repeat(stelle)}${"☆".repeat(3 - stelle)}</div>
          <p>${e.corrette != null ? `${e.corrette}/${e.total} al primo colpo` : ""}${e.aiuti ? ` · ${e.aiuti} aiuti` : ""}</p>
          ${e.saltate ? `<p>Saltate · ${e.saltate}</p>` : ""}
          ${e.total===0 ? "" : `<p class="av-reaction">${pulisci(reazione)}</p>`}
          <div class="row" style="margin-top:12px;justify-content:center">
            <button class="btn primary" type="button" id="avSceneAgain">🔁 Rigioca</button>
            <button class="btn ghost" type="button" id="avSceneClose">Chiudi</button>
          </div>
        </div>`;
        const again = host.querySelector("#avSceneAgain");
        const close = host.querySelector("#avSceneClose");
        if (again) again.onclick = () => { chiudi(); avvia(id, opts); };
        if (close) close.onclick = chiudi;
        if (close && close.focus) { try { close.focus({ preventScroll: true }); } catch (err) { /* niente */ } }
      }
    };
    overlay.querySelector("#avPauseBtn").onclick = mostraPausa;
    overlay.querySelector("#avExitBtn").onclick = chiudi;
    try {
      const cleanup = def.monta(ctx);
      if (typeof cleanup === "function") {
        const base = controllo || {};
        controllo = Object.assign({}, base, { smonta: cleanup });
      }
    } catch (err) {
      host.innerHTML = `<div class="av-results"><h2>Ops!</h2><p>Questa scena non è disponibile adesso.</p><button class="btn primary" type="button" data-close>Chiudi</button></div>`;
      const b = host.querySelector("[data-close]"); if (b) b.onclick = chiudi;
    }
    return ctx;
  }

  window.AvventuraScene = {
    SCENE, ORDINE, registra, get, lista, compatibili, avvia, contenuti, premia, unitaDi
  };
})();
