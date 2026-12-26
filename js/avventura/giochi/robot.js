"use strict";
/* G4 · Robot componi-parola */
(function () {
  const A = window.AvventuraArcade;
  if (!A) return;
  A.registra({
    id: "robot", nome: "Il Laboratorio di Robotto", icona: "🤖", desc: "Monta la parola pezzo dopo pezzo nel laboratorio di Robotto.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["costruisco", "scrivo", "leggo"], abilita: ["SI", "PA", "ME", "SC"],
    rounds: 5, riprova: true,
    /* Motore di scena (Fase 2, ondata 2): Il Laboratorio di Robotto. */
    montaScena(api) {
      return window.AvventuraScene && AvventuraScene.montaRobot ? AvventuraScene.montaRobot(api) : null;
    },
    renderRound(api) {
      const c = api.content;
      const parole = (c.paroleDaLab && c.paroleDaLab.length) ? c.paroleDaLab : c.parole;
      const word = A.shuffle(parole)[0];
      const pieces = (word.sillabe && word.sillabe.length >= 2 ? word.sillabe : String(word.testo).split("")).map(s => String(s).toUpperCase());
      const distract = A.sample(c.sillabe.filter(s => !pieces.includes(s)), 2);
      while (distract.length < 2) distract.push(["BA", "FI", "NU", "RE", "SO", "TA"].filter(s => !pieces.includes(s) && !distract.includes(s))[0] || "LU");
      const tray = A.shuffle(pieces.concat(distract));
      api.sayTarget({ kind: "word", word: word.testo });
      const img = word.img ? `<img src="${word.img}" alt="" style="width:96px;height:72px;object-fit:contain">` : "";
      api.host.innerHTML = `<div class="av-prompt">
          <h2>🤖 Il robot ha bisogno della parola</h2>
          <p>${word.testo} — tocca i pezzi nell’ordine giusto.</p>
          <button class="av-say-btn" type="button" id="avSay">🔊 Riascolta</button>
        </div>
        <div class="av-robot" id="avRobot">
          <div class="av-robot-art" aria-hidden="true">🤖</div>
          <div class="av-gears" aria-hidden="true"><span class="av-gear">⚙️</span><span class="av-gear" style="animation-direction:reverse">⚙️</span></div>
          ${img}
          <div class="av-slotrow" id="avSlots">${pieces.map((p, i) => `<div class="av-slot" data-slot="${i}" aria-label="Casella ${i + 1}"></div>`).join("")}</div>
        </div>
        <div class="av-tray" role="group" aria-label="Pezzi da montare">
          ${tray.map(p => `<button class="av-choice av-piece" type="button" data-av-choice data-piece="${p}">${p}</button>`).join("")}
        </div>`;
      const say = api.host.querySelector("#avSay");
      if (say) say.onclick = () => api.sayTarget({ kind: "word", word: word.testo });
      let slot = 0;
      api.host.querySelectorAll("[data-piece]").forEach(btn => {
        btn.onclick = () => {
          if (btn.disabled) return;
          if (slot >= pieces.length) return;
          const ok = btn.dataset.piece === pieces[slot];
          if (ok) {
            const s = api.host.querySelector(`[data-slot="${slot}"]`);
            if (s) { s.textContent = btn.dataset.piece; s.classList.add("filled", "av-ok"); }
            btn.disabled = true; btn.classList.add("av-correct");
            api.play("av-gear");
            slot++;
            if (slot >= pieces.length) {
              const robot = api.host.querySelector("#avRobot"); if (robot) robot.classList.add("av-ok");
              api.host.querySelectorAll("[data-piece]").forEach(b => { b.disabled = true; });
              api.play("av-bell");
              api.answer(true, { fiore: word.testo, messaggio: "Parola montata: " + word.testo + "!" });
            }
          } else {
            const res = api.answer(false);
            if (res === "retry") {
              btn.classList.add("av-wrong");
              api.feedback("Non è il pezzo giusto per adesso. Guarda la casella.", true);
            } else {
              api.host.querySelectorAll("[data-piece]").forEach(b => { b.disabled = true; });
              const s = api.host.querySelector(`[data-slot="${slot}"]`);
              if (s) { s.textContent = pieces[slot]; s.classList.add("filled", "av-no"); }
            }
          }
        };
      });
    }
  });
})();
