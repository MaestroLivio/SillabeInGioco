"use strict";

/* ==========================================================================
   AVVENTURA · UI — Nido, mappa dei mondi, diario
   ========================================================================== */
(function () {
  let mondoScelto = null;

  function storeP() { return window.AvventuraStore ? AvventuraStore.profilo() : null; }
  function corrente() {
    if (window.MondiAvventura) {
      try {
        if (typeof unitaCorrenteCalcolata === "function") return unitaCorrenteCalcolata();
      } catch (e) { /* niente */ }
    }
    const p = storeP();
    return (p && p.unitaCorrente) || "U01";
  }
  function unitaInfo(uid) {
    try { return window.UnitaApprendimento ? UnitaApprendimento.unita(uid) : null; } catch (e) { return null; }
  }
  function mastery(uid) {
    try { if (typeof unitaMastery === "function") return unitaMastery(uid); } catch (e) { /* niente */ }
    return { solida: false, pct: 0 };
  }
  function sbloccata(uid) {
    try { if (typeof unitaSbloccata === "function") return unitaSbloccata(uid); } catch (e) { /* tutto aperto */ }
    return true;
  }
  function prossimoMomento(uid) {
    try { if (typeof unitaProssimoMomento === "function") return unitaProssimoMomento(uid); } catch (e) { /* niente */ }
    const u = unitaInfo(uid);
    return u && u.momenti ? u.momenti[0] : "ascolto";
  }
  function nomeMomento(id) {
    try { if (typeof nomeMomento === "function") return nomeMomento(id); } catch (e) { /* niente */ }
    const UA = window.UnitaApprendimento;
    const m = UA && UA.MOMENTI.find(x => x.id === id);
    return m ? m.nome : id;
  }
  function nomeAbilita(id) {
    try { if (typeof nomeAbilita === "function") return nomeAbilita(id); } catch (e) { /* niente */ }
    return id;
  }

  function fioriHtml(p) {
    const keys = Object.keys(p.fiori || {});
    if (!keys.length) return `<span class="muted" style="font-size:.78rem">Nessun fiore ancora: gioca con le sillabe della tua unità.</span>`;
    return keys.slice(0, 18).map(k => {
      const st = p.fiori[k] || 1;
      const e = st >= 3 ? "🌼" : st === 2 ? "🌱" : "•";
      return `<span class="av-fiore st${Math.min(3, st)}" title="${k}: stadio ${st} di 3">${e} ${k}</span>`;
    }).join("");
  }

  function adesiviHtml(p) {
    const tutti = [
      ["primo-gioco", "🏅 Primo gioco"], ["gioco-corsa", "🏃 Corsa"], ["gioco-pesca", "🎣 Pesca"],
      ["gioco-giardino", "🌼 Giardino"], ["gioco-robot", "🤖 Robot"], ["gioco-bolle", "🎈 Bolle"],
      ["gioco-mercato", "🏪 Mercato"], ["gioco-labirinto", "🌀 Labirinto"], ["gioco-astronave", "🚀 Astronave"],
      ["gioco-officina", "⚙️ Officina"], ["gioco-fotogramma", "📸 Fotogramma"], ["radura-completa", "🌼 Radura completa"]
    ];
    return tutti.map(([id, label]) => `<span class="av-badge-pill${(p.adesivi || []).includes(id) ? "" : " off"}">${(p.adesivi || []).includes(id) ? "✓" : "🔒"} ${label}</span>`).join("");
  }

  function missioneDelGiorno(p) {
    const oggi = new Date().toISOString().slice(0, 10);
    if (!p.missione || p.missione.giorno !== oggi || !p.missione.testo) {
      const u = unitaInfo(corrente());
      const sill = u && u.contenuti && u.contenuti.parole && u.contenuti.parole[0] ? u.contenuti.parole[0] : "una parola";
      const testi = ["Ascolta 3 sillabe", "Gioca 1 round", "Riconosci " + String(sill).toLowerCase(), "Fai sbocciare un fiore"];
      p.missione = { giorno: oggi, testo: testi[Math.floor(Math.random() * testi.length)], fatta: false };
      try { AvventuraStore.salva(); } catch (e) { /* niente */ }
    }
    return p.missione;
  }

  function renderNido() {
    const box = document.querySelector("#av-nido");
    if (!box || !window.AvventuraStore || !window.MondiAvventura) return;
    const p = storeP();
    const uid = corrente();
    const u = unitaInfo(uid);
    const M = window.MondiAvventura;
    const world = (u && M.perFase(u.fase)) || M.perId(p.mondo || "A");
    const mom = prossimoMomento(uid);
    const m = mastery(uid);
    const missione = missioneDelGiorno(p);
    const numFiori = Object.keys(p.fiori || {}).length;
    const cap = (p.capsula && !p.capsula.fatta && p.capsula.contenuti && p.capsula.contenuti.length) ? p.capsula : null;
    box.setAttribute("data-av-world", world.id);
    box.innerHTML = `
      <div class="av-scene av-world-host" data-av-world="${world.id}">
        ${window.AvventuraAmbient ? AvventuraAmbient.html(world.id) : ""}
        <div class="av-nido-inner">
          <div class="av-lino-big" aria-hidden="true">${window.AvventuraSprite ? AvventuraSprite.lino("saluto") : "🐻"}</div>
          <div class="av-nido-copy">
            <span class="av-nido-kicker">${world.icona} Mondo ${world.id} · ${world.nome}</span>
            <h2 id="avNidoTitle">Ciao! Oggi giochiamo con ${u ? u.titolo.toLowerCase() : "le sillabe"}?</h2>
            <p id="avNidoSub">${world.intro} ${u ? `${u.id}: ${u.obiettivo}` : ""}</p>
            <div class="av-nido-actions">
              <button class="btn primary" id="avContinueBtn" type="button">▶ Continua · ${nomeMomento(mom)}</button>
              <button class="btn av-world-btn" id="avPercorsiBtn" type="button" aria-label="Apri Percorsi: tutti i percorsi e i giochi">🧭 Percorsi</button>
              <button class="btn av-world-btn" id="avDiaryBtn" type="button" aria-label="Apri il Diario di Lino">📔 Diario</button>
              ${cap ? `<button class="btn av-world-btn" id="avCapsulaBtn" type="button" aria-label="Capsula del ripasso">🔄 Capsula del ripasso: ${cap.contenuti.join(" · ")}</button>` : ""}
            </div>
            <div class="av-nido-chips">
              <span class="av-chip">📚 ${u ? u.id : uid} · ${m.solida ? "unità solida ✓" : (m.pct || 0) + "%"}</span>
              <span class="av-chip">🌱 ${p.semi || 0} semi</span>
              <span class="av-chip">🌼 ${numFiori} fiori</span>
              <span class="av-chip" title="Missione del giorno">🎯 ${missione.fatta ? "Fatto! ✓" : missione.testo}</span>
              <span class="av-chip">🎓 ${nomeAbilita((u && u.abilita && u.abilita[0]) || "AS")}</span>
            </div>
          </div>
        </div>
      </div>`;
    const cont = box.querySelector("#avContinueBtn");
    if (cont) cont.onclick = () => {
      if (typeof fx === "function") fx("click");
      if (typeof continueLastStep === "function") continueLastStep();
      else if (typeof apriUnita === "function") apriUnita(uid);
    };
    const percorsi = box.querySelector("#avPercorsiBtn");
    if (percorsi) percorsi.onclick = () => {
      if (typeof fx === "function") fx("click");
      if (window.PercorsiDebug) PercorsiDebug.apri();
      else openMap(world.id);
    };
    const diary = box.querySelector("#avDiaryBtn");
    if (diary) diary.onclick = () => { if (typeof fx === "function") fx("click"); if (typeof showScreen === "function") showScreen("trophies"); };
    const capsula = box.querySelector("#avCapsulaBtn");
    if (capsula) capsula.onclick = () => {
      if (typeof fx === "function") fx("click");
      if (window.AvventuraArcade) AvventuraArcade.avvia("pesca", { unit: uid, momento: "ascolto", review: true });
    };
  }

  function openMap(worldId) {
    if (worldId) mondoScelto = worldId;
    /* Tutti i percorsi stanno in «Percorsi»: la mappa dei mondi apre la tab Unità. */
    if (window.PercorsiDebug) { PercorsiDebug.apri("unita"); return; }
    if (typeof showScreen === "function") showScreen("avventura");
    renderMap();
  }

  function renderMap() {
    const box = document.querySelector("#avMap");
    if (!box || !window.AvventuraStore || !window.MondiAvventura) return;
    const p = storeP();
    const uid = corrente();
    const u = unitaInfo(uid);
    const M = window.MondiAvventura;
    const worldCorrente = (u && M.perFase(u.fase)) || M.perId(p.mondo || "A");
    const selected = M.perId(mondoScelto || worldCorrente.id);
    const UA = window.UnitaApprendimento;
    const units = UA ? UA.UNITA_APP.filter(x => x.fase === selected.fase) : [];
    const badge = document.querySelector("#avMapBadge");
    if (badge) badge.textContent = `Mondo ${selected.id} · ${selected.nome}`;
    const h1 = document.querySelector("#avMapTitle");
    if (h1) h1.textContent = selected.nome;
    const sub = document.querySelector("#avMapSubtitle");
    if (sub) sub.textContent = selected.sottotitolo + " · " + selected.intro;
    const screen = document.querySelector("#screen-avventura");
    if (screen) screen.setAttribute("data-av-world", selected.id);
    box.innerHTML = `
      <div class="av-map-shell">
        <section class="av-map-hero av-world-host" data-av-world="${selected.id}">
          ${window.AvventuraAmbient ? AvventuraAmbient.html(selected.id) : ""}
          <div class="av-map-hero-in">
            <div style="width:110px;height:110px;flex:0 0 auto" aria-hidden="true">${window.AvventuraSprite ? AvventuraSprite.compagno(selected.compagno) : selected.icona}</div>
            <div style="flex:1;min-width:220px;position:relative;z-index:2">
              <span class="av-nido-kicker">${selected.icona} Mondo ${selected.id} · ${selected.compagnoNome}</span>
              <h2>${selected.nome}</h2>
              <p>${selected.intro}</p>
              <div class="av-map-worlds" role="group" aria-label="Scegli il mondo">
                ${M.LISTA.map(w => {
                  const st = w.id === worldCorrente.id ? " · qui" : "";
                  return `<button class="av-world-pill" type="button" data-world="${w.id}" aria-current="${w.id === selected.id}">${w.icona} ${w.breve}${st}</button>`;
                }).join("")}
              </div>
            </div>
          </div>
        </section>
        <section class="av-map-section">
          <h3>Unità del mondo · ${units.length}</h3>
          <div class="av-map-units">
            ${units.map(x => {
              const mm = mastery(x.id);
              const rec = (function () { try { return typeof unitaRec === "function" ? unitaRec(x.id) : null; } catch (e) { return null; } })();
              const aperta = sbloccata(x.id);
              const inCorso = !mm.solida && (x.id === uid || (rec && rec.ultima));
              const stato = mm.solida ? "solida ✓" : inCorso ? "in corso" : aperta ? "da fare" : "si apre dopo " + (x.prerequisiti || []).join(", ");
              const mom = prossimoMomento(x.id);
              return `<button class="av-tappa${mm.solida ? " solid" : ""}${inCorso ? " current" : ""}${aperta ? "" : " locked"}" type="button" data-unit="${x.id}" ${aperta ? "" : "aria-disabled=\"true\""}>
                <span class="av-tappa-top"><span class="av-tappa-code">${x.id}</span><span class="av-tappa-state">${stato}</span></span>
                <span class="av-tappa-title">${x.titolo}</span>
                <span class="av-tappa-obj">${x.obiettivo}</span>
                <span class="av-tappa-bar"><i style="width:${mm.pct || 0}%"></i></span>
                <span class="av-tappa-obj" style="font-weight:800">Prossimo: ${nomeMomento(mom)}</span>
              </button>`;
            }).join("")}
          </div>
        </section>
        <section class="av-map-section">
          <h3>Giochi del mondo</h3>
          <div class="av-games-arcade" id="avMapGames"></div>
        </section>
        <section class="av-map-section" id="avDiarySection">
          <h3>Diario di Lino</h3>
          <div id="avDiary"></div>
        </section>
      </div>`;
    const sc = box.querySelector("#avMapHomeBtn");
    if (sc) sc.onclick = () => { if (typeof stopAudio === "function") stopAudio(); if (typeof showScreen === "function") showScreen("home"); };
    box.querySelectorAll("[data-world]").forEach(b => {
      b.onclick = () => { mondoScelto = b.dataset.world; renderMap(); };
    });
    box.querySelectorAll("[data-unit]").forEach(b => {
      const id = b.dataset.unit;
      b.onclick = () => {
        if (!sbloccata(id)) { if (typeof toast === "function") toast("Questa unità si apre dopo " + ((unitaInfo(id) || {}).prerequisiti || []).join(", ")); return; }
        if (typeof fx === "function") fx("click");
        AvventuraStore.impostaUnita(id);
        if (typeof apriUnita === "function") apriUnita(id);
        else if (window.UnitaDebug) UnitaDebug.apriUnita(id);
      };
    });
    const gamesBox = box.querySelector("#avMapGames");
    if (gamesBox && window.AvventuraArcade) {
      const giochi = AvventuraArcade.giochiPer(uid, null, false).slice(0, 8);
      giochi.forEach(g => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "av-game-card";
        b.innerHTML = `<span class="av-game-emoji" aria-hidden="true">${g.icona || "🎮"}</span><span><span class="av-game-name">${g.nome}</span><span class="av-game-desc">${g.desc || ""}</span></span>`;
        b.onclick = () => AvventuraArcade.avvia(g.id, { unit: uid, momento: g.momenti && g.momenti[0] });
        gamesBox.appendChild(b);
      });
    }
    renderDiary(box.querySelector("#avDiary"), p);
  }

  function renderDiary(box, p) {
    if (!box) return;
    p = p || storeP();
    if (!p) return;
    const diario = (p.diario || []).slice().reverse().slice(0, 12);
    box.innerHTML = `
      <div class="av-map-tools" style="margin-bottom:10px">
        <span class="av-chip">🌱 ${p.semi || 0} semi</span>
        <span class="av-chip">🌼 ${Object.keys(p.fiori || {}).length} fiori</span>
        <span class="av-chip">🏅 ${(p.adesivi || []).length} adesivi</span>
        <span class="av-chip">🧑‍🤝‍🧑 ${(p.compagni || []).length} compagni</span>
        ${(p.capsula && !p.capsula.fatta && p.capsula.contenuti && p.capsula.contenuti.length) ? `<span class="av-chip">🔄 Ripasso: ${p.capsula.contenuti.join(" · ")}</span>` : ""}
      </div>
      <div class="av-diary-tabs" role="tablist" aria-label="Diario">
        <button class="av-diary-tab" type="button" role="tab" aria-selected="true" data-tab="fiori">Fiori</button>
        <button class="av-diary-tab" type="button" role="tab" aria-selected="false" data-tab="adesivi">Adesivi</button>
        <button class="av-diary-tab" type="button" role="tab" aria-selected="false" data-tab="diario">Ultimi giochi</button>
      </div>
      <div id="avDiaryBody">
        <div class="av-fiori">${fioriHtml(p)}</div>
      </div>
      <p class="muted" style="font-size:.72rem;margin-top:8px">I progressi restano su questo dispositivo. Nessun dato esce dall'app.</p>`;
    const body = box.querySelector("#avDiaryBody");
    const tabs = box.querySelectorAll("[data-tab]");
    const show = tab => {
      tabs.forEach(t => t.setAttribute("aria-selected", t.dataset.tab === tab ? "true" : "false"));
      if (tab === "fiori") body.innerHTML = `<div class="av-fiori">${fioriHtml(p)}</div>`;
      else if (tab === "adesivi") {
        const nomi = window.AvventuraSprite ? AvventuraSprite.COMPAGNI_NOME : {};
        body.innerHTML = `<div class="av-badges">${adesiviHtml(p)}</div>
          <div style="margin-top:10px"><h3 style="font-size:.78rem;letter-spacing:.8px;text-transform:uppercase;color:var(--ink-soft);margin-bottom:6px">Compagni di viaggio</h3>
          <div class="av-badges">${["gufo", "pippo", "pungo", "fiamma", "rina"].map(id => `<span class="av-badge-pill${(p.compagni || []).includes(id) ? "" : " off"}">${(p.compagni || []).includes(id) ? "✓" : "🔒"} ${nomi[id] || id}</span>`).join("")}</div></div>`;
      }
      else body.innerHTML = diario.length
        ? `<ul class="av-diary-list">${diario.map(x => `<li><span>${x.tipo === "gioco" ? "🎮 " + ((window.AvventuraArcade && AvventuraArcade.GIOCHI[x.id] && AvventuraArcade.GIOCHI[x.id].nome) || x.id) : "⭐ " + (x.tipo || "attività")} · ${x.unita || ""}</span><span>${x.corretti != null ? x.corretti + "/" + x.round : ""}</span></li>`).join("")}</ul>`
        : `<p class="muted" style="font-size:.8rem">Ancora nessun gioco: comincia quando vuoi.</p>`;
    };
    tabs.forEach(t => { t.onclick = () => show(t.dataset.tab); });
  }

  function renderDiaryInNido() {
    const box = document.querySelector("#avNidoDiary");
    if (box) renderDiary(box, storeP());
  }

  window.AvventuraUI = { renderNido, openMap, renderMap, renderDiary, renderDiaryInNido, corrente, unitaInfo, mastery, prossimoMomento, fioriHtml, adesiviHtml };
})();
