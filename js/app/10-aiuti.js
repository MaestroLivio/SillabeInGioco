"use strict";

/* ------------------------------------------------------------------
   10. AIUTI: suggerimento, mescola, rifai, ho finito
   ------------------------------------------------------------------ */
function giveHint() {
  if (L.completed) { toast("Livello già completato! 🎉"); return; }
  const slot = L.slots.find(s => !s.filled);
  if (!slot) return;
  L.hints++;
  const slotEl = document.querySelector(`.slot[data-index="${slot.index}"]`);
  if (levelWriteLocked()) {
    /* In «Scrivi» non ci sono tessere da indicare: la sillaba da ricopiare
       compare nella casella vuota e viene pronunciata. */
    if (slotEl) {
      slotEl.classList.add("target");
      setTimeout(() => slotEl.classList.remove("target"), 2600);
      if (!slot.typed) showSlotCopy(slotEl, slot.syllable);
    }
    fx("hint");
    const ctx = contestoParolaLivello(currentLevel(), slot.index);
    speak(slot.syllable, { group: "syl", parola: ctx.parola, posizione: ctx.posizione, rate: Math.max(0.6, settings.rate - 0.25) });
    setMascot(`La prossima sillaba è «${slot.syllable}». Copiala nella casella.`);
    announce(`Suggerimento: copia la sillaba ${slot.syllable}.`);
    return;
  }
  const tileEl = Array.from(document.querySelectorAll(".tile")).find(t => t.textContent === slot.syllable);
  if (slotEl) {
    slotEl.classList.add("target");
    setTimeout(() => slotEl.classList.remove("target"), 2600);
  }
  if (tileEl) {
    tileEl.classList.add("blink");
    tileEl.scrollIntoView({ block: "nearest", behavior: settings.reduceMotion ? "auto" : "smooth" });
    setTimeout(() => tileEl.classList.remove("blink"), 2000);
  }
  fx("hint");
  const ctx = contestoParolaLivello(currentLevel(), slot.index);
  speak(slot.syllable, { group: "syl", parola: ctx.parola, posizione: ctx.posizione, rate: Math.max(0.6, settings.rate - 0.25) });
  setMascot(`La prossima sillaba è «${slot.syllable}».`);
  announce(`Suggerimento: la prossima sillaba è ${slot.syllable}.`);
}

function resetLevel() {
  buildLevel();
  resumeWriteMode();
  toast("Livello ricominciato da capo");
  announce("Livello azzerato.");
  if (settings.autoRead && !WRITE.on) setTimeout(() => speakSentence(currentLevel()), 300);
}

function finishLevel() {
  if (L.completed) { showResults(lastStars || 3, Math.round((Date.now() - L.startedAt) / 1000)); return; }
  const missing = L.slots.filter(s => !s.filled).length;
  if (missing) {
    toast(`Mancano ancora ${missing} sillabe: non mollare!`);
    setMascot(`Mancano ${missing} sillabe. Puoi continuare a scriverle nelle caselle.`);
    speakSequence([{ text: "Mancano", group: "ui" }, { text: "sillabe", group: "ui" }]);
    return;
  }
}

/* La mascotte è un disegno dell'app, non un'emoji di sistema: uguale su
   ogni dispositivo e coerente con la tavolozza. Due pose bastano — in
   ascolto/saluto e in festa — e il disegno resta un SVG leggero. */
function mascotSVG(pose) {
  const happy = pose === "happy";
  const eyes = happy
    ? `<path d="M34 34 q5 -4 10 0" fill="none" stroke="#3a2a1c" stroke-width="2.6" stroke-linecap="round"/>
       <path d="M56 34 q5 -4 10 0" fill="none" stroke="#3a2a1c" stroke-width="2.6" stroke-linecap="round"/>`
    : `<circle cx="39" cy="33" r="3.1" fill="#3a2a1c"/><circle cx="61" cy="33" r="3.1" fill="#3a2a1c"/>
       <circle cx="40.2" cy="31.8" r="1" fill="#fff"/><circle cx="62.2" cy="31.8" r="1" fill="#fff"/>`;
  const arms = happy
    ? `<g class="bear-arm"><ellipse cx="17" cy="70" rx="8" ry="10" fill="#c98a4b" transform="rotate(-28 17 70)"/></g>
       <g class="bear-arm"><ellipse cx="83" cy="70" rx="8" ry="10" fill="#c98a4b" transform="rotate(28 83 70)"/></g>`
    : `<g class="bear-arm"><ellipse cx="22" cy="76" rx="8" ry="11" fill="#c98a4b"/></g>
       <g class="bear-arm"><ellipse cx="78" cy="76" rx="8" ry="11" fill="#c98a4b"/></g>`;
  return `<svg class="bear" viewBox="0 0 100 100" role="img" aria-label="Orsetto Lino" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="50" cy="95" rx="27" ry="4" fill="rgba(37,56,77,.16)"/>
    <ellipse cx="50" cy="76" rx="25" ry="19" fill="#c98a4b"/>
    <ellipse cx="50" cy="80" rx="13" ry="12" fill="#f6dfc0"/>
    <ellipse cx="38" cy="92" rx="9" ry="6" fill="#b0763c"/>
    <ellipse cx="62" cy="92" rx="9" ry="6" fill="#b0763c"/>
    ${arms}
    <g class="bear-head">
      <circle cx="24" cy="20" r="11" fill="#c98a4b"/><circle cx="24" cy="20" r="5.5" fill="#f3d3a6"/>
      <circle cx="76" cy="20" r="11" fill="#c98a4b"/><circle cx="76" cy="20" r="5.5" fill="#f3d3a6"/>
      <circle cx="50" cy="40" r="27" fill="#c98a4b"/>
      <ellipse cx="50" cy="49" rx="14" ry="10.5" fill="#f6dfc0"/>
      <ellipse cx="50" cy="44" rx="4.2" ry="3.1" fill="#4a3323"/>
      ${eyes}
      <path d="M42 52 q8 6 16 0" fill="none" stroke="#4a3323" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="36" cy="47" r="3" fill="#ff9ec7" opacity=".45"/>
      <circle cx="64" cy="47" r="3" fill="#ff9ec7" opacity=".45"/>
    </g>
    <path d="M32 60 q18 7 36 0 l0 6 q-18 7 -36 0 z" fill="#41cbb0"/>
    <path d="M72 63 l9 7 -6 8 -7 -9 z" fill="#2fa88f"/>
  </svg>`;
}

function paintMascots() {
  document.querySelectorAll(".hero .mascot").forEach(el => {
    if (el.querySelector("svg")) return;
    el.innerHTML = mascotSVG("happy");
  });
  document.querySelectorAll(".mascot-btn .m").forEach(el => {
    if (el.querySelector("svg")) return;
    el.innerHTML = mascotSVG("idle");
  });
}

function confetti(stars = 2) {
  if (settings.reduceMotion || settings.focusMode) return;
  const box = $("#confetti");
  const colors = ["#ffd23f", "#41cbb0", "#3f8ee6", "#ff7f6a", "#9b7bf0", "#ff9ec7"];
  /* La festa racconta il risultato: tre stelle sono una festa piena, una
     stella è un applauso sobrio. */
  const count = stars >= 3 ? 78 : stars === 2 ? 52 : 28;
  for (let i = 0; i < count; i++) {
    const p = document.createElement("i");
    p.style.left = Math.random() * 100 + "vw";
    p.style.background = colors[i % colors.length];
    p.style.animationDuration = (1.6 + Math.random() * 1.4) + "s";
    p.style.animationDelay = (Math.random() * 0.5) + "s";
    p.style.transform = `rotate(${Math.random() * 360}deg)`;
    box.appendChild(p);
    setTimeout(() => p.remove(), 3600);
  }
}

/* La tessera vola davvero nella casella: una copia leggera segue la
   traiettoria mentre l'originale sparisce. Dà continuità al gesto e rende
   evidente dove è finito il pezzo, senza toccare il layout. */
function flyTile(tileEl, slotEl) {
  if (!tileEl || !slotEl) return;
  if (settings.reduceMotion || settings.focusMode) return;
  if (typeof tileEl.getBoundingClientRect !== "function") return;
  const a = tileEl.getBoundingClientRect(), b = slotEl.getBoundingClientRect();
  if (!a.width || !b.width) return;
  const ghost = document.createElement("div");
  ghost.className = "tile tile-fly";
  ghost.textContent = tileEl.textContent;
  ghost.setAttribute("aria-hidden", "true");
  ghost.style.left = a.left + "px";
  ghost.style.top = a.top + "px";
  ghost.style.width = a.width + "px";
  ghost.style.height = a.height + "px";
  ghost.style.fontSize = getComputedStyle(tileEl).fontSize;
  document.body.appendChild(ghost);
  const dx = (b.left + b.width / 2) - (a.left + a.width / 2);
  const dy = (b.top + b.height / 2) - (a.top + a.height / 2);
  const anim = ghost.animate([
    { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 0.95 },
    { transform: `translate(${dx * 0.55}px,${dy * 0.55 - 26}px) scale(.92) rotate(-4deg)`, opacity: 1, offset: 0.55 },
    { transform: `translate(${dx}px,${dy}px) scale(${Math.max(0.6, b.width / a.width)}) rotate(0deg)`, opacity: 0.2 }
  ], { duration: 340, easing: "cubic-bezier(.25,.8,.3,1)" });
  anim.onfinish = () => ghost.remove();
}

/* Scintille brevi dal punto appena riempito: confermano il gesto senza
   spostare niente e senza aggiungere elementi al layout. */
function microBurst(el) {
  if (!el || settings.reduceMotion) return;
  const box = $("#confetti");
  if (!box || typeof el.getBoundingClientRect !== "function") return;
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const colors = ["#ffd23f", "#ff8a5c", "#41cbb0", "#7ec8ff", "#9b7bf0"];
  for (let i = 0; i < 10; i++) {
    const p = document.createElement("i");
    p.className = "spark";
    p.style.left = cx + "px";
    p.style.top = cy + "px";
    p.style.background = colors[i % colors.length];
    box.appendChild(p);
    const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.4;
    const dist = 32 + Math.random() * 44;
    const anim = p.animate([
      { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(angle) * dist}px),calc(-50% + ${Math.sin(angle) * dist}px)) scale(.2)`, opacity: 0 }
    ], { duration: 480 + Math.random() * 240, easing: "cubic-bezier(.2,.7,.3,1)" });
    anim.onfinish = () => p.remove();
  }
}
