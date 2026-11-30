#!/usr/bin/env node
/**
 * Genera le icone Android dai PNG già presenti in icons/.
 *
 * Output in android/app/src/main/res/:
 *   mipmap-<densità>/ic_launcher.png        icona classica (Android < 8)
 *   mipmap-<densità>/ic_launcher_round.png  icona rotonda
 *   drawable-<densità>/ic_launcher_foreground.png  primo piano adattivo
 *   drawable-nodpi/splash.png               immagine della schermata di avvio
 *
 * Uso: node scripts/android/make-icons.js
 */
"use strict";

const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const ROOT = path.join(__dirname, "..", "..");
const RES = path.join(ROOT, "android", "app", "src", "main", "res");
const SRC = path.join(ROOT, "icons", "icon-512.png");

const DENSITIES = [
  { name: "mdpi", legacy: 48, foreground: 108 },
  { name: "hdpi", legacy: 72, foreground: 162 },
  { name: "xhdpi", legacy: 96, foreground: 216 },
  { name: "xxhdpi", legacy: 144, foreground: 324 },
  { name: "xxxhdpi", legacy: 192, foreground: 432 }
];

function mask(size, shape) {
  const r = Math.round(size * (shape === "round" ? 0.5 : 0.18));
  return Buffer.from(
    `<svg width="${size}" height="${size}"><rect x="0" y="0" width="${size}" height="${size}" ` +
    `rx="${r}" ry="${r}" fill="#ffffff"/></svg>`
  );
}

async function maskedIcon(size, shape) {
  return sharp(SRC)
    .resize(size, size, { fit: "cover" })
    .composite([{ input: mask(size, shape), blend: "dest-in" }])
    .png()
    .toBuffer();
}

/** Primo piano adattivo: icona al 62% su tela trasparente (zona sicura 66/108). */
async function foreground(size) {
  const inner = Math.round(size * 0.62);
  const icon = await sharp(SRC).resize(inner, inner, { fit: "cover" }).png().toBuffer();
  return sharp({
    create: { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } }
  })
    .composite([{ input: icon, left: Math.round((size - inner) / 2), top: Math.round((size - inner) / 2) }])
    .png()
    .toBuffer();
}

(async () => {
  if (!fs.existsSync(SRC)) {
    console.error("✖ manca " + path.relative(ROOT, SRC) + " (esegui prima npm run icons)");
    process.exit(1);
  }

  for (const d of DENSITIES) {
    const mipmap = path.join(RES, `mipmap-${d.name}`);
    const drawable = path.join(RES, `drawable-${d.name}`);
    fs.mkdirSync(mipmap, { recursive: true });
    fs.mkdirSync(drawable, { recursive: true });

    fs.writeFileSync(path.join(mipmap, "ic_launcher.png"), await maskedIcon(d.legacy, "square"));
    fs.writeFileSync(path.join(mipmap, "ic_launcher_round.png"), await maskedIcon(d.legacy, "round"));
    fs.writeFileSync(path.join(drawable, "ic_launcher_foreground.png"), await foreground(d.foreground));
  }

  const nodpi = path.join(RES, "drawable-nodpi");
  fs.mkdirSync(nodpi, { recursive: true });
  fs.writeFileSync(
    path.join(nodpi, "splash.png"),
    await sharp(SRC).resize(320, 320, { fit: "cover" }).png().toBuffer()
  );

  console.log("✔ icone Android generate in " + path.relative(ROOT, RES));
})().catch(err => {
  console.error("✖ " + err.message);
  process.exit(1);
});
