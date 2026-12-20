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
  if (step && step.percorso === "unita" && window.UnitaDebug) {
    window.UnitaDebug.apriUnita(step.id, step.momento);
    return;
  }
  if (step && step.percorso === "viaggio" && window.ViaggioDebug) {
    window.ViaggioDebug.openUnit(step.id);
    return;
  }
  if (step && step.percorso === "parola" && Number.isFinite(step.id)) { startWord(step.id); return; }
  if (step && step.percorso === "primaParola") { startSyllPath(); return; }
  if (!step && window.UnitaDebug) { window.UnitaDebug.apriPercorso(); return; }
  startLevel(Math.min(39, Math.max(0, (progress.lastLevel || 1) - 1)));
}

function continueLabel() {
  const step = progress.lastStep;
  if (step && step.percorso === "unita") return "▶ Continua il percorso";
  if (step && step.percorso === "viaggio") return "▶ Continua il viaggio";
  if (step && step.percorso === "parola") return "▶ Continua la parola";
  if (step && step.percorso === "primaParola") return "▶ Continua la prima parola";
  return "▶ Continua";
}

/* Piccole storie illustrate, costruite con le scene già abbinate alle frasi
   dei quattro percorsi. Ogni storia usa parole e strutture già incontrate
   nel gruppo; il completamento e il riordino riprendono quelle stesse frasi. */
const STORYBOOKS = [
  { title:"La mattina in casa", intro:"La casa si sveglia: c’è latte, la mamma riordina e la nonna prepara una torta.",
    levels:[1,2,5], fillLevel:1, missing:"latte", orderLevel:5 },
  { title:"Pioggia e fiori", intro:"La pioggia bagna il giardino. Poi una bambina disegna un fiore e una farfalla vola sul prato.",
    levels:[18,12,20], fillLevel:18, missing:"fiori", orderLevel:12 },
  { title:"Una casa piena di vita", intro:"In casa ognuno fa qualcosa: la mamma cucina, il papà apparecchia e il gatto riposa.",
    levels:[22,21,26], fillLevel:22, missing:"cucina", orderLevel:26 },
  { title:"Una giornata di scuola", intro:"La campanella suona. Se piove, il bambino apre l’ombrello; dopo la scuola si gioca al parco.",
    levels:[39,31,34], fillLevel:31, missing:"ombrello", orderLevel:34 }
];
let activeStory = 0;
let storyWordOrder = [];

function openStory(index) {
  activeStory = Math.max(0, Math.min(STORYBOOKS.length - 1, index | 0));
  storyWordOrder = [];
  fx("click");
  showScreen("stories");
}

function renderStory() {
  const story = STORYBOOKS[activeStory];
  if (!story) return;
  const base = LEVELS[story.fillLevel - 1];
  const order = LEVELS[story.orderLevel - 1];
  $("#storyBadge").textContent = `${GROUP_TITLES[activeStory]} · storia`;
  $("#storyTitle").textContent = story.title;
  $("#storyIntro").textContent = story.intro;
  const scenes = $("#storyScenes");
  scenes.innerHTML = "";
  story.levels.forEach((id, i) => {
    const level = LEVELS[id - 1];
    const frame = el("figure", "story-frame");
    const img = el("img");
    img.src = illustrationFile(level);
    img.alt = `Scena ${i + 1}: ${level.sentence}`;
    img.loading = "eager";
    const caption = el("figcaption", "", level.sentence + ".");
    frame.append(img, caption);
    scenes.appendChild(frame);
  });

  const words = base.sentence.replace(/[.!?]$/, "").split(/\s+/);
  const missingAt = words.findIndex(w => {
    const clean = w.toLowerCase().replace(/[.,!?;:]/g, "");
    return clean === story.missing || clean.endsWith("'" + story.missing);
  });
  const blank = words.slice();
  if (missingAt >= 0) blank[missingAt] = words[missingAt].toLowerCase().includes("'")
    ? words[missingAt].replace(/[^']+$/, "______") : "______";
  $("#storyFillSentence").textContent = blank.join(" ") + ".";
  const options = $("#storyFillOptions");
  options.innerHTML = "";
  const distractors = ["gatto", "fiore", "scuola", "palla"].filter(w => w !== story.missing).slice(0, 3);
  shuffleArr([story.missing, ...distractors]).forEach(word => {
    const b = el("button", "btn ghost small", word);
    b.type = "button";
    b.addEventListener("click", () => {
      fx(word === story.missing ? "place" : "wrong");
      $("#storyFillFeedback").textContent = word === story.missing
        ? "Esatto! La frase è completa. ⭐"
        : "Quasi: ascolta e rileggi la frase, poi riprova.";
      if (word === story.missing) speak(base.sentence, { group:"frasi" });
    });
    options.appendChild(b);
  });

  const targetWords = order.sentence.replace(/[.!?]$/, "").split(/\s+/);
  $("#storyOrderSentence").textContent = `La frase della scena: «${order.sentence}.»`;
  storyWordOrder = [];
  const wordOptions = $("#storyWordOptions");
  const answer = $("#storyWordAnswer");
  answer.innerHTML = "";
  wordOptions.innerHTML = "";
  const placeWord = item => {
    if (!item || storyWordOrder.some(x => x.i === item.i)) return;
    fx("click");
    storyWordOrder.push(item);
    const tile = wordOptions.querySelector(`[data-order="${item.i}"]`);
    if (tile) tile.disabled = true;
    answer.textContent = storyWordOrder.map(x => x.word).join(" ");
    if (storyWordOrder.length === targetWords.length) {
      const ok = storyWordOrder.every((x, i) => x.i === i);
      $("#storyWordFeedback").textContent = ok
        ? "Frase riordinata! 🎉" : "Le parole non sono ancora in ordine: riprova.";
      fx(ok ? "win" : "wrong");
      if (ok) { confetti(2); speak(order.sentence, { group:"frasi" }); }
    }
  };
  answer.addEventListener("dragover", e => e.preventDefault());
  answer.addEventListener("drop", e => {
    e.preventDefault();
    const index = Number(e.dataTransfer.getData("text/plain"));
    placeWord(targetWords.map((word, i) => ({word, i}))[index]);
  });
  shuffleArr(targetWords.map((word, i) => ({word, i}))).forEach(item => {
    const b = el("button", "story-word", item.word);
    b.type = "button";
    b.dataset.order = String(item.i);
    b.draggable = true;
    b.addEventListener("dragstart", e => e.dataTransfer.setData("text/plain", String(item.i)));
    b.addEventListener("click", () => {
      if (b.disabled) return;
      placeWord(item);
    });
    wordOptions.appendChild(b);
  });
  $("#storyWordReset").onclick = () => { fx("click"); renderStory(); };
  syncBottomBarHeight();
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
    const story = el("button", "story-link", `📖 Storia illustrata · ${title}`);
    story.type = "button";
    story.addEventListener("click", () => openStory(g));
    list.appendChild(story);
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
  if (window.UnitaDebug) window.UnitaDebug.aggiornaHome();
  $("#randomBtn").onclick = () => startLevel(Math.floor(Math.random() * LEVELS.length));
}
