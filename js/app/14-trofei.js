"use strict";

/* ------------------------------------------------------------------
   14. TROFEI
   ------------------------------------------------------------------ */
const TROPHIES = [
  { id: "first", e: "🌱", n: "Primo passo", d: "1 livello completato", test: () => Object.keys(progress.levels).length >= 1 },
  { id: "ten", e: "🌿", n: "Esploratore", d: "10 livelli completati", test: () => Object.keys(progress.levels).length >= 10 },
  { id: "twenty", e: "🌳", n: "Metà strada", d: "20 livelli completati", test: () => Object.keys(progress.levels).length >= 20 },
  { id: "forty", e: "🏆", n: "Campione", d: "40 livelli completati", test: () => Object.keys(progress.levels).length >= 40 },
  { id: "perfect", e: "⭐", n: "Perfezionista", d: "5 livelli con 3 stelle", test: () => Object.values(progress.levels).filter(r => r.stars === 3).length >= 5 },
  { id: "voice", e: "🗣️", n: "Voce d'oro", d: "20 frasi ascoltate", test: () => (progress.listens || 0) >= 20 },
  { id: "train", e: "🧰", n: "Allenamento", d: "5 sessioni di esercizi", test: () => (progress.exercises.sessions || 0) >= 5 },
  { id: "alone", e: "🧠", n: "Da solo", d: "Un livello senza aiuti", test: () => Object.values(progress.levels).some(r => (r.mistakes || 0) === 0) }
];

function renderTrophies() {
  const done = Object.keys(progress.levels).length;
  const stars = Object.values(progress.levels).reduce((a, r) => a + (r.stars || 0), 0);
  const unlocked = TROPHIES.filter(t => t.test()).length;
  $("#trophyStats").innerHTML = `
    <div class="stat"><b>${done}/40</b><span>LIVELLI</span></div>
    <div class="stat"><b>${stars}/120</b><span>STELLE</span></div>
    <div class="stat"><b>${unlocked}/${TROPHIES.length}</b><span>TROFEI</span></div>
    <div class="stat"><b>${progress.exercises.sessions || 0}</b><span>ALLENAMENTI</span></div>`;
  const grid = $("#trophyGrid");
  grid.innerHTML = "";
  TROPHIES.forEach(t => {
    const got = t.test();
    const node = el("div", "trophy" + (got ? " unlocked" : ""));
    node.innerHTML = `<div class="te" aria-hidden="true">${got ? t.e : "🔒"}</div>
      <div class="tn">${t.n}</div><div class="td">${t.d}</div>`;
    node.setAttribute("aria-label", `${t.n}: ${t.d}. ${got ? "Sbloccato" : "Bloccato"}`);
    grid.appendChild(node);
  });
  /* Diario di Lino (Avventura): semi, fiori, adesivi, compagni, ultimi giochi */
  const diary = $("#diaryAvventura");
  if (diary && window.AvventuraUI && window.AvventuraStore) {
    try { AvventuraUI.renderDiary(diary, AvventuraStore.profilo()); } catch (e) { /* diario facoltativo */ }
  }
}
