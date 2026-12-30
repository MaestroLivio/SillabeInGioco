"use strict";

/* ==========================================================================
   AVVENTURA · PERCORSO (Fase 1)
   Ponte tra il curricolo (Unità di apprendimento) e le scene: ogni capitolo
   ha luogo, oggetto e battuta; ogni momento diventa una missione giocabile
   (scena o gioco) con il suo stato, i sigilli e la Lanterna del Ricordo.
   ========================================================================== */
(function () {
  const CAPITOLI = {
    U01: { luogo: "La Radura delle Voci", oggetto: "Piuma del Gufo", icona: "🌼", battuta: "Le cinque voci della Radura si sono addormentate: svegliale una alla volta." },
    U02: { luogo: "Il Tamburo delle Sillabe", oggetto: "Bacchetta di Pippo", icona: "🥁", battuta: "Batti il tamburo: ogni sillaba è un colpo, ogni parola è una canzone." },
    U03: { luogo: "Il Prato dei Quattro Semi", oggetto: "Seme di Mela", icona: "🌱", battuta: "Quattro famiglie di fiori aspettano i loro semi: M, P, L, T." },
    U04: { luogo: "Lo Stagno degli Specchi", oggetto: "Scaglia d'Argento", icona: "🎣", battuta: "Nello stagno nuotano nuovi suoni: pesca quello che senti." },
    U05: { luogo: "Il Mercato delle Ceste", oggetto: "Lanterna di Carta", icona: "🏮", battuta: "Rina ha bisogno di aiuto al mercato: servi le parole giuste." },
    U06: { luogo: "Le Lanterne del Bosco", oggetto: "Lucciola C", icona: "🏮", battuta: "Nel Bosco le lanterne C e G cambiano luce: accendi quella che senti." },
    U07: { luogo: "Il Sentiero dei Due G", oggetto: "Foglia d'Alloro", icona: "🍃", battuta: "Pungo conosce due strade per lo stesso suono: scegli quella giusta." },
    U08: { luogo: "La Radura delle Bolle", oggetto: "Bolla Arcobaleno", icona: "🫧", battuta: "Sopra il bosco volano bolle con le sillabe silenziose: fai salire quella giusta." },
    U09: { luogo: "Il Rifugio di Pungo", oggetto: "Ago di Pino", icona: "🦔", battuta: "Sette radure e tre porte: solo una porta si apre per ogni suono." },
    U10: { luogo: "La Macchina dei Suoni", oggetto: "Chiave di Ottone", icona: "⚙️", battuta: "La macchina a vapore è inceppata: inserisci il pezzo con la grafia giusta." },
    U11: { luogo: "Il Treno dei Vagoni", oggetto: "Fischietto del Capostazione", icona: "🚂", battuta: "I vagoni hanno perso l'ordine: rimettili sui binari e il treno parte." },
    U12: { luogo: "Il Ponte Lungo", oggetto: "Corda Intrecciata", icona: "🌉", battuta: "Il ponte ha tante assi quante sillabe: ricomponilo pezzo dopo pezzo." },
    U13: { luogo: "La Casa degli Specchi", oggetto: "Bussola delle Sillabe", icona: "🧭", battuta: "Attenzione alle trappole: non tutto ciò che sembra una sillaba lo è." },
    U14: { luogo: "Il Villaggio delle Prime Frasi", oggetto: "Lanterna del Villaggio", icona: "🏘️", battuta: "Le case-parola aspettano la prima frase: costruisci il sentiero." },
    U15: { luogo: "La Piazza delle Frasi", oggetto: "Bandierina di Rina", icona: "🎈", battuta: "Rina legge gli ordini sulla piazza: componi la frase e falla volare." },
    U16: { luogo: "Il Ponte dei Connettivi", oggetto: "Corda dei Perché", icona: "🪢", battuta: "Due frasi si tengono per mano: e, ma, poi. Uniscile sul ponte." },
    U17: { luogo: "Il Giardino dei Perché", oggetto: "Fiore del Perché", icona: "🌺", battuta: "Le frasi si intrecciano come rami: seguili fino alla fine." },
    U18: { luogo: "Il Teatro delle Storie", oggetto: "Maschera di Lino", icona: "🎭", battuta: "Sul palcoscenico del Castello le storie aspettano chi le racconta." },
    U19: { luogo: "Il Telaio delle Lettere", oggetto: "Filo d'Oro", icona: "🧵", battuta: "Volpe Fiamma cuce le parole sul telaio: scrivi con lei." },
    U20: { luogo: "La Biblioteca delle Storie", oggetto: "Proiettore Magico", icona: "📽️", battuta: "Tutte le storie del Castello aspettano il gran finale: è il tuo momento." }
  };
  const PREFERITI = {
    ascolto: ["eco", "lanterna", "tamburo"],
    riconosco: ["lanterna", "eco", "tamburo", "memory", "corsa"],
    costruisco: ["treno", "robot", "ponte", "giardino"],
    occhio: ["proiettore"],
    scrivo: ["telaio", "officina", "robot"],
    verifica: ["sfida", "proiettore"]
  };
  /* Momento Leggo per fase: A–C ancora parole e sillabe, D–F frasi. */
  function preferitiLeggo(fase) {
    return (fase === "A" || fase === "B" || fase === "C") ? ["mercato", "corsa", "memory"] : ["treno", "astronave", "teatro", "mercato"];
  }

  function UA() { return window.UnitaApprendimento || null; }
  function unita(id) { const u = UA(); return u && u.unita ? u.unita(id) : null; }
  function infoMomento(id) {
    const u = UA();
    const m = u && u.MOMENTI ? u.MOMENTI.find(x => x.id === id) : null;
    return m || { id, nome: id, numero: 0, obbligatorio: false };
  }
  function rec(unit) {
    try { if (typeof unitaRec === "function") return unitaRec(unit); } catch (e) { /* niente */ }
    return { momenti: {}, abilita: {} };
  }
  function mastery(unit) {
    try { if (typeof unitaMastery === "function") return unitaMastery(unit); } catch (e) { /* niente */ }
    return { solida: false, pct: 0 };
  }

  function mondo(unit) {
    try { if (window.MondiAvventura) return MondiAvventura.perUnita(unit); } catch (e) { /* niente */ }
    return { id: "A", nome: "La Radura dei Suoni", breve: "Radura", icona: "🌼" };
  }

  function capitolo(unit) {
    const u = unita(unit);
    const c = CAPITOLI[unit] || { luogo: "La Valle delle Sillabe", oggetto: "Seme di Luce", icona: "✨", battuta: "Ogni parola è una tappa del viaggio." };
    const w = mondo(unit);
    return {
      id: unit, titolo: u ? u.titolo : unit, obiettivo: u ? u.obiettivo : "",
      fase: u ? u.fase : "A", mondo: w, luogo: c.luogo, oggetto: c.oggetto, icona: c.icona, battuta: c.battuta,
      battutaCompleta: c.battuta + " " + (c.oggetto ? "In palio: " + c.oggetto + "." : "")
    };
  }

  /* ---------------- Scene e giochi disponibili ---------------- */
  function daScena(def) {
    if (!def) return null;
    return { tipo: "scena", id: def.id, nome: def.nome, icona: def.icona || "✨", desc: def.desc || "", momenti: def.momenti || null, mondi: def.mondi || null, abilita: def.abilita || [] };
  }
  function daGioco(def) {
    if (!def) return null;
    return { tipo: "gioco", id: def.id, nome: def.nome, icona: def.icona || "🎮", desc: def.desc || "", momenti: def.momenti || null, mondi: def.mondi || null, abilita: def.abilita || [] };
  }
  function cerca(id) {
    try {
      if (window.AvventuraScene && AvventuraScene.SCENE) {
        const s = AvventuraScene.SCENE[id];
        if (s && !s.soloGioco) return daScena(s);
      }
    } catch (e) { /* niente */ }
    try {
      if (window.AvventuraArcade && AvventuraArcade.GIOCHI) {
        const g = AvventuraArcade.GIOCHI[id];
        if (g) return daGioco(g);
      }
    } catch (e) { /* niente */ }
    return null;
  }
  function compatibile(d, u, momento) {
    if (!d) return false;
    const okMom = !d.momenti || d.momenti.includes(momento);
    const okMondo = !d.mondi || !u || d.mondi.includes(u.fase);
    return okMom && okMondo;
  }

  function scenaPerMomento(unit, momento) {
    const u = unita(unit);
    if (!u) return null;
    const mom = u.momenti.includes(momento) ? momento : u.momenti[0];
    let ids = (PREFERITI[mom] || []).slice();
    if (mom === "leggo") ids = preferitiLeggo(u.fase);
    for (let i = 0; i < ids.length; i++) {
      const d = cerca(ids[i]);
      if (d) return d;
    }
    try {
      const scene = (window.AvventuraScene && AvventuraScene.compatibili) ? AvventuraScene.compatibili(unit, mom, true) : [];
      if (scene.length) return daScena(scene[0]);
    } catch (e) { /* niente */ }
    try {
      const giochi = (window.AvventuraArcade && AvventuraArcade.giochiPer) ? AvventuraArcade.giochiPer(unit, mom, true) : [];
      if (giochi.length) return daGioco(giochi[0]);
    } catch (e) { /* niente */ }
    const eco = window.AvventuraScene && AvventuraScene.get ? AvventuraScene.get("eco") : null;
    return eco ? daScena(eco) : null;
  }

  function missioni(unit) {
    const u = unita(unit);
    if (!u) return [];
    const r = rec(unit);
    return u.momenti.map((mid, i) => {
      const info = infoMomento(mid);
      const fatto = !!(r.momenti && r.momenti[mid] && r.momenti[mid].fatto);
      return {
        id: mid, numero: info.numero, nome: info.nome, obbligatorio: !!info.obbligatorio,
        fatto, indice: i, scena: scenaPerMomento(unit, mid)
      };
    });
  }

  function prossimaMissione(unit) {
    const lista = missioni(unit);
    return lista.find(m => !m.fatto) || lista[lista.length - 1] || null;
  }

  function sigilli(unit) {
    const lista = missioni(unit).filter(m => m.obbligatorio).map(m => ({ momento: m.id, nome: m.nome, fatto: m.fatto }));
    let dOro = false;
    try { dOro = !!mastery(unit).solida; } catch (e) { /* niente */ }
    return { lista, fatti: lista.filter(x => x.fatto).length, tot: lista.length, dOro };
  }

  function lanterna(unit) {
    try {
      const p = window.AvventuraStore && AvventuraStore.profilo ? AvventuraStore.profilo() : null;
      if (!p) return null;
      const cap = p.capsula;
      if (cap && !cap.fatta && cap.contenuti && cap.contenuti.length) return { contenuti: cap.contenuti.slice(), motivo: "capsula" };
      let daRivedere = false;
      try { daRivedere = typeof unitaDaRivedere === "function" && unitaDaRivedere(unit); } catch (e) { daRivedere = false; }
      if (daRivedere) {
        let pool = [];
        try { if (typeof unitaSillabe === "function") pool = unitaSillabe(unit) || []; } catch (e) { pool = []; }
        if (!pool.length) { try { pool = AvventuraArcade.contenuti(unit).sillabe.slice(0, 5); } catch (e) { pool = []; } }
        return { contenuti: pool.slice(0, 6), motivo: "revisione" };
      }
    } catch (e) { /* niente */ }
    return null;
  }

  function rifresca() {
    try { if (window.Avventura && Avventura.aggiornaDiario) Avventura.aggiornaDiario(); } catch (e) { /* niente */ }
    try { if (window.Avventura && Avventura.renderNido) Avventura.renderNido(); } catch (e) { /* niente */ }
    try {
      const scr = document.querySelector("#screen-unita.active");
      if (scr && typeof renderUnita === "function") renderUnita();
    } catch (e) { /* niente */ }
  }

  /**
   * Apre la missione di un momento: scena del motore oppure gioco arcade.
   * Restituisce true se ha avviato qualcosa.
   */
  function apriMissione(unit, momento) {
    let mom = momento;
    try {
      const u = unita(unit);
      if (u && u.momenti && u.momenti.length && !u.momenti.includes(mom)) mom = u.momenti[0];
    } catch (e) { /* niente */ }
    /* La Verifica del capitolo è la Prova del Capitolo: un'unica scena
       che attraversa i momenti obbligatori dell'unità. */
    if (mom === "verifica" && window.AvventuraAttivita && typeof AvventuraAttivita.apriProvaCapitolo === "function") {
      try { if (AvventuraAttivita.apriProvaCapitolo(unit, { onChiudi: rifresca })) return true; } catch (e) { /* fallback sotto */ }
    }
    const d = scenaPerMomento(unit, mom);
    if (!d) return false;
    try {
      if (d.tipo === "scena" && window.AvventuraScene) {
        const opts = { unit, momento: mom, onChiudi: rifresca };
        if (d.id === "treno" && mom === "leggo") opts.modo = "frase";
        AvventuraScene.avvia(d.id, opts);
        return true;
      }
      if (d.tipo === "gioco" && window.AvventuraArcade) {
        AvventuraArcade.avvia(d.id, { unit, momento: mom, onChiudi: rifresca });
        return true;
      }
    } catch (e) { /* sotto c'è il fallback */ }
    return false;
  }

  function continua(unit) {
    const m = prossimaMissione(unit);
    if (!m) return false;
    return apriMissione(unit, m.id);
  }

  function apriLanterna(unit) {
    const l = lanterna(unit);
    const contenuti = l ? l.contenuti : null;
    if (!contenuti?.length) {
      if (typeof toast==="function") toast("Ripasso completato. Scegli un gioco.");
      return true;
    }
    try {
      if (window.AvventuraScene && AvventuraScene.get("ricordo")) {
        AvventuraScene.avvia("ricordo", { unit, momento: "ascolto", review: true, contenuti, onChiudi: rifresca });
        return true;
      }
    } catch (e) { /* niente */ }
    try { if (window.AvventuraArcade) { AvventuraArcade.avvia("pesca", { unit, momento: "ascolto", review: true, onChiudi: rifresca }); return true; } } catch (e) { /* niente */ }
    return false;
  }

  /* ---------------- Rendering: Pagina del Capitolo e sigilli ---------------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c])); }

  function htmlSigilli(unit) {
    const s = sigilli(unit);
    const pallini = s.lista.map(x => `<span class="cap-seal${x.fatto ? " on" : ""}" title="${esc(x.nome)}${x.fatto ? " · fatta" : " · da fare"}">${x.fatto ? "★" : "☆"}</span>`).join("");
    return `<span class="cap-seals" aria-label="${s.fatti} sigilli su ${s.tot}${s.dOro ? ", più il Sigillo d'Oro" : ""}">${pallini}${s.dOro ? `<span class="cap-seal gold" title="Sigillo d'Oro: unità solida">◆</span>` : ""}</span>`;
  }

  function htmlMissioni(unit) {
    const cap = capitolo(unit);
    const lista = missioni(unit);
    const lan = lanterna(unit);
    return `<div class="cap-head">
        <span class="cap-kicker">${cap.icona} Capitolo ${esc(unit)} · ${esc(cap.luogo)}</span>
        <p class="cap-battuta">${esc(cap.battutaCompleta)}</p>
        <div class="cap-progress">${htmlSigilli(unit)}<span class="cap-progress-txt">${sigilli(unit).fatti}/${sigilli(unit).tot} sigilli del capitolo</span></div>
        ${cap.oggetto ? `<span class="cap-object">🎁 Oggetto del capitolo: <b>${esc(cap.oggetto)}</b></span>` : ""}
      </div>
      ${lan ? `<button class="cap-lantern" type="button" data-cap-lantern aria-label="Apri la Lanterna del Ricordo con ${esc(lan.contenuti.join(", "))}">🏮 Lanterna del Ricordo <span>${esc(lan.contenuti.join(" · "))}</span> ▶</button>` : ""}
      <div class="cap-missions">${lista.map(m => {
        const sc = m.scena || { icona: "✨", nome: "Missione", desc: "" };
        return `<button class="cap-mission${m.fatto ? " done" : ""}${m.obbligatorio ? " star" : ""}" type="button" data-cap-mom="${esc(m.id)}" aria-label="Missione ${m.indice + 1}, ${esc(m.nome)}: ${esc(sc.nome)}. ${m.fatto ? "Già completata, puoi rigiocare." : "Gioca."}">
          <span class="cap-m-ico" aria-hidden="true">${sc.icona}</span>
          <span class="cap-m-body">
            <span class="cap-m-kicker">Missione ${m.indice + 1} · ${esc(m.nome)}${m.obbligatorio ? " ★" : ""}</span>
            <span class="cap-m-title">${esc(sc.nome)}</span>
            <span class="cap-m-desc">${esc(sc.desc)}</span>
          </span>
          <span class="cap-m-state">${m.fatto ? "Fatta ✓" : "Gioca ▶"}</span>
        </button>`;
      }).join("")}</div>`;
  }

  function renderCapitolo(box, unit) {
    if (!box) return;
    box.innerHTML = htmlMissioni(unit);
    box.querySelectorAll("[data-cap-mom]").forEach(b => {
      b.onclick = () => {
        if (typeof fx === "function") fx("click");
        if (!apriMissione(unit, b.dataset.capMom)) {
          try { if (typeof apriMomento === "function") apriMomento(unit, b.dataset.capMom); } catch (e) { /* niente */ }
        }
      };
    });
    const lan = box.querySelector("[data-cap-lantern]");
    if (lan) lan.onclick = () => { if (typeof fx === "function") fx("click"); apriLanterna(unit); };
  }

  window.AvventuraPercorso = {
    CAPITOLI, capitolo, scenaPerMomento, missioni, prossimaMissione, sigilli,
    lanterna, apriMissione, continua, apriLanterna, rifresca,
    htmlSigilli, htmlMissioni, renderCapitolo
  };
})();
