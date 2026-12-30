"use strict";

/* ------------------------------------------------------------------
   19. PERCORSI — un solo menu a tab per tutti i percorsi
   ------------------------------------------------------------------
   Sei tab: Frasi, Parole, Unità, Viaggio, Giochi, Allenamento.
   I contenuti vengono dagli archivi e dalle funzioni esistenti; qui
   cambia solo l'accesso: una porta sola, tab leggibili, nessun doppione
   nella home. Lo stato UI vive in localStorage (sillabe.menu.v1).
   ------------------------------------------------------------------ */
(function () {
  const MENU_KEY = "sillabe.menu.v1";
  const TABS = [
    { id: "frasi", label: "Frasi" },
    { id: "parole", label: "Parole" },
    { id: "unita", label: "Unità" },
    { id: "viaggio", label: "Viaggio" },
    { id: "giochi", label: "Giochi" },
    { id: "allenamento", label: "Allenamento" }
  ];
  const TAB_IDS = TABS.map(t => t.id);

  let state = loadState();
  let current = TAB_IDS.includes(state.ultimaTab) ? state.ultimaTab : "frasi";
  let filtroFase = state.filtroFase || "tutte";
  let filtroGiochi = state.filtroGiochi || "tutti";
  let scrollTimer = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(MENU_KEY);
      if (!raw) return { v: 1, ultimaTab: "frasi", scroll: {}, filtroGiochi: "tutti", filtroFase: "tutte" };
      const p = JSON.parse(raw);
      return Object.assign({ v: 1, ultimaTab: "frasi", scroll: {}, filtroGiochi: "tutti", filtroFase: "tutte" }, p, { scroll: (p && p.scroll) || {} });
    } catch (e) { return { v: 1, ultimaTab: "frasi", scroll: {}, filtroGiochi: "tutti", filtroFase: "tutte" }; }
  }
  function saveState() {
    try { localStorage.setItem(MENU_KEY, JSON.stringify(state)); } catch (e) { /* storage pieno o negato */ }
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function currentUnit() {
    try { if (typeof unitaCorrenteCalcolata === "function") return unitaCorrenteCalcolata(); } catch (e) { /* niente */ }
    try { if (window.AvventuraStore && AvventuraStore.profilo().unitaCorrente) return AvventuraStore.profilo().unitaCorrente; } catch (e) { /* niente */ }
    return "U01";
  }

  /* ------------------------------------------------------------------
     FRASI
     ------------------------------------------------------------------ */
  function buildFrasi(panel) {
    const done = Object.keys(progress.levels || {}).length;
    const totale = typeof LEVELS !== "undefined" ? LEVELS.length : 40;
    const groups = typeof GROUP_TITLES !== "undefined" ? GROUP_TITLES : [];
    const emoji = typeof GROUP_EMOJI !== "undefined" ? GROUP_EMOJI : ["🌱", "🌿", "🌳", "🏔️"];
    panel.innerHTML = `<div class="p-head">
        <div><h2>Le frasi</h2><p>${groups.length} percorsi, ${totale} livelli. Hai completato ${done}/${totale} livelli. Scegli un percorso e continua da dove eri rimasto.</p></div>
        <div class="p-head-actions"><label class="p-write"><input type="checkbox" data-write> ⌨ Scrivi con tastiera fisica o a schermo</label><button class="btn primary" id="pFrasiContinue" type="button">▶ Continua dalle frasi</button></div>
      </div>
      <div class="p-grid" id="groupList"></div>
      <section class="p-section">
        <div class="p-section-head"><h3>Storie illustrate</h3><span class="p-section-sub">4 storie da leggere e completare</span></div>
        <div class="p-grid p-grid-4" id="pStories"></div>
      </section>`;
    const list = panel.querySelector("#groupList");
    list.insertAdjacentHTML("beforebegin",`<details class="p-pick"><summary>Scegli una frase fra i ${totale} livelli</summary>
      <label>Frase <select>${LEVELS.map((l,i)=>`<option value="${i}">${i+1} · ${esc(l.sentence)}</option>`).join("")}</select></label>
      <button class="btn ghost small" data-preview>Ascolta</button> <button class="btn primary small" data-open>Apri</button></details>`);
    const pick=panel.querySelector(".p-pick select");
    panel.querySelector("[data-preview]").onclick=()=>speakSentence(LEVELS[+pick.value]);
    panel.querySelector("[data-open]").onclick=()=>{
      if(panel.querySelector("[data-write]").checked) {startLevel(+pick.value);enterWriteMode();}
      else AvventuraAttivita.apriFrasi(+pick.value);
    };
    groups.forEach((title, g) => {
      const st = typeof groupStats === "function" ? groupStats(g) : { done: 0, stars: 0, total: 10 };
      const b = document.createElement("button");
      b.type = "button";
      b.className = "p-card group-card";
      b.innerHTML = `<span class="p-card-top"><span class="p-card-icon" aria-hidden="true">${emoji[g] || "📚"}</span><span class="p-card-star">${st.stars}★</span></span>
        <span class="p-card-title">${esc(title)}</span>
        <span class="p-card-desc">Livelli ${g * 10 + 1}–${g * 10 + 10} · ${st.done}/${st.total || 10} completati</span>
        <span class="p-card-bar"><i style="width:${Math.round((st.done / (st.total || 10)) * 100)}%"></i></span>
        <span class="p-card-action">Apri il primo livello non completato →</span>`;
      b.setAttribute("aria-label", `${title}, livelli da ${g * 10 + 1} a ${g * 10 + 10}, ${st.done} completati. Apre il primo livello non completato.`);
      b.addEventListener("click", () => {
        if (typeof fx === "function") fx("click");
        let target = g * 10;
        for (let id = g * 10 + 1; id <= g * 10 + 10; id++) {
          if (!progress.levels[id]) { target = id - 1; break; }
          target = id - 1;
        }
        if (panel.querySelector("[data-write]").checked) { startLevel(target); enterWriteMode(); return; }
        if (window.AvventuraAttivita && AvventuraAttivita.apriFrasi(target)) return;
        startLevel(target);
      });
      list.appendChild(b);
    });
    const stories = panel.querySelector("#pStories");
    if (stories && typeof STORYBOOKS !== "undefined") {
      STORYBOOKS.forEach((s, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "p-card p-story";
        b.innerHTML = `<span class="p-card-top"><span class="p-card-icon" aria-hidden="true">📖</span></span>
          <span class="p-card-title">${esc(s.title)}</span>
          <span class="p-card-desc">${esc(s.intro)}</span>
          <span class="p-card-action">Apri la storia →</span>`;
        b.setAttribute("aria-label", `Storia illustrata: ${s.title}. ${s.intro}`);
        b.addEventListener("click", () => {
          if (typeof fx === "function") fx("click");
          if (window.AvventuraAttivita && AvventuraAttivita.apriStoria(i)) return;
          openStory(i);
        });
        stories.appendChild(b);
      });
    }
    const cont = panel.querySelector("#pFrasiContinue");
    if (cont) cont.onclick = () => {
      if (typeof fx === "function") fx("click");
      let next = 0;
      for (let i = 0; i < totale; i++) { if (!progress.levels[i + 1]) { next = i; break; } next = i; }
      if (panel.querySelector("[data-write]").checked) { startLevel(next); enterWriteMode(); return; }
      if (window.AvventuraAttivita && AvventuraAttivita.apriFrasi(next)) return;
      startLevel(next);
    };
  }

  /* ------------------------------------------------------------------
     PAROLE — «La prima parola» e «Formazione di parole»
     ------------------------------------------------------------------ */
  function buildParole(panel) {
    const syllSteps = typeof SYLL_STEPS !== "undefined" ? SYLL_STEPS : [];
    const syllDone = Object.keys(progress.syll || {}).length;
    const syllTotal = typeof SYLL_ITEMS !== "undefined" ? SYLL_ITEMS.length : 0;
    const words = typeof WORDS !== "undefined" ? WORDS : [];
    progress.words = progress.words || {};
    const wordsDone = words.filter(w => progress.words[w.id]).length;
    panel.innerHTML = `<div class="p-head">
        <div><h2>Parole</h2><p>Dai suoni alle prime sillabe, dalle sillabe alle parole vere. Due laboratori, un solo posto.</p></div>
        <div class="p-head-actions"><label class="p-write"><input type="checkbox" data-write> ⌨ Scrivi con tastiera fisica o a schermo</label><button class="btn primary" id="pSyllContinue" type="button">▶ Continua: La prima parola</button></div>
      </div>
      <section class="p-section" style="margin-top:0">
        <div class="p-section-head"><h3>La prima parola</h3><span class="p-section-sub">${syllDone}/${syllTotal} esercizi completati · ${syllSteps.length} tappe</span></div>
        <div id="syllPathCard">
          <div class="p-card group-card">
            <div class="p-card-top"><span class="p-card-icon" aria-hidden="true">🔤</span><span class="p-card-star">${syllDone}/${syllTotal}</span></div>
            <div class="p-card-title">Dal suono alla sillaba, dalla sillaba alla parola</div>
            <p class="p-card-desc">Si parte dalle vocali, si aggiunge una consonante alla volta, poi i digrammi e i gruppi difficili fino alle prime parole da comporre.</p>
            <div class="p-card-bar"><i style="width:${syllTotal ? Math.round(syllDone / syllTotal * 100) : 0}%"></i></div>
            <div class="p-actions" style="margin-top:6px"><button class="btn ghost small" id="pSyllOpen" type="button">Apri le 12 tappe →</button><button class="btn ghost small" id="pClassicSyll" type="button">Tessere e poi tastiera</button></div>
          </div>
        </div>
        <div class="p-step-list" id="pSyllSteps" style="margin-top:10px">
          ${syllSteps.map((s, i) => `<button class="p-step" type="button" data-step="${i}"><span><span class="p-step-name">${esc(s.name)}</span><span class="p-step-desc">${esc(s.note || "")}</span></span><span class="p-step-num">${i + 1}</span></button>`).join("")}
        </div>
      </section>
      <section class="p-section">
        <div class="p-section-head">
          <h3>Formazione di parole</h3>
          <span class="p-section-sub">${wordsDone}/${words.length} parole completate</span>
          <div class="p-actions"><button class="btn ghost small" id="toolWords" type="button">▶ Continua dal laboratorio</button><button class="btn ghost small" id="pClassicWords" type="button">Tessere e poi tastiera</button></div>
        </div>
        <div class="p-word-grid" id="wordList"></div>
      </section>`;
    const gruppi=panel.querySelectorAll(".p-section");
    gruppi[0].insertAdjacentHTML("beforebegin",`<div class="p-actions" role="group" aria-label="Vai alla raccolta"><button class="p-filter" data-jump="0">Suoni e sillabe</button><button class="p-filter" data-jump="1">Parole</button></div>`);
    panel.querySelectorAll("[data-jump]").forEach(b=>b.onclick=()=>{
      const sezione=gruppi[+b.dataset.jump];
      sezione.tabIndex=-1;sezione.focus();sezione.scrollIntoView({block:"start"});
    });
    panel.querySelector("#pClassicSyll").onclick = () => startSyllPath();
    panel.querySelector("#pClassicWords").onclick = () => startWord((words.find(w => !progress.words[w.id]) || words[0]).index);
    const cont = panel.querySelector("#pSyllContinue");
    if (cont) cont.onclick = () => {
      if (typeof fx === "function") fx("click");
      if (panel.querySelector("[data-write]").checked) return AvventuraAttivita.apriScrittura("syll");
      if (window.AvventuraAttivita && AvventuraAttivita.apriPrimaParola({})) return;
      if (typeof startSyllPath === "function") startSyllPath();
    };
    const openSteps = panel.querySelector("#pSyllOpen");
    if (openSteps) openSteps.onclick = () => {
      if (typeof fx === "function") fx("click");
      if (panel.querySelector("[data-write]").checked) return AvventuraAttivita.apriScrittura("syll");
      if (window.AvventuraAttivita && AvventuraAttivita.apriPrimaParola({})) return;
      if (typeof startSyllPath === "function") startSyllPath();
    };
    panel.querySelectorAll("#pSyllSteps [data-step]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (typeof fx === "function") fx("click");
        const i = Number(btn.dataset.step);
        const before = syllSteps.slice(0, i).reduce((n, s) => n + (s.items ? s.items.length : 0), 0);
        if (panel.querySelector("[data-write]").checked) return AvventuraAttivita.apriScrittura("syll", { index: before });
        if (window.AvventuraAttivita && AvventuraAttivita.apriPrimaParola({ tappa: i })) return;
        if (typeof startSyll === "function") startSyll(before);
      });
    });
    const toolWords = panel.querySelector("#toolWords");
    if (toolWords) toolWords.onclick = () => {
      if (typeof fx === "function") fx("click");
      const next = words.find(w => !progress.words[w.id]) || words[0];
      if (next && panel.querySelector("[data-write]").checked) return AvventuraAttivita.apriScrittura("words", { index: next.index });
      if (next && window.AvventuraAttivita && AvventuraAttivita.apriParola(next.index)) return;
      if (next && typeof startWord === "function") startWord(next.index);
    };
    const wl = panel.querySelector("#wordList");
    words.forEach(w => {
      const rec = progress.words[w.id];
      const b = document.createElement("button");
      b.type = "button";
      b.className = "wordchip" + (rec ? " done" : "");
      b.innerHTML = `<span class="wthumb-wrap"><span class="wemo" aria-hidden="true">${w.emo ? w.emo[0] : "🧩"}</span></span>
        <span class="wn">${esc(w.word)}</span>
        <span class="ws">${w.stage === "letters" ? "lettere" : "sillabe"}${rec ? " ✓" : ""}</span>`;
      const thumb = new Image();
      thumb.className = "wthumb";
      thumb.alt = "";
      thumb.src = `illustrations/${String(w.img).padStart(2, "0")}.png`;
      thumb.addEventListener("error", () => thumb.remove());
      b.querySelector(".wthumb-wrap").appendChild(thumb);
      b.setAttribute("aria-label", `${w.word}, ${w.stage === "letters" ? "lettere" : "sillabe"}${rec ? ", completata" : ""}. Apri la scena.`);
      b.addEventListener("click", () => {
        if (typeof fx === "function") fx("click");
        if (panel.querySelector("[data-write]").checked) return AvventuraAttivita.apriScrittura("words", { index: w.index });
        if (window.AvventuraAttivita && AvventuraAttivita.apriParola(w.index)) return;
        if (typeof startWord === "function") startWord(w.index);
      });
      wl.appendChild(b);
    });
  }

  /* ------------------------------------------------------------------
     UNITÀ DI APPRENDIMENTO
     ------------------------------------------------------------------ */
  function buildUnita(panel) {
    const UA = window.UnitaApprendimento;
    if (!UA) { panel.innerHTML = `<div class="p-empty">Unità di apprendimento non disponibili.</div>`; return; }
    const uid = currentUnit();
    const u = UA.unita(uid);
    const m = typeof unitaMastery === "function" ? unitaMastery(uid) : { solida: false, pct: 0 };
    const mom = typeof unitaProssimoMomento === "function" ? unitaProssimoMomento(uid) : (u && u.momenti && u.momenti[0]);
    const fasi = ["tutte"].concat(UA.FASI.map(f => f.id));
    const lista = UA.UNITA_APP.filter(x => filtroFase === "tutte" || x.fase === filtroFase);
    panel.innerHTML = `<div class="p-head">
        <div><h2>Unità di apprendimento</h2><p>${u ? `${uid} · ${esc(u.titolo)} — ${esc(u.obiettivo)}` : "Scegli un'unità."}</p></div>
        <div class="p-head-actions"><button class="btn primary" id="pUnitaContinue" type="button">▶ Continua: ${mom && typeof nomeMomento === "function" ? esc(nomeMomento(mom)) : "Unità"}</button></div>
      </div>
      <div class="p-actions" role="group" aria-label="Filtra le unità per fase">
        ${fasi.map(f => {
          const label = f === "tutte" ? "Tutte" : `Fase ${f}`;
          return `<button class="p-filter" type="button" data-fase="${f}" aria-pressed="${filtroFase === f}">${label}</button>`;
        }).join("")}
      </div>
      <div class="p-chips"><span class="p-chip">📚 ${uid}${u ? " · " + esc(u.titolo) : ""}</span><span class="p-chip">${m.solida ? "Unità solida ✓" : (m.pct || 0) + "% del percorso"}</span><span class="p-chip">${UA.UNITA_APP.length} unità · ${UA.FASI.length} fasi</span></div>
      <section class="p-section"><div class="p-grid p-grid-3" id="pUnitaGrid"></div></section>`;
    const grid = panel.querySelector("#pUnitaGrid");
    lista.forEach(x => {
      const mm = typeof unitaMastery === "function" ? unitaMastery(x.id) : { solida: false, pct: 0 };
      const aperta = typeof unitaSbloccata === "function" ? unitaSbloccata(x.id) : true;
      const rec = (function () { try { return typeof unitaRec === "function" ? unitaRec(x.id) : null; } catch (e) { return null; } })();
      const inCorso = !mm.solida && (x.id === uid || !!(rec && rec.ultima));
      const stato = mm.solida ? "solida ✓" : inCorso ? "in corso" : aperta ? "da fare" : "si apre dopo " + (x.prerequisiti || []).join(", ");
      const prossimo = typeof unitaProssimoMomento === "function" ? unitaProssimoMomento(x.id) : (x.momenti && x.momenti[0]);
      const b = document.createElement("button");
      b.type = "button";
      b.className = "p-card p-unit-card" + (mm.solida ? " solid" : "") + (inCorso ? " current" : "") + (aperta ? "" : " locked");
      b.dataset.unit = x.id;
      b.innerHTML = `<span class="p-card-top"><span class="p-chip">${x.id}</span><span class="p-card-star">${stato}</span></span>
        <span class="p-card-title">${esc(x.titolo)}</span>
        <span class="p-card-desc">${esc(x.obiettivo)}</span>
        <span class="p-card-bar"><i style="width:${mm.pct || 0}%"></i></span>
        <span class="p-card-meta">Prossimo: ${prossimo && typeof nomeMomento === "function" ? esc(nomeMomento(prossimo)) : "—"}</span>`;
      b.setAttribute("aria-label", `${x.id} ${x.titolo}. ${stato}. ${x.obiettivo}`);
      b.addEventListener("click", () => {
        if (!aperta) { if (typeof toast === "function") toast("Apri prima " + (x.prerequisiti || []).join(", ")); return; }
        if (typeof fx === "function") fx("click");
        if (window.AvventuraStore) { try { AvventuraStore.impostaUnita(x.id); } catch (e) { /* niente */ } }
        if (typeof apriUnita === "function") apriUnita(x.id);
      });
      grid.appendChild(b);
    });
    panel.querySelectorAll("[data-fase]").forEach(btn => {
      btn.addEventListener("click", () => { filtroFase = btn.dataset.fase; state.filtroFase = filtroFase; saveState(); buildUnita(panel); panel.querySelector("[aria-pressed=true]")?.focus(); });
    });
    const cont = panel.querySelector("#pUnitaContinue");
    if (cont) cont.onclick = () => {
      if (typeof fx === "function") fx("click");
      if (mom && typeof apriMomento === "function") apriMomento(uid, mom);
      else if (typeof apriPercorso === "function") apriPercorso();
    };
  }

  /* ------------------------------------------------------------------
     VIAGGIO DELLE SILLABE
     ------------------------------------------------------------------ */
  function buildViaggio(panel) {
    const D = window.ViaggioDati;
    const livelli = D && D.LIVELLI ? D.LIVELLI : [];
    const famiglie = D && D.FAMIGLIE ? D.FAMIGLIE : [];
    const unita = D && D.UNITA ? D.UNITA : [];
    panel.innerHTML = `<div class="p-head">
        <div><h2>Il viaggio delle sillabe</h2><p>Il percorso fonico-sillabico completo: ${unita.length} unità, ${famiglie.length} famiglie, ${D ? D.PAROLE.length : 0} parole, ${D ? D.FRASI.length : 0} frasi.</p></div>
        <div class="p-head-actions">
          <button class="btn primary" id="pViaggioValley" type="button">🏔️ Gioca nella Valle</button>
          <button class="btn ghost" id="pViaggioFrasi" type="button">💬 Le frasi delle sillabe</button>
          <button class="btn ghost" id="pViaggioRipasso" type="button">🔁 Ripasso consigliato</button>
        </div>
      </div>
      <div id="viaggioHomeCard" class="p-card">
        <div class="p-card-top"><span class="p-card-icon" aria-hidden="true">🗺️</span><span class="p-card-star">Percorso completo</span></div>
        <div class="p-card-title">La mappa del viaggio</div>
        <p class="p-card-desc">Scegli un livello, una famiglia o una sillaba. Il Viaggio si apre a schermo intero e si torna qui con un tocco.</p>
        <div class="p-actions" style="margin-top:6px"><button class="btn primary" id="vHomeEntra" type="button">Esplora la mappa</button></div>
      </div>
      <section class="p-section">
        <div class="p-section-head"><h3>I livelli del viaggio</h3><span class="p-section-sub">${livelli.length} livelli</span></div>
        <div class="p-grid p-grid-4" id="pViaggioLivelli">
          ${livelli.map(l => {
            const nFam = famiglie.filter(f => f.livello === l.id).length;
            const nUni = famiglie.filter(f => f.livello === l.id).reduce((n, f) => n + (f.unita ? f.unita.length : 0), 0);
            return `<button class="p-card" type="button" data-level="${l.id}" style="--card-accent:${esc(l.colore || "var(--blue)")}">
              <span class="p-card-top"><span class="p-chip">Livello ${l.id}</span><span class="p-card-icon" aria-hidden="true">🧭</span></span>
              <span class="p-card-title">${esc(l.nome)}</span>
              <span class="p-card-desc">${esc(l.sottotitolo || "")}</span>
              <span class="p-card-meta">${nFam} famiglie · ${nUni} unità</span>
              <span class="p-card-action">Apri nel Viaggio →</span>
            </button>`;
          }).join("")}
        </div>
      </section>`;
    const primaUnita = () => {
      const lista = (D && D.UNITA) ? D.UNITA : [];
      let u = lista[0];
      try { if (window.ViaggioDebug && ViaggioDebug.mastery) u = lista.find(x => !ViaggioDebug.mastery(x.id).ok) || lista[0]; } catch (e) { /* niente */ }
      return u ? u.id : null;
    };
    const unitaDiLivello = levelId => {
      if (!D || !D.FAMIGLIE) return null;
      const fam = D.FAMIGLIE.find(f => String(f.livello) === String(levelId) && f.unita && f.unita.length);
      if (!fam) return null;
      const first = fam.unita[0];
      return typeof first === "string" ? first : (first && (first.testo || first.id)) || null;
    };
    const entra = panel.querySelector("#vHomeEntra");
    if (entra) entra.onclick = () => {
      if (typeof fx === "function") fx("click");
      if (window.ViaggioDebug) ViaggioDebug.openViaggio("map");
    };
    const valley = panel.querySelector("#pViaggioValley");
    if (valley) valley.onclick = () => {
      if (typeof fx === "function") fx("click");
      const uid = primaUnita();
      if (uid && window.AvventuraAttivita && AvventuraAttivita.apriViaggioUnita(uid)) return;
      if (window.ViaggioDebug) ViaggioDebug.openViaggio("map");
    };
    const frasi = panel.querySelector("#pViaggioFrasi");
    if (frasi) frasi.onclick = () => {
      if (typeof fx === "function") fx("click");
      if (window.ViaggioDebug) ViaggioDebug.openViaggio("frasi");
    };
    const rip = panel.querySelector("#pViaggioRipasso");
    if (rip) rip.onclick = () => {
      if (typeof fx === "function") fx("click");
      if (window.AvventuraPercorso && AvventuraPercorso.apriLanterna) {
        try { if (AvventuraPercorso.apriLanterna(currentUnit())) return; } catch (e) { /* niente */ }
      }
      if (window.ViaggioDebug) ViaggioDebug.openViaggio("review");
    };
    panel.querySelectorAll("#pViaggioLivelli [data-level]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (typeof fx === "function") fx("click");
        const uid = unitaDiLivello(btn.dataset.level);
        if (uid && window.AvventuraAttivita && AvventuraAttivita.apriViaggioUnita(uid, { quanti: 6 })) return;
        if (!window.ViaggioDebug) { if (typeof toast === "function") toast("Il Viaggio non è disponibile."); return; }
        if (typeof ViaggioDebug.openLivello === "function") ViaggioDebug.openLivello(btn.dataset.level);
        else ViaggioDebug.openViaggio("map");
      });
    });
  }

  /* ------------------------------------------------------------------
     GIOCHI — arcade + giochi del Viaggio + quiz
     ------------------------------------------------------------------ */
  function buildGiochi(panel) {
    const unit = window.AvventuraArcade ? AvventuraArcade.unitCorrente() : currentUnit();
    const arcade = window.AvventuraArcade ? AvventuraArcade.giochiPer(unit, null, false) : [];
    const viaggio = (window.ViaggioDebug && ViaggioDebug.GIOCHI) || [];
    const filtri = [["tutti", "Tutti"], ["arcade", "Arcade"], ["viaggio", "Viaggio"], ["quiz", "Suoni ed esercizi"]];
    panel.innerHTML = `<div class="p-head">
        <div><h2>Giochi</h2><p>Giochi arcade e giochi del Viaggio con i contenuti della tua unità. Un solo posto, nessun doppione.</p></div>
      </div>
      <div class="p-actions" role="group" aria-label="Filtra i giochi">
        ${filtri.map(([id, label]) => `<button class="p-filter" type="button" data-gfilter="${id}" aria-pressed="${filtroGiochi === id}">${label}</button>`).join("")}
      </div>
      <section class="p-section"><div class="p-grid p-grid-3" id="pGiochiGrid"></div></section>`;
    const grid = panel.querySelector("#pGiochiGrid");
    const addCard = (icon, title, desc, meta, onClick, aria) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "p-card";
      b.innerHTML = `<span class="p-card-top"><span class="p-card-icon" aria-hidden="true">${icon}</span><span class="p-card-star">Gioca</span></span>
        <span class="p-card-title">${esc(title)}</span>
        <span class="p-card-desc">${esc(desc)}</span>
        <span class="p-card-meta">${esc(meta)}</span>
        <span class="p-card-action">▶ Gioca →</span>`;
      if (aria) b.setAttribute("aria-label", aria);
      b.addEventListener("click", onClick);
      grid.appendChild(b);
    };
    if (filtroGiochi === "tutti" || filtroGiochi === "arcade") {
      addCard("⌨️", "Il volo delle dita", "Trova le lettere, guida il razzo e ricorda le sequenze.", "Tastiera · Velocità regolabile", () => VoloDita.apri());
      arcade.forEach(g => addCard(g.icona || "🎮", g.nome, g.desc || "", (g.momenti || []).join(" · "),
        () => { if (typeof fx === "function") fx("click"); AvventuraArcade.avvia(g.id, { unit, momento: (g.momenti && g.momenti[0]) || "riconosco" }); },
        `${g.nome}: ${g.desc || ""}. Apre il gioco con i contenuti dell'unità ${unit}.`));
    }
    if (filtroGiochi === "tutti" || filtroGiochi === "viaggio") {
      const D = window.ViaggioDati || null;
      const unitaPerModelli = modelli => {
        if (!D || !D.UNITA) return null;
        const set = new Set(modelli || []);
        for (const u of D.UNITA) {
          try {
            const lista = D.generaEsercizi(u.id) || [];
            if (lista.some(ex => set.has(String(ex.modello || "").replace(/-\d+$/, "")) || (modelli || []).some(m => String(ex.modello || "").startsWith(m)))) return u.id;
          } catch (e) { /* continua */ }
        }
        return D.UNITA[0] ? D.UNITA[0].id : null;
      };
      viaggio.forEach(g => addCard(g.emoji || "🎲", g.nome, g.desc || "", "Sfida del Viaggio",
        () => {
          if (typeof fx === "function") fx("click");
          const uid = unitaPerModelli(g.modelli);
          if (uid && window.AvventuraAttivita && AvventuraAttivita.apriViaggioUnita(uid, { modelli: g.modelli, variante:"v-"+g.id, quanti: 6 })) return;
          if (typeof showScreen === "function") showScreen("viaggio");
          if (window.ViaggioDebug) ViaggioDebug.startGame(g.id, {});
        },
        `${g.nome}: ${g.desc || ""}. Apre la sfida del Viaggio.`));
    }
    if (filtroGiochi === "tutti" || filtroGiochi === "quiz") {
      addCard("👂", "Suoni difficili", "20 schede sui gruppi ortografici: che, chi, ce, ci, ghe, ghi, gli, gn, sci, sce…", "Officina dei suoni", () => {
        if (typeof fx === "function") fx("click");
        if (window.AvventuraAttivita && AvventuraAttivita.apriSuoni(null)) return;
        if (typeof buildSoundQuiz === "function") buildSoundQuiz(null);
      }, "Suoni difficili: scegli la grafia giusta.");
      addCard("🧰", "Esercizi", "8 domande su sillabe, parole, iniziali, conteggi e lacune.", "Sfida dei 4 Giochi", () => {
        if (typeof fx === "function") fx("click");
        if (window.AvventuraAttivita && AvventuraAttivita.apriEsercizi()) return;
        if (typeof startChosenExercise === "function") startChosenExercise();
      }, "Esercizi: 8 domande generate.");
    }
    if (!grid.children.length) grid.innerHTML = `<div class="p-empty">Nessun gioco in questo filtro.</div>`;
    panel.querySelectorAll("[data-gfilter]").forEach(btn => {
      btn.addEventListener("click", () => { filtroGiochi = btn.dataset.gfilter; state.filtroGiochi = filtroGiochi; saveState(); buildGiochi(panel); });
    });
  }

  /* ------------------------------------------------------------------
     ALLENAMENTO — Tachitoscopio, esercizi, suoni, ripasso
     ------------------------------------------------------------------ */
  function buildAllenamento(panel) {
    panel.innerHTML = `<div class="p-head">
        <div class="p-head-actions"><button class="btn primary" id="pTyping">⌨ Il volo delle dita</button></div><div><h2>Allenamento</h2><p>Attività libere e strumenti: Tachitoscopio, esercizi, suoni difficili, ripasso. Nessuna fretta.</p></div>
      </div>
      <div class="p-grid p-grid-4">
        <div class="p-card">
          <div class="p-card-top"><span class="p-card-icon" aria-hidden="true">👁️‍🗨️</span><span class="p-card-star">Allenamento libero</span></div>
          <div class="p-card-title">Tachitoscopio</div>
          <p class="p-card-desc">Guarda, riconosci e ricorda lettere, sillabe e parole con prompt visivi. Esposizione manuale, senza fretta.</p>
          <div class="p-actions">
            <button class="btn primary" id="tachyValleyBtn" type="button">🏔️ Il Proiettore del Castello →</button>
            <button class="btn ghost small" id="tachyOpenBtn" type="button">Indice per l'adulto</button>
          </div>
        </div>
        <div class="p-card">
          <div class="p-card-top"><span class="p-card-icon" aria-hidden="true">🧰</span></div>
          <div class="p-card-title">Esercizi</div>
          <p class="p-card-desc">8 domande su sillabe, parole, iniziali, conteggi e lacune. Il docente può scegliere il tipo di esercizio.</p>
          <div class="p-actions"><button class="btn ghost" id="toolExercises" type="button">Avvia l'esercizio →</button></div>
        </div>
        <div class="p-card">
          <div class="p-card-top"><span class="p-card-icon" aria-hidden="true">👂</span></div>
          <div class="p-card-title">Suoni difficili</div>
          <p class="p-card-desc">20 schede sui gruppi ortografici che creano più dubbi: che, chi, ce, ci, ghe, ghi, gli, gn, sci, sce…</p>
          <div class="p-actions"><button class="btn ghost" id="toolSounds" type="button">Apri i suoni difficili →</button></div>
        </div>
        <div class="p-card">
          <div class="p-card-top"><span class="p-card-icon" aria-hidden="true">🔁</span></div>
          <div class="p-card-title">Ripasso consigliato</div>
          <p class="p-card-desc">La Lanterna del Ricordo riprende i suoni da rivedere, senza voti e senza fretta.</p>
          <div class="p-actions"><button class="btn ghost" id="pReviewBtn" type="button">Apri la Lanterna →</button></div>
        </div>
      </div>
      <section class="p-section">
        <div class="p-section-head"><h3>Strumenti</h3></div>
        <div class="p-tool-list">
          <button class="p-step" id="toolScrittura" type="button"><span class="p-step-name">🧵 Il Telaio delle Lettere</span></button>
          <button class="p-step" id="toolPrint" type="button"><span class="p-step-name">🖨️ Stampa una scheda</span></button>
          <button class="p-step" id="toolTrophies" type="button"><span class="p-step-name">🏆 Diario e trofei</span></button>
          <button class="p-step" id="toolHelp" type="button"><span class="p-step-name">❓ Aiuto e come funziona</span></button>
          <button class="p-step" id="pSettingsBtn" type="button"><span class="p-step-name">⚙️ Impostazioni</span></button>
        </div>
      </section>`;
    const record = window.AvventuraStore?.profilo().dita?.record || {};
    const n=Array.from({length:15},(_,i)=>i).find(i=>!record[i]);
    panel.querySelector("#pTyping").textContent += n===undefined?" · Ripasso":" · Tappa "+(n+1);
    panel.querySelector("#pTyping").onclick = () => VoloDita.apri();
    const tachy = panel.querySelector("#tachyOpenBtn");
    if (tachy) tachy.onclick = () => {
      if (typeof fx === "function") fx("click");
      window.__tachyFromPercorsi = true;
      if (typeof tachyResetToSetup === "function") tachyResetToSetup();
      if (typeof showScreen === "function") showScreen("tachy");
      const p = document.getElementById("tachyPreset"); if (p) p.focus();
    };
    const tachyValley = panel.querySelector("#tachyValleyBtn");
    if (tachyValley) tachyValley.onclick = () => {
      if (typeof fx === "function") fx("click");
      if (window.AvventuraAttivita && AvventuraAttivita.apriTachitoscopio()) return;
      if (tachy) tachy.click();
    };
    const ex = panel.querySelector("#toolExercises");
    if (ex) ex.onclick = () => {
      if (typeof fx === "function") fx("click");
      if (window.AvventuraAttivita && AvventuraAttivita.apriEsercizi()) return;
      if (typeof startChosenExercise === "function") startChosenExercise();
    };
    const su = panel.querySelector("#toolSounds");
    if (su) su.onclick = () => {
      if (typeof fx === "function") fx("click");
      if (window.AvventuraAttivita && AvventuraAttivita.apriSuoni(null)) return;
      if (typeof buildSoundQuiz === "function") buildSoundQuiz(null);
    };
    const rev = panel.querySelector("#pReviewBtn");
    if (rev) rev.onclick = () => {
      if (typeof fx === "function") fx("click");
      if (window.AvventuraPercorso && AvventuraPercorso.apriLanterna) {
        try { if (AvventuraPercorso.apriLanterna(currentUnit())) return; } catch (e) { /* niente */ }
      }
      if (window.ViaggioDebug) ViaggioDebug.openViaggio("review");
    };
    const scr = panel.querySelector("#toolScrittura");
    if (scr) scr.onclick = () => {
      if (typeof fx === "function") fx("click");
      if (window.AvventuraAttivita && AvventuraAttivita.apriScrittura("frasi")) return;
    };
    const pr = panel.querySelector("#toolPrint");
    if (pr) pr.onclick = () => { if (typeof buildPrintSheet === "function") anteprimaScheda(LEVELS[Math.max(0, (progress.lastLevel || 1) - 1)]); };
    const tr = panel.querySelector("#toolTrophies");
    if (tr) tr.onclick = () => { if (typeof showScreen === "function") showScreen("trophies"); };
    const he = panel.querySelector("#toolHelp");
    if (he) he.onclick = () => { if (typeof openHelp === "function") openHelp(); };
    const se = panel.querySelector("#pSettingsBtn");
    if (se) se.onclick = () => { if (typeof openSettings === "function") openSettings(); };
  }

  const BUILDERS = { frasi: buildFrasi, parole: buildParole, unita: buildUnita, viaggio: buildViaggio, giochi: buildGiochi, allenamento: buildAllenamento };

  /* ------------------------------------------------------------------
     RENDER, TAB, NAVIGAZIONE
     ------------------------------------------------------------------ */
  function render() {
    const view = document.getElementById("percorsiView");
    if (!view) return;
    view.innerHTML = `<div class="p-tabs" role="tablist" aria-label="Percorsi">
        ${TABS.map(t => `<button class="p-tab" role="tab" type="button" id="p-tab-${t.id}" aria-controls="p-panel-${t.id}" aria-selected="${t.id === current}" tabindex="${t.id === current ? "0" : "-1"}">${t.label}</button>`).join("")}
      </div>
      ${TABS.map(t => `<section class="p-panel" id="p-panel-${t.id}" role="tabpanel" aria-labelledby="p-tab-${t.id}" tabindex="0" ${t.id === current ? "" : "hidden"}></section>`).join("")}`;
    TABS.forEach(t => {
      const panel = view.querySelector("#p-panel-" + t.id);
      if (panel && BUILDERS[t.id]) BUILDERS[t.id](panel);
    });
    view.querySelectorAll("[data-write]").forEach(input=>{
      const key=input.closest("[role=tabpanel]").id;
      input.checked=!!state[key];
      input.onchange=()=>{state[key]=input.checked;saveState();};
    });
    bindTabs(view);
    setTab(current, { focus: false, scroll: false, rerender: false });
  }

  function bindTabs(view) {
    const tabs = Array.from(view.querySelectorAll('[role="tab"]'));
    tabs.forEach(tab => {
      tab.addEventListener("click", () => setTab(tab.id.replace("p-tab-", ""), { focus: false }));
      tab.addEventListener("keydown", e => {
        const i = tabs.indexOf(tab);
        let next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); next.focus(); setTab(next.id.replace("p-tab-", ""), { focus: false, scroll: false }); }
      });
    });
  }

  function setTab(id, opts) {
    const o = opts || {};
    if (!TAB_IDS.includes(id)) id = "frasi";
    const view = document.getElementById("percorsiView");
    if (!view) return;
    const screen = document.getElementById("screen-percorsi");
    if (screen && current && o.scroll !== false) state.scroll[current] = screen.scrollTop;
    current = id;
    state.ultimaTab = id;
    if (state.scroll && typeof state.scroll[id] !== "number") state.scroll[id] = 0;
    saveState();
    view.querySelectorAll('[role="tab"]').forEach(tab => {
      const on = tab.id === "p-tab-" + id;
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
    });
    view.querySelectorAll('[role="tabpanel"]').forEach(p => { p.hidden = p.id !== "p-panel-" + id; });
    const badge = document.getElementById("percorsiBadge");
    const tab = TABS.find(t => t.id === id);
    if (badge) badge.textContent = tab ? tab.label : "Percorsi";
    if (screen && o.scroll !== false) screen.scrollTop = state.scroll[id] || 0;
    if (o.focus) {
      const panel = view.querySelector("#p-panel-" + id);
      if (panel && panel.focus) { try { panel.focus({ preventScroll: true }); } catch (e) { /* niente */ } }
    }
  }

  function apri(tab) {
    if (tab && TAB_IDS.includes(tab)) { current = tab; state.ultimaTab = tab; saveState(); }
    else if (TAB_IDS.includes(state.ultimaTab)) current = state.ultimaTab;
    if (typeof showScreen === "function") showScreen("percorsi"); else render();
    setTab(current, { focus: false, scroll: true, rerender: false });
  }

  function tornaAllaTab() {
    if (typeof showScreen === "function") showScreen("percorsi"); else render();
    setTab(current, { focus: true, scroll: true, rerender: false });
  }

  function openTools() {
    if (typeof openSheet !== "function") return;
    openSheet("Strumenti", `<div class="p-tools-sheet">
      <p>Gli strumenti non sono percorsi: servono per stampare, rileggere la guida o cambiare le impostazioni.</p>
      <button class="btn ghost" id="pToolsPrint" type="button">🖨️ Stampa una scheda</button>
      <button class="btn ghost" id="pToolsDiary" type="button">🏆 Diario e trofei</button>
      <button class="btn ghost" id="pToolsHelp" type="button">❓ Aiuto</button>
      <button class="btn ghost" id="pToolsSettings" type="button">⚙️ Impostazioni</button>
    </div>`);
    const q = id => document.getElementById(id);
    if (q("pToolsPrint")) q("pToolsPrint").onclick = () => { closeSheet(); anteprimaScheda(LEVELS[Math.max(0, (progress.lastLevel || 1) - 1)]); };
    if (q("pToolsDiary")) q("pToolsDiary").onclick = () => { closeSheet(); showScreen("trophies"); };
    if (q("pToolsHelp")) q("pToolsHelp").onclick = () => { closeSheet(); openHelp(); };
    if (q("pToolsSettings")) q("pToolsSettings").onclick = () => { closeSheet(); openSettings(); };
  }

  function init() {
    const home = document.getElementById("percorsiHomeBtn");
    const close = document.getElementById("percorsiCloseBtn");
    const tools = document.getElementById("percorsiToolsBtn");
    const goHome = () => { if (typeof stopAudio === "function") stopAudio(); if (typeof showScreen === "function") showScreen("home"); };
    if (home) home.onclick = goHome;
    if (close) close.onclick = goHome;
    if (tools) tools.onclick = openTools;
    const screen = document.getElementById("screen-percorsi");
    if (screen) screen.addEventListener("scroll", () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        state.scroll[current] = screen.scrollTop;
        saveState();
      }, 120);
    }, { passive: true });
    render();
  }

  window.PercorsiDebug = {
    TABS: TABS.map(t => t.id),
    apri, setTab, render, tornaAllaTab, riapriDopoTachy: () => { apri("allenamento"); const b = document.getElementById("tachyOpenBtn"); if (b) b.focus(); },
    tabCorrente: () => current,
    get state() { return state; }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
