"use strict";
/* G2 · Pesca delle sillabe */
(function () {
  const A = window.AvventuraArcade;
  if (!A) return;
  A.registra({
    id: "pesca", nome: "Pesca delle sillabe", icona: "🎣", desc: "Pesca il pesce-sillaba che senti nello Stagno degli Specchi.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["ascolto", "riconosco"], abilita: ["AS", "GR", "ME", "SI"],
    rounds: 6,
    /* Motore di scena (Fase 2, ondata 1): Lo Stagno degli Specchi. */
    montaScena(api) {
      return window.AvventuraScene && AvventuraScene.montaPesca ? AvventuraScene.montaPesca(api) : null;
    },
    renderRound(api) {
      const c = api.content;
      const useSound = c.suoni && c.suoni.length && ["C", "D", "E"].includes(c.u && c.u.fase);
      let target, opts, kind;
      if (useSound) {
        kind = "sound";
        target = A.shuffle(c.suoni)[0];
        opts = [target.sound].concat((target.wrong || []).slice(0, 3)).slice(0, 4);
        opts = A.uniq(opts);
        while (opts.length < 3) opts.push(["CHE", "CHI", "CE", "CI", "GHE", "GHI"][opts.length % 6]);
        opts = A.shuffle(opts);
      } else {
        kind = "syllable";
        target = A.shuffle(c.sillabe)[0];
        const others = A.sample(c.sillabe, 3, [target]);
        opts = A.shuffle([target].concat(others));
      }
      api.sayTarget(kind === "sound" ? { kind: "sound", word: target.word, text: target.sound } : { kind: "syllable", text: target });
      api.host.innerHTML = `<div class="av-prompt">
          <h2>🎣 Pesca solo quello che senti</h2>
          <p>Tocca il pesce giusto: nuota nello stagno.</p>
          <button class="av-say-btn" type="button" id="avSay">🔊 Riascolta</button>
        </div>
        <div class="av-fishpond" role="group" aria-label="Pesci-sillaba">
          ${opts.map(o => `<button class="av-choice av-fish" type="button" data-av-choice data-val="${o}">${o}</button>`).join("")}
        </div>`;
      const say = api.host.querySelector("#avSay");
      if (say) say.onclick = () => api.sayTarget(kind === "sound" ? { kind: "sound", word: target.word, text: target.sound } : { kind: "syllable", text: target });
      const correctVal = kind === "sound" ? target.sound : target;
      api.host.querySelectorAll("[data-av-choice]").forEach(btn => {
        btn.onclick = () => {
          if (btn.dataset.val === correctVal) {
            btn.classList.add("av-correct");
            api.host.querySelectorAll("[data-av-choice]").forEach(b => { if (b !== btn) b.disabled = true; });
            api.play("av-splash"); api.play("av-bloom");
            api.answer(true, { fiore: correctVal, messaggio: "Pescato! " + correctVal });
          } else {
            btn.disabled = true;
            api.play("av-splash");
            const res = api.answer(false);
            if (res === "retry") { btn.classList.add("av-wrong"); api.feedback("Acqua! Ascolta ancora e riprova.", true); }
            else { const r = api.host.querySelector(`[data-val="${correctVal}"]`); if (r) r.classList.add("av-correct"); }
          }
        };
      });
    }
  });
})();
