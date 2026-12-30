"use strict";

/* ------------------------------------------------------------------
   12. ESERCIZI (quiz di 8 domande su sillabe e parole)
   ------------------------------------------------------------------ */
const QUIZ_LEN = 8;
const quiz = { items: [], i: 0, score: 0, streak: 0, answered: false };

function allSyllables() {
  const set = new Set();
  LEVELS.forEach(l => l.syllables.forEach(s => set.add(s)));
  return Array.from(set);
}
/* Trova una parola (con la sillaba in posizione) per il contesto fonetico */
function contestoSillaba(sillaba) {
  const t = String(sillaba).toUpperCase();
  for (const l of LEVELS) {
    if (!l.words) continue;
    for (const w of l.words) {
      const syls = l.syllables.slice(w.start, w.end);
      const i = syls.findIndex(s => String(s).toUpperCase() === t);
      if (i >= 0) return { parola: w.parola, posizione: i };
    }
  }
  return {};
}
function pick(arr, n, exclude) {
  const pool = arr.filter(x => !exclude || x !== exclude);
  return shuffleArr(pool).slice(0, n);
}

/* --- esercizi scelti dal docente ---
   `settings.exercise` vale "all" (quiz misto), "sounds" (tutti i 20 suoni
   difficili) oppure "sound:<id>" (una sola scheda). La funzione è chiamata
   dal pulsante «Avvia l'esercizio» nelle impostazioni e dai pulsanti
   ESERCIZI della home e del livello. */
function startChosenExercise() {
  const ex = settings.exercise || "all";
  if (ex === "sounds") { buildSoundQuiz(null); return; }
  if (ex.startsWith("sound:")) {
    buildSoundQuiz(Number(ex.slice(6)));
    return;
  }
  buildQuiz();
}

/**
 * Quiz sui suoni difficili: si ascolta la parola intera e si sceglie il
 * gruppo di lettere che la scrive. `onlyId` limita il quiz a una scheda.
 */
function buildSoundQuiz(onlyId) {
  const pool = onlyId ? SOUNDS.filter(s => s.id === onlyId) : SOUNDS;
  const list = pool.length ? pool : SOUNDS;
  quiz.items = list.map(s => ({
    type: "sound",
    prompt: `Ascolta la parola e scegli il gruppo giusto.`,
    speak: s.word,
    answer: s.sound,
    options: s.options.slice(),
    sound: s.sound,
    word: s.word
  }));
  quiz.i = 0; quiz.score = 0; quiz.streak = 0;
  /* il titolo non dice quale gruppo si cerca: «Suono CHI» era la risposta */
  $("#quizTitle").textContent = onlyId ? "Un suono difficile" : "Suoni difficili";
  showScreen("exercises");
  renderQuestion();
}

/* Le sillabe di un livello appartengono a più parole. Per le domande
   lessicali usiamo solo parole con segmentazione esplicita e figura. */
function paroleQuiz() {
  return ViaggioDati.PAROLE.filter(p => p.sillabe.length >= 3 && p.sillabe.length <= 9 && p.immagine)
    .map(p => p.sillabe.map(s => s.toLowerCase()));
}
function buildQuiz() {
  const syls = allSyllables();
  const words = paroleQuiz();
  $("#quizTitle").textContent = "Allenamento sillabe";
  quiz.items = [];
  for (let i = 0; i < QUIZ_LEN; i++) {
    const type = ["listen", "first", "count", "missing"][i % 4];
    if (type === "listen") {
      const answer = syls[Math.floor(Math.random() * syls.length)];
      const ctx = contestoSillaba(answer);
      quiz.items.push({
        type, prompt: "Ascolta e scegli la sillaba giusta.",
        speak: answer, answer, parola: ctx.parola, posizione: ctx.posizione,
        options: shuffleArr([answer].concat(pick(syls, 3, answer)))
      });
    } else if (type === "first") {
      const seq = words[Math.floor(Math.random() * words.length)];
      const answer = seq[0];
      const word = seq.join("");
      quiz.items.push({
        // la parola non si scrive: scritta, la prima sillaba si legge
        type, prompt: "Con quale sillaba inizia la parola che ascolti?",
        speak: word, answer, parola: word, posizione: 0,
        options: shuffleArr([answer].concat(pick(syls, 3, answer)))
      });
    } else if (type === "count") {
      const seq = words[Math.floor(Math.random() * words.length)];
      const answer = String(seq.length);
      const opts = new Set([answer]);
      while (opts.size < 4) opts.add(String(Math.max(2, Math.min(12, seq.length + Math.floor(Math.random() * 5) - 2))));
      quiz.items.push({
        // idem: il conteggio si fa sull'ascolto, non sulla lettura
        type, prompt: "Quante sillabe ha la parola che ascolti?",
        speak: seq.join(""), answer, options: shuffleArr(Array.from(opts))
      });
    } else {
      const seq = words[Math.floor(Math.random() * words.length)];
      const pos = Math.floor(Math.random() * seq.length);
      const answer = seq[pos];
      const word = seq.map((s, k) => k === pos ? "···" : s).join("");
      quiz.items.push({
        type, prompt: `Quale sillaba manca nella parola «${word}»?`,
        speak: seq.join(""), answer, parola: seq.join(""), posizione: pos,
        options: shuffleArr([answer].concat(pick(syls, 3, answer)))
      });
    }
  }
  quiz.i = 0; quiz.score = 0; quiz.streak = 0;
  showScreen("exercises");
  renderQuestion();
}

/* Mostriamo la figura, senza anticipare la grafia. */
function renderQuizFocus() {
  const q = quiz.items[quiz.i];
  $("#quizFocus").innerHTML = FigureCAA.html(q.word || q.parola || q.speak);
}

function renderQuestion() {
  const item = quiz.items[quiz.i];
  if (!item) { finishQuiz(); return; }
  quiz.answered = false;
  $("#quizCounter").textContent = `Domanda ${quiz.i + 1} di ${quiz.items.length}`;
  $("#quizScore").textContent = `Punteggio ${quiz.score}`;
  $("#quizQuestion").textContent = item.prompt;
  renderQuizFocus();

  const audioWrap = $("#quizAudioWrap");
  audioWrap.innerHTML = "";
  const radio = el("button", "big-radio");
  radio.type = "button";
  radio.textContent = "🔊";
  radio.setAttribute("aria-label", "Ascolta di nuovo");
  radio.onclick = () => speak(item.speak, { group: ["parole", "syl"], parola: item.parola, posizione: item.posizione, rate: Math.max(0.65, settings.rate - 0.1) });
  audioWrap.appendChild(radio);
  const esempio=el("details","quiz-example");
  esempio.innerHTML="<summary>Come si gioca?</summary><p></p>";
  esempio.querySelector("p").textContent="Esempio fuori punteggio. "+LibroValle.esempio(AvventuraArcade.unitCorrente());
  audioWrap.append(esempio);

  const box = $("#quizOptions");
  box.innerHTML = "";
  item.options.forEach(opt => {
    const b = el("button", "opt", opt);
    b.type = "button";
    b.addEventListener("click", () => answerQuiz(b, opt, item));
    box.appendChild(b);
  });

  if (settings.autoRead) setTimeout(() => { if(radio.isConnected && radio.getClientRects().length && !quiz.answered)radio.click() },320);
  announce(item.prompt);
}

function answerQuiz(btn, opt, item) {
  if (quiz.answered) return;
  quiz.answered = true;
  $$("#quizOptions .opt").forEach(b => b.disabled = true);
  if (opt === item.answer) {
    btn.classList.add("correct");
    quiz.score++;
    quiz.streak++;
    fx("place");
    speak("Giusto!", { group: "ui", rate: 1.05 });
    announce("Risposta corretta.");
  } else {
    btn.classList.add("wrong");
    quiz.streak = 0;
    fx("wrong");
    const right = $$("#quizOptions .opt").find(b => b.textContent === item.answer);
    if (right) right.classList.add("correct");
    // nei suoni difficili si rilegge la parola intera: il gruppo da solo non
    // è un file preregistrato e la sintesi lo compiterebbe
    if (item.type === "sound") {
      speakSequence([{ text: "Quasi! Era", group: "ui" }, { text: item.word, group: "parole" }], { rate: 1 });
    } else {
      speakSequence([{ text: "Quasi! Era", group: "ui" },
        { text: item.answer, group: "syl", parola: item.parola, posizione: item.posizione }], { rate: 1 });
    }
    announce(`Sbagliato. La risposta giusta era ${item.answer}.`);
  }
  $("#quizScore").textContent = `Punteggio ${quiz.score}`;
  setTimeout(() => {
    quiz.i++;
    if (quiz.i < quiz.items.length) renderQuestion();
    else finishQuiz();
  }, 1400);
}

function finishQuiz() {
  const pct = Math.round(quiz.score / quiz.items.length * 100);
  const stars = pct >= 90 ? 3 : pct >= 60 ? 2 : pct >= 35 ? 1 : 0;
  progress.exercises.sessions = (progress.exercises.sessions || 0) + 1;
  progress.exercises.best = Math.max(progress.exercises.best || 0, quiz.score);
  saveJSON(STORE_KEY, progress);

  $("#resultsEmoji").textContent = stars >= 2 ? "🏅" : "💪";
  $("#resultsStars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
  $("#resultsTitle").textContent = stars >= 2 ? "Allenamento superato!" : "Continua ad allenarti";
  $("#resultsText").textContent = `Hai risposto correttamente a ${quiz.score} domande su ${quiz.items.length} (${pct}%).`;
  $("#resultsBadge").textContent = "Esercizi";
  $("#resultsTop").textContent = "Risultato esercizi";
  $("#resultsStats").innerHTML = `
    <div class="stat"><b>${quiz.score}/${quiz.items.length}</b><span>RISPOSTE</span></div>
    <div class="stat"><b>${pct}%</b><span>PRECISIONE</span></div>
    <div class="stat"><b>${progress.exercises.best || 0}</b><span>RECORD</span></div>
    <div class="stat"><b>${progress.exercises.sessions}</b><span>SESSIONI</span></div>`;
  $("#resultsNext").textContent = "🔁 Nuovo allenamento";
  showScreen("results");
  if (stars >= 2) { fx("win"); confetti(stars); }
  if (settings.autoRead) setTimeout(() => speak(stars >= 2 ? "Bravo!" : "Riprova", { group: "ui", rate: 1 }), 300);
}
