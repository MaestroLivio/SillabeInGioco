"use strict";
/* G6 · Il mercato delle parole */
(function () {
  const A = window.AvventuraArcade;
  if (!A) return;
  A.registra({
    id: "mercato", nome: "Il Mercato delle Ceste", icona: "🧺", desc: "Servi al cliente la cesta con la parola che ha chiesto.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["riconosco", "leggo"], abilita: ["PA", "SI", "PR"],
    rounds: 5,
    /* Motore di scena (Fase 2, ondata 2): Il Mercato delle Ceste. */
    montaScena(api) {
      return window.AvventuraScene && AvventuraScene.montaMercato ? AvventuraScene.montaMercato(api) : null;
    },
    renderRound(api) {
      const c = api.content;
      const pool = c.parole.filter(p => p && p.testo);
      const target = A.shuffle(pool)[0];
      const others = A.sample(pool, 3, [target.testo]).map(p => p.testo);
      while (others.length < 3) others.push(A.sample(c.sillabe, 1, [target.testo].concat(others))[0]);
      const names = A.uniq([target.testo].concat(others)).slice(0, 4);
      const opts = A.shuffle(names.map(n => pool.find(p => p.testo === n) || { testo: n, img: null, sillabe: [n] }));
      api.sayTarget({ kind: "word", word: target.testo });
      const comp = (window.MondiAvventura && api.world.compagno) || "gufo";
      api.host.innerHTML = `<div class="av-prompt">
          <h2>🏪 Il cliente aspetta la parola giusta</h2>
          <p>Ascolta e servi al banco.</p>
          <button class="av-say-btn" type="button" id="avSay">🔊 Riascolta</button>
        </div>
        <div class="av-market">
          <div class="av-customer">
            <div style="width:74px;height:74px">${window.AvventuraSprite ? AvventuraSprite.compagno(comp) : "🦉"}</div>
            <b>${target.testo}</b>
            <span style="font-size:.76rem;color:var(--ink-soft)">«Mi dai questa?»</span>
          </div>
          <div class="av-shelf" role="group" aria-label="Scaffale delle parole">
            ${opts.map(o => `<button class="av-choice av-img" type="button" data-av-choice data-val="${o.testo}">${o.img ? `<img src="${o.img}" alt="">` : ""}<span>${o.testo}</span></button>`).join("")}
          </div>
        </div>`;
      const say = api.host.querySelector("#avSay");
      if (say) say.onclick = () => api.sayTarget({ kind: "word", word: target.testo });
      api.host.querySelectorAll("[data-av-choice]").forEach(btn => {
        btn.onclick = () => {
          if (btn.dataset.val === target.testo) {
            btn.classList.add("av-correct");
            api.host.querySelectorAll("[data-av-choice]").forEach(b => { if (b !== btn) b.disabled = true; });
            api.play("av-bell");
            api.answer(true, { fiore: target.testo, messaggio: "Servito! " + target.testo });
          } else {
            btn.disabled = true;
            const res = api.answer(false);
            if (res === "retry") { btn.classList.add("av-wrong"); api.feedback("Non è quello che chiede. Riascolta.", true); }
            else { const r = api.host.querySelector(`[data-val="${target.testo}"]`); if (r) r.classList.add("av-correct"); }
          }
        };
      });
    }
  });
})();
