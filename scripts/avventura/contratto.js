#!/usr/bin/env node
/**
 * Verifica del contratto di scena (Fase 0 del piano giochi).
 * Controlla, senza browser:
 *  - animazione: clamp, lerp, easing, tween;
 *  - loop di scena: avvio, avanzamento, pausa, stop;
 *  - evidenze: normalizzazione, daTentativi, unitaRecord, ascoltatori, riepilogo.
 *
 * Uso: node scripts/avventura/contratto.js
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..", "..");
const errors = [];
const ok = (cond, msg) => { if (!cond) errors.push(msg); return !!cond; };

const sandbox = { console, Math, Date, setTimeout, clearTimeout, JSON, Object, Array, String, Number, Set, Map, RegExp, Error, Promise };
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
const run = rel => vm.runInContext(fs.readFileSync(path.join(ROOT, rel), "utf8"), sandbox, { filename: rel });

run("js/avventura/motore/anim.js");
run("js/avventura/motore/scena.js");
run("js/avventura/evidenze.js");

const A = sandbox.AvventuraAnim;
const MS = sandbox.AvventuraMotoreScena;
const E = sandbox.AvventuraEvidenze;

ok(A && MS && E, "moduli del motore non caricati");

if (A) {
  ok(A.clamp(5, 0, 3) === 3 && A.clamp(-1, 0, 3) === 0, "clamp non corretto");
  ok(A.lerp(10, 20, 0.5) === 15, "lerp non corretto");
  ok(Math.abs(A.easeOut(0.5) - 0.875) < 1e-9, "easeOut non corretto");
  ok(Math.abs(A.easeOut(0) - 0) < 1e-9 && Math.abs(A.easeOut(1) - 1) < 1e-9, "easeOut non parte/arriva");
  const tw = A.tween(0, 100, 1, A.easeOut);
  tw.avanza(0.5);
  ok(tw.valore > 50 && tw.valore < 100, "tween: valore intermedio fuori range");
  tw.avanza(0.6);
  ok(tw.fatto && tw.valore === 100, "tween: non termina al valore finale");
}

if (E) {
  const chiamate = [];
  sandbox.unitaRecord = (uid, ab, corretta, aiuto) => chiamate.push({ uid, ab, corretta, aiuto });
  const visti = [];
  const stop = E.su(e => visti.push(e));

  const r1 = E.registra({ unita: "U06", momento: "riconosco", scenaId: "eco", abilita: ["AS", "GR"], esito: "corretto", tentativi: 1 });
  ok(r1.ok === true && r1.aiuto === false, "evidenza corretta: normalizzazione errata");
  ok(chiamate.length === 2 && chiamate[0].uid === "U06" && chiamate[0].ab === "AS" && chiamate[0].corretta === true && chiamate[0].aiuto === false, "unitaRecord non chiamata per esito corretto (AS)");
  ok(chiamate.length === 2 && chiamate[1].ab === "GR" && chiamate[1].corretta === true && chiamate[1].aiuto === false, "unitaRecord non chiamata per ogni abilità dichiarata (GR)");

  E.registra({ unita: "U06", momento: "riconosco", scenaId: "eco", abilita: ["GR"], esito: "corretto-con-aiuto", tentativi: 2 });
  ok(chiamate.length === 3 && chiamate[2].ab === "GR" && chiamate[2].corretta === true && chiamate[2].aiuto === true, "unitaRecord non chiamata per esito con aiuto");

  E.registra({ unita: "U06", momento: "occhio", scenaId: "proiettore", abilita: ["VE"], esito: "errore", tentativi: 1 });
  ok(chiamate.length === 4 && chiamate[3].corretta === false && chiamate[3].aiuto === false, "unitaRecord non chiamata per esito errore");

  E.registra({ scenaId: "senza-unita", abilita: ["AS"], esito: "corretto" });
  ok(chiamate.length === 4, "unità assente: unitaRecord non deve essere chiamata");

  const dt = E.daTentativi(1, { abilita: ["AS"] });
  ok(dt.esito === "corretto" && dt.aiuto === false, "daTentativi(1) errato");
  const dt2 = E.daTentativi(3, { abilita: ["AS"] });
  ok(dt2.esito === "corretto-con-aiuto" && dt2.aiuto === true && dt2.tentativi === 3, "daTentativi(3) errato");

  ok(visti.length === 4, "ascoltatore: eventi attesi 4, ricevuti " + visti.length);
  stop();
  E.registra({ scenaId: "x", abilita: [], esito: "corretto" });
  ok(visti.length === 4, "disiscrizione ascoltatore non efficace");

  const rip = E.riepilogo();
  ok(rip.totale === 5 && rip.corretti === 3 && rip.conAiuto === 1 && rip.errori === 1, "riepilogo errato: " + JSON.stringify(rip));
  E.reset();
  ok(E.riepilogo().totale === 0, "reset non svuota lo storico");
  delete sandbox.unitaRecord;
}

function testLoop() {
  return new Promise(resolve => {
    if (!MS) return resolve();
    let frame = 0;
    const loop = MS.creaLoop({ autoAvvia: false, aggiorna() { frame++; }, disegna() {} });
    loop.avvia();
    setTimeout(() => {
      const prima = frame;
      ok(prima >= 1, "loop: nessun frame eseguito");
      loop.pausa();
      const fermo = frame;
      setTimeout(() => {
        ok(frame === fermo, "loop: frame eseguiti in pausa");
        loop.riprendi();
        setTimeout(() => {
          ok(frame > fermo, "loop: non riparte dopo la pausa");
          loop.stop();
          const finale = frame;
          setTimeout(() => {
            ok(frame === finale, "loop: frame eseguiti dopo stop");
            resolve();
          }, 40);
        }, 60);
      }, 50);
    }, 60);
  });
}

testLoop().then(() => {
  if (errors.length) {
    console.error(`✘ Contratto di scena: ${errors.length} problemi`);
    errors.forEach(e => console.error("  - " + e));
    process.exit(1);
  }
  console.log("✔ Contratto di scena: animazione, loop, evidenze e unitaRecord verificati");
});
