"use strict";
/* G9 · Officina dei suoni difficili */
(function () {
  const A = window.AvventuraArcade;
  if (!A) return;
  A.registra({
    id: "officina", nome: "La Macchina dei Suoni", icona: "⚙️", desc: "Incastra il pezzo giusto e accendi la macchina dei suoni difficili.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["riconosco", "verifica", "scrivo"], abilita: ["GR", "PA", "VE"],
    rounds: 6,
    /* Motore di scena (Fase 2, ondata 2): La Macchina dei Suoni. */
    montaScena(api) {
      return window.AvventuraScene && AvventuraScene.montaOfficina ? AvventuraScene.montaOfficina(api) : null;
    },
    renderRound(api) {
      const c = api.content;
      const item = A.shuffle(c.suoni)[0];
      const opts = A.shuffle(A.uniq([item.sound].concat((item.wrong || []).slice(0, 3)))).slice(0, 4);
      while (opts.length < 3) opts.push(["che", "chi", "ce", "ci", "ghe", "ghi", "gli", "gn"][opts.length]);
      const said = { kind: "sound", word: item.word, text: item.sound };
      api.sayTarget(said);
      api.host.innerHTML = `<div class="av-prompt"><h2>⚙️ L’officina dei suoni difficili</h2><p>Ascolta la parola e incastra il pezzo giusto.</p><button class="av-say-btn" type="button" id="avSay">🔊 Riascolta</button></div>
        <div class="av-robot" id="avMachine">
          <div class="av-robot-art" aria-hidden="true">🤖</div>
          <div class="av-gears" aria-hidden="true"><span class="av-gear">⚙️</span><span class="av-gear" style="animation-direction:reverse">⚙️</span><span class="av-gear">⚙️</span></div>
          <div class="av-tray" role="group" aria-label="Pezzi del macchinario">
            ${opts.map(o => `<button class="av-choice av-piece" type="button" data-av-choice data-val="${o}">${o.toUpperCase()}</button>`).join("")}
          </div>
        </div>`;
      const say = api.host.querySelector("#avSay"); if (say) say.onclick = () => api.sayTarget(said);
      api.host.querySelectorAll("[data-av-choice]").forEach(btn => {
        btn.onclick = () => {
          if (btn.dataset.val === item.sound) {
            btn.classList.add("av-correct");
            api.host.querySelectorAll("[data-av-choice]").forEach(b => { if (b !== btn) b.disabled = true; });
            const m = api.host.querySelector("#avMachine"); if (m) m.classList.add("av-ok");
            api.play("av-gear"); api.play("av-bell");
            api.answer(true, { fiore: item.sound, messaggio: "Macchinario acceso! " + item.sound.toUpperCase() });
          } else {
            btn.disabled = true;
            const res = api.answer(false);
            if (res === "retry") { btn.classList.add("av-wrong"); api.feedback("Il pezzo non entra. Riascolta la parola.", true); }
            else { const r = api.host.querySelector(`[data-val="${item.sound}"]`); if (r) r.classList.add("av-correct"); }
          }
        };
      });
    }
  });
})();
