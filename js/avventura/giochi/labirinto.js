"use strict";
/* G7 · Labirinto di Lino */
(function () {
  const A = window.AvventuraArcade;
  if (!A) return;
  A.registra({
    id: "labirinto", nome: "Il Rifugio di Pungo", icona: "🌀", desc: "Apri la porta-albero giusta nel bosco di Pungo per trovare il rifugio.",
    mondi: ["A", "B", "C", "D", "E", "F"], momenti: ["leggo", "verifica", "ascolto"], abilita: ["PA", "FR", "ME", "VE"],
    rounds: 5,
    /* Motore di scena (Fase 2, ondata 2): Il Rifugio di Pungo. */
    montaScena(api) {
      return window.AvventuraScene && AvventuraScene.montaLabirinto ? AvventuraScene.montaLabirinto(api) : null;
    },
    renderRound(api) {
      const c = api.content;
      const pool = c.parole.filter(p => p && p.testo);
      const usePhrase = c.frasi.length && api.round >= 3;
      if (usePhrase) {
        const f = A.shuffle(c.frasi)[0];
        const words = (f.parole && f.parole.length ? f.parole : String(f.testo).split(/\s+/)).map(w => String(w).toLowerCase());
        const optWords = A.shuffle(words)[0];
        const f2 = A.sample(c.frasi, 1, [f.testo])[0] || f;
        const other = (f2.parole && f2.parole.find(w => !words.includes(String(w).toLowerCase()))) || "sole";
        const opts = A.shuffle([optWords, String(other).toLowerCase()]);
        const said = { kind: "phrase", frase: f };
        api.sayTarget(said);
        api.host.innerHTML = `<div class="av-prompt"><h2>🌀 Labirinto delle frasi</h2><p>Quale parola è nella frase che senti?</p><button class="av-say-btn" type="button" id="avSay">🔊 Riascolta la frase</button></div>
          <div class="av-labyrinth"><div class="av-lab-doors" role="group" aria-label="Porte">
            ${opts.map(o => `<button class="av-choice av-door" type="button" data-av-choice data-val="${o}">${o.toUpperCase()}</button>`).join("")}
          </div></div>`;
        const say = api.host.querySelector("#avSay"); if (say) say.onclick = () => api.sayTarget(said);
        api.host.querySelectorAll("[data-av-choice]").forEach(btn => {
          btn.onclick = () => {
            if (btn.dataset.val === optWords) {
              btn.classList.add("av-correct"); api.host.querySelectorAll("[data-av-choice]").forEach(b => { if (b !== btn) b.disabled = true; });
              api.play("av-door"); api.answer(true, { messaggio: "Porta aperta!" });
            } else {
              btn.disabled = true; const res = api.answer(false);
              if (res === "retry") { btn.classList.add("av-wrong"); api.feedback("Muro dipinto! Riascolta e riprova.", true); }
              else { const r = api.host.querySelector(`[data-val="${optWords}"]`); if (r) r.classList.add("av-correct"); }
            }
          };
        });
        return;
      }
      const target = A.shuffle(pool)[0];
      const other = A.sample(pool, 1, [target.testo])[0] || { testo: "CASA" };
      const opts = A.shuffle([target, other]);
      const said = { kind: "word", word: target.testo };
      api.sayTarget(said);
      api.host.innerHTML = `<div class="av-prompt"><h2>🌀 Il labirinto di Lino</h2><p>Ascolta la parola e apri la porta giusta.</p><button class="av-say-btn" type="button" id="avSay">🔊 Riascolta</button></div>
        <div class="av-labyrinth">
          <div style="font-size:2.2rem" aria-hidden="true">🐻</div>
          <div class="av-lab-doors" role="group" aria-label="Porte del labirinto">
            ${opts.map(o => `<button class="av-choice av-door" type="button" data-av-choice data-val="${o.testo}">${o.img ? `<img src="${o.img}" alt="" style="width:58px;height:44px;object-fit:contain;display:block;margin:0 auto 4px">` : "🚪"}<span>${o.testo}</span></button>`).join("")}
          </div>
        </div>`;
      const say = api.host.querySelector("#avSay"); if (say) say.onclick = () => api.sayTarget(said);
      api.host.querySelectorAll("[data-av-choice]").forEach(btn => {
        btn.onclick = () => {
          if (btn.dataset.val === target.testo) {
            btn.classList.add("av-correct"); api.host.querySelectorAll("[data-av-choice]").forEach(b => { if (b !== btn) b.disabled = true; });
            api.play("av-door"); api.answer(true, { fiore: target.testo, messaggio: "Porta aperta! " + target.testo });
          } else {
            btn.disabled = true; const res = api.answer(false);
            if (res === "retry") { btn.classList.add("av-wrong"); api.feedback("Porta chiusa. Riascolta e riprova.", true); }
            else { const r = api.host.querySelector(`[data-val="${target.testo}"]`); if (r) r.classList.add("av-correct"); }
          }
        };
      });
    }
  });
})();
