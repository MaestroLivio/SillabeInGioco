"use strict";

/* ------------------------------------------------------------------
   7. HOME
   ------------------------------------------------------------------ */
function starsFor(levelId) {
  const rec = progress.levels[levelId];
  return rec ? rec.stars : 0;
}
function groupStats(g) {
  const from = g * 10 + 1, to = from + 9;
  let done = 0, stars = 0;
  for (let id = from; id <= to; id++) {
    if (progress.levels[id]) { done++; stars += progress.levels[id].stars || 0; }
  }
  return { done, stars, total: 10 };
}

/**
 * Card del percorso sillabico. Sta fuori dai quattro percorsi delle frasi
 * perché ha una numerazione propria (dodici tappe, con un contatore tutto
 * suo): il contatore dei livelli resta x/40 e non slitta.
 */
function renderSyllPathCard() {
  const box = $("#syllPathCard");
  if (!box) return;
  progress.syll = progress.syll || {};
  const done = Object.keys(progress.syll).length;
  const total = SYLL_ITEMS.length;
  const stars = Object.values(progress.syll).reduce((a, r) => a + (r.stars || 0), 0);
  const pct = total ? Math.round(done / total * 100) : 0;

  const b = el("button", "group-card syll-path");
  b.type = "button";
  b.innerHTML = `<span class="emoji" aria-hidden="true">🔤</span>
    <span class="gbody">
      <span class="gname">La prima parola</span>
      <span class="gsub">Tappe 1–${SYLL_STEPS.length} · ${done}/${total} esercizi completati</span>
      <span class="mini-bar"><i style="width:${pct}%"></i></span>
    </span>
    <span class="gcount">${stars}★</span>`;
  b.setAttribute("aria-label",
    `La prima parola, dal suono alla sillaba: ${SYLL_STEPS.length} tappe, ${done} esercizi su ${total} completati. Apri il primo esercizio non completato.`);
  b.addEventListener("click", () => { fx("click"); startSyllPath(); });
  box.appendChild(b);
}

/* Un solo «Continua» per tutti i percorsi: si ricorda l'ultimo passo toccato
   (livello, parola, tappa o unità del viaggio) e si riprende da lì. */
function setLastStep(step) {
  progress.lastStep = Object.assign({}, step, { quando: Date.now() });
  saveJSON(STORE_KEY, progress);
}
window.__setLastStep = setLastStep;

function continueLastStep() {
  const step = progress.lastStep || null;
  if (step && step.percorso === "viaggio" && window.ViaggioDebug) {
    window.ViaggioDebug.openUnit(step.id);
    return;
  }
  if (step && step.percorso === "parola" && Number.isFinite(step.id)) { startWord(step.id); return; }
  if (step && step.percorso === "primaParola") { startSyllPath(); return; }
  startLevel(Math.min(39, Math.max(0, (progress.lastLevel || 1) - 1)));
}

function continueLabel() {
  const step = progress.lastStep;
  if (step && step.percorso === "viaggio") return "▶ Continua il viaggio";
  if (step && step.percorso === "parola") return "▶ Continua la parola";
  if (step && step.percorso === "primaParola") return "▶ Continua la prima parola";
  return "▶ Continua";
}

function renderHome() {
  const totalStars = Object.values(progress.levels).reduce((a, r) => a + (r.stars || 0), 0);
  const doneCount = Object.keys(progress.levels).length;
  const pct = Math.round(doneCount / 40 * 100);

  const ring = $("#progressRing");
  ring.style.setProperty("--p", pct);
  $("#progressPct").textContent = pct + "%";
  ring.setAttribute("aria-label", `Progresso complessivo: ${pct} per cento, ${doneCount} livelli su 40`);

  $("#heroTitle").textContent = doneCount === 0 ? "Ciao! Iniziamo a leggere?" :
    doneCount >= 40 ? "Hai finito tutti i percorsi! 🎉" : `Hai completato ${doneCount} livelli su 40`;
  $("#heroSub").textContent = doneCount === 0
    ? "Scegli un percorso e trascina le sillabe al posto giusto. La voce ti aiuta a leggere ogni sillaba."
    : `Hai conquistato ${totalStars} stelle. Continua dal livello ${Math.min(40, doneCount + 1)} oppure riprova un percorso.`;
  $("#continueBtn").textContent = doneCount === 0 && !progress.lastStep ? "▶ Inizia" : continueLabel();

  const list = $("#groupList");
  list.innerHTML = "";
  renderSyllPathCard();
  GROUP_TITLES.forEach((title, g) => {
    const st = groupStats(g);
    const b = el("button", "group-card");
    b.type = "button";
    b.innerHTML = `<span class="emoji" aria-hidden="true">${GROUP_EMOJI[g]}</span>
      <span class="gbody">
        <span class="gname">${title}</span>
        <span class="gsub">Livelli ${g * 10 + 1}–${g * 10 + 10} · ${st.done}/10 completati</span>
        <span class="mini-bar"><i style="width:${st.done * 10}%"></i></span>
      </span>
      <span class="gcount">${st.stars}★</span>`;
    b.setAttribute("aria-label", `${title}, livelli da ${g * 10 + 1} a ${g * 10 + 10}, ${st.done} completati. Apri il primo livello non completato.`);
    b.addEventListener("click", () => {
      fx("click");
      let target = g * 10;
      for (let id = g * 10 + 1; id <= g * 10 + 10; id++) {
        if (!progress.levels[id]) { target = id - 1; break; }
        target = id - 1;
      }
      startLevel(target);
    });
    list.appendChild(b);
  });

  /* elenco delle 20 parole del laboratorio: un riquadro per parola */
  const wl = $("#wordList");
  wl.innerHTML = "";
  progress.words = progress.words || {};
  WORDS.forEach(w => {
    const rec = progress.words[w.id];
    const done = !!rec;
    const b = el("button", "wordchip" + (done ? " done" : ""));
    b.type = "button";
    b.innerHTML = `<span class="wthumb-wrap"><span class="wemo" aria-hidden="true">${w.emo[0]}</span></span>
      <span class="wn">${w.word}</span>
      <span class="ws">${w.stage === "letters" ? "lettere" : "sillabe"}</span>`;
    /* miniatura della stessa illustrazione della parola: il riquadro mostra
       subito di cosa si parla, anche a chi non legge ancora la parola */
    const thumb = new Image();
    thumb.className = "wthumb";
    thumb.alt = "";
    thumb.src = `illustrations/${String(w.img).padStart(2, "0")}.png`;
    thumb.addEventListener("error", () => thumb.remove());
    b.querySelector(".wthumb-wrap").appendChild(thumb);
    b.setAttribute("aria-label", `${w.word}, ${w.stage === "letters" ? "lettere" : "sillabe"}${done ? ", completata" : ""}${rec && rec.typed ? " e scritta" : ""}. Apri il laboratorio.`);
    b.addEventListener("click", () => { fx("click"); startWord(w.index); });
    wl.appendChild(b);
  });

  $("#homeStats").innerHTML = `
    <div class="stat"><b>${doneCount}<span style="font-size:.9rem">/40</span></b><span>LIVELLI</span></div>
    <div class="stat"><b>${totalStars}<span style="font-size:.9rem">/120</span></b><span>STELLE</span></div>
    <div class="stat"><b>${progress.exercises.sessions || 0}</b><span>ALLENAMENTI</span></div>
    <div class="stat"><b>${progress.listens || 0}</b><span>ASCOLTI</span></div>`;

  $("#continueBtn").onclick = () => {
    fx("click");
    continueLastStep();
  };
  $("#randomBtn").onclick = () => startLevel(Math.floor(Math.random() * LEVELS.length));
}
