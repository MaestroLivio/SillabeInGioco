#!/usr/bin/env node
/**
 * Verifica offline delle scene Avventura (piano §7.5 e §12.1).
 * Controlla senza browser:
 *  - nessun file in js/avventura/ contiene URL remoti (http/https);
 *  - tutti i file di scena, motore e attività sono precache in sw.js;
 *  - index.html carica tutti i moduli del motore, delle scene e delle attività;
 *  - la cache del service worker è aggiornata alla versione del pacchetto.
 *
 * Uso: node scripts/avventura/offline.js
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const errors = [];
const ok = (cond, msg) => { if (!cond) errors.push(msg); return !!cond; };

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    if (name.startsWith("._")) continue;
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isDirectory()) walk(full, out);
    else if (/\.(js|css)$/.test(name)) out.push(full);
  }
  return out;
}

const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));

const files = walk(path.join(ROOT, "js/avventura"));
files.forEach(f => {
  const rel = path.relative(ROOT, f).split(path.sep).join("/");
  const src = fs.readFileSync(f, "utf8");
  /* I namespace XML/SVG (http://www.w3.org/...) non sono richieste di rete. */
  const remoti = (src.match(/https?:\/\/[^\s"'<>)]+/g) || []).filter(u => !/^https?:\/\/www\.w3\.org\//.test(u));
  ok(remoti.length === 0, `${rel}: contiene un URL remoto (${remoti[0] || ""})`);
  ok(sw.includes(`./${rel}`), `sw.js: manca ${rel} nel precache`);
  if (/\/scene\/(?!registro)/.test(rel)) ok(html.includes(`src="${rel}"`), `index.html: manca ${rel}`);
});
ok(/css\/avventura\.css/.test(sw) && sw.includes("./css/avventura.css"), "sw.js: manca ./css/avventura.css");
ok(sw.includes(`const CACHE = "sillabe-v${pkg.version}-`), `sw.js: cache non allineata alla versione ${pkg.version}`);
["motore/anim.js", "motore/scena.js", "motore/a11y.js", "motore/disegno.js", "motore/feedback.js", "evidenze.js", "attivita.js", "percorso.js"].forEach(rel =>
  ok(html.includes(`js/avventura/${rel}`), `index.html: manca js/avventura/${rel}`)
);
ok(files.length >= 30, `file js/avventura attesi ≥ 30, trovati ${files.length}`);

if (errors.length) {
  console.error(`✘ Offline Avventura: ${errors.length} problemi`);
  errors.forEach(e => console.error("  - " + e));
  process.exit(1);
}
console.log(`✔ Offline Avventura: ${files.length} file locali, zero URL remoti, precache completa (${pkg.version})`);
