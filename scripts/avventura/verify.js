#!/usr/bin/env node
/**
 * Verifica dell'Avventura (Lino e la Valle delle Sillabe).
 * Controlla, senza browser:
 *  - i 10 giochi arcade sono registrati con i metadati minimi;
 *  - ogni unità di apprendimento ha almeno un gioco compatibile con il primo momento;
 *  - i file nuovi sono elencati in index.html e in sw.js;
 *  - la mappa dei mondi copre tutte e 6 le fasi.
 *
 * Uso: node scripts/avventura/verify.js
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..", "..");
const errors = [];
const ok = (cond, msg) => { if (!cond) errors.push(msg); return !!cond; };

const ATTESI = ["corsa", "pesca", "giardino", "robot", "bolle", "mercato", "labirinto", "astronave", "officina", "fotogramma"];
const FILE_GIOCHI = {
  corsa: "corsa.js", pesca: "pesca.js", giardino: "giardino.js", robot: "robot.js", bolle: "bolle.js",
  mercato: "mercato.js", labirinto: "labirinto.js", astronave: "astronave.js", officina: "officina.js", fotogramma: "fotogramma.js"
};

/* Sandbox minima: niente DOM, solo il necessario per registrare i giochi. */
const sandbox = { console, Math, Date, setTimeout, clearTimeout, JSON, Object, Array, String, Number, Set, Map, RegExp, Error, Promise };
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
const run = rel => vm.runInContext(fs.readFileSync(path.join(ROOT, rel), "utf8"), sandbox, { filename: rel });

run("js/unita-apprendimento.js");
run("js/avventura/mondi.js");
run("js/avventura/arcade-core.js");
ATTESI.forEach(id => {
  const f = "js/avventura/giochi/" + FILE_GIOCHI[id];
  ok(fs.existsSync(path.join(ROOT, f)), `manca ${f}`);
  if (fs.existsSync(path.join(ROOT, f))) run(f);
});

const Arcade = sandbox.AvventuraArcade;
const Mondi = sandbox.MondiAvventura;
const UA = sandbox.UnitaApprendimento;

ok(Arcade && Arcade.ORDINE.length === 10, `giochi registrati: ${Arcade ? Arcade.ORDINE.length : 0}, attesi 10`);
ATTESI.forEach(id => {
  const g = Arcade && Arcade.GIOCHI[id];
  if (!ok(g, `gioco ${id} non registrato`)) return;
  ok(g.nome && g.icona && g.desc, `gioco ${id}: metadati incompleti`);
  ok(Array.isArray(g.momenti) && g.momenti.length, `gioco ${id}: momenti mancanti`);
  ok(Array.isArray(g.abilita) && g.abilita.length, `gioco ${id}: abilità mancanti`);
  ok(Number(g.rounds) >= 3, `gioco ${id}: round non plausibili`);
  ok(typeof g.renderRound === "function", `gioco ${id}: renderRound mancante`);
});

if (UA && Arcade) {
  UA.UNITA_APP.forEach(u => {
    const mom = u.momenti && u.momenti[0];
    const lista = Arcade.giochiPer(u.id, mom, true);
    ok(lista.length >= 1, `unità ${u.id}: nessun gioco compatibile con il momento ${mom}`);
  });
}
if (Mondi) {
  ok(Mondi.LISTA.length === 6, `mondi: ${Mondi.LISTA.length}, attesi 6`);
  ["A", "B", "C", "D", "E", "F"].forEach(f => ok(Mondi.perFase(f).id === f, `mondo per fase ${f} errato`));
}

const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
ok(html.includes('css/avventura.css'), "index.html: manca css/avventura.css");
ok(html.includes('id="av-nido"'), "index.html: manca il Nido (#av-nido)");
ok(html.includes('id="screen-avventura"'), "index.html: manca la schermata mappa (#screen-avventura)");
["store", "mondi", "sprite", "audio", "feedback", "ambient", "arcade-core", "ui", "avventura"].forEach(n =>
  ok(html.includes(`js/avventura/${n}.js`), `index.html: manca js/avventura/${n}.js`)
);
ATTESI.forEach(id => ok(html.includes(`js/avventura/giochi/${FILE_GIOCHI[id]}`), `index.html: manca il gioco ${id}`));

const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
ok(sw.includes("css/avventura.css"), "sw.js: manca css/avventura.css");
["store", "mondi", "sprite", "audio", "feedback", "ambient", "arcade-core", "ui", "avventura"].forEach(n =>
  ok(sw.includes(`js/avventura/${n}.js`), `sw.js: manca js/avventura/${n}.js`)
);
ATTESI.forEach(id => ok(sw.includes(`js/avventura/giochi/${FILE_GIOCHI[id]}`), `sw.js: manca il gioco ${id}`));
ok(/sillabe-v2\.17\.0-/.test(sw), "sw.js: la cache non è stata aggiornata a v2.17.0");
ok(html.includes('id="screen-percorsi"'), "index.html: manca la schermata Percorsi (#screen-percorsi)");
ok(html.includes("js/app/19-percorsi.js"), "index.html: manca js/app/19-percorsi.js");

if (errors.length) {
  console.error(`✘ Avventura: ${errors.length} problemi`);
  errors.forEach(e => console.error("  - " + e));
  process.exit(1);
}
console.log(`✔ Avventura: ${Arcade.ORDINE.length} giochi arcade, ${Mondi ? Mondi.LISTA.length : 0} mondi, ${UA ? UA.UNITA_APP.length : 0} unità coperte, asset in index.html e sw.js`);
