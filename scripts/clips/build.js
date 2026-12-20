#!/usr/bin/env node
"use strict";
/**
 * Registra le voci delle clip «spiega», «riepiloga» e delle lezioni del
 * viaggio delle sillabe.
 *
 * La voce è quella di tutto il programma: Piper «Serena»
 * (it_IT-serena-high, voce sintetica italiana, CC BY 4.0). I testi sono in
 * js/viaggio-clips.js. La sintesi passa da scripts/voce/piper_worker.py
 * (una sola accensione del modello per tutte le clip da fare).
 *
 * Uso:
 *   bash scripts/voce/setup.sh                installa la voce (una volta)
 *   node scripts/clips/build.js               # tutte le clip mancanti o di un'altra voce
 *   node scripts/clips/build.js --force       # riscrive anche quelle presenti
 *   node scripts/clips/build.js --only=spiega-treno
 *   node scripts/clips/build.js --filtro=lezioni # solo le lezioni didattiche
 *
 * Scrive audio/clips/<id>.mp3 (MP3 mono 24 kHz, 96 kbps) e
 * audio/clips/manifest.json (durata misurata con ffprobe: le scene della
 * clip si aprono sul tempo vero della voce).
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync, spawnSync } = require("child_process");

const ROOT = path.join(__dirname, "..", "..");
const OUT = path.join(ROOT, "audio", "clips");
const DATA = require(path.join(ROOT, "js", "viaggio-clips.js"));

const VOICE_NAME = "Piper · Serena (it_IT-serena-high)";
const MODEL_NAME = "it_IT-serena-high";
const LANGUAGE = "Italian";
const LENGTH_SCALE = 1.2;
const SENTENCE_SILENCE = 0.35;
const PYTHON = process.env.PIPER_PYTHON || path.join(ROOT, "cache", "voce", "venv", "bin", "python");
const MODEL = process.env.PIPER_MODEL || path.join(ROOT, "cache", "voce", "model", MODEL_NAME + ".onnx");
const WORKER = path.join(__dirname, "..", "voce", "piper_worker.py");

const args = process.argv.slice(2);
const FORCE = args.includes("--force");
const ONLY = (args.find(a => a.startsWith("--only=")) || "").split("=")[1] || "";
const FILTRO = (args.find(a => a.startsWith("--filtro=")) || "").split("=")[1] || "";

/** Toglie i file AppleDouble «._*» (volume exFAT): Python li legge come .pth. */
function pulisciAppleDouble(dir) {
  if (!fs.existsSync(dir)) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) pulisciAppleDouble(p);
    else if (e.name.startsWith("._")) { try { fs.unlinkSync(p); } catch (err) { /* niente */ } }
  }
}

function log(msg) { process.stdout.write(msg + "\n"); }

function probe(file) {
  const out = execFileSync("ffprobe", [
    "-v", "error", "-show_entries", "format=duration,format_name", "-of", "json", file
  ], { encoding: "utf8" });
  const f = JSON.parse(out).format || {};
  return { format: String(f.format_name || ""), durata: Number(f.duration || 0) };
}

function main() {
  if (!fs.existsSync(PYTHON)) throw new Error("voce Piper non installata: esegui `bash scripts/voce/setup.sh`");
  if (!fs.existsSync(MODEL)) throw new Error("modello Piper assente: esegui `bash scripts/voce/setup.sh`");

  fs.mkdirSync(OUT, { recursive: true });
  const manifestPath = path.join(OUT, "manifest.json");
  let manifest = {};
  try { manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")); } catch (e) { manifest = {}; }

  let ok = 0, skip = 0, fail = 0;
  const daFare = [];

  for (const clip of DATA.CLIPS) {
    if (ONLY && clip.id !== ONLY) continue;
    if (FILTRO === "lezioni" && clip.tipo !== "lezione") continue;
    if (FILTRO === "spiegazioni" && clip.tipo === "lezione") continue;
    const file = path.join(OUT, clip.id + ".mp3");
    const rec = manifest[clip.id];
    if (!FORCE && fs.existsSync(file)) {
      try {
        const info = probe(file);
        if (info.format === "mp3" && info.durata > 1 && rec && rec.voce === VOICE_NAME) {
          manifest[clip.id] = {
            file: "audio/clips/" + clip.id + ".mp3",
            durata: Number(info.durata.toFixed(2)), lingua: LANGUAGE, voce: VOICE_NAME
          };
          skip++;
          log(`· già presente ${clip.id} (${info.durata.toFixed(1)}s)`);
          continue;
        }
      } catch (e) { /* file rotto o voce vecchia: si rifà */ }
    }
    daFare.push(clip);
  }

  if (daFare.length) {
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "clips-piper-"));
    try {
      const jobs = daFare.map((c, i) => ({
        id: String(i), mode: "text", text: c.voce,
        length_scale: LENGTH_SCALE, sentence_silence: SENTENCE_SILENCE
      }));
      const jobsFile = path.join(tmp, "jobs.json");
      fs.writeFileSync(jobsFile, JSON.stringify(jobs));
      const wavDir = path.join(tmp, "wav");
      fs.mkdirSync(wavDir, { recursive: true });
      pulisciAppleDouble(path.join(ROOT, "cache", "voce", "venv"));
      log(`→ Sintesi di ${daFare.length} clip con ${VOICE_NAME}`);
      const r = spawnSync(PYTHON, [WORKER, "--jobs", jobsFile, "--model", MODEL, "--out", wavDir, "--progress", "10"], {
        stdio: ["ignore", "inherit", "inherit"]
      });
      if (r.error) throw r.error;

      for (let i = 0; i < daFare.length; i++) {
        const clip = daFare[i];
        process.stdout.write(`→ ${clip.id} … `);
        const wav = path.join(wavDir, i + ".wav");
        const file = path.join(OUT, clip.id + ".mp3");
        try {
          if (!fs.existsSync(wav)) throw new Error("sintesi mancante");
          execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", wav,
            "-ac", "1", "-ar", "24000", "-codec:a", "libmp3lame", "-b:a", "96k", file],
            { stdio: ["ignore", "pipe", "pipe"] });
          const info = probe(file);
          if (info.format !== "mp3" || !(info.durata > 1)) throw new Error("file non valido");
          manifest[clip.id] = {
            file: "audio/clips/" + clip.id + ".mp3",
            durata: Number(info.durata.toFixed(2)), lingua: LANGUAGE, voce: VOICE_NAME
          };
          fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
          ok++;
          log(`ok ${info.durata.toFixed(1)}s`);
        } catch (e) {
          fail++;
          log("ERRORE " + e.message);
        }
      }
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  pulisciAppleDouble(OUT);
  log(`\nRegistrate: ${ok} · già presenti: ${skip} · errori: ${fail}`);
  log("Manifest: audio/clips/manifest.json");
  if (fail) process.exitCode = 1;
}

try {
  main();
} catch (e) {
  console.error("✘ costruzione clip interrotta:", e.message);
  process.exit(1);
}
