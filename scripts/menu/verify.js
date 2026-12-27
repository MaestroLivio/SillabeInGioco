#!/usr/bin/env node
/**
 * Verifica del menu unico «Percorsi» (leggibilità e struttura).
 * Controlla senza browser:
 *  - la home non contiene più la vecchia fisarmonica (.home-menu / .home-grid);
 *  - esiste #screen-percorsi con 6 tab e i relativi pannelli;
 *  - css/percorsi.css definisce la scala --menu-* e alza i testi dei menu;
 *  - index.html e sw.js includono css/percorsi.css e js/app/19-percorsi.js;
 *  - la cache del service worker è allineata alla versione.
 *
 * Uso: node scripts/menu/verify.js
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const errors = [];
const ok = (cond, msg) => { if (!cond) errors.push(msg); return !!cond; };
const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");

const html = read("index.html");
const percorsi = read("js/app/19-percorsi.js");
const css = read("css/percorsi.css");
const sw = read("sw.js");
const pkg = JSON.parse(read("package.json"));

ok(html.includes('id="screen-percorsi"'), "index.html: manca #screen-percorsi");
ok(html.includes('id="percorsiView"'), "index.html: manca #percorsiView");
ok(!/class="[^"]*home-menu/.test(html), "index.html: la vecchia fisarmonica .home-menu è ancora presente");
ok(!/class="[^"]*home-grid/.test(html), "index.html: la vecchia .home-grid è ancora presente");
ok(!/id="menuFrasi"|id="subFrasi"|id="menuGiochi"|id="menuStrumenti"/.test(html), "index.html: restano menu legacy della home");
ok(html.includes('id="av-nido"'), "index.html: manca il Nido #av-nido");
ok(html.includes('href="css/percorsi.css"'), "index.html: manca css/percorsi.css");
ok(html.includes('src="js/app/19-percorsi.js"'), "index.html: manca js/app/19-percorsi.js");
ok(html.includes('id="diaryAvventura"'), "index.html: manca il Diario in #screen-trophies");

const TAB_IDS = ["frasi", "parole", "unita", "viaggio", "giochi", "allenamento"];
TAB_IDS.forEach(id => {
  ok(percorsi.includes(`id: "${id}"`), `19-percorsi.js: manca la tab ${id}`);
  ok(html.includes(`p-tab-${id}`) || percorsi.includes(`p-tab-\${t.id}`) || percorsi.includes("p-tab-"), `19-percorsi.js: manca il rendering delle tab (${id})`);
});
ok(/role="tablist"/.test(percorsi), "19-percorsi.js: manca role=tablist");
ok(/aria-selected/.test(percorsi), "19-percorsi.js: manca aria-selected");
ok(/role="tabpanel"/.test(percorsi), "19-percorsi.js: manca role=tabpanel");
ok(/ArrowRight/.test(percorsi) && /ArrowLeft/.test(percorsi) && /Home/.test(percorsi) && /End/.test(percorsi), "19-percorsi.js: manca la navigazione da tastiera delle tab");
ok(percorsi.includes("sillabe.menu.v1"), "19-percorsi.js: manca lo store di preferenza sillabe.menu.v1");

["--menu-fs-title", "--menu-fs-tab", "--menu-fs-item", "--menu-fs-desc", "--menu-fs-meta", "--menu-touch"].forEach(tok =>
  ok(css.includes(tok), `percorsi.css: manca il token ${tok}`)
);
[".p-tab", ".p-panel", ".p-grid", ".p-card", ".p-card-title", ".p-card-desc", ".p-head"].forEach(sel =>
  ok(css.includes(sel), `percorsi.css: manca lo stile ${sel}`)
);
[".v-tab", ".topbar p", ".badge", ".av-game-desc", ".u-unit-state", ".trophy .td"].forEach(sel =>
  ok(css.includes(sel), `percorsi.css: manca l'adeguamento di leggibilità per ${sel}`)
);
ok(css.includes("var(--menu-fs-desc)") && css.includes("var(--menu-fs-tab)"), "percorsi.css: i menu non usano i token --menu-fs-*");
ok(/\.p-panel\[hidden\]\{display:none/.test(css), "percorsi.css: i pannelli nascosti devono avere display:none");

ok(sw.includes("css/percorsi.css"), "sw.js: manca css/percorsi.css");
ok(sw.includes("js/app/19-percorsi.js"), "sw.js: manca js/app/19-percorsi.js");
ok(sw.includes(`sillabe-v${pkg.version}-`), `sw.js: cache non aggiornata a v${pkg.version}`);
ok(pkg.version === JSON.parse(read("package-lock.json")).version, "Versioni diverse tra package.json e lockfile");
ok((pkg.scripts || {})["test:menu"] === "node scripts/menu/verify.js", "package.json: manca lo script test:menu");

/* Le schermate di lavoro restano senza scroll: la regola è ribadita in percorsi.css */
ok(/#screen-level,#screen-words,#screen-syll,#screen-exercises,#screen-tachy,#av-arcade/.test(css), "percorsi.css: manca la regola no-scroll delle schermate di lavoro");

if (errors.length) {
  console.error(`✘ Menu/Percorsi: ${errors.length} problemi`);
  errors.forEach(e => console.error("  - " + e));
  process.exit(1);
}
console.log(`✔ Menu/Percorsi: 6 tab (${TAB_IDS.join(", ")}) in #screen-percorsi, niente fisarmonica in home, token --menu-* e cache v${pkg.version}`);
