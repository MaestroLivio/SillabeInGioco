"use strict";
/* G1 · Corsa delle sillabe */
(function () {
  const A = window.AvventuraArcade;
  if (!A) return;
  A.registra({
    id: "corsa", nome: "Corsa delle sillabe", icona: "🏃", desc: "Corri sulla sillaba che senti e raccogli i semi di luce.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["ascolto", "riconosco", "leggo"], abilita: ["AS", "ME", "GR", "SI"],
    rounds: 6, sempre: false,
    /* Motore di scena (Fase 0): corsa calma a 3 corsie con Lino animato.
       Il renderRound resta come riserva per i contesti senza il motore. */
    montaScena(api) {
      return window.AvventuraScene && AvventuraScene.montaCorsa ? AvventuraScene.montaCorsa(api) : null;
    },
    renderRound(api) {
      const c = api.content;
      const target = A.shuffle(c.sillabe)[0];
      const others = A.sample(c.sillabe, 2, [target]);
      while (others.length < 2) others.push(["MA", "ME", "MI", "MO", "PA", "PE", "PI"].filter(x => x !== target && !others.includes(x))[0]);
      const opts = A.shuffle([target].concat(others));
      api.sayTarget({ kind: "syllable", text: target });
      api.host.innerHTML = `<div class="av-prompt">
          <h2>Ascolta e corri sulla sillaba giusta</h2>
          <p>${api.world.nome} · Lino corre con te.</p>
          <button class="av-say-btn" type="button" id="avSay">🔊 Riascolta</button>
        </div>
        <div class="av-runner-track" aria-hidden="true"><span class="av-runner-dot">${window.AvventuraSprite ? AvventuraSprite.lino("corre") : "🏃"}</span><span class="av-runner-flag">🌼</span></div>
        <div class="av-choices" role="group" aria-label="Scegli la sillaba">
          ${opts.map(o => `<button class="av-choice av-bubble" type="button" data-av-choice data-val="${o}">${o}</button>`).join("")}
        </div>`;
      const say = api.host.querySelector("#avSay");
      if (say) say.onclick = () => api.sayTarget({ kind: "syllable", text: target });
      api.host.querySelectorAll("[data-av-choice]").forEach(btn => {
        btn.onclick = () => {
          const ok = btn.dataset.val === target;
          if (ok) {
            btn.classList.add("av-correct");
            btn.closest(".av-game-stage").querySelectorAll("[data-av-choice]").forEach(b => { if (b !== btn) b.disabled = true; });
            const dot = api.host.querySelector(".av-runner-dot");
            if (dot) { dot.style.left = "72%"; dot.innerHTML = window.AvventuraSprite ? AvventuraSprite.lino("festa") : "🐻"; }
            api.play("av-bloom");
            api.answer(true, { fiore: target, messaggio: "Sì! " + target });
          } else {
            btn.disabled = true;
            api.play("av-softno");
            const res = api.answer(false);
            if (res === "retry") { btn.classList.add("av-wrong"); api.feedback("Quasi! Ascolta di nuovo e riprova.", true); }
            else {
              const right = api.host.querySelector(`[data-val="${target}"]`);
              if (right) right.classList.add("av-correct");
            }
          }
        };
      });
    }
  });
})();
