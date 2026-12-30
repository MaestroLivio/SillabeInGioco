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
      return `<button type="button" class="av-fiore st${Math.min(3, st)}" data-suono="${escUi(k)}" aria-label="Ascolta ${escUi(k)}, stadio ${st} di 3">${e} ${escUi(k)}</button>`;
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
      const uid = corrente();
      const u = unitaInfo(uid);
      const sill = u && u.contenuti && u.contenuti.parole && u.contenuti.parole[0] ? u.contenuti.parole[0] : "una parola";
      /* La Piccola Impresa di Oggi è stabile nella giornata (nessun caso):
         cambia con il giorno e con l'unità in corso. */
      const testi = [
        "Gioca una scena della Valle",
        "Ascolta e riconosci " + String(sill).toLowerCase(),
        "Accendi una lanterna nel Bosco",
        "Fai sbocciare un fiore nel prato",
        "Gioca 1 round con Lino",
        "Scrivi una parola sul telaio"
      ];
      let h = 0;
      const chiave = oggi + "|" + uid;
      for (let i = 0; i < chiave.length; i++) h = (h * 31 + chiave.charCodeAt(i)) % 9973;
      const testo = testi[h % testi.length];
      p.missione = { giorno: oggi, testo, fatta: false };
      try { AvventuraStore.salva(); } catch (e) { /* niente */ }
    }
    return p.missione;
  }

  /* Eventi del Nido (solo cosmetici): raccontano cosa è cresciuto. */
  function eventiDelNido(p) {
    const eventi = [];
    const fiori = Object.keys(p.fiori || {}).length;
    if (fiori > 0) eventi.push(`🌼 Nel prato sono sbocciati ${fiori} ${fiori === 1 ? "fiore" : "fiori"}`);
    const cap = Object.keys(p.capitoli || {}).length;
    if (cap > 0) eventi.push(`📜 ${cap} ${cap === 1 ? "capitolo" : "capitoli"} nel libro di Lino`);
    const album = (p.album || []).length;
    if (album > 0) eventi.push(`📖 ${album} ${album === 1 ? "figurina" : "figurine"} nell'Album`);
    const comp = (p.compagni || []).length;
    if (comp > 0) eventi.push(`🐾 ${comp} ${comp === 1 ? "compagno incontrato" : "compagni incontrati"}`);
    if (!eventi.length) eventi.push("🌱 Il Nido aspetta la prima avventura");
    return eventi.join(" · ");
  }

  /* Racconto del capitolo: una vignetta testuale che compare quando il
     capitolo è concluso. Sempre saltabile, mai bloccante. */
  function raccontoCapitolo(p, uid, capInfo, sigilli, solida) {
    if (!capInfo) return "";
    const concluso = !!solida || !!(sigilli && sigilli.tot && sigilli.fatti >= sigilli.tot);
    const gia = !!(p.capitoli && p.capitoli[uid]);
    if (!concluso && !gia) return "";
    const finale = sigilli && sigilli.dOro
      ? "Lino ha ricevuto il Sigillo d'Oro: questo capitolo brilla per sempre nel libro."
      : "Lino ha conquistato " + (capInfo.oggetto || "un nuovo oggetto") + " e lo ha messo nel suo zaino.";
    return `<div class="av-nido-racconto" role="note">
      <b>📖 Racconto del capitolo · ${uid} ${capInfo.luogo}</b>
      <span>${capInfo.battutaCompleta} ${finale}</span>
    </div>`;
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
    const scene = (window.AvventuraScene && AvventuraScene.compatibili) ? AvventuraScene.compatibili(uid, mom, false) : [];
    const P = window.AvventuraPercorso || null;
    const capInfo = P && P.capitolo ? P.capitolo(uid) : null;
    const prossima = P && P.prossimaMissione ? P.prossimaMissione(uid) : null;
    const lanterna = P && P.lanterna ? P.lanterna(uid) : null;
    const sigilli = P && P.sigilli ? P.sigilli(uid) : null;
    const racconto = raccontoCapitolo(p, uid, capInfo, sigilli, m.solida);
    const pratica=p.pratica;
    const attivo=window.ViaggioDebug?.store;
    const persona=attivo?.profili?.find(x=>x.id===attivo.attivo);
    box.setAttribute("data-av-world", world.id);
    box.innerHTML = `
      <div class="av-scene av-world-host" data-av-world="${world.id}">
        ${window.AvventuraAmbient ? AvventuraAmbient.html(world.id) : ""}
        <div class="av-nido-inner">
          <div class="av-lino-big av-lino" aria-hidden="true">${window.AvventuraSprite ? AvventuraSprite.lino("saluto") : "🐻"}</div>
          <div class="av-nido-copy">
            <span class="av-nido-kicker">${world.icona} Mondo ${world.id} · ${world.nome} · ${escUi(persona?.nome || "Profilo locale")}</span>
            <h2 id="avNidoTitle">Ciao! Oggi giochiamo con ${u ? u.titolo.toLowerCase() : "le sillabe"}?</h2>
            <p id="avNidoSub">${capInfo ? `<b>${capInfo.icona} ${capInfo.luogo}</b> — ${LibroValle.pagina(uid)} ` : world.intro} ${u ? `${u.id}: ${u.obiettivo}` : ""}</p>
            <div class="av-nido-actions">
              <button class="btn primary" id="avContinueBtn" type="button">▶ Continua · ${prossima ? prossima.nome : nomeMomento(mom)}${prossima && prossima.scena ? " · " + prossima.scena.icona + " " + prossima.scena.nome : ""}</button>
              ${pratica ? '<button class="btn av-world-btn" id="avPracticeBtn"></button>' : ""}
              <button class="btn av-world-btn" id="avPercorsiBtn" type="button" aria-label="Apri Percorsi: tutti i percorsi e i giochi">🧭 Percorsi</button>
              <button class="btn av-world-btn" id="avPaginaBtn" type="button">🔊 Ascolta la pagina</button>
              <button class="btn av-world-btn" id="avDiaryBtn" type="button" aria-label="Apri il Diario di Lino">📔 Diario</button>
              ${scene.slice(0, 2).map(s => `<button class="btn av-world-btn" type="button" data-av-scene="${s.id}" aria-label="Apri la scena ${s.nome}">${s.icona || "✨"} ${s.nome}</button>`).join("")}
              ${lanterna ? `<button class="btn av-world-btn" id="avCapsulaBtn" type="button" aria-label="La Lanterna del Ricordo">🏮 Lanterna del Ricordo: ${lanterna.contenuti.join(" · ")}</button>` : cap ? `<button class="btn av-world-btn" id="avCapsulaBtn" type="button" aria-label="Capsula del ripasso">🔄 Capsula del ripasso: ${cap.contenuti.join(" · ")}</button>` : ""}
            </div>
            <div class="av-nido-chips">
              <span class="av-chip">📚 ${u ? u.id : uid} · ${m.solida ? "unità solida ✓" : (m.pct || 0) + "%"}</span>
              ${sigilli ? `<span class="av-chip">🏅 ${sigilli.fatti}/${sigilli.tot} sigilli${sigilli.dOro ? " · ◆ oro" : ""}</span>` : ""}
              <span class="av-chip">🌱 ${p.semi || 0} semi</span>
              <span class="av-chip">🌼 ${numFiori} fiori</span>
              <span class="av-chip">🎓 ${nomeAbilita((u && u.abilita && u.abilita[0]) || "AS")}</span>
            </div>
            <div class="av-nido-missione${missione.fatta ? " done" : ""}">
              <span class="av-nido-missione-ico" aria-hidden="true">${window.AvventuraSprite && AvventuraSprite.compagno && world.compagno ? AvventuraSprite.compagno(world.compagno) : "🎯"}</span>
              <span class="av-nido-missione-txt"><b>La Piccola Impresa di Oggi${missione.fatta ? " · fatta ✓" : ""}</b><span>${missione.fatta ? "Bravissimo! Domani il Nido proporrà una nuova piccola impresa." : missione.testo}</span></span>
            </div>
            <p class="av-nido-eventi" aria-live="polite">${eventiDelNido(p)}</p>
            ${racconto}
          </div>
        </div>
      </div>`;
    box.querySelector("#avPaginaBtn").onclick=()=>LibroValle.ascolta(uid);
    const riprendi=box.querySelector("#avPracticeBtn");
    if (riprendi) {
      const {area,index,modo}=pratica;
      const label=area==="dita" ? "Dita · tappa "+(index+1) : area==="words" ? WORDS[index]?.word : area==="syll" ? SYLL_ITEMS[index]?.say : "Frase "+(index+1);
      riprendi.textContent="Riprendi la pratica · "+(label || "Scrivi");
      riprendi.onclick=()=>{
        if (area==="dita") VoloDita.apri(index,modo);
        else if(area==="level"){startLevel(index);enterWriteMode();}
        else AvventuraAttivita.apriScrittura(area,{index});
      };
    }
    const cont = box.querySelector("#avContinueBtn");
    if (cont) cont.onclick = () => {
      if (typeof fx === "function") fx("click");
      if (window.AvventuraPercorso && AvventuraPercorso.continua(uid)) return;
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
    box.querySelectorAll("[data-av-scene]").forEach(b => {
      b.onclick = () => { if (typeof fx === "function") fx("click"); if (window.AvventuraScene) AvventuraScene.avvia(b.dataset.avScene, { unit: uid, momento: b.dataset.avScene === "proiettore" ? "occhio" : mom }); };
    });
    const capsula = box.querySelector("#avCapsulaBtn");
    if (capsula) capsula.onclick = () => {
      if (typeof fx === "function") fx("click");
      if (lanterna && window.AvventuraPercorso && AvventuraPercorso.apriLanterna(uid)) return;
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
              const capX = (window.AvventuraPercorso && AvventuraPercorso.capitolo) ? AvventuraPercorso.capitolo(x.id) : null;
              const seals = (window.AvventuraPercorso && AvventuraPercorso.htmlSigilli) ? AvventuraPercorso.htmlSigilli(x.id) : "";
              const scelta = (window.AvventuraPercorso && AvventuraPercorso.scenaPerMomento) ? AvventuraPercorso.scenaPerMomento(x.id, mom) : null;
              return `<button class="av-tappa${mm.solida ? " solid" : ""}${inCorso ? " current" : ""}${aperta ? "" : " locked"}" type="button" data-unit="${x.id}" ${aperta ? "" : "aria-disabled=\"true\""}>
                <span class="av-tappa-top"><span class="av-tappa-code">${capX ? capX.icona + " " : ""}${x.id}</span><span class="av-tappa-state">${stato}</span></span>
                <span class="av-tappa-title">${capX ? capX.luogo : x.titolo}</span>
                <span class="av-tappa-obj">${x.titolo} — ${x.obiettivo}</span>
                <span class="av-tappa-obj">${seals}</span>
                <span class="av-tappa-bar"><i style="width:${mm.pct || 0}%"></i></span>
                <span class="av-tappa-obj" style="font-weight:800">Prossima: ${nomeMomento(mom)}${scelta ? " · " + scelta.icona + " " + scelta.nome : ""}</span>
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
    const elenco=document.createElement("details");
    elenco.innerHTML="<summary>Elenco delle tappe</summary>";
    box.querySelectorAll("[data-unit]").forEach(b=>{
      const riga=document.createElement("button");
      riga.className="btn ghost small";
      riga.dataset.unit=b.dataset.unit;
      riga.textContent=b.dataset.unit+" · "+unitaInfo(b.dataset.unit).titolo+" · "+b.querySelector(".av-tappa-state").textContent;
      elenco.append(riga,document.createElement("br"));
    });
    box.querySelector("[data-unit]")?.parentElement.before(elenco);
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
      const scene = (window.AvventuraScene && AvventuraScene.compatibili) ? AvventuraScene.compatibili(uid, prossimoMomento(uid), false) : [];
      scene.forEach(s => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "av-game-card av-game-scene";
        b.innerHTML = `<span class="av-game-emoji" aria-hidden="true">${s.icona || "✨"}</span><span><span class="av-game-name">${s.nome}</span><span class="av-game-desc">${s.desc || ""}</span></span>`;
        b.onclick = () => AvventuraScene.avvia(s.id, { unit: uid, momento: s.id === "proiettore" ? "occhio" : prossimoMomento(uid) });
        gamesBox.appendChild(b);
      });
    }
    renderDiary(box.querySelector("#avDiary"), p);
  }

  function escUi(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
  }

  /* Album delle Avventure (Fase 4): una figurina per ogni scena giocata e
     per ogni luogo visitato; condizioni chiare, nessun doppione casuale. */
  function albumHtml(p) {
    const album = p.album || [];
    const voci = [];
    try {
      if (window.AvventuraScene && AvventuraScene.lista) {
        AvventuraScene.lista().forEach(s => {
          if (s.soloGioco && s.id !== "ricordo") return;
          voci.push({ id: "scena-" + s.id, icona: s.icona || "✨", nome: s.nome, cond: "Gioca a " + s.nome });
        });
        AvventuraScene.lista().filter(s => s.soloGioco && s.id !== "ricordo").forEach(s =>
          voci.push({ id: "scena-" + s.id, icona: s.icona || "🎮", nome: s.nome, cond: "Gioca a " + s.nome }));
      }
    } catch (e) { /* album vuoto */ }
    try {
      if (window.AvventuraArcade && AvventuraArcade.GIOCHI) {
        Object.keys(AvventuraArcade.GIOCHI).forEach(id => {
          if (!voci.some(v => v.id === "scena-" + id)) {
            const g = AvventuraArcade.GIOCHI[id];
            voci.push({ id: "scena-" + id, icona: g.icona || "🎮", nome: g.nome || id, cond: "Gioca a " + (g.nome || id) });
          }
        });
      }
    } catch (e) { /* album senza giochi */ }
    try {
      if (window.MondiAvventura) MondiAvventura.LISTA.forEach(m => voci.push({ id: "luogo-" + m.id, icona: m.icona, nome: m.breve, cond: "Gioca nel mondo " + m.nome }));
    } catch (e) { /* niente */ }
    const uniche = [], visti = new Set();
    voci.forEach(v => { if (!visti.has(v.id)) { visti.add(v.id); uniche.push(v); } });
    return uniche.map(v => {
      const presa = album.includes(v.id);
      return `<button type="button" data-album-id="${escUi(v.id)}" class="av-badge-pill${presa ? "" : " off"}" title="${escUi(v.cond)}" aria-label="${escUi(v.nome)}: ${presa ? "nel tuo album" : "da scoprire"}">${presa ? v.icona : "🔒"} ${escUi(v.nome)} · ${escUi(v.cond)}</button>`;
    }).join("");
  }

  /* Imprese personali (facoltative, mai prerequisito). */
  function impreseHtml(p) {
    const IMPRESE = [
      ["cinque-scene", "🗺️", "Cinque scene", "Gioca a cinque scene diverse"],
      ["senza-inciampi", "✨", "Senza inciampi", "Completa una scena di almeno quattro prove senza errori"],
      ["fiore-dorato", "🌼", "Fiore dorato", "Fai crescere un fiore fino al terzo petalo"],
      ["capitolo", "📜", "Sigillo del capitolo", "Rendi solida un'unità"]
    ];
    const fatte = p.imprese || {};
    return IMPRESE.map(([id, ic, nome, cond]) => `<span class="av-badge-pill${fatte[id] ? "" : " off"}" title="${escUi(cond)}" aria-label="${escUi(nome)}: ${fatte[id] ? "fatta" : "da provare"}">${fatte[id] ? "✓" : "🔒"} ${ic} ${escUi(nome)}</span>`).join("");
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
        <span class="av-chip">📖 ${(p.album || []).length} figurine</span>
        ${(p.capsula && !p.capsula.fatta && p.capsula.contenuti && p.capsula.contenuti.length) ? `<span class="av-chip">🔄 Ripasso: ${p.capsula.contenuti.join(" · ")}</span>` : ""}
      </div>
      <div class="av-diary-tabs" role="tablist" aria-label="Diario">
        <button class="av-diary-tab" type="button" role="tab" aria-selected="true" data-tab="fiori">Fiori</button>
        <button class="av-diary-tab" type="button" role="tab" aria-selected="false" data-tab="adesivi">Adesivi</button>
        <button class="av-diary-tab" type="button" role="tab" aria-selected="false" data-tab="album">Album e imprese</button>
        <button class="av-diary-tab" type="button" role="tab" aria-selected="false" data-tab="diario">Ultimi giochi</button>
      </div>
      <div id="avDiaryBody">
        <div class="av-fiori">${fioriHtml(p)}</div>
      </div>
      <p class="muted" style="font-size:.72rem;margin-top:8px">I progressi restano su questo dispositivo. Nessun dato esce dall'app.</p>`;
    const body = box.querySelector("#avDiaryBody");
    const tabs = box.querySelectorAll("[data-tab]");
    box.onclick=e=>{
      const pagina=e.target.closest("[data-pagina]");
      if(pagina)return LibroValle.ascolta(pagina.dataset.pagina);
      const b=e.target.closest("[data-suono],[data-album-id]");
      if(!b)return;
      if(b.dataset.suono) return speak(b.dataset.suono.toLowerCase(),{group:"syl"});
      const id=b.dataset.albumId;
      if(id.startsWith("luogo-"))return openMap(id.slice(6));
      const scena=id.slice(6);
      const opts={unit:b.dataset.unita || corrente()};
      if(AvventuraArcade.GIOCHI[scena]) AvventuraArcade.avvia(scena,opts);
      else if(AvventuraScene.get(scena)) AvventuraScene.avvia(scena,opts);
    };
    const show = tab => {
      tabs.forEach(t => t.setAttribute("aria-selected", t.dataset.tab === tab ? "true" : "false"));
      if (tab === "fiori") body.innerHTML = `<div class="av-fiori">${fioriHtml(p)}</div>`;
      else if (tab === "album") {
        body.innerHTML = `<h3 class="av-album-h">Album delle Avventure</h3>
          <div class="av-badges">${albumHtml(p)}</div>
          <details class="av-libro"><summary>Il libro disperso · ${Object.keys(p.capitoli||{}).length} di 20 pagine ritrovate</summary>
          ${LibroValle.pagine.map((testo,i)=>{
            const id="U"+String(i+1).padStart(2,"0");
            const cap=AvventuraPercorso.capitolo(id);
            return p.capitoli[id]||id===corrente()? `<article><b>${cap.icona} ${cap.luogo}</b><p>${testo}</p><button class="btn ghost small" data-pagina="${id}">Ascolta la pagina ${i+1}</button></article>`:"";
          }).join("")}</details>
          <h3 class="av-album-h" style="margin-top:12px">Imprese del Nido <span style="font-weight:600;text-transform:none;letter-spacing:0">(facoltative)</span></h3>
          <div class="av-badges">${impreseHtml(p)}</div>`;
      }
      else if (tab === "adesivi") {
        const nomi = window.AvventuraSprite ? AvventuraSprite.COMPAGNI_NOME : {};
        body.innerHTML = `<div class="av-badges">${adesiviHtml(p)}</div>
          <div style="margin-top:10px"><h3 style="font-size:.78rem;letter-spacing:.8px;text-transform:uppercase;color:var(--ink-soft);margin-bottom:6px">Compagni di viaggio</h3>
          <div class="av-badges">${["gufo", "pippo", "pungo", "fiamma", "rina"].map(id => `<span class="av-badge-pill${(p.compagni || []).includes(id) ? "" : " off"}">${(p.compagni || []).includes(id) ? "✓" : "🔒"} ${nomi[id] || id}</span>`).join("")}</div></div>`;
      }
      else {
        const units=[...new Set(diario.map(x=>x.unita).filter(Boolean))];
        body.innerHTML=`<label>Unità <select><option value="">Tutte</option>${units.map(id=>`<option>${escUi(id)}</option>`).join("")}</select></label><ul class="av-diary-list"></ul>`;
        const select=body.querySelector("select");
        select.onchange=()=>{
          body.querySelector("ul").innerHTML=diario.filter(x=>!select.value||x.unita===select.value).map(x=>{
            const def=AvventuraArcade.GIOCHI[x.id] || AvventuraScene.get(x.id);
            return `<li><span>${escUi(def?.nome||x.tipo)} · ${escUi(x.unita)} · ${new Date(x.t || 0).getTime()>0 ? new Date(x.t).toLocaleDateString("it-IT") : ""} · ${Number(x.aiuti)||0} aiuti</span>${def?`<button class="btn ghost small" data-album-id="scena-${escUi(x.id)}" data-unita="${escUi(x.unita)}">Rigioca</button>`:""}</li>`;
          }).join("") || "<li>Ancora nessun gioco. Scegli un’attività in Percorsi.</li>";
        };
        select.onchange();
      }
    };
    tabs.forEach((t,i) => {
      t.onclick = () => show(t.dataset.tab);
      t.onkeydown=e=>{
        if(!["ArrowLeft","ArrowRight"].includes(e.key))return;
        e.preventDefault();
        const b=tabs[(i+(e.key==="ArrowLeft"?-1:1)+tabs.length)%tabs.length];
        b.focus();b.click();
      };
    });
  }

  function renderDiaryInNido() {
    const box = document.querySelector("#avNidoDiary");
    if (box) renderDiary(box, storeP());
  }

  window.AvventuraUI = { renderNido, openMap, renderMap, renderDiary, renderDiaryInNido, corrente, unitaInfo, mastery, prossimoMomento, fioriHtml, adesiviHtml };
})();
