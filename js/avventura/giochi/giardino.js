"use strict";
/* G3 · Giardino dei suoni */
(function () {
  const A = window.AvventuraArcade;
  if (!A) return;
  A.registra({
    id: "giardino", nome: "Il Prato dei Quattro Semi", icona: "🌼", desc: "Fai sbocciare il fiore con il suono che senti nel prato di Lino.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["ascolto", "riconosco", "verifica"], abilita: ["AS", "GR", "SI"],
    rounds: 6,
    /* Motore di scena (Fase 2, ondata 2): Il Prato dei Quattro Semi. */
    montaScena(api) {
      return window.AvventuraScene && AvventuraScene.montaGiardino ? AvventuraScene.montaGiardino(api) : null;
    },
    renderRound(api) {
      const c = api.content;
      const useSound = c.suoni && c.suoni.length && ["C", "D", "E"].includes(c.u && c.u.fase);
      let target, opts, correctVal, said;
      if (useSound) {
        target = A.shuffle(c.suoni)[0]; correctVal = target.sound;
        opts = A.shuffle(A.uniq([target.sound].concat((target.wrong || []).slice(0, 3))));
        said = { kind: "sound", word: target.word, text: target.sound };
      } else {
        target = A.shuffle(c.sillabe)[0]; correctVal = target;
        opts = A.shuffle([target].concat(A.sample(c.sillabe, 2, [target])));
        said = { kind: "syllable", text: target };
      }
      api.sayTarget(said);
      api.host.innerHTML = `<div class="av-prompt">
          <h2>🌼 Tocca il fiore con il suono che senti</h2>
          <p>Il prato fiorisce a ogni risposta.</p>
          <button class="av-say-btn" type="button" id="avSay">🔊 Riascolta</button>
        </div>
        <div class="av-garden" role="group" aria-label="Fiori da far sbocciare">
          ${opts.map(o => `<div class="av-flower" data-flower="${o}"><span class="av-flower-bloom" aria-hidden="true">🌱</span><button class="av-choice av-piece" type="button" data-av-choice data-val="${o}">${o}</button></div>`).join("")}
        </div>`;
      const say = api.host.querySelector("#avSay");
      if (say) say.onclick = () => api.sayTarget(said);
      api.host.querySelectorAll("[data-av-choice]").forEach(btn => {
        btn.onclick = () => {
          const flower = btn.closest(".av-flower");
          if (btn.dataset.val === correctVal) {
            btn.disabled = true;
            btn.classList.add("av-correct");
            if (flower) { flower.classList.add("av-bloomed"); const b = flower.querySelector(".av-flower-bloom"); if (b) b.textContent = useSound ? "🌸" : "🌼"; }
            api.host.querySelectorAll("[data-av-choice]").forEach(b => { if (b !== btn) b.disabled = true; });
            api.play("av-bloom");
            api.answer(true, { fiore: correctVal, messaggio: "Sbocciato! " + correctVal });
          } else {
            btn.disabled = true;
            api.play("av-softno");
            const res = api.answer(false);
            if (res === "retry") { btn.classList.add("av-wrong"); api.feedback("Il fiore aspetta: riprova.", true); }
            else { const r = api.host.querySelector(`[data-val="${correctVal}"]`); if (r) { r.classList.add("av-correct"); const fl = r.closest(".av-flower"); if (fl) { fl.classList.add("av-bloomed"); const b = fl.querySelector(".av-flower-bloom"); if (b) b.textContent = "🌼"; } } }
          }
        };
      });
    }
  });
})();
