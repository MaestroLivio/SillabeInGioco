"use strict";

/* ------------------------------------------------------------------
   11. RISULTATI
   ------------------------------------------------------------------ */
let lastStars = 3;

function showResults(stars, seconds) {
  if (typeof stars === "number") lastStars = stars;
  const lvl = currentLevel();
  if (window.AvventuraStore?.profilo().pratica?.area==="level") AvventuraStore.pratica(null);
  $("#resultsListen").onclick=()=>speakSentence(lvl);
  const rec = progress.levels[lvl.id];
  const starCount = rec ? rec.stars : lastStars;
  const perfect = starCount === 3;

  $("#resultsEmoji").textContent = perfect ? "🏆" : starCount === 2 ? "🌟" : "🎉";
  $("#resultsStars").innerHTML = [0, 1, 2].map(i =>
    `<span class="star${i < starCount ? " on" : ""}" style="animation-delay:${i * 0.16}s">${i < starCount ? "★" : "☆"}</span>`
  ).join("");
  $("#resultsStars").setAttribute("aria-label", `${starCount} stelle su 3`);
  if (starCount > 0) fx("sparkle");
  $("#resultsTitle").textContent = perfect ? "Perfetto, senza errori!" : "Frase completata!";
  $("#resultsText").textContent = `«${lvl.text}»`;
  $("#resultsBadge").textContent = `Livello ${lvl.id} completato`;
  $("#resultsTop").textContent = perfect ? "Bravissimo!" : "Ben fatto!";
  $("#resultsStats").innerHTML = `
    <div class="stat"><b>${starCount}/3</b><span>STELLE</span></div>
    <div class="stat"><b>${L.mistakes}</b><span>ERRORI</span></div>
    <div class="stat"><b>${seconds}s</b><span>TEMPO</span></div>
    <div class="stat"><b>${L.hints}</b><span>AIUTI</span></div>`;
  $("#resultsNext").disabled = L.levelIndex >= LEVELS.length - 1;
  showScreen("results");
  announce(`Livello completato con ${starCount} stelle su 3.`);
  // "Bravo!" + la frase completa: il file della frase contiene già la
  // lettura dell'intera frase, quindi non serve ricomporre le sillabe
  if (settings.autoRead) setTimeout(() => speakSequence([
    { text: "Bravo!", group: "ui" },
    { text: String(lvl.id), group: "frasi" }
  ]), 300);
}
