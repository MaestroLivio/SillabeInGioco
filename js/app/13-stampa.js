"use strict";

/* ------------------------------------------------------------------
   13. STAMPA — scheda del livello corrente
   ------------------------------------------------------------------ */
function buildPrintSheet(level) {
  const sheet = $("#printSheet");
  /* Anche sulla scheda stampata le caselle stanno per parola, separate da un
     punto medio: chi ritaglia le sillabe vede dove finisce una parola. */
  const slotHtml = lvl => lvl.parts.map((p, pIdx) => {
    const groups = slotWordGroups(lvl)[pIdx];
    const celle = groups.map(g => `<span class="ps-word">${g.map(i =>
      `<div class="ps-slot ${p.prefilled[i] ? "pre" : ""}">${p.prefilled[i] ? p.syllables[i] : ""}</div>`).join("")}</span>`);
    return `
      <div class="ps-line">${p.label}</div>
      <div class="ps-slots">${celle.join('<span class="ps-wordgap">·</span>')}</div>
    `;
  }).join("");

  const tiles = shuffleArr(level.parts.flatMap(p => p.syllables.filter((s,i)=>!p.prefilled[i])));
  sheet.innerHTML = `
    <div class="ps-head">
      <h1>${level.title}</h1>
      <p>Laboratorio di letto-scrittura · Scheda di lavoro</p>
    </div>
    <p class="ps-line">Frase: ${level.guided ? "____________________" : "________________________________________"}</p>
    ${slotHtml(level)}
    <p class="ps-line">Ritaglia le sillabe e incollale nelle caselle giuste:</p>
    <div class="ps-tiles">${tiles.map(t => `<span class="ps-tile">${t}</span>`).join("")}</div>
    <p class="ps-line">Sillabe mescolate da ritagliare: ${shuffleArr(level.distractors).join(" · ")}</p>
    <div class="ps-foot">
      Nome: ______________________________ &nbsp;&nbsp; Data: ____________ &nbsp;&nbsp; Stelle: ☆ ☆ ☆
    </div>`;
}

function anteprimaScheda(level) {
  buildPrintSheet(level);
  openSheet("Anteprima della scheda", `<div class="sig-print">${$("#printSheet").innerHTML}</div>
    <button class="btn primary" id="sigPrint">Stampa</button> <button class="btn ghost" id="sigCancel">Annulla</button>`,{wide:true});
  $("#sigPrint").onclick=()=>window.print();
  $("#sigCancel").onclick=closeSheet;
}
function printCurrent() {
  anteprimaScheda(currentLevel());
}
