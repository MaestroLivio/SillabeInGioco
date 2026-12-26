"use strict";
/* G8 · Astronave delle frasi */
(function () {
  const A = window.AvventuraArcade;
  if (!A) return;
  A.registra({
    id: "astronave", nome: "L'Astronave delle Frasi", icona: "🚀", desc: "Rimetti in ordine le parole della frase e fai partire il razzo di Lino.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["leggo", "verifica", "costruisco"], abilita: ["FR", "PA", "PR", "ME"],
    rounds: 4,
    /* Motore di scena (Fase 2, ondata 2): L'Astronave delle Frasi. */
    montaScena(api) {
      return window.AvventuraScene && AvventuraScene.montaAstronave ? AvventuraScene.montaAstronave(api) : null;
    },
    renderRound(api) {
      const c = api.content;
      const frasi = c.frasi.filter(f => f && (f.parole ? f.parole.length : String(f.testo).split(/\s+/).length) >= 2);
      const f = A.shuffle(frasi.length ? frasi : c.frasi)[0] || { testo: "IL GATTO DORME", parole: ["IL", "GATTO", "DORME"], group: "frasiViaggio" };
      const words = (f.parole && f.parole.length ? f.parole : String(f.testo).split(/\s+/)).map(w => String(w).toLowerCase());
      const bank = A.shuffle(words);
      const said = { kind: "phrase", frase: f };
      api.sayTarget(said);
      let pos = 0;
      let locked = false;
      api.host.innerHTML = `<div class="av-prompt"><h2>🚀 Rimetti in ordine la frase</h2><p>Tocca le parole nell’ordine giusto.</p><button class="av-say-btn" type="button" id="avSay">🔊 Riascolta la frase</button></div>
        <div class="av-space">
          <div class="av-stars" aria-hidden="true"></div>
          <div class="av-sentence" id="avSentence" aria-label="Frase da comporre">${words.map((w, i) => `<div class="av-slot" data-slot="${i}"></div>`).join("")}</div>
          <div class="av-word-bank" role="group" aria-label="Parole della frase">
            ${bank.map((w, i) => `<button class="av-choice av-piece" type="button" data-av-choice data-i="${i}" data-word="${w}">${w}</button>`).join("")}
          </div>
        </div>`;
      const say = api.host.querySelector("#avSay"); if (say) say.onclick = () => api.sayTarget(said);
      api.host.querySelectorAll("[data-av-choice]").forEach(btn => {
        btn.onclick = () => {
          if (locked || btn.disabled) return;
          const w = btn.dataset.word;
          if (w === words[pos]) {
            const slot = api.host.querySelector(`[data-slot="${pos}"]`);
            if (slot) { slot.textContent = w; slot.classList.add("filled", "av-ok"); }
            btn.disabled = true; btn.classList.add("av-correct");
            api.play("av-thrust");
            pos++;
            if (pos >= words.length) {
              locked = true;
              api.host.querySelectorAll("[data-av-choice]").forEach(b => { b.disabled = true; });
              api.sayTarget(said);
              api.answer(true, { messaggio: "Frase pronta! " + words.join(" ") });
            }
          } else {
            const res = api.answer(false);
            if (res === "retry") { btn.classList.add("av-wrong"); api.feedback("Non è la prossima parola. Riascolta la frase.", true); setTimeout(() => btn.classList.remove("av-wrong"), 300); }
            else { locked = true; const slot = api.host.querySelector(`[data-slot="${pos}"]`); if (slot) { slot.textContent = words[pos]; slot.classList.add("filled", "av-no"); } api.host.querySelectorAll("[data-av-choice]").forEach(b => { b.disabled = true; }); }
          }
        };
      });
    }
  });
})();
