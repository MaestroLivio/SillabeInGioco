"use strict";
/* G10 · Fotogramma arcade */
(function () {
  const A = window.AvventuraArcade;
  if (!A) return;
  A.registra({
    id: "fotogramma", nome: "Fotogramma arcade", icona: "📸", desc: "Guarda, ricorda e ritrova la parola.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["occhio", "verifica"], abilita: ["VE", "PA", "SI", "ME"],
    rounds: 5,
    /* Motore di scena: «Il Proiettore del Castello» con lo stesso studio. */
    montaScena(api) {
      return window.AvventuraScene && AvventuraScene.montaFotogramma ? AvventuraScene.montaFotogramma(api) : null;
    },
    renderRound(api) {
      const c = api.content;
      const pool = c.parole.filter(p => p && p.testo);
      const target = A.shuffle(pool)[0];
      const others = A.sample(pool, 3, [target.testo]).map(p => p.testo);
      const opts = A.uniq([target.testo].concat(others)).slice(0, 4);
      const said = { kind: "word", word: target.testo };
      api.host.innerHTML = `<div class="av-prompt">
          <h2>📸 Fotogramma arcade</h2>
          <p>Guarda la parola, poi sceglila tra le tessere.</p>
        </div>
        <div class="av-photo" id="avPhoto" aria-live="polite">${target.testo}</div>
        <div class="av-choices" id="avChoices" role="group" aria-label="Scegli la parola che hai visto" hidden>
          ${A.shuffle(opts).map(o => `<button class="av-choice" type="button" data-av-choice data-val="${o}">${o}</button>`).join("")}
        </div>
        <button class="av-say-btn" type="button" id="avReady">👀 Sono pronto</button>`;
      const photo = api.host.querySelector("#avPhoto");
      const choices = api.host.querySelector("#avChoices");
      const ready = api.host.querySelector("#avReady");
      let phase = "show";
      api.sayTarget(said);
      const timer = api.timer(() => { if (phase === "show") ready.click(); }, 2200);
      ready.onclick = () => {
        if (phase !== "show") return;
        phase = "guess";
        api.clearTimer(timer);
        photo.classList.add("av-covered");
        photo.textContent = "";
        choices.hidden = false;
        ready.hidden = true;
        const f = choices.querySelector("[data-av-choice]");
        if (f) { try { f.focus({ preventScroll: true }); } catch (e) { /* niente */ } }
      };
      choices.querySelectorAll("[data-av-choice]").forEach(btn => {
        btn.onclick = () => {
          if (phase !== "guess") return;
          if (btn.dataset.val === target.testo) {
            btn.classList.add("av-correct");
            choices.querySelectorAll("[data-av-choice]").forEach(b => { if (b !== btn) b.disabled = true; });
            api.play("av-camera"); api.play("av-bloom");
            api.answer(true, { fiore: target.testo, messaggio: "Fotogramma perfetto: " + target.testo });
          } else {
            btn.disabled = true;
            const res = api.answer(false);
            if (res === "retry") { btn.classList.add("av-wrong"); photo.classList.remove("av-covered"); photo.textContent = target.testo; setTimeout(() => { if (phase === "guess") { photo.classList.add("av-covered"); photo.textContent = ""; } }, 900); api.feedback("Era questa! La rivediamo tra un attimo.", true); }
            else { const r = choices.querySelector(`[data-val="${target.testo}"]`); if (r) r.classList.add("av-correct"); }
          }
        };
      });
    }
  });
})();
