#!/usr/bin/env node
/**
 * Verifica del budget asset dell'Avventura (piano §7.5, §8.3, §12.1).
 * Controlla senza browser:
 *  - peso del motore, delle scene, dei giochi e del CSS Avventura;
 *  - nessun URL remoto nei file di scena;
 *  - i riferimenti locali statici (illustrations/..., audio/...) esistono.
 *
 * Uso: node scripts/avventura/asset-budget.js
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const errors = [];
const ok = (cond, msg) => { if (!cond) errors.push(msg); return !!cond; };

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    if (name.startsWith("._")) continue;
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isDirectory()) walk(full, out);
    else if (/\.(js|css)$/.test(name)) out.push(full);
  }
  return out;
}
const kb = n => Math.round((n / 1024) * 10) / 10;
const size = f => fs.statSync(f).size;

const motore = walk(path.join(ROOT, "js/avventura/motore"));
const scene = walk(path.join(ROOT, "js/avventura/scene"));
const giochi = walk(path.join(ROOT, "js/avventura/giochi"));
const tutti = walk(path.join(ROOT, "js/avventura"));

const pesoMotore = motore.reduce((a, f) => a + size(f), 0);
const pesoScene = scene.reduce((a, f) => a + size(f), 0);
const pesoGiochi = giochi.reduce((a, f) => a + size(f), 0);
const pesoTotale = tutti.reduce((a, f) => a + size(f), 0);
const cssFile = path.join(ROOT, "css/avventura.css");
const pesoCss = fs.existsSync(cssFile) ? size(cssFile) : 0;

/* Budget (raw, prudenti rispetto ai limiti del piano espressi in minificato). */
ok(pesoMotore / 1024 <= 64, `motore troppo pesante: ${kb(pesoMotore)} KB (budget 64 KB raw)`);
ok(scene.every(f => size(f) / 1024 <= 600), `scena oltre 600 KB: ${scene.filter(f => size(f) / 1024 > 600).map(f => path.basename(f)).join(", ")}`);
ok(pesoScene / 1024 <= 700, `scene troppo pesanti: ${kb(pesoScene)} KB (budget 700 KB raw)`);
ok(pesoGiochi / 1024 <= 200, `giochi troppo pesanti: ${kb(pesoGiochi)} KB (budget 200 KB raw)`);
ok(pesoTotale / 1024 <= 1200, `js/avventura troppo pesante: ${kb(pesoTotale)} KB (budget 1200 KB raw)`);
ok(pesoCss / 1024 <= 160, `css/avventura.css troppo pesante: ${kb(pesoCss)} KB (budget 160 KB raw)`);

/* Riferimenti locali statici e nessun URL remoto. */
const rifLocali = new Set();
tutti.forEach(f => {
  const src = fs.readFileSync(f, "utf8");
  const remoto = (src.match(/https?:\/\/[^\s"'<>)]+/g) || []).filter(u => !/^https?:\/\/www\.w3\.org\//.test(u));
  ok(remoto.length === 0, `${path.relative(ROOT, f)}: URL remoto (${remoto[0] || ""})`);
  for (const m of src.matchAll(/["'`]((?:illustrations|audio|icons)\/[A-Za-z0-9_./-]+\.(?:png|svg|jpg|mp3|json))["'`]/g)) {
    rifLocali.add(m[1]);
  }
});
let mancanti = 0;
rifLocali.forEach(rel => {
  if (!fs.existsSync(path.join(ROOT, rel))) { mancanti++; errors.push(`asset locale mancante: ${rel}`); }
});
ok(mancanti === 0, `asset locali mancanti: ${mancanti}`);
/* Le illustrazioni delle scene devono essere tra quelle dichiarate nel precache. */
const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
ok(sw.includes("illustrations/${String(i + 1)"), "sw.js: manca il precache delle illustrazioni");

if (errors.length) {
  console.error(`✘ Budget asset Avventura: ${errors.length} problemi`);
  errors.forEach(e => console.error("  - " + e));
  process.exit(1);
}
console.log(`✔ Budget asset Avventura: motore ${kb(pesoMotore)} KB · scene ${kb(pesoScene)} KB · giochi ${kb(pesoGiochi)} KB · css ${kb(pesoCss)} KB · ${rifLocali.size} riferimenti locali verificati`);
