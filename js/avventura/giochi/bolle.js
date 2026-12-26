"use strict";
/* G5 · Bolle e mongolfiere */
(function () {
  const A = window.AvventuraArcade;
  if (!A) return;
  A.registra({
    id: "bolle", nome: "La Radura delle Bolle", icona: "🎈", desc: "Fai scoppiare la bolla con la grafia giusta nella radura di Lino.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["riconosco", "leggo", "verifica"], abilita: ["GR", "VE", "PA"],
    rounds: 6,
    /* Motore di scena (Fase 2, ondata 2): La Radura delle Bolle. */
    montaScena(api) {
      return window.AvventuraScene && AvventuraScene.montaBolle ? AvventuraScene.montaBolle(api) : null;
    },
    renderRound(api) {
      const c = api.content;
      const item = A.shuffle(c.suoni)[0];
      const opts = A.shuffle(A.uniq([item.sound].concat((item.wrong || []).slice(0, 3)))).slice(0, 4);
      while (opts.length < 3) opts.push(["che", "chi", "ce", "ci", "ghe", "ghi"][opts.length]);
      const said = { kind: "sound", word: item.word, text: item.sound };
      api.sayTarget(said);
      api.host.innerHTML = `<div class="av-prompt">
          <h2>🎈 Fai scoppiare la bolla giusta</h2>
          <p>${api.world.nome} · ascolta la parola e scegli come si scrive.</p>
          <button class="av-say-btn" type="button" id="avSay">🔊 Riascolta</button>
        </div>
        <div class="av-choices" role="group" aria-label="Bolle con le grafie">
          ${opts.map((o, i) => `<button class="av-choice av-bubble av-sound" type="button" data-av-choice data-val="${o}" style="margin-top:${[0, 18, 6, 22][i % 4]}px">${o.toUpperCase()}</button>`).join("")}
        </div>`;
      const say = api.host.querySelector("#avSay");
      if (say) say.onclick = () => api.sayTarget(said);
      api.host.querySelectorAll("[data-av-choice]").forEach(btn => {
        btn.onclick = () => {
          if (btn.dataset.val === item.sound) {
            btn.classList.add("av-correct");
            api.host.querySelectorAll("[data-av-choice]").forEach(b => { if (b !== btn) b.disabled = true; });
            api.play("av-pop"); api.play("av-bloom");
            api.answer(true, { fiore: item.sound, messaggio: "Giusto: " + item.sound.toUpperCase() + "!" });
          } else {
            btn.disabled = true;
            api.play("av-softno");
            const res = api.answer(false);
            if (res === "retry") { btn.classList.add("av-wrong"); api.feedback("Bolla sbagliata: riascolta e riprova.", true); }
            else { const r = api.host.querySelector(`[data-val="${item.sound}"]`); if (r) r.classList.add("av-correct"); }
          }
        };
      });
    }
  });
})();
