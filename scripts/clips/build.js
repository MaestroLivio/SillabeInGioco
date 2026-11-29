#!/usr/bin/env node
"use strict";
/**
 * Registra le voci delle clip «spiega» e «riepiloga» del viaggio delle sillabe.
 *
 * La voce è quella di VoiceStudio, SEMPRE in italiano: `language` è impostato
 * esplicitamente ("Italian") e non lasciato in automatico, altrimenti il motore
 * userebbe la lingua salvata nel profilo o l'auto-detect.
 *
 * Uso:
 *   node scripts/clips/build.js                 # tutte le clip mancanti
 *   node scripts/clips/build.js --force         # riscrive anche quelle presenti
 *   node scripts/clips/build.js --only=spiega-treno
 *   node scripts/clips/build.js --filtro=lezioni # solo le lezioni didattiche
 *
 * Il motore genera una voce alla volta (un solo worker GPU): le richieste
 * respinte con «pool saturo» vengono ritentate dopo l'attesa indicata.
 *
 * Scrive audio/clips/<id>.mp3 e audio/clips/manifest.json (durata misurata
 * con ffprobe: le scene della clip si aprono sul tempo vero della voce).
 */
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "..", "..");
const OUT = path.join(ROOT, "audio", "clips");
const DATA = require(path.join(ROOT, "js", "viaggio-clips.js"));

const ENDPOINT = process.env.VOICESTUDIO_URL || "http://localhost:3900";
const VOICE = process.env.VOICESTUDIO_VOICE || "069fdce1"; // VOCE CHR-05 Nora
const VOICE_NAME = "VoiceStudio · VOCE CHR-05 Nora";
const LANGUAGE = "Italian";   // mai "Auto": la voce deve essere italiana
const SPEED = 0.95;

const args = process.argv.slice(2);
const FORCE = args.includes("--force");
const ONLY = (args.find(a => a.startsWith("--only=")) || "").split("=")[1] || "";
const FILTRO = (args.find(a => a.startsWith("--filtro=")) || "").split("=")[1] || "";
const RETRY = 6;

function log(msg) { process.stdout.write(msg + "\n"); }

function probe(file) {
  const out = execFileSync("ffprobe", [
    "-v", "error", "-show_entries", "format=duration,format_name",
    "-of", "default=nw=1:nk=1", file
  ], { encoding: "utf8" }).trim().split("\n");
  const [format, duration] = out;
  return { format, durata: Number(duration) };
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function synth(clip) {
  const body = {
    model: "tts-1",
    voice: VOICE,
    input: clip.voce,
    language: LANGUAGE,
    response_format: "mp3",
    speed: SPEED
  };
  let res = null;
  for (let tentativo = 1; tentativo <= RETRY; tentativo++) {
    res = await fetch(ENDPOINT + "/v1/audio/speech", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    if (res.ok) break;
    const text = await res.text();
    const attesa = Number((text.match(/about (\d+)s/) || [])[1] || 0);
    if (res.status === 429 && tentativo < RETRY) {
      log(`pool saturo, riprovo tra ${attesa || 10}s`);
      await sleep((attesa || 10) * 1000 + 500);
      continue;
    }
    throw new Error(`VoiceStudio ${res.status}: ${text.slice(0, 400)}`);
  }
  const type = res.headers.get("content-type") || "";
  if (!/audio|octet-stream/.test(type)) {
    const text = await res.text();
    throw new Error(`Risposta non audio (${type}): ${text.slice(0, 300)}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 2000) throw new Error(`Audio troppo corto (${buf.length} byte)`);
  return buf;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  let ok = 0, skip = 0, fail = 0;
  const manifestPath = path.join(OUT, "manifest.json");
  let manifest = {};
  try { manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")); } catch (e) { manifest = {}; }

  for (const clip of DATA.CLIPS) {
    if (ONLY && clip.id !== ONLY) continue;
    if (FILTRO === "lezioni" && clip.tipo !== "lezione") continue;
    if (FILTRO === "spiegazioni" && clip.tipo === "lezione") continue;
    const file = path.join(OUT, clip.id + ".mp3");
    if (!FORCE && fs.existsSync(file)) {
      try {
        const info = probe(file);
        if (info.format === "mp3" && info.durata > 1) {
          manifest[clip.id] = { file: "audio/clips/" + clip.id + ".mp3", durata: Number(info.durata.toFixed(2)), lingua: LANGUAGE, voce: VOICE_NAME };
          skip++;
          log(`· già presente ${clip.id} (${info.durata.toFixed(1)}s)`);
          continue;
        }
      } catch (e) { /* file rotto: si rifà */ }
    }
    process.stdout.write(`→ ${clip.id} … `);
    try {
      const buf = await synth(clip);
      fs.writeFileSync(file, buf);
      const info = probe(file);
      if (info.format !== "mp3" || !(info.durata > 1)) throw new Error("file non valido");
      manifest[clip.id] = { file: "audio/clips/" + clip.id + ".mp3", durata: Number(info.durata.toFixed(2)), lingua: LANGUAGE, voce: VOICE_NAME };
      fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
      ok++;
      log(`ok ${info.durata.toFixed(1)}s`);
    } catch (e) {
      fail++;
      log("ERRORE " + e.message);
    }
  }

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  log(`\nRegistrate: ${ok} · già presenti: ${skip} · errori: ${fail}`);
  log("Manifest: audio/clips/manifest.json");
  if (fail) process.exitCode = 1;
})();
