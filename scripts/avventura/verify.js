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
run("js/avventura/motore/anim.js");
run("js/avventura/motore/scena.js");
run("js/avventura/evidenze.js");
run("js/avventura/arcade-core.js");
run("js/avventura/scene/registro.js");
run("js/avventura/scene/corsa.js");
run("js/avventura/scene/pesca.js");
run("js/avventura/scene/giardino.js");
run("js/avventura/scene/robot.js");
run("js/avventura/scene/bolle.js");
run("js/avventura/scene/mercato.js");
run("js/avventura/scene/labirinto.js");
run("js/avventura/scene/astronave.js");
run("js/avventura/scene/officina.js");
run("js/avventura/scene/eco.js");
run("js/avventura/scene/proiettore.js");
run("js/avventura/scene/archetipi.js");
run("js/avventura/attivita.js");
ATTESI.forEach(id => {
  const f = "js/avventura/giochi/" + FILE_GIOCHI[id];
  ok(fs.existsSync(path.join(ROOT, f)), `manca ${f}`);
  if (fs.existsSync(path.join(ROOT, f))) run(f);
});
run("js/avventura/percorso.js");

const Arcade = sandbox.AvventuraArcade;
const Mondi = sandbox.MondiAvventura;
const UA = sandbox.UnitaApprendimento;
const Scene = sandbox.AvventuraScene;
const Percorso = sandbox.AvventuraPercorso;
const Attivita = sandbox.AvventuraAttivita;

/* Gli 11 archetipi del piano (§7.4, §12.1): Eco, Lanterna, Treno, Tamburo,
   Ponte, Memory, Telaio, Proiettore, Teatro, Sfida, Lanterna del Ricordo. */
const ARCHETIPI = ["eco", "lanterna", "treno", "tamburo", "ponte", "memory", "telaio", "proiettore", "teatro", "sfida", "ricordo"];
const FILE_SCENE = {
  corsa: "corsa.js", pesca: "pesca.js", giardino: "giardino.js", robot: "robot.js", bolle: "bolle.js",
  mercato: "mercato.js", labirinto: "labirinto.js", astronave: "astronave.js", officina: "officina.js",
  eco: "eco.js", proiettore: "proiettore.js",
  lanterna: "archetipi.js", treno: "archetipi.js", tamburo: "archetipi.js", ponte: "archetipi.js",
  memory: "archetipi.js", telaio: "archetipi.js", teatro: "archetipi.js", sfida: "archetipi.js", ricordo: "eco.js"
};

/* Scene del motore (Fase 0–2): registro, vertical slice, evidenze. */
const SCENE_MOTORE = ["corsa", "pesca", "giardino", "robot", "bolle", "mercato", "labirinto", "astronave", "officina", "fotogramma"];
const SCENE_MONTA = { giardino: "montaGiardino", robot: "montaRobot", bolle: "montaBolle", mercato: "montaMercato", labirinto: "montaLabirinto", astronave: "montaAstronave", officina: "montaOfficina" };
ok(Scene && ["corsa", "pesca", "giardino", "robot", "bolle", "mercato", "labirinto", "astronave", "officina", "eco", "proiettore", "ricordo"].every(id => Scene.get(id)), "scene attese mancanti nel registro");
ok(Scene && ARCHETIPI.length === 11 && ARCHETIPI.every(id => Scene.get(id)), `archetipi registrati: attesi 11 (${ARCHETIPI.join(", ")})`);
ARCHETIPI.forEach(id => ok(Scene && Scene.get(id) && typeof Scene.get(id).monta === "function", `archetipo ${id}: monta mancante`));
ok(Scene && Scene.get("eco") && typeof Scene.get("eco").monta === "function", "scena eco: monta mancante");
ok(Scene && Scene.get("proiettore") && typeof Scene.get("proiettore").monta === "function", "scena proiettore: monta mancante");
/* Ogni scena dichiara mondi, momenti, abilità, contenuti e accessibilità. */
if (Scene) {
  Scene.lista().forEach(s => {
    ok(Array.isArray(s.mondi) && s.mondi.length, `scena ${s.id}: mondi mancanti`);
    ok(Array.isArray(s.momenti) && s.momenti.length, `scena ${s.id}: momenti mancanti`);
    ok(Array.isArray(s.abilita) && s.abilita.length, `scena ${s.id}: abilità mancanti`);
    ok(Array.isArray(s.contenuti) && s.contenuti.length, `scena ${s.id}: contenuti mancanti`);
    ok(s.a11y && typeof s.a11y === "object" && s.a11y.specchio && s.a11y.tastiera && s.a11y.riduciAnimazioni, `scena ${s.id}: metadati a11y mancanti`);
    ok(typeof s.monta === "function", `scena ${s.id}: monta mancante`);
  });
  ok(Scene.ORDINE.length >= 20, `scene registrate: ${Scene.ORDINE.length}, attese ≥ 20 (10 giochi + 11 archetipi, con eco/proiettore/ricordo condivisi)`);
}
if (Attivita) {
  ["apriPrimaParola", "apriParola", "apriFrasi", "apriScrittura", "apriViaggioUnita", "apriEsercizi", "apriSuoni", "apriStoria", "apriTachitoscopio", "apriProvaCapitolo"].forEach(fn =>
    ok(typeof Attivita[fn] === "function", `attivita: manca ${fn}`));
}
ok(Scene && typeof Scene.montaCorsa === "function", "scena corsa: montaCorsa mancante");
ok(Scene && typeof Scene.montaPesca === "function", "scena pesca: montaPesca mancante");
ok(Scene && typeof Scene.montaFotogramma === "function", "scena fotogramma: montaFotogramma mancante");
Object.keys(SCENE_MONTA).forEach(id => ok(Scene && typeof Scene[SCENE_MONTA[id]] === "function", `scena ${id}: ${SCENE_MONTA[id]} mancante`));
if (Arcade && Scene) {
  SCENE_MOTORE.forEach(id => ok(typeof (Arcade.GIOCHI[id] || {}).montaScena === "function", `gioco ${id}: montaScena mancante`));
  const perUnita = Scene.compatibili("U01", "ascolto", true);
  ok(perUnita.some(s => s.id === "eco"), "U01/ascolto: la scena eco non risulta compatibile");
  const perOcchio = Scene.compatibili("U01", "occhio", true);
  ok(perOcchio.some(s => s.id === "proiettore"), "U01/occhio: la scena proiettore non risulta compatibile");
}

/* Percorso (Fase 1): ogni capitolo U01–U20 ha luogo, oggetto, battuta,
   missioni per ogni momento e una scena compatibile per ciascuna. */
if (Percorso && UA) {
  ok(Object.keys(Percorso.CAPITOLI).length === 20, `capitoli: ${Object.keys(Percorso.CAPITOLI).length}, attesi 20`);
  let sceneTot = 0;
  UA.UNITA_APP.forEach(u => {
    const cap = Percorso.capitolo(u.id);
    ok(cap && cap.luogo && cap.oggetto && cap.battuta && cap.icona, `capitolo ${u.id}: dati narrativi incompleti`);
    const lista = Percorso.missioni(u.id);
    ok(lista.length === u.momenti.length, `unità ${u.id}: missioni ${lista.length}, momenti ${u.momenti.length}`);
    let haScena = false;
    lista.forEach(m => {
      const sc = m.scena;
      if (!ok(sc && sc.tipo && sc.id && sc.nome, `unità ${u.id} momento ${m.id}: nessuna scena`)) return;
      if (sc.tipo === "scena") haScena = true;
      ok(!sc.momenti || sc.momenti.includes(m.id), `unità ${u.id} momento ${m.id}: la scena ${sc.id} non dichiara questo momento`);
      ok(!sc.mondi || sc.mondi.includes(u.fase), `unità ${u.id} momento ${m.id}: la scena ${sc.id} non dichiara la fase ${u.fase}`);
      if (sc.tipo === "scena") ok(Scene && Scene.get(sc.id), `unità ${u.id} momento ${m.id}: scena ${sc.id} assente dal registro`);
      sceneTot++;
    });
    ok(haScena, `unità ${u.id}: nessuna missione con scena del motore`);
    const s = Percorso.sigilli(u.id);
    const obb = u.momenti.filter(mid => { const info = UA.MOMENTI.find(x => x.id === mid); return info && info.obbligatorio; }).length;
    ok(s.tot === obb && s.tot >= 3, `unità ${u.id}: sigilli ${s.tot}, attesi ${obb} (≥3)`);
    ok(Percorso.prossimaMissione(u.id) && Percorso.prossimaMissione(u.id).id, `unità ${u.id}: prossima missione mancante`);
  });
  ok(sceneTot >= 110, `percorso: missioni mappate ${sceneTot}, attese ≥110`);
  ok(typeof Percorso.apriMissione === "function" && typeof Percorso.continua === "function" && typeof Percorso.apriLanterna === "function", "percorso: API di avvio mancanti");
  ok(typeof Percorso.renderCapitolo === "function" && Percorso.renderCapitolo.length === 2, "percorso: renderCapitolo non pronta");
  const htmlCap = Percorso.htmlMissioni("U04");
  ok(htmlCap.includes("Stagno degli Specchi") && htmlCap.includes("cap-mission") && htmlCap.includes("cap-seals"), "percorso: pagina del capitolo incompleta");
}
ok(sandbox.AvventuraEvidenze && typeof sandbox.AvventuraEvidenze.registra === "function", "AvventuraEvidenze non caricato");
ok(sandbox.AvventuraMotoreScena && typeof sandbox.AvventuraMotoreScena.creaLoop === "function", "motore scena non caricato");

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
/* Copertura momenti: per ogni unità e ogni suo momento esiste almeno una
   scena del motore compatibile (momento dichiarato + mondo della fase). */
if (UA && Scene) {
  UA.UNITA_APP.forEach(u => {
    u.momenti.forEach(m => {
      const sc = Scene.compatibili(u.id, m, true);
      ok(sc.some(s => s.momenti.includes(m) && s.mondi.includes(u.fase)), `unità ${u.id} momento ${m}: nessuna scena compatibile`);
    });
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
const NUOVI = [
  "motore/anim", "motore/scena", "motore/feedback", "motore/a11y", "motore/disegno",
  "evidenze", "percorso", "scene/registro", "scene/corsa", "scene/pesca", "scene/giardino", "scene/robot",
  "scene/bolle", "scene/mercato", "scene/labirinto", "scene/astronave", "scene/officina", "scene/eco", "scene/proiettore",
  "scene/archetipi", "attivita"
];
["store", "mondi", "sprite", "audio", "feedback", "ambient", "arcade-core", "ui", "avventura"].forEach(n =>
  ok(html.includes(`js/avventura/${n}.js`), `index.html: manca js/avventura/${n}.js`)
);
NUOVI.forEach(n => ok(html.includes(`js/avventura/${n}.js`), `index.html: manca js/avventura/${n}.js`));
ATTESI.forEach(id => ok(html.includes(`js/avventura/giochi/${FILE_GIOCHI[id]}`), `index.html: manca il gioco ${id}`));

const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
ok(sw.includes("css/avventura.css"), "sw.js: manca css/avventura.css");
["store", "mondi", "sprite", "audio", "feedback", "ambient", "arcade-core", "ui", "avventura"].forEach(n =>
  ok(sw.includes(`js/avventura/${n}.js`), `sw.js: manca js/avventura/${n}.js`)
);
NUOVI.forEach(n => ok(sw.includes(`js/avventura/${n}.js`), `sw.js: manca js/avventura/${n}.js`));
ATTESI.forEach(id => ok(sw.includes(`js/avventura/giochi/${FILE_GIOCHI[id]}`), `sw.js: manca il gioco ${id}`));
ok(sw.includes(`sillabe-v${require("../../package.json").version}-`), "sw.js: cache non aggiornata");

/* Offline: i file del motore e delle scene non devono contenere URL remote. */
NUOVI.concat(["motore/feedback", "motore/a11y", "motore/disegno"]).forEach(n => {
  const f = path.join(ROOT, "js/avventura/" + n + ".js");
  if (!fs.existsSync(f)) return;
  const src = fs.readFileSync(f, "utf8");
  ok(!/https?:\/\//.test(src), `${n}.js: contiene un URL remoto`);
});

/* Contratto di evidenze: ogni scena lo chiama (direttamente o via api/esitoScena). */
const fontiScene = new Set(Object.values(FILE_SCENE));
fontiScene.forEach(file => {
  const f = path.join(ROOT, "js/avventura/scene/" + file);
  if (!fs.existsSync(f)) { ok(false, `file scena mancante: ${file}`); return; }
  const src = fs.readFileSync(f, "utf8");
  ok(/ctx\.evidenzia\s*\(|api\.evidenza\s*\(|api\.esitoScena\s*\(|evidenzaScena\s*\(/.test(src), `scena ${file}: non chiama il contratto di evidenze`);
  ok(!/https?:\/\//.test(src), `scene/${file}: contiene un URL remoto`);
});
ATTESI.forEach(id => {
  const f = path.join(ROOT, "js/avventura/giochi/" + FILE_GIOCHI[id]);
  const src = fs.readFileSync(f, "utf8");
  ok(/montaScena|renderRound/.test(src), `gioco ${id}: né montaScena né renderRound`);
  ok(!/https?:\/\//.test(src), `giochi/${FILE_GIOCHI[id]}: contiene un URL remoto`);
});

/* Schermate storiche: flag legacy e pulsante «Gioca nella Valle». */
["level", "words", "syll", "exercises", "tachy", "stories", "viaggio"].forEach(sid => {
  const re = new RegExp(`<section id="screen-${sid}"[^>]*data-legacy="true"`);
  ok(re.test(html), `index.html: #screen-${sid} non dichiara data-legacy="true"`);
});
ok(/data-gioca-valle="frasi"/.test(html) && /data-gioca-valle="prima-parola"/.test(html) && /data-gioca-valle="parole"/.test(html), "index.html: mancano i pulsanti «Gioca nella Valle»");
ok(/data-gioca-valle="esercizi"/.test(html) && /data-gioca-valle="storie"/.test(html) && /data-gioca-valle="tachy"/.test(html), "index.html: mancano i pulsanti «Gioca nella Valle» per esercizi, storie e tachitoscopio");
ok(html.includes('id="screen-percorsi"'), "index.html: manca la schermata Percorsi (#screen-percorsi)");
ok(html.includes("js/app/19-percorsi.js"), "index.html: manca js/app/19-percorsi.js");
const percorsiSrc = fs.readFileSync(path.join(ROOT, "js/app/19-percorsi.js"), "utf8");
ok(/AvventuraAttivita/.test(percorsiSrc), "19-percorsi.js: le voci principali non aprono le scene della Valle");
ok(/av-treno-slots|av-telaio-slots|av-memory-grid|av-teatro-line/.test(fs.readFileSync(path.join(ROOT, "css/avventura.css"), "utf8")), "css/avventura.css: mancano gli stili degli archetipi Fase 3");

if (errors.length) {
  console.error(`✘ Avventura: ${errors.length} problemi`);
  errors.forEach(e => console.error("  - " + e));
  process.exit(1);
}
console.log(`✔ Avventura: ${Arcade.ORDINE.length} giochi arcade, ${ARCHETIPI.length} archetipi, ${Scene ? Scene.ORDINE.length : 0} scene, ${Mondi ? Mondi.LISTA.length : 0} mondi, ${UA ? UA.UNITA_APP.length : 0} unità coperte, momenti coperti, evidenze e offline verificati`);
